# The pickup finding of the code review, read a second time

The code review of the lab's branch ([code-review.md](code-review.md)) raised F1 from reading alone; a `reviewer` (`opus high`, 218,890 tokens) was given the claim and asked to show it by a run on a Postgres of its own or refute it, and to judge D4 and D2 with it. Its answer as it came. The two failing cases, their setup and the fix it saw turn them green are drawn into the fix of L11 by that fix's `shaper`.

## F1: confirmed

- `application/core/chat/use-cases/reply-to-message.use-case.ts:165` — bug — a message whose older Run (by `createdAt`) is `queued` and whose newer Run is `failed` → the event is acknowledged as "reply skipped", the Run stays `queued`, and every later ask or retry of the chat dies on the unique index — shown by the run below — the fix is the diff at the end of this section.

**What is true.**
1. The worker takes the message's newest Run by `createdAt`, so a failed Run with a later date hides the queued one, which nothing then ends.
2. At `4e31a77c48` the worker read the Run by active status, so the same rows were answered. This is a regression, brought in by `3c81071fb9` (L2.46). Its `Decision:` says "The message's newest Run is its active one when one is active", which is false here.
3. `d69d956ba4` (L11.5) fixed the same symptom for the wait on the limits. It left the gap between dating the Run and storing it, and it does nothing about differing clocks.

### The old code (item 1)
It read by status, never by newest or by id:
- `chat-aggregator.service.ts:113`: `const active = yield* runs.getOne({ ...where, status: activeRunStatuses })`
- `run-store.service.ts:57-58`: `getOne` calls `runs.selectOne(Where.encode(where))`

I ran it in a copy of `4e31a77c48` with the real repositories on Postgres. The rows were a queued Run at 5 s and a failed Run at 10 s. `ChatReplier.reply` succeeded and the older Run ended `done` (1 passed).

### The new code, step by step (item 2)
Paths are under `application/core/chat/` unless they start with `apps/` or `kernel/`.

| Step | Where | Possible as the finding says? |
|---|---|---|
| Two retries both pass the domain check | `use-cases/retry-message.use-case.ts:57-67`; the chat is read once, with no lock | Yes |
| The Run is dated before it is stored | `createdAt` generated at `:67`, insert at `:68`, no transaction | Yes |
| A refused send fails that Run | `:80` | Yes, and it frees the index for the other retry |
| The index accepts the older Run | `kernel/data/chat/run.table.ts:88`, one active Run per chat, blind to `createdAt` | Yes |
| The pickup refuses | `infra/data/message.repository.ts:62`, then `domain/run/run-pickup.ts:30` | `RunNotFoundError` |
| The handler | `apps/queues/chat/reply-to-message.handler.ts:25` | Logs "reply skipped" and ends in success, so SQS never redelivers |

### The run (item 3)
Command, in my copy of `8db0a381b7`, against my own `postgres:18-alpine`:
`bun --bun vitest run --config vitest.f1.config.ts application/core/chat/__e2e__`

The use cases, repositories, transaction and handler were real. The queue, the assistant, the usage meter and the usage limiters were doubles.

- **Sequential, no race.** The ask was dated 10 s and its send refused. The retry then ran on a clock reading 5 s.
- **Race.** Retry A waited on a real pool of one connection, held by another request. Meanwhile retry B was dated, stored, refused and failed. A's insert then passed.

Both cases failed the same way on the unchanged code:
```text
handler exit "success"      handler logs [["Info","reply skipped"]]
rows after delivery: 5 s queued · 10 s failed          (sequential)
                     0 s failed · 1 s queued · 2 s failed   (race)
later ask   ["runs_chat_id_active_index"]
later retry ["runs_chat_id_active_index"]
Tests  2 failed | 39 passed (41)
```
An hour later on the test clock, the Run was still `queued`.

Not shown: a real SQS delivery, the HTTP 500 itself (I saw the defect on the index), and two real api processes.

### How reachable (item 4)
The window is real but narrow, and nothing in the code closes it.

