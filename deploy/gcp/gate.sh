#!/usr/bin/env bash
set -euo pipefail
target=${GITHUB_BASE_REF:-$GITHUB_REF_NAME}
case "$target" in
  dev) exit 0 ;;
  testing) source_branch=dev ;;
  production) source_branch=testing ;;
  *) exit 1 ;;
esac
if [[ $GITHUB_EVENT_NAME == pull_request ]]; then
  [[ $GITHUB_HEAD_REF == "$source_branch" ]]
  [[ $(jq -r .pull_request.head.repo.full_name "$GITHUB_EVENT_PATH") == "$GITHUB_REPOSITORY" ]]
  sha=$(jq -r .pull_request.head.sha "$GITHUB_EVENT_PATH")
else
  # Protected branches accept only merge commits. Permit the initial identical
  # root snapshot while deployments are disabled, never a direct later push.
  if ! git rev-parse --verify HEAD^1 >/dev/null 2>&1; then
    [[ ${BOOTSTRAP_ONLY:-false} == true ]]
    exit
  fi
  sha=$(git rev-parse HEAD^2)
fi
git diff --quiet "$sha" HEAD || { echo "Merged tree differs from tested source"; exit 1; }
git merge-base --is-ancestor "$sha" "origin/$source_branch"
api="repos/$GITHUB_REPOSITORY/actions"
run=$(gh api "$api/workflows/ci.yml/runs?branch=$source_branch&head_sha=$sha&event=push&status=success" --jq '.workflow_runs[0].id')
[[ $run =~ ^[0-9]+$ ]] || { echo "No successful upstream run for $sha"; exit 1; }
gh api "$api/runs/$run/jobs" | jq -e 'any(.jobs[]; .name=="Cloud Run release" and .conclusion=="success")' >/dev/null
