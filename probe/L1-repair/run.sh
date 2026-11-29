#!/usr/bin/env bash
# L1 floci repair: `alchemy drift --repair` on a local stage after `docker restart alchemy-floci`.
# The stack is L1 question 6's (probe/L1-6: three queues with dead-letter queues, a bucket, RDS
# Postgres 18 with the repo's migrations through the `migrations` prop).
#   1. plain `alchemy dev` deploys a new stage, stopped once its result line shows; check.ts proves it
#   2. on that healthy stage: `alchemy drift` three times, then `alchemy drift --repair` three times
#   3. docker restart alchemy-floci; what floci still holds
#   4. `alchemy drift` (no repair), then `alchemy drift --repair`; the names before and after;
#      check.ts on the state alone (SQS send/receive, S3 put/get, SQL with the tables)
#   5. plain `alchemy dev` on the repaired stage; check.ts on its outputs
#   6. destroy
# Restarts the shared alchemy-floci: every other tree's floci state goes with it.
# Usage: probe/L1-repair/run.sh          (about 2 min)
set -euo pipefail
cd "$(dirname "$0")"
export ALCHEMY_FLOCI_IMAGE=ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm
export L16_MIGRATE=prop # the RDS migrations prop, as L1 questions 6 and 7
CLI=$PWD/../L1-6/node_modules/alchemy/bin/cli.js
# The stack file stays in probe/L1-6; the state lands here, anchored at the cwd
# (alchemy/src/State/LocalState.ts:34), so every command passes --config.
STACK=../L1-6/alchemy.run.ts
STAGE=${STAGE:-probe-l1r-$(date +%s)}
mkdir -p logs
now() { python3 -c 'import time; print(time.time())'; }
since() { python3 -c "print(f'{$(now) - $1:.2f}')"; }
# limit <seconds> <command…>: the command, killed after that many seconds (macOS has no timeout)
limit() { perl -e 'alarm shift; exec @ARGV' "$@"; }

# stop <pid>: Ctrl+C to `alchemy dev` and its children, then a kill if it lingers
stop() {
  pkill -INT -P "$1" 2>/dev/null || true; kill -INT "$1" 2>/dev/null || true
  for _ in $(seq 1 50); do kill -0 "$1" 2>/dev/null || break; sleep 0.2; done
  pkill -P "$1" 2>/dev/null || true; kill "$1" 2>/dev/null || true
  wait "$1" 2>/dev/null || true
}

# dev <log>: plain `alchemy dev` (no ALCHEMY_DEV_ONCE). It never exits on its own, and a failed
# apply keeps it alive (alchemy/src/Cli/exec.ts:97-101), so it is stopped on its result line or
# on "run failed" / "apply failed" in the log, never waited for.
dev() {
  local log=logs/$1.log t0 pid
  t0=$(now)
  bun "$CLI" dev --config "$STACK" --stage "$STAGE" </dev/null >"$log" 2>&1 &
  pid=$!
  until grep -qE 'INFO: (Done|Failed): |alchemy dev: (run|apply) (failed|was interrupted)' "$log"; do
    kill -0 "$pid" 2>/dev/null || { echo "alchemy dev exited early: see $log"; return 1; }
    [ "$(python3 -c "print(int($(now) - $t0 > 180))")" = 1 ] && { echo "no result in 180 s: see $log"; stop "$pid"; return 1; }
    sleep 0.2
  done
  local wall; wall=$(since "$t0")
  sleep 1 # the stack outputs print right after the result line
  stop "$pid"
  echo "$(grep -oE '(Done|Failed): .*|alchemy dev: (run|apply) (failed|was interrupted)' "$log" | head -1); wall $wall s"
}

# drift <log> [flags…]: one `alchemy drift` on the stage; prints its wall time and exit code
drift() {
  local log=logs/$1.log t0 code=0; shift
  t0=$(now)
  limit 180 bun "$CLI" drift --config "$STACK" --stage "$STAGE" "$@" </dev/null >"$log" 2>&1 || code=$?
  echo "$(since "$t0") s, exit $code"
}

