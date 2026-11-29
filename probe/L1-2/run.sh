#!/usr/bin/env bash
# L1 question 2: an AWS.RDS.DBInstance Postgres 18 in floci, migrated with the repo's history,
# reached from a host process through AWS.RDS.Connect; ten CREATE DATABASE … TEMPLATE in parallel.
# Usage: probe/L1-2/run.sh [keep]   (keep: leave the stack up, skip destroy)
set -euo pipefail
cd "$(dirname "$0")"
export ALCHEMY_FLOCI_IMAGE=ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm
export API_PORT=3020
STAGE=probe-l12
LOG=dev.log
CLI=./node_modules/alchemy/bin/cli.js
API=http://localhost:$API_PORT

bun "$CLI" dev --stage "$STAGE" >"$LOG" 2>&1 &
DEV=$!
trap 'kill $DEV 2>/dev/null || true' EXIT
start=$(date +%s)
until grep -q "^  url: 'http" "$LOG" && curl -sf -o /dev/null "$API/info"; do
  kill -0 $DEV 2>/dev/null && ! grep -qE "run failed|apply failed|CommandError" "$LOG" || { echo "alchemy dev failed"; tail -40 "$LOG"; exit 1; }
  [ $(( $(date +%s) - start )) -gt 600 ] && { echo "not up after 600 s"; tail -40 "$LOG"; exit 1; }
  sleep 1
done
echo "deployed and answering in $(( $(date +%s) - start )) s"
grep -E "^  (endpointAddress|endpointPort|engineVersion):" "$LOG"

echo "--- GET $API/info (host process: RDS.Connect on database app, a query over TCP)"
curl -sf "$API/info"; echo

for round in 1 2 3; do
  echo "--- POST $API/clone?n=10, round $round (ten CREATE DATABASE … TEMPLATE app at once, then DROP)"
  curl -sf -X POST "$API/clone?n=10"; echo
done

HOST=$(grep -oE "endpointAddress: '[^']+" "$LOG" | cut -d"'" -f2)
echo "--- the host side: $HOST resolves to"
dscacheutil -q host -a name "$HOST" | grep ip_address || true
echo "--- who listens on 5432 on the host"
echo "alchemy-floci 5432/tcp -> $(docker port alchemy-floci 5432/tcp)"; docker ps --format '{{.Names}} {{.Ports}}' | grep '^floci-aws-rds' || true

kill $DEV; wait $DEV 2>/dev/null || true
trap - EXIT
if [ "${1:-}" != keep ]; then
  echo "--- destroy"
  bun "$CLI" destroy --stage "$STAGE" --yes >destroy.log 2>&1 && echo "destroyed" || { tail -20 destroy.log; exit 1; }
fi
