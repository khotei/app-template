#!/usr/bin/env bash
# L1 question 7: two worktrees' stages on the one floci, port 5432, and `docker restart
# alchemy-floci` with the shortest recovery. tree-a and tree-b stand for two worktrees: each
# deploys the one stack (stack.ts) from its own folder, so each has its own .alchemy/state.
#   1. both stages deploy at once (cold), then both are checked at once (check.ts)
#   2. who answers on 5432: a plain connection, TLS by name (check.ts), the app's driver (effect-pg.ts)
#   3. docker restart alchemy-floci: what floci and each stage still hold
#   4. recovery, both trees at once: tree-a `destroy` then deploy, tree-b drops its stage's state
#      then deploys; timed from the restart until both checks pass
#   5. a second restart: the in-place redeploys (plain, --force) and why they do not recover
#   6. destroy both
# Restarts the shared alchemy-floci twice: every other tree's floci state goes with it.
# Usage: probe/L1-7/run.sh
set -euo pipefail
cd "$(dirname "$0")"
export ALCHEMY_FLOCI_IMAGE=ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm
export L16_MIGRATE=prop # the RDS migrations prop, as L1 question 6
CLI=$PWD/node_modules/alchemy/bin/cli.js
mkdir -p logs
now() { python3 -c 'import time; print(time.time())'; }
since() { python3 -c "print(f'{$(now) - $1:.1f}')"; }
stage() { echo "test_${USER}_$1"; }

# deploy <tree> <log> [flags…]: one single-pass `alchemy dev` (alchemy/src/Cli/exec.ts:65-69).
# A failed run does not exit under ALCHEMY_DEV_ONCE (it waits for a file change), so the run is
# stopped once it prints its result line.
deploy() {
  local tree=$1 log=logs/$2.log; shift 2
  (cd "tree-$tree" && ALCHEMY_DEV_ONCE=1 exec bun "$CLI" dev --stage "$(stage "$tree")" "$@") >"$log" 2>&1 &
  local pid=$!
  until grep -qE '^\[[^]]*\] INFO: (Done|Failed): ' "$log" || ! kill -0 "$pid" 2>/dev/null; do sleep 0.2; done
  sleep 1
  if kill -0 "$pid" 2>/dev/null; then pkill -P "$pid" || true; kill "$pid" || true; fi
  wait "$pid" 2>/dev/null || true
  grep -oE '(Done|Failed): .*' "$log" || echo "no result line: see $log"
}
destroy() { (cd "tree-$1" && bun "$CLI" destroy --yes --stage "$(stage "$1")") >"logs/$2.log" 2>&1; grep -oE '(Done|Failed): .*' "logs/$2.log"; }
check_both() { (bun check.ts a tree-a & bun check.ts b tree-b & wait) | sort -s -k1,1 | cut -c1-170; }
restart_floci() {
  local t0; t0=$(now)
  docker restart alchemy-floci >/dev/null
  until curl -sf localhost:4566/_floci/health >/dev/null; do sleep 0.2; done
  echo "docker restart alchemy-floci: healthy again after $(since "$t0") s"
}

echo "--- 1. two stages deploy at once (cold)"
for tree in a b; do (t0=$(now); r=$(deploy "$tree" "deploy-$tree"); echo "$(stage "$tree"): $r, wall $(since "$t0") s") & done; wait
check_both
bun inventory.ts

echo "--- 2. port 5432 on the host, and who answers on it"
docker port alchemy-floci 5432/tcp | sed 's/^/alchemy-floci publishes 5432 on /'
docker ps --filter name=floci-aws-rds --format '{{.Names}} ports={{.Ports}}'
host=$(python3 -c "import json,glob; print(json.load(open(glob.glob('tree-a/.alchemy/state/ProbeL17/*/Db.json')[0]))['attr']['endpointAddress'])")
echo "plain connection to $(echo "$host" | cut -d. -f1):"
bun -e "import pg from 'pg'; const c = new pg.Client({host:'$host',port:5432,database:'app',user:'app_admin',password:'probe-l17-password'}); c.connect().then(()=>console.log('  connected'),(e)=>console.log('  '+e.message))"
bun effect-pg.ts tree-a tree-b | sed 's/^/@effect\/sql-pg /'

echo "--- 3. restart"
t_restart=$(now)
restart_floci
bun inventory.ts
check_both

echo "--- 4. recovery, both trees at once"
(t0=$(now); r1=$(destroy a recover-a-destroy); r2=$(deploy a recover-a-deploy); echo "$(stage a): destroy $r1; deploy $r2; wall $(since "$t0") s") &
(t0=$(now); rm -rf "tree-b/.alchemy/state/ProbeL17/$(stage b)"; r=$(deploy b recover-b-deploy); echo "$(stage b): state dropped; deploy $r; wall $(since "$t0") s") &
wait
check_both
echo "from the restart until both stages are back: $(since "$t_restart") s"
bun inventory.ts

echo "--- 5. a second restart, then the in-place redeploys"
restart_floci
echo "$(stage a) plain redeploy: $(deploy a inplace-a-plain)"
grep -E '\] (noop|fail)' logs/inplace-a-plain.log | sed -E 's/^\[[^]]*\] (INFO|ERROR): /  /' | sort | uniq -c | sed 's/^ */  /' | head -8
echo "$(stage b) redeploy --force: $(deploy b inplace-b-force --force)"
grep -E '\] (ERROR|INFO): \[[A-Za-z]+\] fail' logs/inplace-b-force.log | sed -E 's/^\[[^]]*\] ERROR: /  /'
bun inventory.ts

echo "--- 6. destroy both"
for tree in a b; do (echo "$(stage "$tree") destroy: $(destroy "$tree" "destroy-$tree")") & done; wait
bun inventory.ts