- **Clock difference between api instances, or a clock stepped back.** This needs no race, so the review understates it. One failed Run and one ordinary retry are enough, if the clocks differ by more than the time between the two Runs' dates. That is usually a person's reaction time, so a synchronised fleet should rarely hit it; I did not measure any skew.
- **The race.** B's whole life (insert, refusal or failure, update) must fit between A's lines 67 and 68.
  - In a long-lived process, the pool wait can hold A there.
  - On Lambda the pool is per invocation, so A would need some other stall. That is by reading, not run.
- **Today's exposure.** `docs/knowledge/roadmap.md` says no client offers a retry button yet, so only direct calls of `POST /chats/:chatId/runs` reach it.

The effect is permanent: I found no sweep of active Runs in the code.

### The fix (item 5)
Reading the active Run at pickup is the smaller fix. Carrying the Run's id changes `MessageRetried`, which the Intent rules out. I put the read into the message's own ordering, so it needs no second query and does not bring back the read that L2.47 removed on the owner's word.

```diff
// application/core/chat/infra/data/message.repository.ts
+import { desc, inArray } from 'drizzle-orm'
+
 import {
+  activeRunStatuses,
   DatabaseClient,
-  EntityOrder,
@@
-/** Every read nests the Runs `toRow` picks from, a user message's newest first. */
+/**
+ * A user message's active Run, else its newest: by time alone, a failed Run dated later by a rival
+ * or by another clock would hide the queued one from its worker.
+ */
+const activeThenNewestFirst: SelectOptionsOf<'runs'>['orderBy'] = (run) => [
+  desc(inArray(run.status, activeRunStatuses)),
+  desc(run.createdAt),
+  desc(run.id),
+]
+
+/** Every read nests the Runs `toRow` picks from. */
 const withRuns = {
   assistantMessageRun: true,
-  userMessageRun: { orderBy: EntityOrder.newestFirst },
+  userMessageRun: { orderBy: activeThenNewestFirst },
 } as const
```

With it:
- the 41 integration cases pass, my two included
- `bun --bun vitest run --project unit application/core/chat`: 199 passed
- the type check of `application`, and lint and format of the file, are clean

What the fix leaves:
- **A chat still nests its newest Run by time.** While A is active, an ask should still die on the index instead of answering 409 (by reading). After A completes, the chat still reads as failed, and I saw a retry then store another Run for the already answered message. The base ordered a chat's Run the same way, so this part is not a regression.
- **Texts to correct with it.** "Newest Run" is no longer exact in `domain/message/message.model.ts:40`, the doc of `reply` (`reply-to-message.use-case.ts:54`), the comment at `ask-message.use-case.ts:88`, `docs/knowledge/glossary.md:109,129-130`, and the lab's Intent, `lab.md:12`.

## D4: refuted as a behaviour change
- **Caller:** only `runtime/apps/workers.app.ts:38`, the worker Lambdas' entry. The workers' process never calls it.
- **What a start prints:** a wrong or missing `WORKER_QUEUE` still fails with `ConfigError: SchemaError(Expected "pinged" at ["WORKER_QUEUE"])`. A probe printed the same in both copies, base and head. `Config.Literals` refuses the name first, so the `orDie` at `packages/aws/queue/queues.ts:275` is unreachable.
- **Decided:** yes. `be17caebb8` (L8.7) says the old `ConfigError` "could not be reached … so it is a defect now", in its body rather than in a `Decision:` paragraph.

## D2: refuted
- **Variants:** two, `FailedRun | StartedRun` (`application/core/chat/domain/run/run-pickup.ts:15`).
- **Rule:** `choice-over-a-closed-set-is-total` allows it in its Applicability: "An `if` with an early return stands where one side of a choice of two (… a union's two variants) only leaves the flow (a refusal raised …) and the other goes on."
- **This case:** line 88 raises `RunStartedError` and the started Run goes on, so there is no finding. A third variant would end the exemption.

## Evidence and cleanup
The tests, setup, failing output and `fix.diff` are in `scratch:f1-evidence/`. I removed the container `f1-reader-pg` and both copies. `git status` of the tree is clean.

Not judged: the rest of the range `4e31a77c48..8db0a381b7`, as the brief asked only for F1, D4 and D2.
