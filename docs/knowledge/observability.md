# Observability

How an operator follows one user message through the system: one trace from the api's request to
the worker's reply, with the logs inside it. The words: a *trace* is the tree of spans of one
request; a *span* is one timed operation in it.

## What a trace shows

The api's `POST` is the trace's root. Under it come the services' `Effect.fn('<Service>.<method>')`
spans, `sql.transaction` and each statement with `db.query.text`, then `QueueSender.send`. The
worker's `process <queue>` span (kind `consumer`, named after OTel's messaging conventions) hangs
under that send, and under it each handler of the queue (`ChatHandler.<work>`), its SQL and
`LanguageModel.generateText` (a reply) or `LanguageModel.generateObject` (a title) with `gen_ai.*`
attributes (model, response id, tokens). A failure is a span event `exception` with its type,
message and stack. The api logs one line per response, `Sent HTTP response`, and every log line
carries `trace_id` and `span_id`; the apps send no metrics of their own.

Alchemy's receive loop traces each long-poll and each delete of every queue, so X-Ray holds those
traces beside the users' (`AWS.SQS.ReceiveMessage…`, `AWS.SQS.DeleteMessageBatch…`); a message's
trace is the one whose root is the api's `POST` answering 202.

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
- The trace crosses SQS in the message: `QueueSender.send` puts its span's W3C `traceparent` into
  the message attributes, and `QueueConsumer.consume` runs each record in a consumer span with
  that parent.
  The process span is a child, not a link: one trace per user message, so its length includes the
  wait in the queue, and each redelivery adds one more `process` subtree.

## On AWS

The collector runs beside each process, as a sidecar of its ECS task, with the same config and the
AWS exporters' real endpoints; the code does not change. The deploy is the roadmap's
`aws-deployment`.
