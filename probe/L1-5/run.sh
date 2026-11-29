#!/usr/bin/env bash
# L1 question 5: the OTel collector (contrib 0.166.0: awsxray + awscloudwatchlogs) as a
# Docker.Container, floci-ui 0.8.0 as a second one, floci on the -jvm image (the shared
# alchemy-floci, port 4566). An OTLP sender and the real apps/api send; BatchGetTraces and
# FilterLogEvents find the trace and its logs.
# Usage: probe/L1-5/run.sh [keep]   (keep: leave the stack, postgres and the api up)
set -euo pipefail
cd "$(dirname "$0")"
ROOT=$(git rev-parse --show-toplevel)
CLI=./node_modules/alchemy/bin/cli.js
OTLP=http://localhost:4338   # this tree's OTEL_EXPORTER_OTLP_ENDPOINT (.env, N=2)
STAGE=probel15
aws() {
  docker run --rm -e AWS_ACCESS_KEY_ID=test -e AWS_SECRET_ACCESS_KEY=test -e AWS_PAGER= \
    amazon/aws-cli --endpoint-url http://host.docker.internal:4566 --region us-east-1 "$@"
}
curl -sf localhost:4566/_floci/health >/dev/null 2>&1 || curl -s -o /dev/null localhost:4566 || { echo "floci is not up on 4566"; exit 1; }
docker inspect -f 'floci image: {{.Config.Image}}' alchemy-floci

echo "--- deploy: collector + floci-ui as Docker.Container (alchemy deploy)"
t0=$(date +%s); bun "$CLI" deploy --stage probe-l15 --yes >deploy.log 2>&1 && echo "deployed in $(( $(date +%s) - t0 )) s"
sleep 2; docker ps --format '{{.Names}} {{.Status}} {{.Ports}}' | grep l1p5-

echo "--- postgres + migrations + queues for the real api"
docker rm -f l1p5-postgres >/dev/null 2>&1 || true
docker run -d --name l1p5-postgres -e POSTGRES_PASSWORD=probe -e POSTGRES_DB=app -p 127.0.0.1:15452:5432 postgres:18-alpine >/dev/null
sleep 4
(cd "$ROOT" && DATABASE_URL=postgres://postgres:probe@localhost:15452/app LOG_LEVEL=Info bun kernel/postgres/postgres-migrate.ts 2>&1 | tail -1)
for q in user-message-created chat-initialized message-retried; do
  aws sqs create-queue --queue-name app-template-$STAGE-$q --query QueueUrl --output text >/dev/null
done

echo "--- sender: Otlp.layerFromConfig as apps/api/layer.ts:65 builds it"
TOKEN=probe-$(date +%s)
OTEL_EXPORTER_OTLP_ENDPOINT=$OTLP OTEL_TRACES_EXPORTER=otlp OTEL_LOGS_EXPORTER=otlp OTEL_METRICS_EXPORTER=otlp LOG_LEVEL=Info \
  bun send.ts "$TOKEN" 2>&1 | tee send.out | grep -E 'WARN|"token"' | cut -c1-200
TAIL=$(grep '"token"' send.out | python3 -c 'import sys,json;print(json.loads(sys.stdin.read())["traceId"][8:])')

echo "--- the real apps/api, then a user's calls: identity, chat, message"
PROBE=$PWD
cd "$ROOT"
env -i HOME="$HOME" PATH="$PATH" API_PORT=3020 DATABASE_URL=postgres://postgres:probe@localhost:15452/app \
  AWS_REGION=us-east-1 AWS_ENDPOINT_URL=http://localhost:4566 AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test STAGE=$STAGE \
  NODE_ENV=development LOG_LEVEL=Info OTEL_EXPORTER_OTLP_ENDPOINT=$OTLP OTEL_TRACES_EXPORTER=otlp OTEL_LOGS_EXPORTER=otlp \
  OTEL_METRICS_EXPORTER=otlp bun apps/api/main.ts >"$PROBE/api.log" 2>&1 &
echo $! >"$PROBE/api.pid"
cd "$PROBE"
until curl -sf localhost:3020/health >/dev/null; do sleep 1; done
JAR=$(mktemp)
curl -s -c "$JAR" -X POST localhost:3020/identity >/dev/null
CID=$(curl -s -b "$JAR" -X POST localhost:3020/chats | python3 -c 'import sys,json;print(json.load(sys.stdin)["id"])')
curl -s -b "$JAR" -X POST -H 'Content-Type: application/json' -d "{\"text\":\"hello $TOKEN\"}" localhost:3020/chats/$CID/messages -o /dev/null -w 'POST /chats/{id}/messages -> %{http_code}\n'
echo "waiting 8 s for the exporters (5 s interval) and the collector's batch"; sleep 8

NOW=$(date -u +%s)
SUM="xray get-trace-summaries --time-range-type Event --start-time $((NOW-600)) --end-time $((NOW+60))"
SENDER_ID=$(aws $SUM --query "TraceSummaries[?ends_with(Id, '$TAIL')].Id | [0]" --output text)
API_ID=$(aws $SUM --query 'TraceSummaries[?Http.HttpStatus==`202`].Id | [0]' --output text)
echo "--- BatchGetTraces: the sender's trace and the api's POST /messages trace"
aws xray batch-get-traces --trace-ids "$SENDER_ID" "$API_ID" --query 'Traces[].{id:Id,ms:Duration,segments:length(Segments),name:Segments[0].Document}' --output json \
  | python3 -c 'import sys,json
for t in json.load(sys.stdin): print(t["id"], round(t["ms"]*1000), "ms", json.loads(t["name"])["name"])'
echo "--- FilterLogEvents by the api trace id ${API_ID#1-} (hyphen-free form)"
aws logs filter-log-events --log-group-name /app-template/probe-l15/otel --filter-pattern "\"$(echo "$API_ID" | sed 's/^1-//; s/-//')\"" \
  --query 'events[].message' --output json | python3 -c 'import sys,json
for m in json.load(sys.stdin):
  d=json.loads(m); print(d["resource"]["service.name"], d["trace_id"], d["body"])'
echo "--- FilterLogEvents by the sender token"
aws logs filter-log-events --log-group-name /app-template/probe-l15/otel --filter-pattern "\"$TOKEN\"" \
  --query 'events[].message' --output json | python3 -c 'import sys,json
for m in json.load(sys.stdin):
  d=json.loads(m); print(d["resource"]["service.name"], d["trace_id"], d["body"])'
echo "--- floci-ui backend (what the UI lists)"
curl -s localhost:3023/api/clouds/aws/status | python3 -c 'import sys,json;d=json.load(sys.stdin);print("runtime:",d["runtime"],d["endpoint"])'
echo "UI pages: http://localhost:3023/cloud-explorer/aws/xray  and  .../aws/logs"

if [ "${1:-}" != keep ]; then
  kill "$(cat api.pid)" 2>/dev/null || true
  docker rm -f l1p5-postgres >/dev/null
  bun "$CLI" destroy --stage probe-l15 --yes >destroy.log 2>&1 && echo "stack destroyed"
fi
