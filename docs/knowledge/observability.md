# Observability

How an operator follows one user message through the system: a trace of the api's request and one
of the worker's reply, with the logs inside each. The words: a *trace* is the tree of spans of one
request; a *span* is one timed operation in it.

## What a trace shows

The api's `POST` is the trace's root. Under it come the services' spans, each named
`<Service>.<method>`, and each statement with `db.query.text`, an ask's writes under one
`sql.transaction`, then `MessageQueue.send`. The worker's handling is a trace of its own: Alchemy's
`process <queue>` span over the queue's handler (`<Message>Handler.handle`, a reply's
`ReplyToMessageHandler.handle`, of both reply events) on a Lambda, the handler's own span in a
process. Under a handler come its SQL and `LanguageModel.generateText` (a reply) or
`LanguageModel.generateObject` (a title) with `gen_ai.*` attributes (model, response id, tokens). A
failure is a span event `exception` with its type, message and stack. The api logs one line per
response, `Sent HTTP response`; the apps send no metrics of their own.

## Where to look

A process logs to the terminal of `make app-start` (or its own, by hand). Under `make app-start`
Alchemy strips the time, the level and the fiber off each line the api's and the workers' processes
log and prints it as its own `INFO`, so a failure is found by its message (`queue message failed`,
`reply failed`), not by its level. The Lambdas log to CloudWatch Logs, a group per Lambda
(`/aws/lambda/<function name>`), on a deploy and under `MODE=stack`, where floci keeps them and the
terminal shows none; the web logs Vite's lines to the terminal and no line per response, which
`HtmlServerVite` turns off. No exporter is wired, so the spans reach no backend.

## How it is wired

- No module, service or repository holds telemetry code, and there is no telemetry workspace: the
  Lambdas' entries in `runtime/` own where telemetry goes.
- The trace stops at SQS: a message carries its body alone, no `traceparent`, as nothing reads
  one, so the api's request and the worker's handling are two traces.

## On AWS

Nothing sends the logs or the traces to CloudWatch yet; the deploy is the roadmap's
`aws-deployment`.
