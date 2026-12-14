---
paths:
  - "application/**"
  - "apps/**"
---

# Writes and sends, in services and use cases

### checks-before-writes
- **Subject:** the order of a flow's checks and writes.
- **Requirement:** all checks precede every write; a step's own guard may repeat a check its flow
  made.
- **Purpose:** a refused flow has written nothing.

### writes-in-one-transaction
- **Subject:** the writes of a flow.
- **Requirement:** they commit in one transaction, `Transaction`'s `run` piped on them or their
  function's last argument, never spanning a send or a language-model call, whose answer is
  stored after it, nor another module's writes: a transaction is local to one module, and a flow
  over modules orders their calls, each committing its own.
- **Applicability:** an object store joins none: keep the bytes before the row that binds them,
  delete them once rows are gone.
- **Purpose:** the rows commit or fail together, and no transaction holds rows through a call to
  the outside
  ([decision](../../../docs/knowledge/decisions.md#one-way-to-open-a-transaction)).

### send-after-commit
- **Subject:** the send of an event.
- **Requirement:** after the commit of the writes it reads, through its queue's service's `send`
  (`yield* <Message>Queue` in the `make`),
  which logs a refusal and fails with it; a sender whose fact's work the user waits on fails its
  record on it (the order is never packed), any other ignores it. The flow from the commit through
  the send is uninterruptible whole (`Effect.uninterruptible` as its `Effect.fn`'s last argument),
  a long outside call inside it `Effect.interruptible` alone. A process that dies between them
  leaves the record waiting: the decision's accepted cost, closed only by an outbox on the owner's
  word, never by a retry of the send, a sweep by age or a send inside the transaction.
- **Purpose:** a delivery finds its record
  ([decision](../../../docs/knowledge/decisions.md#events-as-queue-messages)).

### no-lock-in-the-process
- **Subject:** a rule two writers could break.
- **Requirement:** hold no lock in the process: the rule is a guard in the write itself, which
  dies when refused, and a write sets only the fields its writer owns:
  [database.md › Guards](../../../docs/knowledge/database.md#guards). A guard's death is never
  caught to answer a refusal or a success: no row changed means a lost race and a gone record
  alike; a typed answer for the race is a check of its own, on the owner's word. A count per
  owner fits no guard: it checks first and accepts the overshoot (that section).
- **Purpose:** the checks stay pure functions over a plain read, and no row is held while other
  work runs.
