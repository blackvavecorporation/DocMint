#!/usr/bin/env bash
# Run only when signed in to the NEW GitHub account, from the application root.
set -euo pipefail
: "${REPO:?Set REPO to new-owner/new-private-repo}"
[[ $REPO =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ && -f deploy/gcp/github.sh ]]
gh auth status
gh auth setup-git
if [[ ${1:-} == init ]]; then
  if git rev-parse --git-dir >/dev/null 2>&1; then echo 'Refusing to reuse an existing repository.'; exit 1; fi
  [[ ! -e .git ]]
  git init -b dev
  git add -- .
  if git grep --cached -IlE '(BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY|github_pat_[A-Za-z0-9_]{30,}|ghp_[a-zA-Z0-9]{36}|AKIA[A-Z0-9]{16}|AIza[0-9A-Za-z_-]{35})' -- .; then
    echo 'Review possible credentials before publishing.'; exit 1
  fi
  # Block common secret files even if a future .gitignore change reintroduces them.
  if git ls-files | grep -Ei '(^|/)(\.env(\..*)?|gha-creds-.*\.json|.*\.(pem|key|p12|pfx))$' | grep -vE '^\.env\.example$'; then
    echo 'Credential file staged. Stop and review.'; exit 1
  fi
  git diff --cached --stat
  read -rp "Review staged content and account. Type $REPO to publish privately: " answer
  [[ $answer == "$REPO" ]]
  git commit -m 'Initial DocMint release'
  git branch testing
  git branch production
  gh repo create "$REPO" --private --source=. --remote=origin
  git push -u origin dev
  git push -u origin testing production
elif [[ ${1:-} != protect ]]; then
  echo 'Usage: bash deploy/gcp/github.sh init | protect'; exit 2
fi
[[ $(gh repo view "$REPO" --json isPrivate --jq .isPrivate) == true ]]
gh repo edit "$REPO" --default-branch dev --enable-merge-commit --enable-squash-merge=false --enable-rebase-merge=false --delete-branch-on-merge=false
for stage in dev testing production; do
  gh api -X PUT "repos/$REPO/environments/$stage" --input - <<'JSON' >/dev/null
{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}
JSON
  endpoint="repos/$REPO/environments/$stage/deployment-branch-policies"
  if ! gh api "$endpoint" --jq '.branch_policies[].name' | grep -Fxq "$stage"; then
    gh api -X POST "$endpoint" -f name="$stage" -f type=branch >/dev/null
  fi
  if [[ $stage == dev ]]; then
    echo '{"required_status_checks":null,"enforce_admins":true,"required_pull_request_reviews":null,"restrictions":null,"allow_force_pushes":false,"allow_deletions":false}'
  else
    echo '{"required_status_checks":{"strict":false,"contexts":["Release checks"]},"enforce_admins":true,"required_pull_request_reviews":{"dismiss_stale_reviews":true,"required_approving_review_count":1},"restrictions":null,"allow_force_pushes":false,"allow_deletions":false}'
  fi | gh api -X PUT "repos/$REPO/branches/$stage/protection" --input - >/dev/null
done
echo 'Branch policies installed. Leave DEPLOY_ENABLED unset until cloud setup is complete.'
