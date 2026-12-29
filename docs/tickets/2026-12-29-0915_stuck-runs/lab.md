# End the answers stuck in Thinking

Flow: lab · Branch: `fix/stuck-runs`

## Intent

`[N:ai]` Proposed from the owner's words, for the owner to rewrite.

An answer that went unwritten for 16 minutes has failed, whatever lost it: the database, the queue
or a killed process. Its message then shows as failed in every read, the page says "Reply failed.
Ask again.", and the chat takes the next question or a retry. The lost answer no longer counts in
the user's limit of active answers.

One exception, for the owner to see: a reply that comes after its message showed as failed, and
before the user asked again, is still delivered. The page stopped reading by then, so it shows on a
reload, and an ask while that reply is being written gets `409`.

> "We will make such an answer end with an error so that one can write on."

The user may also stop an answer they no longer wait for: the chat takes the next question at once.

No-gos: `[N:ai]` no re-sending of a lost event, no outbox, no reader of the dead-letter queues, no
schedule, no new table or column, no repair of a lost title; no change in the web, whose Stop button
is a pull request into `feat/chat-window`.

## Context

The owner's words, 2026-12-29, the first sentences the coordinator's and taken over by the owner's
"yes", translated from Russian:

> Stuck answers (`stuck-runs`). If the database or the queue went down during an answer, a chat may
> stay in "Thinking" for good, and a new question cannot be sent. We will make such an answer end
> with an error so that one can write on.

> Same, think and look of others AI Apps solve this.

> yes, also each ticket check with chrome

