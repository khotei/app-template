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

# Writes: by the producer, whole or nothing, a guard in the write

### record-written-by-its-producer
- **Subject:** a stored record, the flow that writes it, and stored content used a second time.
- **Requirement:** each fact is stored once, by the step that produces it.
  - A flow never writes ahead a record that a later step produces (a reserved id, a pending
    placeholder).
  - Content used again is a new record that references its source
    (`invoices(id, orderId, objectKey, sourceId)`), never a copy of the content.
- **Applicability:** the system's own stored state, in every flow and kind of record.
  - A record of work started is itself a fact its starting step produces; the work's output is
    what may not be written ahead of it.
  - A cache, a projection (a stored copy rebuilt from its source) and an append-only log of writes
    are no second place.
  - A parent's key copied into a child row so a read filters by it, held equal by a foreign key
    over the pair, is no second place.
  - A value other rows imply, kept by the same writes that change those rows, is outside this
    rule.
- **Purpose:** no two places must agree on one fact, and a failure has one home: the step that
  produces the record. A copy cannot drift.
- **Tier:** strict.

### flow-commits-whole-or-writes-nothing
- **Subject:** the checks and writes of one module's flow, and the unit that orders them.
- **Requirement:** a refused flow writes nothing, and an accepted one commits whole.
  - Every check that can refuse runs before the flow's first write.
  - Writes that belong together commit in one transaction of this module, opened through the
    codebase's one way to open a transaction, which the project's instructions name. A write that
    commits alone is that one statement, with no transaction opened.
  - A check over the aggregate the flow writes runs in the unit that writes it; the read it judges
    may run before the transaction opens.
- **Applicability:** relational rows.
  - No call to the outside (a language model, a remote API) runs inside the transaction; its
    answer is stored afterwards. When a message is sent is outside this rule.
  - Object storage joins no transaction: its bytes are kept before the row that binds them, and
    deleted once the rows are gone.
  - A check over records beyond the one aggregate the flow writes (another module's answer, a
    count across all of one user's records, the record the flow adds among them) runs before the
    transaction, over a plain read.
  - A decision that reads what an earlier write of the same flow stored (each item compared with
    the rows stored before it) runs after that write, inside the same transaction.
  - A write's own guard may repeat a check the flow made.
  - It does not cover writes that span two modules, nor whether a race may pass a check.
- **Purpose:** a refused flow leaves nothing behind, a rival that changes what a check read is the
  write's guard's matter, and no transaction holds rows through a call to the outside.
- **Tier:** strict.

### concurrent-rule-is-a-guard-in-the-write
- **Subject:** a rule that a rival writer could break between a read and a write, and the write
  that must hold it. A guard is the condition a write states so that the database refuses it when
  what was read has changed.
- **Requirement:** the writing statement holds the rule as its guard: a conditional insert under a
  unique index, or an update conditioned on the status the record must still be in, as its caller
  read it (`UPDATE orders SET status = 'paid' WHERE id = $1 AND status = 'pending'`). Never a lock:
  neither one held in the process nor a row lock a read takes (`SELECT … FOR UPDATE`).
- **Applicability:** stored state with more than one possible writer; a single writer needs no
  guard.
  - A rule that no single statement can hold, such as a count across records, takes no lock: a
    concurrent overshoot is accepted.
  - What a write does when its guard changes no row, which fields it sets, and a constraint the
    table declares are outside this rule.
- **Purpose:** checks stay pure functions over a plain read and no row is held while other work
  runs: the database stays the last judge. A check made only before the write lets a rival writer
  break the rule in between, and a lock held in one process stops no other instance.
- **Tier:** strict.
