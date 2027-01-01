#!/usr/bin/env bash
set -euo pipefail
: "${CLOUDSDK_CORE_PROJECT:?Run from bootstrap.sh}"
instance="$CLOUDSDK_CORE_PROJECT:$REGION:docmint"
# Never rotate an existing database administrator or adopt an unknown database.
if gcloud sql databases describe docmint --instance=docmint >/dev/null 2>&1; then
  echo 'Database already exists. Check existing roles and Secret Manager versions before resuming.' >&2
  exit 1
fi
admin="setup_$(openssl rand -hex 6)"
PGPASSWORD=$(random)
export PGPASSWORD
gcloud sql users create "$admin" --instance=docmint --password="$PGPASSWORD"
cleanup() {
  if [[ -n ${proxy_pid:-} ]]; then kill "$proxy_pid" 2>/dev/null || true; fi
  gcloud sql users delete "$admin" --instance=docmint --quiet
}
trap cleanup EXIT
cloud-sql-proxy --address 127.0.0.1 --port 15432 "$instance" &
proxy_pid=$!
for _ in {1..30}; do
  sleep 1
  kill -0 "$proxy_pid"
  if pg_isready -h 127.0.0.1 -p 15432 -U "$admin" -d postgres -q; then break; fi
done
kill -0 "$proxy_pid"
WEB_PASS=$(random)
MIG_PASS=$(random)
export WEB_PASS MIG_PASS
psql -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 15432 -U "$admin" -d postgres <<'SQL'
\getenv web WEB_PASS
\getenv migration MIG_PASS
BEGIN;
CREATE ROLE docmint_app LOGIN PASSWORD :'web' NOSUPERUSER NOCREATEDB NOCREATEROLE;
CREATE ROLE docmint_migrate LOGIN PASSWORD :'migration' NOSUPERUSER NOCREATEDB NOCREATEROLE;
GRANT docmint_migrate TO CURRENT_USER;
COMMIT;
CREATE DATABASE docmint OWNER docmint_migrate;
\connect docmint
SET ROLE docmint_migrate;
BEGIN;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT CONNECT ON DATABASE docmint TO docmint_app, docmint_migrate;
GRANT USAGE ON SCHEMA public TO docmint_app;
GRANT CREATE, USAGE ON SCHEMA public TO docmint_migrate;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO docmint_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO docmint_app;
COMMIT;
SQL
socket="localhost:5432/docmint?host=/cloudsql/$instance"
put DATABASE_URL "postgresql://docmint_app:$WEB_PASS@$socket&connection_limit=4"
put MIGRATION_URL "postgresql://docmint_migrate:$MIG_PASS@$socket"
