#!/usr/bin/env bash
# Read secrets from the terminal. Never put their values into shell history.
set -euo pipefail
: "${PROJECT:?}" "${STAGE:?}" "${REPO:?}"
export CLOUDSDK_CORE_PROJECT=$PROJECT
id=$(gh api "repos/$REPO" --jq .id)
[[ $(gcloud secrets versions access latest --secret=DOCMINT_STAGE) == "$STAGE:$id" ]]
optional=()
if [[ ${1:-} == UPSTASH_REDIS_REST_URL || ${1:-} == UPSTASH_REDIS_REST_TOKEN ]]; then optional=("$1"); fi
for key in "${optional[@]}" GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET MICROSOFT_CLIENT_ID MICROSOFT_CLIENT_SECRET RAZORPAY_KEY_ID RAZORPAY_KEY_SECRET RAZORPAY_WEBHOOK_SECRET RESEND_API_KEY RESEND_FROM_EMAIL SUPPORT_EMAIL; do
  if [[ $# -gt 0 && $1 != "$key" ]]; then continue; fi
  if [[ $# -eq 0 ]] && gcloud secrets versions describe latest --secret="$key" >/dev/null 2>&1; then continue; fi
  read -rsp "$STAGE / $key: " value
  echo
  [[ -n $value ]]
  if [[ $key == RAZORPAY_KEY_ID && $STAGE != production && $value != rzp_test_* ]]; then
    echo "Use test payment credentials outside production."; exit 1
  fi
  printf '%s' "$value" | gcloud secrets versions add "$key" --data-file=- >/dev/null
  unset value
done
