#!/usr/bin/env bash
set -euo pipefail
: "${GCP_PROJECT:?}" "${GCP_REGION:?}" "${SITE_URL:?}" "${GITHUB_SHA:?}" "${GITHUB_REF_NAME:?}"
export CLOUDSDK_CORE_PROJECT=$GCP_PROJECT
[[ $SITE_URL =~ ^https://[a-zA-Z0-9.-]+$ && $GITHUB_REF_NAME =~ ^(dev|testing|production)$ ]]
region=$GCP_REGION
registry=$region-docker.pkg.dev
prefix=$registry/$GCP_PROJECT/docmint
instance=$GCP_PROJECT:$region:docmint
account=$GCP_PROJECT.iam.gserviceaccount.com
tag=$GITHUB_SHA-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT
suffix=r$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT
case "$1" in
  deploy)
    gcloud auth configure-docker "$registry" --quiet
    for target in migrate web; do
      ref=$prefix/$target:$tag
      docker build -f deploy/gcp/Dockerfile --target "$target" --build-arg SITE_URL="$SITE_URL" -t "$ref" .
      docker push "$ref"
      digest=$(docker inspect --format='{{index .RepoDigests 0}}' "$ref")
      [[ $digest == "$prefix/$target@sha256:"* ]]
      if [[ $target == web ]]; then web=$digest; else migrate=$digest; fi
    done
    gcloud run jobs deploy docmint-migrate --region="$region" --image="$migrate" \
      --service-account="docmint-migrate@$account" --set-cloudsql-instances="$instance" \
      --set-secrets=DATABASE_URL=MIGRATION_URL:latest --tasks=1 --max-retries=0 --task-timeout=10m --memory=1Gi --quiet
    gcloud run jobs execute docmint-migrate --region="$region" --wait
    secrets=''
    for k in AUTH_SECRET DATABASE_URL GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET MICROSOFT_CLIENT_ID MICROSOFT_CLIENT_SECRET RAZORPAY_KEY_ID RAZORPAY_KEY_SECRET RAZORPAY_WEBHOOK_SECRET RESEND_API_KEY RESEND_FROM_EMAIL SUPPORT_EMAIL; do
      secrets+="$k=$k:latest,"
    done
    if [[ ${SHARED_QUOTAS:-false} == true ]]; then
      secrets+="UPSTASH_REDIS_REST_URL=UPSTASH_REDIS_REST_URL:latest,UPSTASH_REDIS_REST_TOKEN=UPSTASH_REDIS_REST_TOKEN:latest,"
    fi
    args=()
    if gcloud run services describe docmint --region="$region" >/dev/null 2>&1; then args+=(--no-traffic); fi
    gcloud run deploy docmint --region="$region" --image="$web" --service-account="docmint-web@$account" \
      --revision-suffix="$suffix" --tag=candidate "${args[@]}" --set-cloudsql-instances="$instance" \
      --set-env-vars="APP_URL=$SITE_URL,NEXT_PUBLIC_APP_URL=$SITE_URL,AUTH_URL=$SITE_URL,TRUST_PROXY=true,ENABLE_AUDIT_LOG=true" \
      --set-secrets="${secrets%,}" --cpu=1 --memory=1Gi --port=8080 --min-instances=0 --max-instances=5 --concurrency=25 --timeout=90 --quiet
    service=$(gcloud run services describe docmint --region="$region" --format=json)
    jq -e --arg rev "docmint-$suffix" '.status.traffic[] | select(.tag=="candidate" and .revisionName==$rev)' <<<"$service" >/dev/null
    echo "audience=$(jq -er '.status.url' <<<"$service")" >>"$GITHUB_OUTPUT"
    echo "candidate=$(jq -er '.status.traffic[] | select(.tag=="candidate") | .url' <<<"$service")" >>"$GITHUB_OUTPUT"
    ;;
  promote)
    [[ $CANDIDATE =~ ^https://[a-z0-9.-]+\.run\.app$ ]]
    for path in /api/ready / /templates; do
      status=$(curl -sS --max-time 60 --retry 3 --retry-all-errors -H "X-Serverless-Authorization: Bearer $ID_TOKEN" -o /dev/null -w '%{http_code}' "$CANDIDATE$path")
      [[ $status == 2?? ]] || { echo "Smoke test failed for $path ($status)"; exit 1; }
    done
    gcloud run services update-traffic docmint --region="$region" --to-revisions="docmint-$suffix=100" --remove-tags=candidate --quiet
    ;;
  *) exit 2;;
esac
