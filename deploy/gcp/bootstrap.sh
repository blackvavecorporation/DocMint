#!/usr/bin/env bash
# Run in Cloud Shell once per dedicated, billing-enabled project.
set -euo pipefail
: "${REPO:?owner/repo}" "${PROJECT:?project id}" "${STAGE:?dev, testing or production}"
REGION=${REGION:-asia-south1}
[[ $STAGE =~ ^(dev|testing|production)$ && $PROJECT =~ ^[a-z][a-z0-9-]{4,28}[a-z0-9]$ ]]
[[ $REGION =~ ^[a-z]+-[a-z]+[0-9]+$ && $REPO =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]
for cmd in gh gcloud openssl psql pg_isready cloud-sql-proxy; do command -v "$cmd" >/dev/null; done
repo_id=$(gh api "repos/$REPO" --jq .id)
owner_id=$(gh api "repos/$REPO" --jq .owner.id)
export CLOUDSDK_CORE_PROJECT=$PROJECT
number=$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')
[[ $number =~ ^[0-9]+$ ]]
# Do not let an accidental second environment take over another stage's identity.
echo "Configuring $PROJECT / $REGION / $STAGE for $REPO"
gcloud services enable run.googleapis.com sqladmin.googleapis.com secretmanager.googleapis.com \
 artifactregistry.googleapis.com iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com \
 storage.googleapis.com monitoring.googleapis.com logging.googleapis.com
if ! gcloud secrets describe DOCMINT_STAGE >/dev/null 2>&1; then
  printf '%s' "$STAGE:$repo_id" | gcloud secrets create DOCMINT_STAGE --replication-policy=automatic --data-file=-
fi
[[ $(gcloud secrets versions access latest --secret=DOCMINT_STAGE) == "$STAGE:$repo_id" ]]
ensure() { local resource=$1; shift; if ! "$@" describe "$resource" >/dev/null 2>&1; then return 1; fi; }
sa() { echo "docmint-$1@$PROJECT.iam.gserviceaccount.com"; }
deploy=$(sa deploy)
for role in deploy web migrate; do
  email=$(sa "$role")
  ensure "$email" gcloud iam service-accounts || gcloud iam service-accounts create "docmint-$role"
done
grant() {
  gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$1" --role="roles/$2" --condition=None --quiet >/dev/null
}
grant "$deploy" run.developer
grant "$deploy" run.invoker
for role in web migrate; do
  grant "$(sa "$role")" cloudsql.client
  gcloud iam service-accounts add-iam-policy-binding "$(sa "$role")" --member="serviceAccount:$deploy" --role=roles/iam.serviceAccountUser >/dev/null
done
gcloud artifacts repositories describe docmint --location="$REGION" >/dev/null 2>&1 ||
 gcloud artifacts repositories create docmint --location="$REGION" --repository-format=docker
gcloud artifacts repositories add-iam-policy-binding docmint --location="$REGION" --member="serviceAccount:$deploy" --role=roles/artifactregistry.writer >/dev/null

pool=projects/$number/locations/global/workloadIdentityPools/docmint
gcloud iam workload-identity-pools describe docmint --location=global >/dev/null 2>&1 ||
 gcloud iam workload-identity-pools create docmint --location=global
providers=(gcloud iam workload-identity-pools providers)
condition="assertion.repository_id=='$repo_id' && assertion.repository_owner_id=='$owner_id' && assertion.ref=='refs/heads/$STAGE' && assertion.environment=='$STAGE' && assertion.workflow_ref=='$REPO/.github/workflows/ci.yml@refs/heads/$STAGE' && assertion.event_name=='push'"
if "${providers[@]}" describe github --location=global --workload-identity-pool=docmint >/dev/null 2>&1; then
  action=update-oidc
else
  action=create-oidc
fi
"${providers[@]}" "$action" github --location=global --workload-identity-pool=docmint \
  --issuer-uri=https://token.actions.githubusercontent.com \
  --attribute-mapping='google.subject=assertion.repository_id,attribute.repository_id=assertion.repository_id' --attribute-condition="$condition"
gcloud iam service-accounts add-iam-policy-binding "$deploy" --role=roles/iam.workloadIdentityUser \
 --member="principalSet://iam.googleapis.com/$pool/attribute.repository_id/$repo_id" >/dev/null

bucket="gs://$PROJECT-docmint-private"
gcloud storage buckets describe "$bucket" >/dev/null 2>&1 ||
 gcloud storage buckets create "$bucket" --location="$REGION" --uniform-bucket-level-access --public-access-prevention
gcloud storage buckets update "$bucket" --uniform-bucket-level-access --public-access-prevention --soft-delete-duration=7d
# No bucket access for the app until an object-storage feature needs it.
secret() {
  if ! ensure "$1" gcloud secrets; then
    gcloud secrets create "$1" --replication-policy=automatic
  fi
  gcloud secrets add-iam-policy-binding "$1" --member="serviceAccount:$(sa "$2")" --role=roles/secretmanager.secretAccessor >/dev/null
}
for key in AUTH_SECRET DATABASE_URL GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET MICROSOFT_CLIENT_ID MICROSOFT_CLIENT_SECRET RAZORPAY_KEY_ID RAZORPAY_KEY_SECRET RAZORPAY_WEBHOOK_SECRET RESEND_API_KEY RESEND_FROM_EMAIL SUPPORT_EMAIL; do
  secret "$key" web
done
secret UPSTASH_REDIS_REST_URL web
secret UPSTASH_REDIS_REST_TOKEN web
secret MIGRATION_URL migrate
random() { openssl rand -hex 32; }
put() { printf '%s' "$2" | gcloud secrets versions add "$1" --data-file=- >/dev/null; }
has() { gcloud secrets versions describe latest --secret="$1" >/dev/null 2>&1; }
has AUTH_SECRET || put AUTH_SECRET "$(random)"
if ! ensure docmint gcloud sql instances; then
  availability=zonal
  if [[ $STAGE == production ]]; then availability=regional; fi
  gcloud sql instances create docmint --database-version=POSTGRES_16 --edition=ENTERPRISE \
    --tier=db-custom-1-3840 --region="$REGION" --availability-type="$availability" \
    --storage-type=SSD --storage-size=20 --storage-auto-increase --backup-start-time=20:00 \
    --enable-point-in-time-recovery --deletion-protection --assign-ip --connector-enforcement=REQUIRED
fi
[[ $(gcloud sql instances describe docmint --format='value(region)') == "$REGION" ]]
if ! has MIGRATION_URL || ! has DATABASE_URL; then
  export REGION
  ( source deploy/gcp/database.sh )
fi
for pair in "GCP_PROJECT=$PROJECT" "GCP_REGION=$REGION" "GCP_PROVIDER=$pool/providers/github" "SITE_URL=https://docmint-$number.$REGION.run.app"; do
  gh variable set "${pair%%=*}" --body "${pair#*=}" --repo "$REPO" --env "$STAGE"
done
echo "Populate the integration secrets in $PROJECT before enabling deployment. See deploy/gcp/README.md."
