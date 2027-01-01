# DocMint release guide

The working folder can stay outside Git until the new owner is ready. Nothing here transfers or deletes an old GitHub repository. The commands below create real resources and incur charges. Run them only at launch, after checking the active accounts and billing.

## 1. Start with the new GitHub account

From the folder containing package.json, use Git Bash or Linux with Git and the GitHub CLI. Choose a new, unused private repository name. Use an account with private-repository environments and branch protection, workflow upload permission, and a second person available to review promotions. Review the staged files and Git author identity before the first push. Keep .env and cloud credentials outside the commit. The built-in checks only catch common credential patterns.

    gh auth login
    gh auth status
    git config user.name
    git config user.email
    export REPO=new-owner/docmint
    bash deploy/gcp/github.sh init

The script initializes Git only when requested, creates a private repository and pushes dev, testing and production from a common initial snapshot. It configures dev as default, matching GitHub environments and merge-only promotion with one approval. If protection setup fails, resolve the account or plan limitation, then run bash deploy/gcp/github.sh protect. Do not enable deployments without protections. Keep DEPLOY_ENABLED unset for these first three pushes. Limit repository write access to trusted maintainers. Protect workflow and infrastructure changes through review.

## 2. Prepare three isolated Google Cloud projects

Use new billing-enabled projects and a trusted setup identity with administrative access to the required APIs, IAM policies, Cloud SQL, Secret Manager, Storage, Cloud Run and Artifact Registry. Choose project IDs separately for each stage. Set budget alerts before provisioning. The default region is Mumbai (asia-south1). Three always-on Cloud SQL instances, regional redundancy in production, backups, storage, logs and builds can generate charges even with no visitors.

Use a Linux shell with gcloud, GitHub CLI, Cloud SQL Auth Proxy v2, OpenSSL, PostgreSQL 16 client tools including psql and pg_isready, and application default credentials. Authenticate to the new GitHub account and Google Cloud. Clone the new repository here if needed. For local Linux use gcloud auth login and gcloud auth application-default login. Run from the repository root.

    export REPO=new-owner/docmint REGION=asia-south1
    export PROJECT=your-dev-id STAGE=dev
    bash deploy/gcp/bootstrap.sh
    bash deploy/gcp/secrets.sh

Repeat those last three commands with the testing project and STAGE=testing, then the production project and STAGE=production. Never reuse a project. Check each script's exit status before continuing. The bootstrap script reserves a project for one repository ID and stage. It does not provision domains, enable public traffic, create a billing account or transfer existing data.

- The SQL instance uses PostgreSQL 16, automated backups, point-in-time recovery, deletion protection, connector enforcement and no IP allowlist. It has a public IP for the managed connector, not a private VPC address. Production uses regional availability. For a private-IP-only requirement, configure VPC networking and connector routing before deployment.
- The setup process creates temporary SQL credentials and uses a localhost proxy. The migration role owns the new database. The app role has data access, no schema creation rights and no access to migration history. Do not run this baseline blindly against a populated database. If setup stops after creating the database, inspect roles and secret versions before resuming. Do not delete an existing database.
- The bucket gs://PROJECT_ID-docmint-private blocks public access and uses seven-day soft delete. No app access is granted. DocMint currently stores document records in PostgreSQL. This setup does not copy files into the bucket or replace application upload code.
- Each project has separate web, migration and deployment identities. GitHub uses OIDC restricted to the owner, repository, branch, push workflow and environment. No long-lived Google credentials belong in GitHub.
- Secret Manager stores generated AUTH_SECRET, DATABASE_URL and MIGRATION_URL. The secrets script prompts privately for Google and Microsoft OAuth credentials, Razorpay keys and webhook secret, Resend credentials, verified sender and support email. Use separate test payment keys outside production. For rotation, run bash deploy/gcp/secrets.sh SECRET_NAME and redeploy. Revisions use latest at startup, so coordinate rotations with active traffic.

## 3. Set callback URLs and verify configuration

Inspect the environment variables with gh variable list --env dev --repo "$REPO" and repeat for testing and production. Each needs GCP_PROJECT, GCP_REGION, GCP_PROVIDER and SITE_URL. Default SITE_URL uses https://docmint-PROJECT_NUMBER.REGION.run.app. For a custom domain, configure DNS, HTTPS and routing separately, then update SITE_URL before building. Do not include a trailing slash.

