#!/usr/bin/env bash
# L1 question 4: Alchemy's ECS image path bundles the real apps/api/main.ts and
# apps/worker/main.ts with rolldown into oven/bun:1 images; floci runs them as ECS services
# (bridge mode, the api behind its ALB). A user's calls reach Postgres through both bundles.
# Postgres is a plain container (l1p4-postgres) with the repo's migrations; RDS was question 2.
# Usage: probe/L1-4/run.sh [keep]   (keep: leave the stack and postgres up)
set -euo pipefail
cd "$(dirname "$0")"
ROOT=$(git rev-parse --show-toplevel)
export ALCHEMY_FLOCI_IMAGE=ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm
STAGE=probe-l14
APP_STAGE=probel14   # the app's STAGE, which names its queues (alchemy.run.ts)
CLI=./node_modules/alchemy/bin/cli.js
LOG=dev.log
sqs() {
  curl -s -H "X-Amz-Target: AmazonSQS.$1" -H 'Content-Type: application/x-amz-json-1.0' \
    -H 'Authorization: AWS4-HMAC-SHA256 Credential=test/20261129/us-east-1/sqs/aws4_request, SignedHeaders=host, Signature=x' \
    -d "$2" http://localhost:4566/
}
psql() { docker exec l1p4-postgres psql -U postgres -d app -Atc "$1"; }

echo "--- postgres 18.6 (the tests' pinned image) on 127.0.0.1:15454, the repo's migrations"
docker rm -f l1p4-postgres >/dev/null 2>&1 || true
docker run -d --name l1p4-postgres -e POSTGRES_PASSWORD=probe -e POSTGRES_DB=app -p 127.0.0.1:15454:5432 \
  postgres:18.6-alpine@sha256:898c60cb390d1085bc97bdd6a1ae968757421df394b071848b52b1c09c89d6a5 >/dev/null
until docker exec l1p4-postgres pg_isready -U postgres -d app >/dev/null 2>&1; do sleep 1; done
(cd "$ROOT" && DATABASE_URL=postgres://postgres:probe@localhost:15454/app LOG_LEVEL=Info \
  bun kernel/postgres/postgres-migrate.ts 2>&1 | tail -1)

echo "--- alchemy dev: bundle both mains, build and push the images, run the ECS services"
bun "$CLI" dev --stage "$STAGE" >"$LOG" 2>&1 &
DEV=$!
trap 'kill $DEV 2>/dev/null || true' EXIT
start=$(date +%s)
until URL=$(grep -oE "^  url: 'http[^']+" "$LOG" | tail -1 | grep -oE "http[^']+"); do
  kill -0 $DEV 2>/dev/null || { echo "alchemy dev exited"; tail -40 "$LOG"; exit 1; }
  sleep 2
done
echo "deployed in $(( $(date +%s) - start )) s; $(grep -cE 'UNRESOLVED_IMPORT|WARN' "$LOG") bundler warnings in the dev log"
for b in Api Worker; do
  d=.alchemy/bundles/ProbeL14-$STAGE-$b
  echo "$b bundle: $(ls "$d" | tr '\n' ' ')($(du -sh "$d" | cut -f1)); imports left outside it:" \
    "$(grep -hE '^import ' "$d"/*.js "$d"/index.mjs | grep -oE '"[^"]+";$' | grep -v '^"\./' | tr -d '";' | sort -u | tr '\n' ' ')"
done
grep -h '^FROM\|^ENTRYPOINT' .alchemy/tmp/ProbeL14-$STAGE-Api-image/Dockerfile

echo "--- GET /health through the ALB, and on the task's host port"
until curl -sf "$URL/health"; do sleep 1; done; echo
curl -s localhost:3020/health; echo
echo "--- a user: identity, a chat, a message (api bundle: drizzle over @effect/sql-pg, then SQS)"
JAR=$(mktemp)
curl -s -c "$JAR" -X POST "$URL/identity" >/dev/null
CID=$(curl -s -b "$JAR" -X POST "$URL/chats" | python3 -c 'import sys,json;print(json.load(sys.stdin)["id"])')
TEXT="hello probe-$(date +%s)"
curl -s -b "$JAR" -X POST -H 'Content-Type: application/json' -d "{\"text\":\"$TEXT\"}" \
  "$URL/chats/$CID/messages" -o /dev/null -w "POST /chats/{id}/messages -> %{http_code}\n"
echo "--- the queue's message, handed to the worker's POST /events as an SQS mapping would"
QUEUE=app-template-$APP_STAGE-user-message-created
sqs ReceiveMessage "{\"QueueUrl\":\"http://localhost:4566/000000000000/$QUEUE\",\"MaxNumberOfMessages\":10,\"WaitTimeSeconds\":5,\"MessageAttributeNames\":[\"All\"]}" \
  | python3 -c 'import sys,json
arn="arn:aws:sqs:us-east-1:000000000000:"+sys.argv[1]
print(json.dumps({"Records":[{"messageId":m["MessageId"],"body":m["Body"],"eventSourceARN":arn,
  "messageAttributes":{k:{"stringValue":v["StringValue"]} for k,v in m.get("MessageAttributes",{}).items()}}
  for m in json.load(sys.stdin)["Messages"]]}))' "$QUEUE" >event.json
curl -s -X POST -H 'Content-Type: application/json' --data @event.json localhost:3022/events -w " -> %{http_code}\n"
echo "--- read back through the api: the message and its Run"
curl -s -b "$JAR" "$URL/chats/$CID/messages" | python3 -c 'import sys,json
for m in json.load(sys.stdin): print(m["author"], repr(m["text"]), "run:", m["run"]["status"] if m.get("run") else None)'
echo "--- the worker's log: why the Run failed (a dummy ANTHROPIC_API_KEY, on purpose)"
docker logs "$(docker ps -q --filter name=probel14-worker)" 2>&1 | grep -oE 'reply failed|authentication_error' | sort -u | tr '\n' ' '; echo
echo "--- the rows in Postgres (psql in l1p4-postgres)"
psql "select 'chats', count(*) from chats where id = '$CID' union all
      select 'messages', count(*) from messages where chat_id = '$CID' union all
      select 'runs '||status, count(*) from runs where chat_id = '$CID' group by status"
psql "select 'run failure: '||left(failure::text, 120) from runs where chat_id = '$CID'"
echo "--- the task containers floci runs"
docker ps --filter name=probel14 --format '{{.Names}} {{.Image}} {{.Ports}}' | sed -E 's/floci-aws-ecs-[0-9a-f]+-//'

kill $DEV; wait $DEV 2>/dev/null || true
trap - EXIT
rm -f event.json "$JAR"
if [ "${1:-}" != keep ]; then
  echo "--- destroy"
  bun "$CLI" destroy --stage "$STAGE" --yes >destroy.log 2>&1 && echo "destroyed" || { tail -20 destroy.log; exit 1; }
  docker rm -f l1p4-postgres >/dev/null
  echo "left: $(docker ps -a --filter name=probel14 --filter name=l1p4- --format '{{.Names}}' | wc -l | tr -d ' ') containers"
fi
