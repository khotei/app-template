---
paths:
  - "api/**/*.ts"
  - "domain/**/*.ts"
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "core/**/*.ts"
  - "e2e/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Effect: error classes, their fields, logs and recovery, uninterruptible follow-ups

### wire-error-is-a-schema-tagged-error
- **Subject:** the class of an error.
- **Requirement:** one that reaches the wire is a `Schema.TaggedError` tagged with its class name;
  one that never reaches the wire is a `Data.TaggedError`.
- **Applicability:** errors declared in the codebase with Effect 4; a library's errors stay its
  own. An error a transport only prints as text (a command line's message) is not encoded, so it
  is a `Data.TaggedError`. One a library encodes by a schema it asks for (the `error` of an
  effect/ui query or `Command`) reaches the wire.
- **Purpose:** a wire error is encoded by its schema and served as it is, with the status its
  class carries, and an internal error cannot be encoded by accident.
- **Tier:** strict

### error-carries-what-its-readers-read
- **Subject:** an error class. Its readers are the branches that settle it and the people who read
  its text: an operator, the person who runs the deployed system and reads its logs and records,
  or a user a transport prints it to.
- **Requirement:**
  - It carries the record key of the operation that failed and the fields its readers read (a
    branch that settles it, or its text for an operator or a user), nothing else.
  - Its text is a sentence that names that record key, by a getter on the field its reader reads:
    `message` for an operator, a wire error included
    (`` override get message() { return `no invoice ${this.id}` } ``), or the field of its own
    that a transport prints to a user (a command line's user message).
  - An error that re-types an outside client's failure carries the client's report: its text as
    `message`, or its error as `cause`.
- **Applicability:** errors declared in the codebase with Effect 4.
  - An operation that acts on no one record has no record key; its error's text names what
    failed.
  - A refusal sent back to the caller whose own identity is the record key may leave that key
    out of its fields and its text: the caller holds it.
  - A refusal of a request whose fields list what was refused (its issues) needs no text.
  - Which key a failure for an absent record carries, and whether it carries one, is outside
    this rule; its text names the key it carries, else what failed.
- **Purpose:** every log and record of the error says what failed and for which record, so the line
  that logs it needs no text of its own; a getter is never encoded, so the wire carries the
  fields alone; a field no reader reads is one more thing to keep in step. An outside client's
  report dropped when its failure is re-typed is lost for good: it is the only evidence of what
  failed outside.
- **Tier:** strict: an error that re-types an outside client's failure keeps the client's report
  as text or `cause` (the only evidence of that failure); form: the record key and the other
  fields, the text's wording and its getter.

### log-recover-annotate-apart
- **Subject:** the logging, recovery and annotation of failures in an Effect flow.
- **Requirement:**
  - A failure the flow passes on is logged, if at all, by a tap (`Effect.tapError`,
    `Effect.tapCauseIf`) that passes it as the line's `Cause`; a tap settles nothing.
  - Recovery is a `catch*`. A catch that settles a failure into an outcome no caller receives as
    its answer (a delivery's end, a skipped step) logs each outcome in its own case, at that
    outcome's level, with a text that names the work and its outcome alone, never what went
    wrong, which the error's own text says:
    `Effect.catchTags({ OrderShippedError: (error) =>
    Effect.logInfo('shipment skipped', Cause.fail(error)) })`.
  - A delivery handler's tail ends each expected error by its tag (`Effect.catchTags`) and lets all
    else through: never `Effect.catchCause`, `Effect.catchDefect` or `Effect.ignoreCause`, which
    settle a defect, nor a catch of every error or `Effect.ignore`, which settle an error the tail
    does not name.
  - The ids every line of a flow shares are annotated once, at its end (`Effect.annotateLogs`); a
    value only one line names is annotated on that line.
- **Applicability:** Effect 4 flows.
  - Outside a delivery handler's tail, a failure no one waits on may end by `Effect.ignore`: with
    `{ log, message }`, as any catch whose outcome no caller receives logs; bare only where a
    loop repeats the step that failed.
  - The transport's own consumer, which runs a handler on each delivery and returns a failed one
    for redelivery, is no delivery handler.
  - A catch that turns a failure into an answer its caller receives (an absence into an empty
    value, an unknown caller into a new record, a refused send into the record's failed status),
    wherever it sits in the flow, is asked for no line.
  - A failure the code that passed it on already logged still gets the outcome's line of a catch
    that drops it; that line names the outcome alone.
  - An interrupt from outside skips every catch and tap of an interruptible region; where it is
    logged, a finalizer logs it (`Effect.onErrorIf((cause) => Cause.hasInterrupts(cause), …)`).
  - A test case that raises a failure to see what the code left behind drops it as its checks
    need: a line there serves no operator.
- **Purpose:** a reader finds where a failure is logged and where it is settled, each in one
  place, and the level and the text tell the outcome; in a delivery, a defect returns the message
  for redelivery or a dead letter, and an expected failure ends exactly once.
- **Tier:** strict: a delivery handler's tail settles no defect and no error it does not name;
  form: the taps, the levels, the text and where ids are annotated.

### effect-write-to-its-follow-up-uninterruptible
- **Subject:** an Effect flow that writes a status a later step must follow up: a commit and the
  send that announces it, a start and the tail that ends its work.
- **Requirement:** the region from that write through its follow-up is uninterruptible as a
  whole: `Effect.uninterruptible` is the last argument of the flow's `Effect.fn`, or the last step
  of its pipe before its span, where the flow is an effect itself; a long outside call inside it is
  `Effect.interruptible` on its own, and the tail that ends started work (`Effect.onError`) wraps
  every step after the start.
- **Applicability:** Effect 4 code that follows up a write; a flow with nothing after its write
  needs none. A start's own read and write sit inside the region of the flow that calls them.
- **Purpose:** an interrupt (a shutdown, a timeout, a caller's abort) waits for the region to
  end, so it never lands between a write and its follow-up; only the long call stays cancellable.
- **Tier:** strict
