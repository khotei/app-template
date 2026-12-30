# End the answers stuck in Thinking

Flow: lab · Branch: `fix/stuck-runs`

## Intent

`[N:ai]` Proposed from the owner's words, for the owner to rewrite.

An answer that fails in a way the worker or the api can still write is shown as failed, and the chat
takes the next question or a retry: the model's error, a stop of the worker, its time limit, a
refused send, a worker killed once. Nothing is added for the rare rest (L4).

> "We will make such an answer end with an error so that one can write on."

The user may also cancel an answer they no longer wait for, one no worker will end included: the chat
takes the next question at once.

No-gos: `[N:ai]` no re-sending of a lost event, no outbox, no reader of the dead-letter queues, no
schedule, no check by a Run's age (L4), no new table or column, no repair of a lost title; no change in the web, whose Stop button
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
| L1 | An answer unwritten for 16 minutes has failed · visible: in Chrome "Thinking" turns into "Reply failed. Ask again." and the next question is taken | minimal | build | undone by L4 |
| L2 | A delivery acts on its own Run alone · visible: the unit case at `reply-to-message.use-case.test.ts:751` turned round | minimal | build | done |
| L3 | The user cancels an answer by the api · visible: a cancelled Run reads `cancelled`, the next ask is taken, a late worker stores nothing | minimal | build | done |
| L4 | No rule reads a Run's age · visible: `git grep -i overdue -- application` finds nothing; a Run no worker ends waits for a Cancel | minimal | build | done |
| L5 | Each call to the model names its retry · visible: `LlmCall.retry` stands before `LlmCall.ask` at each call in `chat-assistant.llm.ts` | minimal | build | done |

Resume: the lab's PR into `main`, on the owner's word; reread `SKILL.md`, `step.md`, `review.md`,
`branches.md`.

## L1 — An answer unwritten for 16 minutes has failed

### Output

Undone by L4. What it was:

- An active Run last written over 16 minutes ago (`RunState`) reads `failed` in every read of the
  user's (`RunReading`), which writes nothing. The next ask or retry stores it `failed` in the
  transaction that stores its own Run, and it leaves the count of the user's active Runs.
- To see it: F9 of `docs/knowledge/regression.md`. Seen in Chrome over the page of
  `feat/chat-window-L1` on 2026-12-29: "Thinking", then "Reply failed. Ask again.", then the next
  question taken.
- Reviewed by Rules and Design as a plan, by Intent, Hunt and Rules as built. The Shape stands in
  this file at `7d2d12f0`.

## L2 — A delivery acts on its own Run alone

### Output

- A reply's event names its Run (`runId`), the reply reads that Run, and one that has ended is
  refused (`RunFinishedError`), so an old delivery never takes a later Run.
- To see it: `bun --bun vitest run --project unit
  application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts -t 'delivered again'`.
- `RunNotFoundError`'s body is `{ id }`, no longer `{ where: { id } }`; an event sent before this
  step does not decode, and its Run waits for a Cancel or the chat's delete.

## L3 — The user cancels an answer by the api

### Output

- `POST /chats/:chatId/runs/:runId/cancel` stores the active Run `cancelled`, a status of its own:
  `200` with the Run, `404 RunNotFoundError`, `409 RunFinishedError` for one that has ended. The
  chat takes the next question at once.
- To see it: S16 of `docs/knowledge/regression.md`, seen by curl on 2026-12-29. Not in Chrome: the
  web has neither the button nor the status yet.
- The `init` migration is made anew, so each local database is rebuilt by `make reset && make
  app-start`, its chats lost.

## L4 — No rule reads a Run's age

### Output

- The check by age is gone, code, rules and docs, and nothing stands in its place: no reader of the
  dead-letter queues, no sweep, no timer. A Run whose three deliveries failed, whose send was lost or
  whose event does not decode stays active until a Cancel or the chat's delete.
- Drawn and dropped the same day: a worker on one dead-letter queue shared by the reply queues, which
  writes the Run `failed` (+168 lines aside from tests and docs, run over an in-memory Alchemy stack
  alone). A count of the attempts adds little: a third delivery fails as the database is down, and
  that try cannot write either.

## L5 — Each call to the model names its retry

### Output

- `LlmCall.retry` is out of the preset `LlmCall.ask`: the reply, the summary and the title each pipe
  it before `ask`, so a call shows that its request may go three times, and one without the line
  sends it once. What is worth asking again stays in `kernel/llm/llm-call.ts` alone. No behaviour
  changes.
