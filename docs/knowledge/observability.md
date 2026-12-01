# Observability

How an operator follows one user message through the system: a trace of the api's request and one
of the worker's reply, with the logs inside each. The words: a *trace* is the tree of spans of one
request; a *span* is one timed operation in it.

## What a trace shows

The api's `POST` is the trace's root. Under it come the services' `Effect.fn('<Service>.<method>')`
spans, `sql.transaction` and each statement with `db.query.text`, then `QueueSender.send`. The
worker's handling is a trace of its own, Alchemy's `process <queue>` span over each handler of
the queue (`ChatHandler.<work>`), its SQL and `LanguageModel.generateText` (a reply) or
`LanguageModel.generateObject` (a title) with `gen_ai.*` attributes (model, response id, tokens).
A failure is a span event `exception` with its type, message and stack. The api logs one line per
response, `Sent HTTP response`, and every log line carries `trace_id` and `span_id`; the apps send
no metrics of their own.

Alchemy's receive loop traces each long-poll and each delete of every queue, so X-Ray holds those
traces beside the users' (`AWS.SQS.ReceiveMessage…`, `AWS.SQS.DeleteMessageBatch…`); a message's
handling is the trace whose root is `process <queue>`, its logs carrying the event's ids.

## Where to look

Locally the traces and logs land in floci's X-Ray and CloudWatch Logs, the log group
`/app-template/<stage>`, as on AWS. `make dev` runs two containers of the tree's
(`deployment/telemetry/`): the OTel collector, on the tree's OTLP port, which turns the processes'
OTLP into X-Ray and CloudWatch Logs calls to floci, and floci-ui 0.8.0, floci's console on `3003 +
10N` ([tooling.md › Worktrees](tooling.md#worktrees)), whose X-Ray page lists the traces.
`deployment/telemetry/find-trace.sh`, run from the tree's root while `make dev` runs, posts a
message and prints its trace's segments and its log lines, by the trace's id. X-Ray takes a trace id
only when its first 4 bytes are an epoch second of the last 30 days, so the collector rewrites each
span's and log's id from its time, rounded to the hour, and a span and the logs inside it keep one
id.

## How it is wired

- Each process's runtime in `deployment/` ends with `layerTelemetry(<service>)`, Alchemy's
  `Telemetry.layerOtlp` to the tree's collector; Alchemy binds the destination at the deploy and
  the bootstrap exports from it. No module, service or repository holds telemetry code, and there
  is no telemetry workspace.
- The trace stops at SQS: a message carries its body alone, no `traceparent`, as no collector
  of the native AWS move reads one, so the api's request and the worker's handling are two traces.

## On AWS

The collector runs beside each process, as a sidecar of its ECS task, with the same config and the
AWS exporters' real endpoints; the code does not change. The deploy is the roadmap's
`aws-deployment`.
