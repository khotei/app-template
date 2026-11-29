#!/usr/bin/env bash
# Where a cold deploy's Db time goes: from floci's own log, per RDS create in the last
# ${1:-30m}, the seconds from CreateDBInstance to Postgres ready and to the poll that saw it
# available (Alchemy polls every 10 s: aws/src/RDS/DBInstance.ts:1700).
# Usage: probe/L1-6/poll.sh [since]
set -euo pipefail
docker logs -t --since "${1:-30m}" alchemy-floci 2>&1 | python3 -c '
import re, sys
from datetime import datetime
t = lambda line: datetime.fromisoformat(line[:26])
rows = []
for line in sys.stdin:
    if "RDS action: CreateDBInstance" in line: rows.append([t(line), None, []])
    elif rows and rows[-1][1] is None and "[1] LOG:  database system is ready" in line:
        # The Postgres clock inside the relayed line, not the time floci relayed it.
        rows[-1][1] = datetime.fromisoformat(re.search(r"(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d\.\d{3}) UTC \[1\] LOG:  database system is ready", line)[1])
    elif rows and "RDS action: DescribeDBInstances" in line: rows[-1][2].append(t(line))
for create, ready, polls in rows:
    if ready is None: continue
    offsets = " ".join(f"+{(p - create).total_seconds():.1f}" for p in polls[:3])
    print(f"Postgres ready +{(ready - create).total_seconds():.1f} s after CreateDBInstance; DescribeDBInstances polls at {offsets} s")'