Register these paths on the corresponding origin for each provider.

- Google OAuth — /api/auth/callback/google
- Microsoft Entra — /api/auth/callback/microsoft-entra-id
- Razorpay — /api/webhooks/razorpay

An IAM-private endpoint is inaccessible to external webhook providers. Use a separately secured test ingress before testing payments. Verify the sender domain with Resend. Set up Cloud Monitoring notifications for failed jobs, 5xx responses, latency, SQL storage and connection usage. Test backup restoration and confirm connection limits before launch.

## 4. Enable releases and promote

After the initial checks and cloud configuration succeed, run these in the new checkout.

    gh variable set DEPLOY_ENABLED --repo "$REPO" --body true
    git switch dev
    git commit --allow-empty -m "Verify first dev release"
    git push origin dev

The first deployment creates a private service. Subsequent pushes build automatically after lint, types, unit tests, npm audit, a production build and a migration replay against temporary PostgreSQL. The deploy job builds the web and migration containers, deploys by image digest, runs a single migration job and tests /api/ready, / and /templates on a tagged revision. Existing services keep their previous traffic until those checks pass. No production admin or catalog data is seeded. Verify your catalog and account provisioning separately. Never use the demo fallback for production acceptance.

After a successful dev deployment open a promotion PR. A separate reviewer must approve it. Use Create a merge commit, then wait for the testing deployment to succeed before the next PR.

    gh pr create --repo "$REPO" --base testing --head dev --title "Promote dev to testing" --body "Review the successful dev release."
    gh pr create --repo "$REPO" --base production --head testing --title "Promote testing to production" --body "Review testing and release evidence."

The gate checks the exact upstream commit for a successful deployment and rejects a merge that changes its source tree. Each stage rebuilds the same source with its own public URL. Always make fixes on dev. Never squash promotions. For manual testing give approved testers Cloud Run Invoker access and use an authenticated client. Keep testing data separate from production.

## 5. Launch and rollback

Only after production acceptance, with PROJECT set to the production project, an authorized operator can open the production service for public browser access if organizational policy allows it. This is **not** executed by CI.

    gcloud run services add-iam-policy-binding docmint --project="$PROJECT" --region="$REGION" --member=allUsers --role=roles/run.invoker

Review abuse protection and proxy headers before opening access. In-memory rate limiting does not provide a global quota across multiple containers. Test real sign-in, email verification, template creation, export, payment and webhook reconciliation. Use load balancing and Cloud Armor when required by the deployment model.

To pause new deployments set the repository variable DEPLOY_ENABLED to false. To move traffic back, select a previously healthy revision in the affected project.

    gcloud run revisions list --service=docmint --project="$PROJECT" --region="$REGION"
    gcloud run services update-traffic docmint --project="$PROJECT" --region="$REGION" --to-revisions="$GOOD_REVISION=100"

Traffic rollback does not reverse database migrations or secret rotations. Use backward-compatible migrations, restore to a separate instance for recovery, and validate data before redirecting connections. Apply an Artifact Registry cleanup policy that retains rollback images.

## References

[Google GitHub authentication](https://github.com/google-github-actions/auth) · [Cloud SQL instance flags](https://cloud.google.com/sdk/gcloud/reference/sql/instances/create) · [Cloud Run jobs](https://cloud.google.com/sdk/gcloud/reference/run/jobs/deploy) · [Service URLs](https://cloud.google.com/run/docs/triggering/https-request) · [Traffic controls](https://cloud.google.com/sdk/gcloud/reference/run/services/update-traffic)

## Distributed quotas

For each stage use its own Upstash Redis database. After bootstrap run bash deploy/gcp/secrets.sh UPSTASH_REDIS_REST_URL and bash deploy/gcp/secrets.sh UPSTASH_REDIS_REST_TOKEN. Set the GitHub environment variable SHARED_QUOTAS to true and redeploy. Verify shared limits and availability before launch. A configured quota store fails closed on errors. Without these settings rate limits are process-local.
