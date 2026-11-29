#!/bin/sh
# Finds one message's trace and its logs in local CloudWatch: posts a message through the tree's
# api, then asks floci's X-Ray for the request's trace and CloudWatch Logs for the lines logged in
# it. Run from the tree's root while `make dev` runs; exits 1 when either is missing.
set -eu
n=$(sed -n 's/^WORKTREE_N=//p' .env)
api=http://localhost:$((3000 + 10 * n))
# The tree's real folder, as the Makefile's $(CURDIR) names it from a symlink too.
tree=$(pwd -P)
group=/app-template/dev_${USER}_${tree##*/}
floci=http://localhost:4566
# floci checks no signature, only the service a credential scope names.
signed() { printf 'Authorization: AWS4-HMAC-SHA256 Credential=test/20261129/us-east-1/%s/aws4_request, SignedHeaders=host, Signature=x' "$1"; }
xray=$(signed xray)
logs=$(signed logs)
json() { python3 -c "import json, sys; d = json.load(sys.stdin); $1"; }

jar=$(mktemp)
trap 'rm -f "$jar"' EXIT
start=$(date +%s)
curl -sf -c "$jar" -X POST "$api/identity" > /dev/null
chat=$(curl -sf -b "$jar" -X POST "$api/chats" | json 'print(d["id"])')
curl -sf -b "$jar" -X POST -H 'Content-Type: application/json' -d '{"text":"find my trace"}' \
  -o /dev/null -w "POST /chats/$chat/messages: %{http_code}\n" "$api/chats/$chat/messages"

# The exporters send every 5 s, so the trace takes a few seconds to arrive.
trace=''
for _ in 1 2 3 4 5 6 7 8 9 10; do
  sleep 2
  now=$(date +%s)
  trace=$(curl -s -X POST "$floci/TraceSummaries" -H 'Content-Type: application/json' -H "$xray" \
    -d "{\"TimeRangeType\":\"Event\",\"StartTime\":$((start - 1)),\"EndTime\":$((now + 1))}" |
    json 'print(next((t["Id"] for t in d["TraceSummaries"] if t.get("Http", {}).get("HttpStatus") == 202), ""))')
  [ -z "$trace" ] || break
done
[ -n "$trace" ] || { echo "no trace of the message in X-Ray since $start"; exit 1; }
curl -s -X POST "$floci/Traces" -H 'Content-Type: application/json' -H "$xray" \
  -d "{\"TraceIds\":[\"$trace\"]}" |
  json 'print("X-Ray trace", d["Traces"][0]["Id"] + ":", ", ".join(sorted({json.loads(s["Document"])["name"] for s in d["Traces"][0]["Segments"]})))'

# A log record carries the trace id without X-Ray's dashes.
id=$(printf '%s' "$trace" | sed 's/^1-//; s/-//')
lines=$(curl -s -X POST "$floci/" -H 'Content-Type: application/x-amz-json-1.1' \
  -H 'X-Amz-Target: Logs_20140328.FilterLogEvents' -H "$logs" \
  -d "{\"logGroupName\":\"$group\",\"filterPattern\":\"\\\"$id\\\"\"}" |
  json 'print("\n".join(json.loads(e["message"])["body"] for e in d.get("events", [])))')
[ -n "$lines" ] || { echo "no log line of trace $id in $group"; exit 1; }
echo "CloudWatch Logs $group, trace $id:"
printf '%s\n' "$lines" | sed 's/^/  /'
