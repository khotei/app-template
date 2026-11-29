#!/usr/bin/env bash
# L1 question 6: deploy and destroy of a resources-only stack (three queues with dead-letter
# queues and receiveMessageWaitTime 20, a bucket, RDS Postgres 18 with the repo's migrations),
# timed cold (a new stage), warm (no change) and after destroy, in each migration variant:
#   prop   the RDS `migrations` prop          (aws/src/RDS/DBInstance.ts:325)
#   action our drizzle migrator as an Alchemy.Action (DbMigration.apply, as `make migrate`)
#   none   no schema: the baseline
# Each deploy is proven by check.ts (SQS send/receive, S3 put/get, a SQL query).
# Usage: probe/L1-6/run.sh [rounds] [variants…]     (default: 3 prop action none)
set -euo pipefail
cd "$(dirname "$0")"
export ALCHEMY_FLOCI_IMAGE=ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm
CLI=./node_modules/alchemy/bin/cli.js
ROUNDS=${1:-3}; shift || true
VARIANTS=${*:-prop action none}
mkdir -p logs
OUT=${OUT:-results.tsv}   # the measured table; a check run can write elsewhere
printf 'variant\tround\tphase\twall_s\tapply\tdb\tmigrate\n' >"$OUT"
now() { python3 -c 'import time; print(time.time())'; }

# phase variant round stage command…: runs it, times it, records the engine's own numbers.
phase() {
  local name=$1 variant=$2 round=$3 stage=$4; shift 4
  local log="logs/$variant-$round-$name.log" t0 wall
  t0=$(now)
  L16_MIGRATE=$variant "$@" --stage "$stage" >"$log" 2>&1 || { echo "$name failed"; tail -30 "$log"; exit 1; }
  wall=$(python3 -c "print(f'{$(now) - $t0:.2f}')")
  local apply db migrate
  apply=$(grep -oE 'Done: [^(]*\([^)]+\)' "$log" | grep -oE '\([^)]+\)' | tr -d '()' || true)
  db=$(grep -oE '\[Db\] (created|deleted) \(local\) \([^)]+\)' "$log" | grep -oE '\([0-9.]+m?s\)' | tr -d '()' || true)
  migrate=$(grep -oE '\[Probe.Migrate\] ran \([^)]+\)' "$log" | grep -oE '\([^)]+\)' | tr -d '()' || true)
  printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$variant" "$round" "$name" "$wall" "${apply:--}" "${db:--}" "${migrate:--}" >>"$OUT"
  echo "$variant r$round $name: ${wall} s (apply ${apply:--}, Db ${db:--}, migrate ${migrate:--})"
}
deploy() { phase "$1" "$2" "$3" "$4" env ALCHEMY_DEV_ONCE=1 bun "$CLI" dev; }
destroy() { phase "$1" "$2" "$3" "$4" bun "$CLI" destroy --yes; }

for variant in $VARIANTS; do
  for round in $(seq 1 "$ROUNDS"); do
    stage="probe-l16-$variant-$round-$(date +%s)"
    deploy cold "$variant" "$round" "$stage"
    [ "$variant" = none ] || bun check.ts "logs/$variant-$round-cold.log" | sed 's/^/    /'
    deploy warm "$variant" "$round" "$stage"
    destroy destroy "$variant" "$round" "$stage"
    deploy after-destroy "$variant" "$round" "$stage"
    bun check.ts "logs/$variant-$round-after-destroy.log" | sed 's/^/    /'
    destroy destroy-2 "$variant" "$round" "$stage"
  done
done
echo "--- RDS containers left: $(docker ps -a --format '{{.Names}}' | grep -c '^floci-aws-rds' || true)"
echo "--- summary: min / median / max wall seconds over $ROUNDS rounds"
python3 - "$OUT" <<'PY'
import csv, statistics, sys
rows = list(csv.DictReader(open(sys.argv[1]), delimiter='\t'))
for variant in dict.fromkeys(r['variant'] for r in rows):
    for phase in ('cold', 'warm', 'destroy', 'after-destroy', 'destroy-2'):
        walls = sorted(float(r['wall_s']) for r in rows if r['variant'] == variant and r['phase'] == phase)
        dbs = [r['db'] for r in rows if r['variant'] == variant and r['phase'] == phase]
        mig = [r['migrate'] for r in rows if r['variant'] == variant and r['phase'] == phase and r['migrate'] != '-']
        print(f"{variant:6} {phase:13} {walls[0]:5.2f} / {statistics.median(walls):5.2f} / {walls[-1]:5.2f}  Db {','.join(dbs)}" + (f"  migrate {','.join(mig)}" if mig else ''))
PY