**The idea.** The roadmap holds it since 2026-12-16
([Later › From `queue-events`](https://github.com/khotei/app-template/blob/e4124dc2/docs/knowledge/roadmap.md)),
"Deferred by the owner on 2026-12-16 ("We will solve it, deffer for now")", with "The owner refused a
rule by a Run's age"; the reason, that age alone could not tell a dead Run from one waiting in a
backlog, is `docs/knowledge/database.md`'s. The 2026-11-21 entry on the reply's start holds the
owner's own rule by age for a `started` Run.

- `[A:ai]` How others know that an answer is dead, read in their sources on 2026-12-29:

  | System | Dead when | Who ends it | The user meanwhile |
  |---|---|---|---|
  | [Onyx](https://github.com/onyx-dot-app/onyx/blob/1af10ba/backend/onyx/chat/chat_processing_checker.py#L22-L23) | a lease of 60 s, 120 s while preparing, is not renewed | the next ask or read | 409 until then, then "try regenerating" |
  | [LobeChat](https://github.com/lobehub/lobe-chat/blob/17217ad/apps/server/src/services/agentRuntime/operationLease.ts) | `updated_at` is not renewed for 5 min; a simpler task: ~5 min after its creation, checked on read | a sweep riding on other requests; the read | an error on the message |
  | [LibreChat](https://github.com/danny-avila/LibreChat/blob/4fb85dc/packages/data-provider/src/config.ts#L2423-L2432) | a 10 s lease lost for 30 s; never started in 120 s | a sweep each 15 s | 409, then "Generation stopped" |
  | [OpenAI Assistants](https://developers.openai.com/api/docs/assistants/deep-dive.md) | `expires_at` on the record, about 10 min after its creation | the service | the thread is locked until then |
  | [River](https://github.com/riverqueue/river/blob/b1569b8e9badc68cda8116c79bd34ac93c4827f2/client.go#L379-L397), Oban (job queues) | age since the start, above the job's own timeout; 1 h by default | a sweep | — |

  None of them reads a dead-letter queue to end an answer. All guard the ending by the record's
  status, so a late worker loses. Job queues judge only started work by age, never waiting work;
  LibreChat, LobeChat's tasks and Assistants judge the waiting too.

**The requirements.** Two families of paths leave a Run active for good; a shorter outage heals by
the next delivery, up to 15 min later.

- `[A:ai]` A, the event was never sent, the Run `queued`, its ids in no queue: the api dies between
  the commit and the send; SQS refuses the send while the write of `failed` fails too, the database
  being gone (run: `500`, Run `queued`); the api Lambda reaches its 60 s; the commit's
  acknowledgement is lost. The last three are not in the roadmap.
- `[A:ai]` B, the event is delivered three times (0, 15 and 30 min) with no write: the database down
  at each, a body or a row that does not decode, a process killed each time; at about 45 min it
  goes to the dead-letter queue, unread, gone 4 days after the send. A purged, renamed or replaced
  queue leaves the same Run with no event.
- `[A:ai]` C, a retry's Run dated before the failed one (two hosts' clocks): the chat reads
  `failed`, and each ask and retry answers a bare `500` from `runs_chat_id_active_index` (run).
- `[A:ai]` A stuck Run refuses the chat's asks (`409 RunActiveError`) and retries (`409
  RunNotRetryableError`) and takes a place in `USER_ACTIVE_RUNS_LIMIT`; rename and delete work.
- `[A:ai]` The web (`feat/chat-window-L1`, 8a75e2dc) polls the chat's messages every 2 s with no end
  while a Run is active and takes no ask; once the Run reads `failed` it shows "Reply failed. Ask
  again." and opens the form, so ending the Run on the server is enough for it.

**The risks.** Each run on a throwaway Postgres with the real use cases and handlers, the model and
the queue doubled.

- `[A:ai]` A `queued` Run ended while its event only waits: the late delivery skips it, no bill, no
  dead handler. A backlog so costs a false failure, never wrong data.
- `[A:ai]` A `started` Run ended while its worker lives: no reply is stored, the answer is billed and
  dropped, the handler dies once.
- `[A:ai]` After a retry an old event acts on the retry's Run, as events carry the message's id and
  `reply` takes that message's newest Run (`chat.events.ts:9`): where the two overlap, the live Run
  is failed and its answer billed and dropped. It exists today and any earlier ending makes it
  likelier. After a new question the old event skips.
- `[A:ai]` Two endings at once: one writes, the other dies of `RunsNotUpdatedError`, a `500` in the api.

**The constraints.**

- `[A:ai]` A reply's Lambda is interrupted at 14 min plus 10 s (`lambda-worker.template.ts`), and
  the start's write renews `updatedAt`, so a `started` Run older than 15 min has no worker there.
  The workers' process (dev) sets no limit on a handling (`queue-poll.ts`).
- `[A:ai]` `fact-sent-after-its-commit`: "Only an outbox closes the gap a crash leaves between the
  commit and the send: never a retry of the send, a sweep by age, or a send moved inside the
  transaction", and the gap is an accepted cost until the project adopts an outbox;
  `application/CLAUDE.md`: "no outbox until the owner says so"; `kernel/CLAUDE.md`: no table holds a
  queue message. `started-work-always-ends`: a unit never ends a record "found again by a wider key",
  and a record whose message was lost "stays, the send's accepted gap".
- `[A:ai]` A dead-letter consumer: one Lambda cannot tell two queues apart by Alchemy's dispatch at
  the pin, so it is a Lambda a queue; `SQSQueue` returns the main queue alone, so its URL has to
  reach dev and e2e.
- `[A:ai]` A schedule exists in the pinned Alchemy and in floci, none in `runtime/`; one that wakes
  the database under every 5 min keeps Aurora from pausing (`database.resource.ts:19`).
- `[A:ai]` A table change regenerates the one `init` migration, which clashes with a parallel ticket
  that does the same (`chat-pages` may).

## Fit

`Already there:` the move `RunFactory.moveToFailed` (`run-factory.ts:50`); the update guarded by
status (`run.repository.ts`, `update`); a filter by a time range (`WhereRange`, `data-where.ts`);
`updatedAt`, renewed by every write; the page's handling of a failed Run (`feat/chat-window-L1`).

`Decisions:`

1. The size: minimal, one step (Options).
2. A rule by a Run's age, `[Q:ai]` 1, and its number, `[Q:ai]` 2.
3. The instruction lines it changes, on the owner's word:

```diff
 started-work-always-ends, Subject, added at its end
+  A record is overdue once it went unwritten for longer than one redelivery waits, itself longer
+  than a handling may run, whether or not a handling may still reach it.
 started-work-always-ends, Requirement
-  never one found again by a wider key (the newest record of a request), which may be a later
-  attempt's.
+  never one found again by a wider key (the newest record of a request), which may be a later
+  attempt's, but for an overdue one, which the command that needs its place ends, under the
+  status it read.
 started-work-always-ends, Applicability
-  A record whose announcing message was lost to a crash after the commit reaches no handling: it
-  stays, the send's accepted gap.
+  An overdue record is answered as failed by every read, which writes nothing; it stays stored as
+  it was until a command needs its place or a late handling ends it.
 fact-sent-after-its-commit, Applicability
-  a crash in that gap leaves the record waiting, its accepted cost
+  a crash in that gap leaves the record waiting until its age ends it, its accepted cost
 application/CLAUDE.md, rule groups by kind
-  in usage also `<Model>State`, and `<Model>Changes` for what a listing changes
+  `<Model>State`; in usage also `<Model>Changes` for what a listing changes
 application/core/chat/CLAUDE.md, added
+- An overdue Run is an active one last written more than `RunState.duration` ago. Every read of the
+  user's goes through `RunReading`, which answers it `failed` and stores nothing; the next ask or
+  retry of its chat stores that, and a delivery that comes first still answers it.
```

`[Q:ai]` 1. May an answer be judged failed by its age? The owner refused a rule by a Run's age on
2026-12-16; `database.md` gives as the reason that age alone cannot tell a dead Run from one waiting
in a backlog. That still holds. Known since: a waiting Run judged wrongly costs a false "failed", no
wrong data and no bill, and it is still answered if its event comes before the next ask (run).
Recommended: yes. The ways without it: Options › If the age rule is refused.

`[Q:ai]` 2. How long? Recommended: 16 minutes, one number. Not less for a `started` Run, whose
worker may live 14 min 10 s; one minute past the 15 a redelivery waits, so a short outage may heal
before the page says failed. A `queued` Run could have 2 minutes, but a longer backlog would then
show false failures, and there would be two numbers.

Database, AWS, `runtime/`, the contract and the web: no change. Through `application/core/chat`:

| Unit | Change | Neighbour |
|---|---|---|
| `RunState`, `domain/run/run-state.ts` | `duration`, 16 min; `buildOverdueBefore(now): DateTime.Utc`; `endIfOverdue(run, now): Option<RunEnd>`, `RunEnd` the Run as read (`overdue`) and `failed` | `llm-usage-period-state.ts`; `ChatContextCutter.cutIfDue` |
| `RunOverdueError { id }` | the stored failure's text, "Run … went unwritten for longer than an answer may"; never on the wire | `RunStartedError`, `run.model.ts:50` |
| `MessageAdmission.buildUserMessage` | `(chat, { now, text })` answers `{ ended: Option<RunEnd>, message }`; an active Run not overdue is still `RunActiveError` | itself |
| `RunRetry.buildQueuedRun` | `(chat, now)` answers `{ ended: Option<RunEnd>, run }`; an overdue Run is retryable | itself |
| `AskMessageUseCase` | its transaction first writes `ended` under the status read, then the message and its Run | `storeMessage`, same file |
| `RetryMessageUseCase` | the same two writes in a transaction; with nothing ended, the one insert as today | `storeMessage` |
| `RunReading`, `domain/run/run-reading.ts` | `buildRun`, `buildChat`, `buildMessage`, each `(record, now)`: the record itself unless its Run is overdue, else rebuilt with it failed | `MessageAdmission`, a group over a rule and the factories |
| `UserChatController` | `listChats`, `getChat`, `renameChat`, `listMessages`, `getMessage`, `getRun` answer through it; no statement added; a unit case each, as a new read that forgets it compiles | itself |
| `RunLimiter`, `RunsWhere` | the count takes `updatedAt: { from: RunState.buildOverdueBefore(now) }` | `MessagesWhere.id`, `message.repository.ts` |
| a unit case of `chat.queues.ts` | `RunState.duration` is above both reply queues' visibility; the queues and their `WORKAROUND` stay | `application/core/chat/__tests__/infra/` |
| Docs and comments | `database.md` (Guards, A Run's life, Stuck Runs), `aws.md` › Queues, `glossary.md` (Run status, Retry, Active Run, Chat state, a new Overdue Run), `regression.md` (F4, a new row), `roadmap.md` (the `queue-events` item); in code `FinishedRun`'s "no move leaves it", `RunActiveError`, the ask's and the retry's | — |

- `[N:ai] Assumed:` where the failure is applied. The read writes it; the read shows it and the next
  ask or retry stores it; a schedule writes it. Pick: the second. The first breaks
  `name-and-body-say-one-thing` ("no write or send in a body its name and result do not announce");
  the third adds a resource and wakes the database.
- `[N:ai] Assumed:` the write. A set-based update that may write no row, against
  `write-names-its-rows`; or today's `runs.update(failed, { status: [overdue.status] })`. Pick:
  today's. An ask that loses to a delivery starting the Run, or to a second ask, answers `500` with
  nothing stored (run), as two asks at once do today.
- `[N:ai]` The clocks: `updatedAt` is the writing host's, "now" the api host's. On Lambda a worker
  is dead 1 min 50 s before the limit, the room for a difference.

## Options

**Minimal (recommended)**

| Step | Goal · visible | Pass | Kind |
|---|---|---|---|
| L1 | An answer unwritten for 16 minutes has failed · in Chrome "Thinking" turns into "Reply failed. Ask again." and the next question is taken | minimal | build |

- Adds no resource, table, dependency or statement per poll; one update where an overdue Run is
  replaced. A sketch: about +180 -35 in 10 files, tests and docs aside.
- Risks:
  - A backlog past 16 min shows false failures.
  - A retry by `POST /chats/:chatId/runs`, which the web does not call, can lose its answer: both
    events name only the message, so the old one, still deliverable up to its third try at about 30
    min or in a backlog, takes the retry's Run. If the two overlap, the live Run is failed and its
    answer billed and dropped (run). It exists today; a retry of an overdue Run makes it likelier.
    So medium lands before a Retry button does.
  - In the dev process, where a handling has no limit, a `started` Run past 16 min may still have a
    worker: after a new ask its answer is billed and dropped.
  - A chat nobody asks in again keeps its row `queued` or `started`, and no log names it: an
    operator finds it by a query on `updated_at` alone.
  - `chat-pages` edits the same two list reads.

**Medium:** minimal, then

| Step | Goal · visible | Pass | Kind |
|---|---|---|---|
| L2 | A delivery acts on its own Run alone · the unit case at `reply-to-message.use-case.test.ts:751` turned round: the old event is skipped, the retry answered | right | build |

- `UserMessageCreated` and `MessageRetried` gain `runId`; `reply` takes `Pick<Run, 'chatId' | 'id' |
  'userId'>` and reads that Run, then its message. `RunPickup` refuses an ended Run by
  `RunNotFoundError { where: { id } }`, whose text becomes true of both uses: `no Run <id>, or it
  has ended`. `userMessageId` leaves the error's `where`, and so the wire's union; the api never
  answered it. An event of the old shape does not decode, and its Run ends by its age.
- A sketch: +23 -9 in 6 files, and five test files. It also answers a retry dated before its failed
  Run (run).

**If the age rule is refused again**

- **A Stop, the lightest:** a route, a use case that fails the chat's active Run under its status,
  and a button in the web beside "Thinking". No clock and no wait. Costs: a new name in the
  contract, a change in the web, and nothing ends by itself: the user must press, chat by chat, and
  until then the Run holds its place in the limit. Pressed on a live answer, it bills and drops it.
- **An outbox and a dead-letter reader:** a table and a regenerated `init`, a sender with its
  schedule, two Lambdas and two polls, the dead-letter URLs in dev and e2e. It changes
  `application/CLAUDE.md` "no outbox until the owner says so" and `kernel/CLAUDE.md` "no table holds
  it". No false failure, and a lost event is sent, but about 45 min of "Thinking" after three dead
  deliveries. A purged or replaced queue, and a database still down as the reader runs, stay
  uncovered.

**Seen in Chrome (L1).** A throwaway worktree with a stage of its own merges this branch and
`feat/chat-window-L1`; `MODE=local`, the api and the web by hand, no worker, so nothing is billed.
Ask: "Thinking". Set the Run's `updated_at` back 15 min 30 s in that worktree's database: within
about 30 s the page says "Reply failed. Ask again.", and the next question is taken.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | An answer unwritten for 16 minutes has failed · visible: in Chrome "Thinking" turns into "Reply failed. Ask again." and the next question is taken | minimal | build | built, to close |
| L2 | A delivery acts on its own Run alone · visible: the unit case at `reply-to-message.use-case.test.ts:751` turned round | minimal | build | built, to close |
| L3 | The user cancels an answer by the api · visible: a cancelled Run reads `cancelled`, the next ask is taken, a late worker stores nothing | minimal | build | in progress |

Resume: L3, its build next; reread `SKILL.md`, `step.md`, `review.md`, `branches.md`.

## L1 — An answer unwritten for 16 minutes has failed

### Shape

`Already there:` the guarded write and its list, `runs.update` with `RunUpdate`
(`run.repository.ts:39`); the move `RunFactory.moveToFailed` (`run-factory.ts:50`); a filter by a
time range, `WhereRange`; `updatedAt`, renewed by every write; an ask let in after a failed Run and
a retry of one; the page's "Reply failed. Ask again." (`feat/chat-window-L1`).

`Decisions:`

1. Fit's `RunEnd` is not written: `MessageAdmission` and `RunRetry` take `now`, judge the Run as its
   user reads it, and answer what they answer today. The use case ends the Run it read, by the one
   rule `RunState.failIfOverdue`, under that Run's status. About +190 -35 in 10 files (run).

Nothing else is new since the owner's answer: no rule departed from beyond the lines he accepted, no
column, no change of the contract, the queues, `runtime/` or the web.

### Examples

`U` a unit case, `D` a case over the real database. A Run is written at 0 min.

| # | Given | When | Then | Seam |
|---|---|---|---|---|
| 1 | a `queued` Run; a `started` one | judged at 16:00.000, then at 16:00.001 | none; then the Run `failed`, its text opening with `RunOverdueError` and its id | `U` `RunState.failIfOverdue`, a row a status and an edge |
| 2 | a `completed` Run; a `failed` one | judged at 16:00.001 | none | the same, a row a status |
| 3 | the two reply queues | their visibility is compared | `RunState.duration` is longer | `U` a new `__tests__/infra/queues/chat.queues.test.ts`, a row a queue |
| 4 | a Run, a chat and a user's message | read once overdue, and before | it with the Run `failed`, all else kept; before, the record itself | `U` a new `run-reading.test.ts`, a case a function |
| 5 | an assistant's message | read at any time | the message itself | the same file |
| 6 | a chat whose Run is overdue | `listChats`, `getChat`, `renameChat`, `listMessages`, `getMessage`, `getRun` | the Run answered is `failed`; no Run is written, as a write would die on the double | `U` `UserChatController`, one table, a row a read |
| 7 | a chat whose active Run is overdue | a message is admitted; a retry is built | the message with a queued Run; a queued Run of the same message | `U` one case each in `MessageAdmission`, `RunRetry` |
| 8 | a chat whose active Run is not overdue | a retry is built | `RunNotRetryableError` | `U` `RunRetry`, a row of its table |
| 9 | a chat whose `queued` Run is overdue; the same `started` | the user asks | in one transaction: that Run `failed` under the status read, then the message, then its Run; then the event | `U` `AskMessageUseCase.ask`, a row a status |
| 10 | a chat whose Run is overdue | the user retries | in one transaction: that Run `failed` under the status read, then the new one; then the event | `U` `RetryMessageUseCase.retry` |
| 11 | a chat whose `queued` Run is overdue, and Postgres refuses the new Run | the user asks | it dies; the old Run is still `queued`, no message is added | `D` `ask-message.use-case.e2e.ts` |
| 12 | the same | the user retries | it dies; the old Run is still `queued` | `D` a new `retry-message.use-case.e2e.ts` |
| 13 | a user at 17 min | their active Runs are counted | the count's `where` has `updatedAt: { from: <1 min> }` | `U` `RunLimiter`, the case "counts the user's active Runs" |
| 14 | a Run last written at a time | counted from that time, then from 1 ms later | 1, then 0 | `D` `run.repository.e2e.ts` › `count` |

- 13 edits a case that stands, as its requirement is what the step changes, its bound written by
  value. The two cases of `MessageAdmission` and the two of `RunRetry` change by the argument `now`
  alone. No other case is edited.
- An ask that loses to a delivery's start is held by `run.repository.e2e.ts:293` (the guard), 9 (the
  status it is handed) and 11 (nothing kept).
- The time 17 min past `epoch` is a fixture, `overdueAt` (`chat.test-fixture.ts`).

### Rows

New units:

| Unit | Neighbour | Without it |
|---|---|---|
| `RunState`, `domain/run/run-state.ts` | `llm-usage-period-state.ts:6` | nothing says when an answer is lost |
| `RunReading`, `domain/run/run-reading.ts` | `message-admission.ts:11`, a group over a rule and the factories | "Thinking" stays |
| `RunOverdueError`, `run.model.ts` after `RunStartedError` | `run.model.ts:50` | an operator cannot tell why the Run failed |

```ts
// domain/run/run.model.ts
export class RunOverdueError extends Data.TaggedError('RunOverdueError')<{ readonly id: RunId }> {
  override get message() {
    return `Run ${this.id} went unwritten for longer than an answer may`
  }
}

// domain/run/run-state.ts
/** What the last write of a Run says of it at a time. */
export class RunState {
  /**
   * How long an active Run may go unwritten: longer than one redelivery of its event waits, itself
   * longer than a handling may run on a Lambda.
   */
  static readonly duration = Duration.minutes(16)

  /** 16 minutes before `now`: an active Run last written before it is overdue at `now`. */
  static readonly buildOverdueBefore = (now: DateTime.Utc): DateTime.Utc =>
    DateTime.subtractDuration(now, RunState.duration)

  /** An overdue `run` failed, with the text of `RunOverdueError`; none for any other. */
  static readonly failIfOverdue = (run: Run, now: DateTime.Utc): Option.Option<FailedRun> =>
    Option.liftPredicate(run, (read) => RunPolicy.isActive(read)).pipe(
      Option.filter(({ updatedAt }) =>
        DateTime.isLessThan(updatedAt, RunState.buildOverdueBefore(now)),
      ),
      Option.map((overdue) =>
        RunFactory.moveToFailed(overdue, Cause.fail(new RunOverdueError({ id: overdue.id }))),
      ),
    )
}

// domain/run/run-reading.ts
/** A record as its user reads it at a time: its overdue Run failed, else the record as stored. */
export class RunReading {
  static readonly buildRun: (run: Run, now: DateTime.Utc) => Run
  static readonly buildChat: (chat: Chat, now: DateTime.Utc) => Effect.Effect<Chat>
  static readonly buildMessage: (message: Message, now: DateTime.Utc) => Effect.Effect<Message>
}
```

Where `failIfOverdue` answers none, each hands back the record itself; else `buildChat` and
`buildMessage` rebuild it by `ChatFactory.buildChat({ ...chat, run: Option.some(failed) })` and
`MessageFactory.buildUserMessage(failed, asked)`.

Changed units, each its own neighbour:

| Unit | Change |
|---|---|
| `MessageAdmission`, `RunRetry` | below |
| `UserChatController` | the six reads of example 6 take `const now = yield* DateTime.now` after their read and answer through `RunReading`; a list by `Effect.forEach(…, { concurrency: 1 })`. The class's doc gains "an overdue Run reads failed" |
| `AskMessageUseCase` | below |
| `RetryMessageUseCase` | below; it now takes `DbTransaction`, and `layer` provides `DbTransaction.layer` |
| `RunLimiter` (`run-limiter.ts:34`) | the count's `where` gains `updatedAt: { from: RunState.buildOverdueBefore(now) }`. Without it lost answers fill the user's limit and every ask is `429` |
| `RunsWhere` (`run.repository.ts:26`) | gains `readonly updatedAt?: WhereRange<Run['updatedAt']>`, as `MessagesWhere.id`; its doc: "narrowed by their statuses and last writes" |
| `RunActiveError`'s doc | "An ask refused: the chat's newest Run, `id`, is queued or started, and not overdue." |

```ts
// domain/message/message-admission.ts
/**
 * The user's new message in `chat` with its queued Run; `RunActiveError` while one is active and
 * not overdue at `now`.
 */
static readonly buildUserMessage = Effect.fnUntraced(function* (
  chat: Pick<Chat, 'id' | 'run' | 'userId'>,
  { now, text }: { readonly now: DateTime.Utc; readonly text: string },
): Effect.fn.Return<UserMessage<QueuedRun>, RunActiveError> {
  const run = Option.map(chat.run, (newest) => RunReading.buildRun(newest, now))
  yield* ChatPolicy.ensureNoActiveRun({ run })
  // …as today
})

// domain/run/run-retry.ts
/**
 * The next Run of the message the newest Run left with no reply; `RunNotRetryableError` where
 * the chat has no Run or its newest, an overdue one failed at `now`, is not retryable.
 */
static readonly buildQueuedRun = (
  chat: Pick<Chat, 'run'>,
  now: DateTime.Utc,
): Effect.Effect<QueuedRun, RunNotRetryableError> =>
  Effect.fromOption(
    Option.map(chat.run, (newest) => RunReading.buildRun(newest, now)).pipe(
      Option.filter((run) => RunPolicy.isRetryable(run)),
    ),
    // …as today

// use-cases/ask-message.use-case.ts
/**
 * Stores the chat's Run failed where it was `overdue`, as a chat holds one active Run, then the
 * message, then its Run, whose row references it; answers the message once stored.
 */
const storeMessage = Effect.fn('AskMessageUseCase.storeMessage')(function* (
  admitted: UserMessage<QueuedRun>,
  overdue: Option.Option<RunUpdate<FailedRun>>,
) {
  yield* runs.update(Option.toArray(overdue))
  // …as today
}, transaction.run)

// in `ask`, from the chat's read to the message's store
const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
const now = yield* DateTime.now
const admitted = yield* MessageAdmission.buildUserMessage(chat, { now, text })
yield* limiter.ensureWithinLimits(where.userId)
const overdue = Option.flatMap(chat.run, (read) =>
  Option.map(RunState.failIfOverdue(read, now), (run) => ({
    run,
    where: { status: [read.status] },
  })),
)
const message = yield* storeMessage(admitted, overdue)

// use-cases/retry-message.use-case.ts
/** Stores the overdue Run failed, then `next`, as a chat holds one active Run. */
const replaceRun = Effect.fn('RetryMessageUseCase.replaceRun')(function* (
  overdue: RunUpdate<FailedRun>,
  next: QueuedRun,
) {
  yield* runs.update(overdue.run, overdue.where)
  return yield* runs.insert(next)
}, transaction.run)

// in `retry`, `now` and `overdue` as in the ask, in place of `runs.insert(next)`
const queued = yield* Option.match(overdue, {
  onNone: () => runs.insert(next),
  onSome: (ended) => replaceRun(ended, next),
})
```

- The doc of `ask` reads "then, in one transaction, stores the chat's overdue Run failed, where it
  has one, and the message with its queued Run"; that of `retry`, "Retries the newest Run of the
  chat `where` names, failed or overdue … then stores a new queued Run of its user message, an
  overdue one stored failed in the same transaction".
- The comment on `ask` (`ask-message.use-case.ts:54`) ends "its chat busy and its retry refused
  until the Run is overdue."
- L3 ends a Run by the same guarded write, with a cause of its own:
  `runs.update(RunFactory.moveToFailed(active, cause), { status: [active.status] })`. Nothing here
  is added for it.
- `FinishedRun`'s "no move leaves it" stays: an overdue Run is stored active, so it still holds.

### Instruction lines

```diff
 .claude/rules/principles/deliveries.md
 started-work-always-ends, Subject, added at its end
+  A record is overdue once it went unwritten past the age the project's instructions name, itself
+  longer than one redelivery waits and than a handling may run, whether or not a handling may
+  still reach it.
 started-work-always-ends, Requirement, its first item
-    status it wrote, never one found again by a wider key (the newest record of a request), which
-    may be a later attempt's.
+    status it wrote, never one found again by a wider key (the newest record of a request), which
+    may be a later attempt's, but for an overdue one, which the command that needs its place ends,
+    under the status it read.
 started-work-always-ends, Applicability
-  - A record whose announcing message was lost to a crash after the commit reaches no handling: it
-    stays, the send's accepted gap.
+  - An overdue record is answered as failed by every read that answers its user, which writes
+    nothing; it stays stored as it was until a command needs its place or a late handling ends it.
 fact-sent-after-its-commit, Applicability
-  adopts an outbox, as its instructions say, a crash in that gap leaves the record waiting, its
-  accepted cost; once it adopts one, the outbox's own transaction holds the send. Which module
+  adopts an outbox, as its instructions say, a crash in that gap leaves the record waiting until it
+  is overdue, its accepted cost; once it adopts one, the outbox's own transaction holds the send.
+  Which module

 application/CLAUDE.md, rule groups by kind (two lines for two: the file is at its 120)
-  `moveTo<Status>`; `<Model><Value>` for one value (`build…`); in usage also `<Model>State`, and
-  `<Model>Changes` for what a listing changes of the stored records (`diff`). A group that cuts a
+  `moveTo<Status>`; `<Model><Value>` for one value (`build…`); `<Model>State`; in usage also
+  `<Model>Changes` for what a listing changes of the stored records (`diff`). A group that cuts a

 application/core/chat/CLAUDE.md, added at its end
+- A Run is overdue (`started-work-always-ends`) 16 minutes after its last write; the user's
+  controller answers each Run through the rule group that applies it.
```

### Docs

All of them land with the third commit, whose behaviour they tell.

`database.md` › Guards, the insert under a partial index:

```diff
-  its newest Run and refuses a chat whose Run is active
-  (the ask's check, `RunActiveError` naming that Run, 409);
+  its newest Run and refuses a chat whose Run is active and not overdue
+  (the ask's check, `RunActiveError` naming that Run, 409); an overdue one it first writes
+  `failed`, under the status read, in the transaction that stores the new one
+  ([Stuck Runs](#stuck-runs));
```

`database.md` › A Run's life, the two arrows to `failed` gain a caller:

```diff
-  queued --> failed: RunFactory.moveToFailed (the create's, the ask's or the retry's refused send)
+  queued --> failed: RunFactory.moveToFailed (the create's, the ask's or the retry's refused send;
+  the next ask or retry, on an overdue Run)
   started --> failed: RunFactory.moveToFailed (the reply's tail; its start, on a Run some
-  worker started)
+  worker started; the next ask or retry, on an overdue Run)
```

`database.md` › Stuck Runs, its first paragraph replaced by these three; the last one, on the
misdated retry, stays:

```md
A worker that dies (a killed process) is settled by the next delivery, up to the queue's visibility
timeout later, which finds the Run started, and fails it. Some Runs no worker settles: a database
unavailable under three deliveries of a handling, as every repository dies on a database error, so
the handler can neither start the Run nor write its `failed`; a process that dies between the
commit and the send; a queue message whose every delivery fails or kills its process. Nothing
consumes the dead-letter queue such a message ends in ([aws.md › Queues](aws.md#queues)).

A Run's age ends these. An active Run last written more than 16 minutes ago (`RunState.duration`)
is overdue: every read of the user's answers it `failed` (`RunReading`), its chat takes an ask or a
retry, and it leaves the count of the user's active Runs (`RunLimiter`). A read stores nothing: the
row stays active until the chat's next ask or retry writes it `failed`, with the text of
`RunOverdueError`. In a chat nobody asks in again it stays so, found only by a query on
`updated_at`.

The 16 minutes are one more than a reply queue's visibility, itself longer than a Lambda's handling.
Age cannot tell a dead Run from one waiting in a longer backlog: such a Run shows `failed`, and is
still answered if its delivery comes before the next ask, the reply then seen on a reload. An ask
that meets that delivery's start dies, a bare `500` that stores nothing. In the dev process a
handling has no limit, so a live reply past 16 minutes, once an ask replaced its Run, is billed and
dropped.
```

`aws.md` › "Nothing consumes a dead-letter queue":

```diff
-  Run's worker writes `failed` on any outcome but success; one that no worker settles stays active
+  Run's worker writes `failed` on any outcome but success; one that no worker settles reads
+  `failed` 16 minutes after its last write
```

`glossary.md`:

```diff
 Ask
-`AskMessageUseCase.ask`). It is refused while the chat's newest Run is active (`RunActiveError`). A
+`AskMessageUseCase.ask`). It is refused while the chat's newest Run is active and not overdue
+(`RunActiveError`). A
 Admission
-The chat's own rule that lets a user's message in: the chat has no active Run
+The chat's own rule that lets a user's message in: the chat has no active Run, or an overdue one
 Retry
-Run, once failed, can be retried (`RunNotRetryableError`). Not a
+Run, once failed or overdue, can be retried (`RunNotRetryableError`). Not a
 Run status
-`failed` (the assistant gave up or declined; the Run keeps the full text of what ended it, off
-the wire).
+`failed` (the assistant gave up or declined, or the Run was overdue; the Run keeps the full text of
+what ended it, off the wire).
 Active Run, an entry after it
+**Overdue Run**:
+An active Run last written more than 16 minutes ago (`RunState.failIfOverdue`): its user reads it
+as failed (`RunReading`), and the chat's next ask or retry stores it so.
+_Avoid_: Stuck, expired, stale, timed out
 Chat state
-What the chat's newest Run makes of it: `queued` while that Run is active,
-`failed` after it failed, else `idle`. Read with the chat, never
-stored. An ask is refused while its newest Run is active
+What the chat's newest Run makes of it: `queued` while that Run is active and not overdue,
+`failed` after it failed or once it is overdue, else `idle`. Read with the chat, never
+stored. An ask is refused while the state is `queued`
```

`regression.md`, row F4 (*Must be seen*), its known deviation, and a new row F8:

```diff
-before the restart 409 `RunActiveError` for the ask and 409 `RunNotRetryableError` for the retry;
+before the restart, and within 16 minutes of the Run's start, 409 `RunActiveError` for the ask and
+409 `RunNotRetryableError` for the retry;
-  so; its Run stays `started`, and the chat refuses every ask and retry with 409 until the app is
-  started again.
+  so; its Run stays `started`, and the chat refuses every ask and retry with 409 for 16 minutes or
+  until the app is started again.
```

```md
| F8 | An answer nobody writes | on processes started by hand with no worker: `create a 'Hi'`; the Run's `updated_at` set back 16 minutes ([tooling.md › Run and debug](tooling.md#run-and-debug) shows a query of the stage); read the chat, ask, read its Runs' rows | the Run reads `failed` while its row stays `queued`; the ask is 202; the old row is then `failed` with `RunOverdueError`, the new one `queued` | 0 | the day it is seen |
```

`roadmap.md`: the section "From `queue-events`" goes, what is left of it being this ticket's
`Later` (nothing reads a dead-letter queue); and

```diff
 54, Scope
-- **Scope.** The causes and the ways out to weigh are the item [From
-  `queue-events`](#from-queue-events); a rule by a Run's age is refused there.
+- **Scope.** An answer unwritten for 16 minutes has failed, a delivery acts on its own Run alone,
+  and the user stops an answer ([database.md › Stuck Runs](database.md#stuck-runs)).
 From the design audit of 2026-11-19, the reply's start, its last sentence
-  bound that must stay above the worker's timeout as either changes. The owner refused a rule by age
-  for a Run the api leaves queued (`queue-events` above); this entry, for the worker's start, is the
-  owner's (2026-11-21).
+  bound that must stay above the worker's timeout as either changes. Since `stuck-runs` that bound
+  is `RunState.duration`, which the user's reads, asks and retries apply; the worker's start does
+  not.
 From `chat-domain-unions`, the killed worker
-  its Run stays `started`, and the chat refuses every ask and retry with 409 until the app is
-  started again. And the reply's request leaves no usage, so a user's limit and the global budget
+  its Run stays `started`, and the chat refuses every ask and retry with 409 for 16 minutes or
+  until the app is started again. And the reply's request leaves no usage, so a user's limit and
+  the global budget
```

### Assumed

- `[N:ai] Assumed:` how the two acts read the Run. `RunReading.buildChat`, which takes a whole
  `Chat`; or `RunReading.buildRun` on its Run. Pick: the second, as `business-rule-is-pure` types a
  rule over the fields it reads, and an act needs no rebuilt chat.
- `[N:ai] Assumed:` the ask's write of the overdue Run. A branch; or `runs.update` of a list of none
  or one. Pick: the second; an empty list sends no statement.
- `[N:ai] Assumed:` the retry's transaction. Always; or only where a Run is ended. Pick: the second,
  as `flow-commits-whole-or-writes-nothing` gives a single write none.
- `[N:ai] Assumed:` when the roadmap's `queue-events` section goes. At the lab's close; or here.
  Pick: here, as its "stays active for good" is false from this step on.

### Visible check

The gates: `make check`, then `make test-e2e`.

In a browser, from a throwaway worktree with a stage of its own. No worker is started, and the key
is made up, so no request is billed. The merge of `feat/chat-window-L1` conflicts in docs alone,
taken from this branch. The start's log holds the database's password: it goes to a file nobody
prints.

```sh
git fetch origin
git worktree add -b wt/stuck-look .claude/worktrees/stuck-look HEAD
cd .claude/worktrees/stuck-look && make worktree NAME=stuck-look
git merge --no-edit origin/feat/chat-window-L1 ||
  { git checkout --ours docs/knowledge && git add docs/knowledge && git commit --no-edit; }
bun install
LOGS=$(mktemp -d)
ANTHROPIC_API_KEY=made-up make app-start MODE=local > "$LOGS/start.log" 2>&1 &
until [ -f .alchemy/app.env ]; do sleep 2; done
make api-dev > "$LOGS/api.log" 2>&1 &
make web-dev   # it prints the page's address; never `make workers-dev`
```

1. Open the address, ask "Plan a weekend in Lisbon": "Thinking".
2. In a second terminal of the same folder, set the Run back 15 min 30 s:

   ```sh
   bun --env-file=.alchemy/app.env -e 'const sql = new Bun.SQL(process.env.DATABASE_URL, { tls: {
   rejectUnauthorized: false } }); console.log(await sql`update runs set updated_at = updated_at -
   make_interval(secs => 930) where status in (${"queued"}, ${"started"}) returning status`);
   await sql.close()'
   ```

3. Once 30 s have passed since the ask, with no reload: "Reply failed. Ask again."
4. Ask again: the message is taken, "Thinking".
5. The rows: `failed` with `RunOverdueError…`, then `queued`.

   ```sh
   bun --env-file=.alchemy/app.env -e 'const sql = new Bun.SQL(process.env.DATABASE_URL, { tls: {
   rejectUnauthorized: false } }); console.log(await sql`select status,
   split_part(failure->>${"cause"}, chr(10), 1) as cause from runs order by created_at`);
   await sql.close()'
   ```

After it: stop the three processes, `rm -r "$LOGS"`, then from the main tree
`make worktree-remove DIR=.claude/worktrees/stuck-look YES=1` and `git branch -D wt/stuck-look`.

### Order of the commits

1. The lines of `deliveries.md` and `application/CLAUDE.md`.
2. `RunOverdueError`, `RunState`, `RunReading` and `overdueAt`; examples 1 to 5.
3. The behaviour, whole: `MessageAdmission`, `RunRetry`, the ask, the retry, `RunsWhere`,
   `RunLimiter`, the six reads; examples 6 to 14; the line of `application/core/chat/CLAUDE.md`; the
   docs. One commit, as the reads without the commands show "Ask again" over a chat that refuses,
   and the docs tell both as one.

### Notes

- `[N:ai]` The Shape was reviewed by Rules and Design (2026-12-29) and revised by their findings. It adds
  no decision to those the owner settled, so the build follows it without another question.
- `[N:ai]` Built as L1.2 to L1.4, reviewed by Intent, Hunt and Rules: no bug in behaviour; three weak
  tests, a rule line and two docs fixed as L1.5. Not run in the container: `make test-e2e`, as the
  emulator's image is refused there; chat's `__e2e__` ran over a Postgres 18.
- `[N:ai]` Reviewed to L1.5.
- `[N:ai]` Checked on the owner's Mac at L1.6 (2026-12-29): `make check` green, 587 unit and 155 e2e;
  in Chrome "Thinking" turned into "Reply failed. Ask again." 30 s after the ask, its `updated_at`
  set back by hand, and the next question was taken.
- `[D]` 2026-12-29, the owner: no draft PR of the limit alone, the PRs open once all steps are ready.

## L2 — A delivery acts on its own Run alone

### Shape

`Already there:` a Run read by its id in its chat, of its user (`RunRepository.getOne`,
`run.repository.ts:171`); the pickup, which refuses an ended Run (`run-pickup.ts:24`); the send
after the commit, which holds the stored Run in hand in all three senders.

`Decisions:`

1. One departure from Fit. There an ended Run was refused by `RunNotFoundError` with the text `no
   Run <id>, or it has ended`. The api answers the same error for `getRun`, which does read ended
   Runs, so the text would be false there. An ended Run gets an error named for what refuses, as
   `status-move-is-a-typed-function` asks: `RunFinishedError`. It never reaches the wire in this
   step.

No question for the owner. +57 -55 in 9 files, tests and docs aside (run), before the
review's rows. No new statement: the
reply reads its Run in place of its message, which it needed only for the ids the Run also holds.
No column, migration, resource or change of the queues.

### Examples

`U` a unit case, `D` a case over the real database.

| # | Given | When | Then | Seam |
|---|---|---|---|---|
| 1 | a failed Run and its retry, whose answer is being written | the failed Run's event is delivered again | it is `RunFinishedError` for the old Run; the retry goes `queued → started → completed`, no other write | `U` `ReplyToMessageUseCase.reply`, the case at `:751` turned round |
| 2 | a Run that has ended; one not found | its event is delivered | `RunFinishedError`; `RunNotFoundError`; nothing is written and no assistant is asked | `U` the same, a case each, as the two errors compare differently, in place of the cases at `:828` and `:855` |
| 3 | a `completed` Run; a `failed` one | picked up | `RunFinishedError` with its id | `U` `RunPickup.startOrAbandonRun` |
| 4 | a create, an ask, a retry | its event is sent | it names the Run just stored | `U` the three cases that compare the event, through `idsOf` |
| 5 | an event | it is handled | the reply is asked by the event's Run, chat and user; each log line also holds `runId` | `U` `ReplyToMessageHandler.handle` |
| 6 | an ended Run; one not found | its event is handled | one `reply skipped`, Info, under the event's ids | `U` the same, a row each, the row of a missing message gone |

- Cases edited for what they require: 1, 2, 3, 5 and 6, and the text of `RunNotFoundError`
  (`run.model.test.ts:94`), now one case. The others of the reply change their double alone: it
  answers a Run by `getRun`, where it answered a message.
- `reply-to-message.use-case.e2e.ts` names `queuedRun.id` in place of the message's; its two cases
  stand.
- An ended Run whose chat is deleted goes with it by the cascade, so 2's second row covers a message
  gone with its chat.

### Rows

| Unit | Change | Neighbour |
|---|---|---|
| `UserMessageCreated`, `MessageRetried` (`chat.events.ts`) | gain `runId`; `ChatInitialized` keeps the three ids | themselves |
| `RunFinishedError` (`run.model.ts`, after `RunStartedError`), exported from `domain/index.ts` | new. Without it the pickup says that a Run it holds is not found | `RunStartedError`, `run.model.ts:50` |
| `RunNotFoundError` (`run.model.ts:28`) | holds `{ id }`; `where`, `userMessageId` and the `Match` go. The body of its `404` changes with it, which nothing deployed nor `feat/chat-window-L1` reads | `ChatNotFoundError`, `chat.model.ts:23`; `MessageNotFoundError`, `message.model.ts:11` |
| `RunPickup.startOrAbandonRun` | refuses by `RunFinishedError` | itself |
| `ReplyToMessageUseCase` | `reply` takes and reads the Run; `answer` takes the started Run | itself |
| `CreateChatUseCase`, `AskMessageUseCase`, `RetryMessageUseCase` | the event is given `runId` | themselves |
| `ReplyToMessageHandler` | passes `event.runId`; annotates `runId`, without which a log line of a skipped delivery cannot be told from the retry's; catches `RunFinishedError` in place of `MessageNotFoundError` | itself |
| `MessageRepository.getOne`, `MessageWhere` (`message.repository.ts`) | lose the author: its narrowing, `hasAuthor` and the `orDie` had the reply as their one production caller. `stubMessageRead`'s branch and the case at `message.repository.e2e.ts:293` go with them | `RunRepository.getOne` |

```ts
// infra/queues/chat.events.ts
/** The ids of an event the reply hears: its Run too, so its delivery never takes a later one. */
const replyIds = { ...ids, runId: RunId }

// domain/run/run.model.ts
export class RunNotFoundError extends Schema.TaggedError<RunNotFoundError>()(
  'RunNotFoundError',
  { id: RunId },
  { httpApiStatus: 404 },
) {
  override get message() {
    return `no Run ${this.id}`
  }
}

export class RunFinishedError extends Data.TaggedError('RunFinishedError')<{ readonly id: RunId }> {
  override get message() {
    return `Run ${this.id} has already ended`
  }
}

// domain/run/run-pickup.ts
/** The moment a worker takes a Run to answer its user's message. */
static readonly startOrAbandonRun: (
  run: Run,
) => Effect.Effect<RunPickupOutcome, RunFinishedError>

// use-cases/reply-to-message.use-case.ts
/** The Run a reply ends, by its `id`, in the chat `chatId` names, of the user `userId` names. */
export type ReplyToMessageWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>

readonly reply: (
  where: ReplyToMessageWhere,
) => Effect.Effect<
  void,
  ChatAssistantError<'reply'> | RunFinishedError | RunNotFoundError | RunStartedError
>

const answer = Effect.fnUntraced(function* ({ chatId, userId }: StartedRun) {
  const current = yield* contexts.read({ id: chatId, userId })
  // …as today, `userId` in place of `userMessage.userId`
}, Effect.interruptible)

// in `reply`
const run = yield* runs.getOne({ chatId: where.chatId, id: where.id, userId: where.userId })
yield* withRun(run, (started) =>
  answer(started).pipe(Effect.flatMap((answered) => completeRun(started, answered))),
)
```

- The doc of `reply` reads "Replies through the active Run `where` names to its user message; the
  Run ends `completed` …" and closes "A Run not found in that chat of that user fails
  `RunNotFoundError`, and one that has ended `RunFinishedError`, both unwritten."; the class's,
  "The assistant replies to a user's message through the Run it was asked by."
- The ask and the create name their event in a constant before the send, as the retry does.
- An event already on a queue has no `runId`, so it does not decode: logged, dead-lettered after its
  third delivery, its Run ended by its age. No deployed database holds data yet (the migrations are
  still one `init`), so by `deployed-name-renamed-by-migration` it is a plain change; on a tree's
  own stage a reply caught in the switch is lost.

`Instruction lines:` none.

### Docs

All land with the one commit.

`database.md` › Stuck Runs, its last paragraph replaced:

```md
One such Run shows by another sign: a retry's, dated before the failed one it follows, as two hosts'
clocks may differ. Its event names it, so it is answered all the same. Until then the chat reads
`failed` and an ask dies on `runs_chat_id_active_index`, a bare `500`; after it the reply is listed,
its question still reads `failed`, and the next ask is taken. Only where that event is lost too do
the asks die on, until the chat is deleted or the Run is ended by hand. It is left as a rare case.
```

`database.md` › The sends:

```diff
-- **A send SQS refuses** is logged with its event's ids: its chat's, its user's and its message's.
+- **A send SQS refuses** is logged with its event's ids: its chat's, its user's, its message's and,
+  for a reply's, its Run's.
```

`glossary.md`:

```diff
 Pickup
-The moment a worker takes the newest Run of a user's message to answer it
+The moment a worker takes the Run its event names to answer the user's message
 (`RunPickup.startOrAbandonRun`): a queued Run is started; one found already started is abandoned: it
-is stored as failed. A completed or failed Run is refused (`RunNotFoundError`).
+is stored as failed. A completed or failed Run is refused (`RunFinishedError`).
 Active Run
-A Run that is not yet terminal (`queued` or `started`). A chat has at most one. A reply reads its
-user message, in its chat and of its user, with its newest Run: one no longer active (completed or
-failed) fails `RunNotFoundError` by that message, and a message gone with its chat
-`MessageNotFoundError`.
+A Run that is not yet terminal (`queued` or `started`). A chat has at most one. A reply reads the
+Run its event names, in its chat and of its user: one no longer active fails `RunFinishedError`, and
+one gone with its chat `RunNotFoundError`.
 Event
-`<Object><PastVerb>` (`UserMessageCreated` and `MessageRetried`, which name the user's message, its
-chat and its user, and which the reply hears; `ChatInitialized`, below): its listeners run in its
+`<Object><PastVerb>` (`UserMessageCreated` and `MessageRetried`, which name a Run, its user message,
+chat and user, and which the reply hears; `ChatInitialized`, below): its listeners run in its
```

`roadmap.md` › From the design audit of 2026-11-19, the reply's start:

```diff
-  by a dead worker from one a live worker still answers, so it fails every Run it finds started: a
-  failed Run's event delivered again after a retry fails the retry's Run, and a copy delivered while
-  the first is still handled fails a live Run. A Run's age would tell them apart: a started Run
-  older than the worker's timeout is abandoned and failed, a younger one is left to its worker,
-  which closes both cases. Its cost: a rule by time in the Run's model (the clock passed in), and a
+  by a dead worker from one a live worker still answers, so it fails every Run it finds started: a
+  copy of an event delivered while the first is still handled fails a live Run. A Run's age would
+  tell them apart: a started Run older than the worker's timeout is abandoned and failed, a younger
+  one is left to its worker. Its cost: a rule by time in the Run's model (the clock passed in), and
+  a
```

`.misc/readme/build.py:586-600`, the README's picture of the reply: `event.runId`,
`RunFinishedError` in place of `MessageNotFoundError`, `const run = yield* runs.getOne(…)`,
`withRun(run,` and `answer(started)`; then `python3 .misc/readme/build.py`, which rewrites
`patterns.svg` alone (run).

### Assumed (one, `decided` by `fact-sent-after-its-commit`)

- `[N:ai] Assumed:` `messageId` in the two events. Dropped, as nothing but the log reads it; or
  kept. Pick: kept, as `UserMessageCreated` states a fact of that message, and the logs are searched
  by it.

`Later`, once this is built: the item on the retry's event goes; the one on the misdated Run becomes
"a retry's Run dated before the failed one, its event lost too: each ask dies `500` for good".

### Visible check

```sh
bun --bun vitest run --project unit \
  application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts -t 'delivered again'
```

Today's case at `:751`, green on the code as it stands, asserts the harm: the old event starts the
retry's Run, and the retry's own event then fails it. Nothing changes in the page. The gates:
`make check`, then `make test-e2e`.

### Order of the commits

1. The events with `runId`, `RunFinishedError`, the pickup, the reply, its handler, their cases and
   the docs. An event that names a Run nobody reads, or a reply that reads one no event names, is
   no unit of its own.
2. The message's read without its author.

### Notes

- `[N:ai]` The Shape was reviewed by Rules and Design (2026-12-29) and revised: the literal filter,
  `RunNotFoundError { id }`, the message's read without its author. It asks the owner nothing.
- `[N:ai]` Built as L2.2 to L2.4, reviewed by Intent, Hunt and Rules. One bug, fixed as L2.5: a retry
  dated before its failed Run let the question be answered and billed twice.
- `[N:ai]` Reviewed to L2.4.

## L3 — The user cancels an answer by the api

### Shape

`Already there:` a Run read by its id in its chat, of its user, `404` for another's
(`run.repository.ts:171`); the update guarded by status; `RunFinishedError` and events that name
their Run (L2), so an old event never takes a later Run; the ask and the count of active Runs, which
look at active Runs alone, so an ended one frees both; a late worker that loses to a Run already
ended, its reply rolled back.

`Decisions:`

1. Told, not asked: the Cancel names its Run, `POST /chats/:chatId/runs/:runId/cancel`, answered
   `200` with the Run, `cancelled`. A Run unknown or another user's is `404 RunNotFoundError`; one
   that has ended is `409 RunFinishedError`, new in the contract. Only the route's spelling is open
   taste. Each message the page reads holds the Run's id.
2. What a cancelled Run is, `[D]` 1, and what a Cancel does to an answer being written, `[Q:ai]` 2.
   The first is the owner's; the second is asked, and the Shape is drawn on its yes.
3. `OverdueRun`, the write of an overdue Run that the ask and the retry share, is the first of its
   kind in `use-cases/`, searched: `use-cases/*.util.ts` and `^export class \w+ \{$` there.
4. Two instruction lines, on the owner's word (Instruction lines).

+148 -17 in 12 files, tests, docs and the migration aside (run). No new dependency, resource, table
or column.

`[D]` 1, the owner, 2026-12-29: a status of its own, and his word for it, `cancelled`. It departs
from Options and L1, which spoke of a Stop that fails the Run: the api sends no cause, so once
reloaded the page would say "Reply failed. Ask again." to a user who cancelled it. Its costs: one
word in the enum of the one `init` migration, so each local database is rebuilt by `make reset &&
make app-start`, its chats lost, and a parallel ticket that regenerates `init` does it again; a
fifth member of `ApiRun`; and where the two branches meet, `feat/chat-window` stops compiling
(`chat.repository.ts:68` and `:87`, run) until it knows `cancelled`.

`[Q:ai]` 2. May an answer already being written go on unseen after its Cancel? Recommended: yes, for
this step. The chat is free at once and the reply is never stored, but the request is billed in
full, against the user's limit too, and the worker logs one error, `queue message failed`, as when a
chat is deleted during a reply (`regression.md`, F5). It also leaves the count of active Runs, so by
cancelling and asking again a user holds more billed requests at once than the limit: 6 under a
limit of 1 (run), as deleting a chat does today. Ending the call early works: 18 lines and a read of
the Run every 2 s beside each answer (run). But a cut request is booked at its worst case, as its
real tokens are unknown: 0.16 USD on the reply's model, against 0.005 for an answer of 500 tokens. A
Cancel would then cost the user more of their limit than letting the answer end. So it waits in
`Later`.

### Examples

`U` a unit case, `D` a case over the real database.

| # | Given | When | Then | Seam |
|---|---|---|---|---|
| 1 | a `queued` Run; a `started` one | cancelled | the Run `cancelled`, all else kept | `U` a new `run-cancellation.test.ts`, a row a status |
| 2 | a `completed`, a `failed` and a `cancelled` Run; an overdue one | cancelled | `RunFinishedError` with its id | `U` the same, a row each |
| 3 | the user's `queued` Run; their `started` one | the user cancels it | read by its id, chat and user, it is stored `cancelled` under the status read | `U` a new `cancel-run.use-case.test.ts`, a row a status |
| 4 | a Run that has ended | the user cancels it | `RunFinishedError`, nothing written | `U` the same |
| 5 | a Run whose answer is being written | the user cancels it, asks again, and the answer arrives | the ask is taken; the late reply is not stored; the first Run stays `cancelled`, the second `queued` | `D` a new `cancel-run.use-case.e2e.ts` |
| 6 | an active Run | two Cancels at once | exactly one succeeds; the Run is `cancelled` | `D` the same; red without the write's guard (run) |
| 7 | the user's Run | `POST …/runs/:runId/cancel` | `200`, the Run `cancelled`, asked by its id, chat and user | `U` `ChatHandler` |
| 8 | a Run not found; one that has ended | the same | `404 RunNotFoundError`; `409 RunFinishedError`, each with its `id` | `U` the same, a row each |
| 9 | a `cancelled` Run | read | it reaches the wire by its own keys alone | `U` the same, a row of the table at `:626` |
| 10 | a `cancelled` Run | the policy is asked | not active, not retryable | `U` `RunPolicy`, a row in each table |
| 11 | a `cancelled` Run | its event is delivered | refused at the pickup, `RunFinishedError` | `U` `RunPickup`, a row |
| 12 | a `cancelled` Run | any other rule meets it | its chat takes an ask; it is never overdue; it sizes nothing of a cut | `U` a row each in `chat-policy.test.ts`, `run-state.test.ts`, `chat-context-cutter.test.ts` |
| 13 | an active Run of each status | moved to `cancelled`, and stored | the Run stored but for `updatedAt`; `FinishedRun` holds it | `U` `RunFactory`, `FinishedRun`; `D` two arrows at `run.repository.e2e.ts:103` |

- `run.model.test.ts:29`: "one of its five statuses", its text with the fifth. No other case is
  edited but by the rows above. `cancelledRun` is a fixture beside `failedRun`.
- Held already: a late worker's loss (`reply-to-message.use-case.test.ts:693`) and the count's
  statuses (`run-limiter.test.ts:124`).

### Rows

New units:

| Unit | Neighbour | Without it |
|---|---|---|
| `CancelledRun`, `run.model.ts`, in `finishedRuns` | `FailedRun`, `run.model.ts:121` | the page says "failed" of a Cancel |
| `RunCancellation`, `domain/run/run-cancellation.ts` | `RunPickup`, `run-pickup.ts:18` | a Run that has ended is cancelled again |
| `CancelRunUseCase`, `use-cases/cancel-run.use-case.ts` | `RetryMessageUseCase` | — |
| `OverdueRun`, `use-cases/overdue-run.util.ts` | first of its kind, Decision 3 | the same six lines in the ask and the retry |

```ts
// domain/run/run.model.ts, `CancelledRun` as `QueuedRun`, by its status alone
/** The user cancelled it before its reply was stored. */
export class CancelledRun
/** A Run that has ended is neither answered nor cancelled. */
export class RunFinishedError // a Schema.TaggedError of { id: RunId }, httpApiStatus 409

// domain/run/run-factory.ts
/** Ends an active Run on its user's word. */
static readonly moveToCancelled: (active: ActiveRun) => CancelledRun

// domain/run/run-cancellation.ts
/** The moment a user gives up on an answer. */
export class RunCancellation {
  /**
   * The active `run` cancelled; one that has ended, an overdue one, failed at `now`, included, is
   * refused, `RunFinishedError`.
   */
  static readonly cancelRun = (
    run: Run,
    now: DateTime.Utc,
  ): Effect.Effect<CancelledRun, RunFinishedError> // narrowed by `RunPolicy.isActive`
}

// use-cases/cancel-run.use-case.ts
/**
 * Stores the active Run `where` names cancelled, which frees its chat and the user's count of
 * active Runs. A worker that answers it goes on, its reply billed and never stored.
 */
const cancel = Effect.fn('CancelRunUseCase.cancel')(function* (
  where: CancelRunWhere, // the Run's `chatId`, `id` and `userId`, as `ReplyToMessageWhere`
) {
  const run = yield* runs.getOne({ chatId: where.chatId, id: where.id, userId: where.userId })
  const now = yield* DateTime.now
  const cancelled = yield* RunCancellation.cancelRun(run, now)
  return yield* runs.update(cancelled, { status: [run.status] })
})

// use-cases/overdue-run.util.ts
/** A chat's newest Run once overdue, which the act that needs its place ends. */
export class OverdueRun {
  /** The write that ends `newest`, overdue at `now`, under the status read; else none. */
  static readonly buildUpdate: (
    newest: Option.Option<Run>,
    now: DateTime.Utc,
  ) => Option.Option<RunUpdate<FailedRun>> // the lines the ask and the retry hold today
}
```

Changed units, each its own neighbour:

| Unit | Change |
|---|---|
| `runStatuses` (`run.table.ts:41`) | gains `'cancelled'`, last; the three checks and the active index stand. `make migration NAME=init` in an emptied `kernel/data/migrations/`: one word differs in its SQL (run) |
| `RunPickup.startOrAbandonRun` | its doc alone: "A Run that has ended is refused" |
| `ChatContextCutter` (`chat-context-cutter.ts:28`) | `cancelled: () => 0`, as a failed one; tsc asks for it |
| `ChatHttp`, `ChatHandler` | `cancelRun`, a `post` of Decision 1's route, else as `getRun`, its errors `[RunNotFoundError, RunFinishedError]` |
| `UserChatController` | `cancelRun(where: UserRunWhere)`, forwarded to the use case |
| `AskMessageUseCase`, `RetryMessageUseCase` | `const overdue = OverdueRun.buildUpdate(chat.run, now)` |
| `chat.test-layer.ts`, `apps/e2e/api/chat.e2e.ts` | the use case; `cancelled: () => true` in `isFinished` |

A `queued` Run's event comes later, finds the Run ended and is skipped, unbilled (run). The races,
over Postgres 18, each pair started together 200 times (run), the window one round trip:

| Cancel against | Stored | The Cancel answers |
|---|---|---|
| the worker's start | the first to write | `200` in 97, a bare `500` in 103, the answer going on |
| the reply's end | never a cancelled Run with a reply | `200` in 196, `500` in 4 |
| another Cancel | `cancelled` | one `200`; the other `500`, or `409` where it read later |

### Instruction lines

The second follows from the owner's `cancelled` and lands with the status. The first, a rule's, waits
for his word and lands as a commit of its own.

```diff
 .claude/rules/principles/deliveries.md, started-work-always-ends, Applicability, after the overdue
+  - An end the user asks for is none of these outcomes: it is a move of its own, written by the
+    record's own id under the status read.
 .claude/CLAUDE.md, the Run's status (a line for a line: the file is at its 120)
-  (active, one per chat), `completed` or `failed`; a chat's state is derived, never stored.
+  (active, one per chat), `completed`, `failed` or `cancelled`; a chat's state is never stored.
```

### Docs

A Run's life and the glossary's Run status, Move and Pickup land with the second commit, the rest
with the third.

`database.md` › A Run's life:

```diff
-`started` are active, `completed` and `failed` end it.
+`started` are active, `completed`, `failed` and `cancelled` end it.
+  queued --> cancelled: RunFactory.moveToCancelled (the user's Cancel)
+  started --> cancelled: RunFactory.moveToCancelled (the user's Cancel)
+  cancelled --> [*]
```

`database.md` › Stuck Runs, a paragraph before the last:

```md
A user need not wait for either: a Cancel (`CancelRunUseCase`) writes the active Run `cancelled`
under the status read, and the chat takes the next ask at once. Nothing tells the worker. An event
still waiting is skipped; an answer being written goes on, is billed, and dies on its last write,
which leaves no reply: one `queue message failed`, and the next delivery is skipped. Its Run has left
the count of active Runs, so by cancelling and asking again a user holds more billed requests at once
than the limit, as by deleting a chat. A Cancel that meets the worker's start or the reply's end may
die, a bare `500` that stores nothing.
```

`glossary.md`:

```diff
 Retry, an entry after it
+**Cancel**:
+The user ends an answer they no longer wait for (`POST /chats/:chatId/runs/:runId/cancel`,
+`CancelRunUseCase.cancel`): its Run is stored `cancelled`, and a reply that comes later is dropped.
+A Run that has ended is refused (`RunFinishedError`), and a cancelled one is not retried.
+_Avoid_: Stop, abort, interrupt (Effect's, of a fiber)
 Pickup
-A completed or failed Run is refused (`RunFinishedError`).
+A Run that has ended is refused (`RunFinishedError`).
 Run status
-The last two are terminal: a Run in either is finished (`FinishedRun`).
+or `cancelled` (its user's Cancel). The last three are terminal: a Run in one of them is finished
+(`FinishedRun`).
 Move, its list of moves
+`moveToCancelled`
```

- `architecture.md:247`, chat's ways in: "`CancelRunUseCase` writes a Run's `cancelled`".
- `ai.md:42`: "A failed or a cancelled Run leaves no reply".
- `README.md:34`, the picture's alt text: "or to failed, unless its user cancels it first". The
  picture, `.misc/readme/build.py`: its description (`:249`), its pills and arrows (`:288-310`) and
  the statuses the browser sees (`:317`); then `python3 .misc/readme/build.py`.
- `regression.md`: R6 adds "cancels its Run" and says nine; F5's known deviation reads "a delete or
  a Cancel during a reply"; under The logs, "F5's and F9's"; the asks are 19 for 17. In the map, S13
  joins the chat's row and the contract's; F9 the chat's, the usage's, the logs' and the queue's.
  Two new rows:

```md
| S13 | A Cancel | on processes started by hand with no worker: `create a 'Hi'`; `req a POST "/chats/<id>/runs/<run>/cancel"` twice; then an `ask`; at the end `req a DELETE "/chats/<id>"`, as F8 | 200 with the Run `cancelled`, then 409 `RunFinishedError`; the ask is 202 | 0 | the day it is seen |
| F9 | A Cancel during a reply | the ask of F3, and the Cancel while it is `started`; an `ask` at once | 200, and the ask 202 and answered; when the first reply ends, one `queue message failed` (Error) with `RunsNotUpdatedError`, no reply of it in the messages, its usage billed | 2 | the day it is seen |
```

What the web's own pull request adds, read at `feat/chat-window-L1`:

- `cancelled` in its `RunStatus`; tsc then asks for it in `MessagePolicy` (not active),
  `messages.view.ts` (not failed) and `chat-api.test-fixture.ts` (run).
- tsc does not ask for two: `buildLastNews` (`chat-news.logic.ts`), which says "Reply failed." of a
  Cancel to a user who does not look; and a row in `message-policy.test.ts`.
- its own words under the question, such as "You cancelled this reply."; the Run's id on its
  `UserMessage`.
- a `409` of the Cancel is taken as done; after a bare `500`, the rare race with the worker's start,
  nothing is stored: the messages are read again and the button stays for a second press.

### Assumed

- `[N:ai] Assumed:` an overdue Run (decided). Cancelled; or refused, `409`. Pick: the second, as
  `started-work-always-ends` says every read answers it failed. Its cost: the refusal stores
  nothing, so a delivery that still comes answers it and bills it (run).
- `[N:ai] Assumed:` a Cancel of a Run that has ended. `200` with the Run as it is; or `409`. Pick:
  the second, as `status-move-is-a-typed-function` asks, and as a second retry answers.
- `[N:ai] Assumed:` the guard. Both active statuses, by which a Cancel never loses to the worker's
  start (200 of 200, run); or the status read. Pick: the second, as
  `concurrent-rule-is-a-guard-in-the-write` says "as its caller read it"; see `Later`.

To `Later`:

- a cancelled question has no retry (`409 RunNotRetryableError`): to decide with the web's Retry
  button — `run-policy.ts` — open
- a Cancel does not end the call to the model: read the Run beside the answer —
  `reply-to-message.use-case.ts` — open. First a fairer estimate of a cut request, booked today at
  its 16,000 tokens — `llm-usage-cost.ts:24`
- a Cancel that meets the worker's start dies `500`; a guard by both active statuses closes it, with
  a line in `concurrent-rule-is-a-guard-in-the-write` — `cancel-run.use-case.ts` — open
- the item on the failed Run and its guard goes

### Visible check

On processes started by hand, with no worker, so nothing is billed; `create`, `ask` and `req` are
`regression.md`'s:

```sh
create a 'Hi'                                       # 201; keep the chat's id and its run's id
req a POST "/chats/$CHAT/runs/$RUN_ID/cancel"         # 200, "status":"cancelled"
req a POST "/chats/$CHAT/runs/$RUN_ID/cancel"         # 409 RunFinishedError
ask a "$CHAT" 'Another question'                    # 202, a new Run, queued
req a DELETE "/chats/$CHAT"                         # its events wait in the queues
```

Chrome waits for the web's own change. Merged with this step as it is, `feat/chat-window-L1` has no
Cancel button, and a chat with a cancelled answer shows "The chat broke. Reload the page.", with no
messages and no form, after a reload too: its `RunStatus` refuses the word (run in its page's tests,
not in Chrome). The gates: `make check`; `make test-e2e` holds examples 5, 6 and 13.

### Order of the commits

1. `OverdueRun`, no behaviour changed.
2. The status: `CancelledRun`, the enum and the regenerated `init`, `moveToCancelled`, the cutter,
   `RunCancellation`, `RunFinishedError` as a wire error; examples 1, 2 and 9 to 13; the two
   instruction lines.
3. The Cancel: the use case, the controller, the route and its handler; examples 3 to 8.

### Notes

- `[N:ai]` The Shape was reviewed by Rules and Design (2026-12-29) and revised by their findings. Built
  on the recommended answer to `[Q:ai]` 2, asked and not yet answered.

## Knowledge

- `[D]` 2026-12-29, the owner: "I think both? Like we should support cancel (stop) and guard with
  timeout." In answer to `[Q:ai]` 1 and 2 (an answer judged failed after 16 minutes unwritten, with
  the instruction lines of Fit's Decision 3) and to the Stop offered beside them. It replaces the
  refusal of a rule by a Run's age of 2026-12-16.
- `[D]` 2026-12-29, the owner: "cancelled?" of the card that offered a status `stopped`: a cancelled
  answer has a status of its own, `cancelled`, taken so by the session and told to him.
- `[N:ai]` The order, told to the owner with the reason and not yet answered: the limit, then the
  event's Run id, as a stop followed by a retry makes the old event's harm likely, then the Stop.

## Later

- a Cancel does not end the call to the model: read the Run beside the answer —
  `reply-to-message.use-case.ts` — open. First a fairer estimate of a cut request, booked today at
  its 16,000 tokens — `llm-usage-cost.ts:24`
- a cancelled question has no retry (`409 RunNotRetryableError`): to decide with the web's Retry
  button — `run-policy.ts` — open
- a Cancel that meets the worker's start dies `500`; a guard by both active statuses closes it, with
  a line in `concurrent-rule-is-a-guard-in-the-write` — `cancel-run.use-case.ts` — open
- a second copy of one event, delivered while the first is handled, fails a live Run (roadmap,
  2026-11-21) — `run-pickup.ts:34` — open. Sparing a `started` Run that is not overdue closes it,
  but a killed worker's Run, failed today by the next delivery (within 30 s in dev, 15 min on
  Lambda), would then wait out the 16 min
- an ask's Run dated before the chat's last failed one (two hosts' clocks) leaves the chat reading
  `failed`, so the old question may be retried — `message-admission.ts:24` — open, read, not run
- nothing reads a dead-letter queue — `sqs-queue.template.ts:20` — open
- a read of the user's added later that forgets `RunReading` compiles and answers "Thinking" for good —
  `user-chat-controller.ts` — open; a table of cases typed by the controller's methods closes it
- the failed Run paired with its guard is written alike in the ask and the retry —
  `ask-message.use-case.ts:73`, `retry-message.use-case.ts:58` — open; L3's Shape decides its one home
- the stored failure names neither the status an overdue Run was in nor its last write, so an operator
  cannot tell a lost event from a dead worker — `run-state.ts:26` — open