auth() { echo "AWS4-HMAC-SHA256 Credential=test/20261129/us-east-1/$1/aws4_request, SignedHeaders=host, Signature=x"; }
# inventory: what floci holds for this stage, read on its own APIs, and the RDS containers
inventory() {
  local queues buckets rds
  queues=$(curl -s -X POST localhost:4566 -H 'X-Amz-Target: AmazonSQS.ListQueues' \
    -H 'Content-Type: application/x-amz-json-1.0' -H "Authorization: $(auth sqs)" -d '{}' |
    grep -oE "ProbeL16-[A-Za-z]+-$STAGE-[a-z0-9]+" | sort -u | grep -c . || true)
  buckets=$(curl -s localhost:4566/ -H "Authorization: $(auth s3)" |
    grep -oE "probel16-attachments-$STAGE-[a-z0-9]+" | sort -u | grep -c . || true)
  rds=$(curl -s -X POST localhost:4566 -H 'Content-Type: application/x-www-form-urlencoded' \
    -H "Authorization: $(auth rds)" -d 'Action=DescribeDBInstances&Version=2014-10-31' |
    grep -oE "<DBInstanceIdentifier>[^<]*$STAGE[^<]*<" | sort -u | grep -c . || true)
  echo "floci holds: queues $queues · buckets $buckets · rds $rds · rds containers: $(docker ps -a --filter name=floci-aws-rds --format '{{.Names}}' | grep -c . || true)"
}
# rows <log>: what drift said of each resource
rows() { grep -E '\] (INFO|ERROR|WARN): \[[A-Za-z]+\] ' "logs/$1.log" | sed -E 's/^\[[^]]*\] (INFO|ERROR|WARN): /  /' | sort | uniq -c | sed 's/^ */  /'; }

echo "--- 1. plain alchemy dev on a new stage $STAGE"
echo "dev cold: $(dev dev-cold)"
bun ../L1-6/check.ts logs/dev-cold.log | sed 's/^/  /'
python3 names.py "$STAGE" >logs/names-before.txt
inventory

echo "--- 2. on the healthy stage: drift three times, drift --repair three times"
for i in 1 2 3; do echo "drift          #$i: $(drift "healthy-drift-$i")"; done
for i in 1 2 3; do echo "drift --repair #$i: $(drift "healthy-repair-$i" --repair)"; done
grep -E 'Drift|drift|noop|unchanged|No changes|Nothing' logs/healthy-drift-1.log | sed -E 's/^\[[^]]*\] [A-Z]+: //' | head -5 | sed 's/^/  last lines: /'

echo "--- 3. docker restart alchemy-floci"
t0=$(now)
docker restart alchemy-floci >/dev/null
until curl -sf localhost:4566/_floci/health >/dev/null; do sleep 0.2; done
echo "healthy again after $(since "$t0") s"
inventory

echo "--- 4. drift, then drift --repair"
echo "drift (no repair): $(drift lost-drift)"
rows lost-drift
echo "drift --repair: $(drift lost-repair --repair)"
rows lost-repair
grep -oE '(Done|Failed): .*' logs/lost-repair.log | sed 's/^/  /' || true
inventory
python3 names.py "$STAGE" >logs/names-after.txt
if diff -q logs/names-before.txt logs/names-after.txt >/dev/null; then echo "names in state: the same before and after (logs/names-*.txt)"; else echo "names in state changed:"; diff logs/names-before.txt logs/names-after.txt | sed 's/^/  /'; fi
echo "check on the state alone, before any deploy:"
python3 names.py "$STAGE" >logs/state-after-repair.log
bun ../L1-6/check.ts logs/state-after-repair.log 2>&1 | sed 's/^/  /' || true
echo "drift again after the repair: $(drift after-repair-drift)"

echo "--- 5. plain alchemy dev on the repaired stage"
echo "dev: $(dev dev-after-repair)"
grep -E '\] INFO: \[[A-Za-z]+\] (noop|updated|created|fail)' logs/dev-after-repair.log | sed -E 's/^\[[^]]*\] INFO: /  /' | sort | uniq -c | sed 's/^ */  /' || true
bun ../L1-6/check.ts logs/dev-after-repair.log 2>&1 | sed 's/^/  /' || true

echo "--- 6. destroy"
limit 120 bun "$CLI" destroy --config "$STACK" --yes --stage "$STAGE" </dev/null >logs/destroy.log 2>&1 || true
grep -oE '(Done|Failed): .*' logs/destroy.log || tail -5 logs/destroy.log
inventory
