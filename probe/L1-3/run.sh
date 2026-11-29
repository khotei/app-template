#!/usr/bin/env bash
# L1 question 3: an api ECS Service on oven/bun:1 (by digest, bridge mode) behind its ALB,
# and a worker ECS Service with no fetch draining a queue, all in floci under `alchemy dev`.
# Usage: probe/L1-3/run.sh [keep]   (keep: leave the stack up, skip destroy)
set -euo pipefail
cd "$(dirname "$0")"
export ALCHEMY_FLOCI_IMAGE=ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm
STAGE=probe-l13
LOG=dev.log
CLI=./node_modules/alchemy/bin/cli.js

bun "$CLI" dev --stage "$STAGE" >"$LOG" 2>&1 &
DEV=$!
trap 'kill $DEV 2>/dev/null || true' EXIT
start=$(date +%s)
until URL=$(grep -oE "^  url: 'http[^']+" "$LOG" | head -1 | grep -oE "http[^']+"); do
  kill -0 $DEV 2>/dev/null || { echo "alchemy dev exited"; tail -40 "$LOG"; exit 1; }
  [ $(( $(date +%s) - start )) -gt 900 ] && { echo "no url after 900 s"; tail -40 "$LOG"; exit 1; }
  sleep 2
done
echo "deployed in $(( $(date +%s) - start )) s; api url: $URL"

echo "--- GET $URL/health (through the ALB)"
until curl -sf "$URL/health"; do sleep 2; done; echo

echo "--- POST $URL/enqueue (api -> SQS.SendMessage binding)"
ID=$(curl -sf -X POST "$URL/enqueue?text=probe-$(date +%s)" | tee /dev/stderr | grep -oE '"messageId":"[^"]+"' | cut -d'"' -f4)
echo

echo "--- GET $URL/drained/$ID (worker drained it into S3, api reads it back)"
t0=$(date +%s)
until curl -sf "$URL/drained/$ID"; do sleep 1; done
echo; echo "drained after $(( $(date +%s) - t0 )) s"

QUEUE=$(grep -oE "queueUrl: '[^']+" "$LOG" | head -1 | grep -oE "http.*" | sed 's#https://#http://#')
echo "--- the queue after the drain (SQS GetQueueAttributes on floci)"
curl -s -H 'X-Amz-Target: AmazonSQS.GetQueueAttributes' -H 'Content-Type: application/x-amz-json-1.0' \
  -H 'Authorization: AWS4-HMAC-SHA256 Credential=test/20261129/us-east-1/sqs/aws4_request, SignedHeaders=host, Signature=x' \
  -d "{\"QueueUrl\":\"$QUEUE\",\"AttributeNames\":[\"ApproximateNumberOfMessages\",\"ApproximateNumberOfMessagesNotVisible\",\"ReceiveMessageWaitTimeSeconds\"]}" \
  http://localhost:4566/; echo
echo "--- task containers floci runs"
for c in $(docker ps --filter name=floci-aws-ecs- --format '{{.Names}}'); do
  docker inspect -f '{{.Name}} network={{.HostConfig.NetworkMode}} ports={{json .NetworkSettings.Ports}}' "$c"
done
grep -h '^FROM' .alchemy/tmp/*-image/Dockerfile
echo "--- worker log line"
for c in $(docker ps --filter name=floci-aws-ecs- --format '{{.Names}}'); do
  docker logs "$c" 2>&1 | grep -m1 "drained $ID" && echo "  (container $c)"
done

kill $DEV; wait $DEV 2>/dev/null || true
trap - EXIT
if [ "${1:-}" != keep ]; then
  echo "--- destroy"
  bun "$CLI" destroy --stage "$STAGE" --yes >destroy.log 2>&1 && echo "destroyed" || { tail -20 destroy.log; exit 1; }
fi