- `LlmCall.retry` piped after `LlmCall.ask` does not compile (tried on the reply: TS2769).
- L5.2 to L5.7, the owner's reading of the code before the merge:
  - `RunMover` (`services/`) makes every move of a stored Run: `start`, `complete`, `cancel`, `fail`.
  - `RunTransition` holds the acts on a Run a policy can refuse: `retryRun`, `completeRun`,
    `cancelRun`. The ask's one check, `ChatPolicy.ensureNoActiveRun`, stands in its use case.
  - A Run found started is failed at once, unless it ended just before that. A refused send whose Run
    ended meanwhile answers it as stored, no longer a `500`.

## Knowledge

- `[D]` 2026-12-29, the owner: "I think both? Like we should support cancel (stop) and guard with
  timeout." In answer to `[Q:ai]` 1 and 2 (an answer judged failed after 16 minutes unwritten, with
  the instruction lines of Fit's Decision 3) and to the Stop offered beside them. It replaces the
  refusal of a rule by a Run's age of 2026-12-16.
  Replaced in turn, the same day, 12:28 UTC: "I don't want to use time check by 16 mins, this is way
  complicate logic", and 12:34 UTC: "should be care about them and complicate code base? Maybe write
  few good errors which works in most cases and that it." So L4.
- `[D]` 2026-12-29, 12:23 UTC, the owner, of an api that dies between the commit and the send: "so
  lets skip it".
- `[D]` 2026-12-29, the owner: "cancelled?" of the card that offered a status `stopped`: a cancelled
  answer has a status of its own, `cancelled`, taken so by the session and told to him.
- `[D]` 2026-12-29, the owner: "yes" to `[Q:ai]` 2 of L3: a Cancel does not end the model's request
  for now; it ends, is billed and is not stored, and the limit of active Runs can be passed so.
- `[D]` 2026-12-29, the owner: no draft PR of a step alone, all steps at once.
- `[D]` 2026-12-29, the owner, of two hosts' clocks apart: "we already decided that this is not
  case". The rule of L2.5 and L3.5 that dated a Run after the chat's newest one is undone (L0.6).
- `[D]` 2026-12-29, 12:55 UTC, the owner, of a provider's error: "retry, but no by sqs retry, but
  retry by effect primitives", in place of "just fail on first attemt" (12:31). 13:05 UTC, of the
  retry's place: "I think this should be out side of llm-call? Only where we need we should wirte
  this?", then "yes" to its call at each site with its conditions kept in the kernel. So L5.
- `[D]` 2026-12-29, 13:07 UTC, the owner: "you could apply everything to 267". Read by the session
  as the retry and the end of the model's request on a Cancel (`cancel-llm-request`) both.
- `[D]` 2026-12-29, 16:30 UTC, the owner, of a service for a Run's moves: "we should not insert message
  here, only move run"; 16:37: "yes, and apply run-mover.ts". So L5.4.
- `[D]` 2026-12-29, 16:36 UTC, the owner, of `RunPickup`: "remove it and just fail". So L5.3.
- `[D]` 2026-12-29, 16:51 UTC, the owner: "RunTransition ok", one group for a Run's acts in place of one
  an act, with the line of `act-that-refuses-is-one-static` that asked for one. So L5.6.
- `[D]` 2026-12-29, 17:06 UTC, the owner: "ok" to `MessageAdmission` taken into the ask, with the rule's
  exception for an act one use case alone makes. So L5.7.
- `[N:ai]` `review all`, 2026-12-29, by Intent, Hunt, Rules, Design and Outside: no bug in the main
  path; settled by L0.5 and L0.6, the rest in the roadmap's `Later`.

- `[N:ai]` L0.8, proposed to the owner and not yet answered: a Cancel or a delete while the model
  answers ends the reply as `RunFinishedError` or `RunNotFoundError`, logged `reply skipped` and
  settled at once; no reply is stored, the answer is billed. The reply reads its Run again before it
  writes either end (`RunCompletion`). A Cancel between that read and the write still dies.
- `[N:h]` "OK" to two lines in `started-work-always-ends` (L0.9): an end the user asks for is no
  failure, which stands; with no age named nothing is overdue, which went with the age (L4).

## Later

Moved to [roadmap.md › From `stuck-runs`](../../knowledge/roadmap.md#from-stuck-runs).
