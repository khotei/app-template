---
paths:
  - "application/**"
  - "apps/**"
---

# Handlers

### handler-calls-one-thing
- **Subject:** what a handler does.
- **Requirement:** it decodes the input, calls one domain service method or one use case, before it
  at most the read of the record it acts in for the user (`<Model>Service.getOne` with the owner);
  an api one returns the model (`Effect.map((order) => buildApiOrder(order))` where the wire adds a
  field) and fails with the domain's errors as they are, a module's error by its reasons
  ([error-classes.md](../effect/error-classes.md#module-error-with-reasons)). It composes nothing
  else, holds no rule and imports no repository or data layer, which a service's `layer` provides
  ([effect/layers.md](../effect/layers.md)).
- **Purpose:** a handler adds only its transport: a status, a cookie, the shape on the wire.

### message-handled-once
- **Subject:** the handling of a queue message.
- **Requirement:** once, unretried, each handler safe to run twice
  ([why](../../../docs/knowledge/aws.md#queues)). The worker's `<Verb><Model>Service` ends its
  work on any outcome but success, an interrupt included, and work a dead handling left started.
  Each handler ends its work in one tail: what it skips and logs.
- **Purpose:** no failure or interrupt leaves work started for the next delivery, and a job's end
  is its transport's policy, as a status is the api's
  ([decision](../../../docs/knowledge/decisions.md#the-chats-jobs-in-their-services)).

### handler-span
- **Subject:** the form and span of a handler.
- **Requirement:** `Effect.fn('<Group>Handler.<endpoint|job>' | '<Event>Handler.handle')`; an api
  handler of a constant has no span; an effectful group or router builder is `Effect.fnUntraced`
  ([why](../effect/functions.md#effectful-function-follows-llms)).
- **Purpose:** a trace names each handler by its group and endpoint, and a builder that runs once
  at start is no tracing boundary.
