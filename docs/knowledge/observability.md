# Observability

How an operator follows one user message through the system: a trace of the api's request and one
of the worker's reply, with the logs inside each. The words: a *trace* is the tree of spans of one
request; a *span* is one timed operation in it.

## What a trace shows

The api's `POST` is the trace's root. Under it come the services' `Effect.fn('<Service>.<method>')`
spans, `sql.transaction` and each statement with `db.query.text`, then `QueueSender.send`. The
worker's handling is a trace of its own: under `make preview` and a deploy, Alchemy's
`process <queue>` span over the queue's handler (`<Event>Handler.handle`); under `make dev`,
the `<Event>Handler.handle` spans are the trace's roots. A reply's handler holds
`ChatHandler.replyToMessage`, which both reply events' handlers call. Under a handler come its SQL and
`LanguageModel.generateText` (a reply) or `LanguageModel.generateObject` (a title) with `gen_ai.*`
attributes (model, response id, tokens). A failure is a span event `exception` with its type,
message and stack. The api logs one line per response, `Sent HTTP response`; the apps send no
metrics of their own.

## Where to look

Under `make dev` the processes log to its terminal, which Alchemy's `Command.Dev` mirrors their
output to; the web logs Vite's lines and no line per response, which `HtmlServerVite` turns off.
Under `make preview` the Lambdas log to floci's CloudWatch Logs, a group per Lambda:
`/aws/lambda/<function>`, the api's and the web's `/aws/lambda/web/<function>`. No exporter is
wired, so the spans reach no backend.

## How it is wired

- No module, service or repository holds telemetry code, and there is no telemetry workspace: the
  Lambdas and the processes' entries in `runtime/` own where telemetry goes.
- The trace stops at SQS: a message carries its body alone, no `traceparent`, as nothing reads
  one, so the api's request and the worker's handling are two traces.

## On AWS

Nothing sends the logs or the traces to CloudWatch yet; the deploy is the roadmap's
`aws-deployment`.
