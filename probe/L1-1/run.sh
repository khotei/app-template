#!/usr/bin/env bash
# L1 question 1, variant A: the api and the worker as host processes under `alchemy dev`
# (Command.Dev runs `bun --watch dev.ts <app>`), each running its platform init with
# QueueSender and S3Bucket built from Alchemy bindings, against floci SQS and S3.
# Usage: probe/L1-1/run.sh [keep]   (keep: leave the stack up, skip destroy)
set -euo pipefail
cd "$(dirname "$0")"
export ALCHEMY_FLOCI_IMAGE=ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm
export API_PORT=3020
STAGE=probe-l11
LOG=dev.log
CLI=./node_modules/alchemy/bin/cli.js
API=http://localhost:$API_PORT

bun "$CLI" dev --stage "$STAGE" >"$LOG" 2>&1 &
DEV=$!
trap 'kill $DEV 2>/dev/null || true' EXIT
start=$(date +%s)
until grep -q "^  url: 'http" "$LOG"; do
  kill -0 $DEV 2>/dev/null && ! grep -qE "run failed|CommandError" "$LOG" || { echo "alchemy dev failed"; tail -40 "$LOG"; exit 1; }
  [ $(( $(date +%s) - start )) -gt 300 ] && { echo "no url after 300 s"; tail -40 "$LOG"; exit 1; }
  sleep 1
done
echo "deployed in $(( $(date +%s) - start )) s"
grep -E "^  (url|apiEnvKeys|queueUrl|bucketName):" "$LOG"

echo "--- host processes Command.Dev started"
pgrep -fl "dev.ts (api|worker)" | grep -v pgrep | sed 's/^/  /'

echo "--- GET $API/health"
curl -sf "$API/health"; echo

echo "--- POST $API/messages (api: QueueSender over the SQS.SendMessage binding)"
ID=$(curl -sf -X POST "$API/messages?text=probe-$(date +%s)" | tee /dev/stderr | grep -oE '"id":"[^"]+"' | cut -d'"' -f4)
echo

echo "--- GET $API/replies/$ID (worker drained the queue on the host, put the reply through S3Bucket; api reads it back)"
t0=$(date +%s)
until curl -sf "$API/replies/$ID"; do sleep 1; [ $(( $(date +%s) - t0 )) -gt 60 ] && { echo "no reply after 60 s"; exit 1; }; done
echo; echo "reply after $(( $(date +%s) - t0 )) s"

QUEUE=$(grep -oE "queueUrl: '[^']+" "$LOG" | head -1 | grep -oE "http.*" | sed 's#https://#http://#')
BUCKET=$(grep -oE "bucketName: '[^']+" "$LOG" | head -1 | cut -d"'" -f2)
echo "--- the queue after the drain (SQS GetQueueAttributes on floci)"
curl -s -H 'X-Amz-Target: AmazonSQS.GetQueueAttributes' -H 'Content-Type: application/x-amz-json-1.0' \
  -H 'Authorization: AWS4-HMAC-SHA256 Credential=test/20261129/us-east-1/sqs/aws4_request, SignedHeaders=host, Signature=x' \
  -d "{\"QueueUrl\":\"$QUEUE\",\"AttributeNames\":[\"ApproximateNumberOfMessages\",\"ApproximateNumberOfMessagesNotVisible\"]}" \
  http://localhost:4566/; echo
echo "--- the reply object in floci S3 (GET $BUCKET/replies/$ID, path style)"
curl -s -H 'Authorization: AWS4-HMAC-SHA256 Credential=test/20261129/us-east-1/s3/aws4_request, SignedHeaders=host, Signature=x' \
  "http://localhost:4566/$BUCKET/replies/$ID"; echo
echo "--- worker log line"
grep -m1 "replying to $ID" "$LOG" || true
grep "SenderId" "$LOG" | tail -1 || true

kill $DEV; wait $DEV 2>/dev/null || true
trap - EXIT
sleep 1
echo "--- host processes after stopping alchemy dev"
pgrep -fl "dev.ts (api|worker)" | grep -v pgrep || echo "  none"
if [ "${1:-}" != keep ]; then
  echo "--- destroy"
  bun "$CLI" destroy --stage "$STAGE" --yes >destroy.log 2>&1 && echo "destroyed" || { tail -20 destroy.log; exit 1; }
fi
