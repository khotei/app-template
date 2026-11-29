#!/usr/bin/env bash
# Control run: the same collector without the trace-id rewrite (collector-no-transform.yaml), on port 4339.
# A span sent with Effect's random trace id is not stored by floci; its log still reaches CloudWatch Logs.
cd "$(dirname "$0")"
aws() { docker run --rm -e AWS_ACCESS_KEY_ID=test -e AWS_SECRET_ACCESS_KEY=test -e AWS_PAGER= amazon/aws-cli --endpoint-url http://host.docker.internal:4566 --region us-east-1 "$@"; }
docker rm -f l1p5-raw >/dev/null 2>&1
docker run -d --name l1p5-raw -e AWS_ACCESS_KEY_ID=test -e AWS_SECRET_ACCESS_KEY=test -p 4339:4318 \
  -v "$PWD/collector-no-transform.yaml:/etc/otelcol/collector.yaml:ro" otel/opentelemetry-collector-contrib:0.166.0 --config=/etc/otelcol/collector.yaml >/dev/null
sleep 3
TOKEN=raw-$(date +%s)
J=$(OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4339 OTEL_TRACES_EXPORTER=otlp OTEL_LOGS_EXPORTER=otlp OTEL_METRICS_EXPORTER=otlp bun send.ts $TOKEN 2>&1 | grep '"token"')
echo "$J"; XID=$(echo "$J" | python3 -c 'import sys,json;print(json.load(sys.stdin)["xrayTraceId"])')
sleep 5
echo "--- BatchGetTraces $XID"; aws xray batch-get-traces --trace-ids "$XID" --query '{found:length(Traces),unprocessed:UnprocessedTraceIds}' --output json
echo "--- FilterLogEvents $TOKEN"; aws logs filter-log-events --log-group-name /app-template/probe-l15/raw --filter-pattern "\"$TOKEN\"" --query 'length(events)'
docker rm -f l1p5-raw >/dev/null
