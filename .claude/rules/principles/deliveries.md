---
paths:
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Deliveries: sent after the commit, started work ends, safe to repeat

### fact-sent-after-its-commit
- **Subject:** the send of a message that announces what a commit made true, and the flow between
  that commit and the send. An outbox is a table the commit writes a message into, which a
  separate sender drains.
- **Requirement:**
  - The message is sent after the commit of the writes it reports, never inside the transaction.
    That commit is the outermost one: a flow whose transaction nests in a caller's has not
    committed at its own end, so its send waits for the outer commit, or the flow never runs
    inside another's transaction.
  - It names the records it reports by their ids and carries no copy of their data; its consumer
    reads them.
  - Nothing the process controls (a shutdown, a timeout, a cancellation) stops the flow between
    that commit and the send.
  - Only an outbox closes the gap a crash leaves between the commit and the send: never a retry of
    the send, a sweep by age, or a send moved inside the transaction.
- **Applicability:** any message whose consumer reads the record it names. Until the project
  adopts an outbox, as its instructions say, a crash in that gap leaves the record waiting until it
  has gone unwritten past the age that ends it, its accepted cost; once it adopts one, the outbox's
  own transaction holds the send. Which module sends, and what the record becomes when the send is
  refused, are outside this rule.
- **Purpose:** a delivery always finds its record committed, and no send announces a
  write that rolled back. The one remaining gap has a known cost.
- **Tier:** strict.

### started-work-always-ends
- **Subject:** a record that marks work as started (pending, running), and each unit on the path
  that moves it. A record is overdue once it went unwritten past the age the project's instructions
  name, itself longer than one redelivery waits and than a handling may run, whether or not a
  handling may still reach it.
- **Requirement:** every outcome but success is ended by the unit on that path, with a write of
  its own that records the failed status. Such an outcome is a failure, an interrupt, or a refused
  send of the message that would carry the work.
  - The unit ends the record it started or stored, as it holds it from that write and under the
    status it wrote, never one found again by a wider key (the newest record of a request), which
    may be a later attempt's, but for an overdue one, which the command that needs its place ends,
    under the status it read.
  - Work that a dead handling left started is ended by the next handling that finds it, with
    the failed status, as above.
- **Applicability:** work that a user or another step waits on.
  - A message no one waits on (a notification with no record) has nothing to end: its refused
    send is logged.
  - An overdue record is answered as failed by every read that answers its user, which writes
    nothing; it stays stored as it was until a command needs its place or a late handling ends it.
  - An end the user asks for is no such outcome: it is a move of its own, written by the record's own
    id under the status read.
  - Where the project's instructions name no such age, no record is overdue: one whose message was
    lost stays as it was.
  - What the record keeps of the cause is outside this rule.
- **Purpose:** no outcome the process sees leaves work started, so a reader of its status always
  gets an answer.
- **Tier:** strict.

### delivery-is-safe-to-repeat
- **Subject:** the handling of a message that may arrive more than once. A delivery is one arrival
  of a message at its handler; a handling is one run of a handler on it; an at-least-once
  transport may deliver a message twice.
- **Requirement:** a handling of a message whose work an earlier handling ended changes nothing.
  - It decides from the work's own record and its status, never from a table of handled message
    ids.
  - An outside call whose repeat harms (a charge, an email) runs only after the conditional write
    that claims the work (`pending → charging`).
  - For an outside call whose repeat only costs money, the change's message says that it is paid
    again per delivery.
- **Applicability:** at-least-once delivery: queues, webhooks, retried jobs. That includes each
  listener run inside one delivery, since a failure of one redelivers to all. An in-process call
  made once is no such handling. What a handling does with work an earlier handling left
  started is outside this rule.
- **Purpose:** a redelivery neither repeats harm nor writes twice.
- **Tier:** strict.

### domain-returns-no-event
- **Subject:** a business rule, a rule group or a model, whose outcome
  another module or a later step learns of by an event.
- **Requirement:** it returns the domain's value (the record's next fields, a refusal) and never
  builds, returns, collects or sends an event.
- **Applicability:** events of the system's own records. Which unit builds and sends the event, and
  when, is outside this rule.
- **Purpose:** the domain stays pure, tested with plain values, and imports no event; an event is
  built where the write it reports is known to commit.
- **Tier:** strict.
