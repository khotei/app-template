---
paths:
  - "application/**"
  - "apps/**"
---

# Handlers

### handler-calls-one-thing
- **Subject:** what a handler does.
- **Requirement:** it decodes the input, calls one method of a service its module's entry
  exports, or one use case; before it at most the `<Actor><Root>Controller`'s `getOne` with the
  owner, the read of the record it acts in for the user; an api one returns the model
  (`Effect.map((order) => buildApiOrder(order))` where the wire adds a field) and fails with the
  domain's errors as they are
  ([error-classes.md](../effect/error-classes.md#errors-flat-and-declared)). It composes nothing
  else, holds no rule and imports no repository or data layer, which a service's `layer` or the
  app's root provides ([effect/layers.md](../effect/layers.md)).
- **Purpose:** a handler adds only its transport: a status, a cookie, the shape on the wire.

### message-handled-once
- **Subject:** the handling of a queue message.
- **Requirement:** once, unretried, each handler safe to run twice
  ([why](../../../docs/knowledge/aws.md#queues)). The service a worker's handler calls
  (a `<Model>Replier`) ends its work on any outcome but success, an interrupt included, and work
  a dead handling left started. Each handler ends its work in one tail: what it skips and logs.
  Its service reads the work's record and writes under the status it read, never a table of
  handled message ids; an outside call whose repeat harms (a charge, a mail) runs after the
  guarded write that claims the work (`pending → charging`); one whose repeat only costs is named
  in the change as paid again per delivery. The tail ends each expected error by its tag
  (`Effect.catchTags`) and lets a defect through, which returns the record; never
  `Effect.catchCause`, `catchDefect`, a catch of every error or `Effect.ignore`.
- **Purpose:** no failure or interrupt leaves work started for the next delivery, and a handling's
  end
  is its transport's policy, as a status is the api's
  ([decision](../../../docs/knowledge/decisions.md#the-chats-work-in-its-services)).

### queue-handlers-in-the-worker
- **Subject:** where a queue message's handler lives and who runs it.
- **Requirement:** in `apps/workers/queues/<module>/`, as `<Message>Handler.handle`, or
  `<Work>Handler.handle` for the messages that ask the same work, over the module's services,
  taken through its entry as a use case takes them; given once to its queue in the worker's one
  chain over the app's list of queues (`<App>Queues.handle(<Message>Queue, (message) =>
  <Message>Handler.handle(message))…`, `<App>QueueRoutes`), whose `.provide(…)` gives the services
  they read, each by its `layer` (`<App>QueueHandlers`), and which tsc refuses with a queue
  unhandled or handled twice.
  Another module's listener of an event runs inside that event's one handler, over its own
  module's service, ended alone in the tail; a failure of either delivers the event to both
  again, so each is safe to run twice. A queue per listener is a decision change, the owner's.
- **Purpose:** a new message touches its module's events and their queues, two files, its handler
  in the one app that runs it, and a line each in the app's list of queues and the worker's
  chain; tsc asks for both
  ([decision](../../../docs/knowledge/decisions.md#events-as-queue-messages)).

### handler-span
- **Subject:** the form and span of a handler.
- **Requirement:** `Effect.fn('<Group>Handler.<endpoint>' | '<Message|Work>Handler.handle')`;
  an api handler of a constant has no span; an effectful group or router builder is
  `Effect.fnUntraced`
  ([why](../effect/functions.md#effectful-function-follows-llms)).
- **Purpose:** a trace names each handler by its group and endpoint, and a builder that runs once
  at start is no tracing boundary.
