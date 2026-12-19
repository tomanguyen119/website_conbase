#!/usr/bin/env bash
# Updates the Lead API to the latest commit of main: backs up the database, publishes, restarts,
# checks /api/health and rolls back to the previous build if the check fails.
# Run as root:  sudo /srv/conbase/repo/deploy/update-api.sh
set -euo pipefail
ROOT=${CONBASE_ROOT:-/srv/conbase}
BRANCH=${CONBASE_BRANCH:-main}
as_conbase() { runuser -u conbase -- "$@"; }

as_conbase git -C "$ROOT/repo" fetch --quiet origin "$BRANCH"
as_conbase git -C "$ROOT/repo" reset --quiet --hard "origin/$BRANCH"
if systemctl is-active --quiet conbase-api; then
  echo "backing up the database first"; systemctl start conbase-backup
fi
rm -rf "$ROOT/api/new"
as_conbase env DOTNET_CLI_TELEMETRY_OPTOUT=1 HOME=/var/lib/conbase \
  dotnet publish "$ROOT/repo/api/src/ConbaseWeb.Api" -c Release -o "$ROOT/api/new" --nologo -v quiet

systemctl stop conbase-api || true
rm -rf "$ROOT/api/previous"
[ -d "$ROOT/api/current" ] && mv "$ROOT/api/current" "$ROOT/api/previous"
mv "$ROOT/api/new" "$ROOT/api/current"
systemctl start conbase-api           # new migrations (if any) run here; they only add, never drop data

for i in $(seq 1 30); do curl -fsS http://127.0.0.1:5090/api/health > /dev/null && { echo "API is healthy"; exit 0; }; sleep 2; done
echo "API did not become healthy – rolling back" >&2
journalctl -u conbase-api -n 40 --no-pager >&2 || true
if [ -d "$ROOT/api/previous" ]; then
  systemctl stop conbase-api; rm -rf "$ROOT/api/failed"; mv "$ROOT/api/current" "$ROOT/api/failed"; mv "$ROOT/api/previous" "$ROOT/api/current"; systemctl start conbase-api
fi
exit 1
