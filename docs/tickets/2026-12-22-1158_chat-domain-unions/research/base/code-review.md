# The lab's branch, read by the `code-review` skill and held to the ticket's goals

Run on 2026-12-25 on the owner's word (`request.md`, parts 403 and 404) over `4e31a77c48..8db0a381b7`: one `general-purpose` agent on `fable high` ran the `code-review` skill at `high`, then held each finding to the Intent and the goals added later. The skill's run: 343,133 tokens, 100 tool calls; the agent around it: 156,974 tokens, 23 tool calls. The agent's report follows as it came; nothing in it was run.

## The report: code review of `4e31a77c48..8db0a381b7`, held to the ticket's goals

Worktree: `the lab's branch in its worktree` (branch `refactor/chat-domain-unions`, HEAD `8db0a381b7`, tree clean). Nothing was edited, committed, pushed or posted.

### Part 1: the skill's findings

**How it ran.** `code-review` with `high 4e31a77c48..8db0a381b7`, as a fork on `claude-fable-5-2` at effort high: 343,133 tokens, 100 tool calls, about 19.7 minutes. It started no subagent; its four angles ran inline, with one compaction mid-run and a second "add what the list lacks" pass that added nothing. It ran only `git` reads and file reads, no test.

**What it accepts.** Only a target; it takes no path filter and no free text, so the scope could not be passed in. By its own choice it left `.claude/`, `docs/` and `.misc/` out of the diff it read, and read `repos/` only as library reference.

**What it returned.** One finding. Its last message held five; the four graded `pre_existing` were filtered out of the result because `--include-pre-existing` was not passed. The array below is that last message, verbatim.

```json
[
  {
    "file": "application/core/chat/use-cases/reply-to-message.use-case.ts",
    "line": 165,
    "summary": "A retried message can stay queued forever and block its chat, because the worker takes the message's newest Run by `createdAt` (`userMessage.run`, relation ordered in `infra/data/message.repository.ts:62`) instead of its active one. The old `ChatAggregator.start` read the Run by `status: activeRunStatuses`; now any failed Run dated later hides the queued one. Fix: read the message's active Run by status at pickup, or carry the Run's id in `MessageRetried`.",
    "failure_scenario": "Two retries of one failed message race (double click, two tabs). Retry A generates its Run's `createdAt` (`retry-message.use-case.ts:67`) and then waits for a pool connection at `runs.insert`. Retry B generates a later Run, inserts it, SQS refuses its send, and B fails that Run. A's insert now passes `runs_chat_id_active_index` and its event is sent. The worker reads the newest Run (B's, failed), `RunPickup.startOrAbandonRun` answers `RunNotFoundError`, and the handler logs 'reply skipped' and acknowledges. A's Run stays `queued` with nothing to end it. The chat's newest Run reads failed, so each later ask or retry passes the domain check and dies on the unique index (500). A clock stepped back, or skew between api instances, gives the same order. Read from the code, not run.",
    "severity": "important"
  },
  {
    "file": "application/core/chat/use-cases/ask-message.use-case.ts",
    "line": 92,
    "summary": "Two asks on one chat at once end in a 500 for the loser instead of the 409 `RunActiveError`. The second `createMessage` after the limits' wait judges the same `chat` read at line 75, so only `runs_chat_id_active_index` refuses and `DbQuery.orDie` turns it into a defect; `retry-message.use-case.ts:67` has the same shape. Fix: read the chat again after the wait, and answer a violation of that index as `RunActiveError`.",
    "failure_scenario": "A user submits twice. Both requests read the chat with no active Run and both pass both `createMessage` checks. The first commits its message and Run; the second transaction's `runs.insert` hits the partial unique index and dies, so the client gets a bare 500 (its message insert rolls back). The lab's Later list records this as the roadmap's known lost race; the change widens the window by the limiter's reads.",
    "severity": "pre_existing"
  },
  {
    "file": "application/core/chat/domain/run/run-pickup.ts",
    "line": 36,
    "summary": "A second delivery of the same event while the first worker is still answering fails the live Run as abandoned, and the first worker's reply is then thrown away after the model was billed. A `started` Run found at pickup is always moved to failed, as no one can tell a dead worker's Run from a live one's. Fix: tell them apart, for example by a lease or heartbeat time on the started Run, and fail only a stale one.",
    "failure_scenario": "SQS delivers `UserMessageCreated` twice (a standard queue's duplicate, or a reply plus its summary outlasting the 15-minute visibility timeout). Handler 2 reads the Run `started`, writes it `failed` with `RunStartedError`'s text and acknowledges. Handler 1 gets the model's answer (billed), then `completeRun`'s `runs.update(completed, { status: ['started'] })` matches no row and dies. The transaction rolls back the assistant message, the tail's guarded `moveToFailed` dies too, and the user sees a failed Run for a reply that was produced. Same behaviour as the old `ChatAggregator.start`.",
    "severity": "pre_existing"
  },
  {
    "file": "application/core/chat/use-cases/title-chat.use-case.ts",
    "line": 51,
    "summary": "The title job pays for a model call before it checks that the chat is still untitled, so a title already set by the user or by an earlier delivery costs a billed call whose answer is dropped. `assistant.proposeTitle` runs at line 51 and the untitled read only at line 62. Fix: move the `chats.getOne({ ...untitled, … })` read before the model call and keep the guard on the write.",
    "failure_scenario": "`ChatInitialized` is delivered twice, or the user renames the chat before the worker picks the event up. `title` reads the first message, calls the model and bills the user through `meter.billTo`. Then `chats.getOne` with `title: Option.none()` fails `ChatNotFoundError`, which the handler logs as 'title skipped'. One billed usage is recorded per such delivery with nothing stored.",
    "severity": "pre_existing"
  },
  {
    "file": "application/core/chat/domain/chat-context/chat-context-cutter.ts",
    "line": 103,
    "summary": "When a cut is due but the split drops nothing, the cut summarises every remaining message and still keeps them all, so the next prompt is larger, not smaller, and a summary is billed for no saving. This happens when no completed Run gives a size (line 53) or the previous reply's usage makes the whole context look as if it fits. Fix: return `Option.none()` when `dropped` is empty, or drop all but the last message there.",
    "failure_scenario": "The first message of a chat is a very large paste and its reply's usage passes the cut's share of `chatContextTokensLimit`. `splitToCompact` reads no size from stored messages (the user's Run is still `started`), so it returns `dropped: []`. `cutIfDue` builds `toSummarise` from `remain`, the summariser is called and billed, and the stored context is the summary plus the same messages from the same head. The next reply sends both. The logic moved unchanged from `ChatContextTokenizer.splitToCompact`.",
    "severity": "pre_existing"
  }
]
```

I label them F1 (important) and P1 to P4 (lower, `pre_existing`) in order.

**Line check, mine.** I opened each cited line at HEAD.
- F1 holds: `reply-to-message.use-case.ts:165`, `message.repository.ts:62`, `retry-message.use-case.ts:67`, and the old read by status at `4e31a77c48:application/core/chat/services/chat/chat-aggregator.service.ts:113`.
- P1 (`ask-message.use-case.ts:92`, chat read at `:75`), P2 (`run-pickup.ts:36`) and P4 (`chat-context-cutter.ts:103`, `:53`) hold.
- P3's line is off by two: `assistant.proposeTitle` is at `title-chat.use-case.ts:53`; `:51` is an argument of the read before it. The untitled read is at `:62`, as it says.
- No scenario was run, by the skill or by me.

**Lower: candidates in the skill's notes that it left off its list.** These come from its compaction summary, not its returned list.
- **D1, graded "important" in its notes, then dropped.** A lost update from whole-model chat writes: each writer reads the chat and writes `title` and `context` both, with no guard.
  - Places: `reply-to-message.use-case.ts:126` (`cutChat`), `controllers/user-chat-controller.ts:118` (`renameChat`), `title-chat.use-case.ts:63`, root at `infra/data/chat.repository.ts:92`.
  - Scenario: a rename that commits between `cutChat`'s read and its write is reverted; a rename or title job that read before a cut commits writes the old `context` back, and the cut is lost and billed again.
  - The old `ChatStore.update` wrote "Only `fields` and the time … so a rival's column keeps its value" (`4e31a77c48:application/core/chat/services/chat/chat-store.service.ts:75`).
  - It dropped D1 after reading commit `b045bb4956`'s message, whose `Decision:` says the owner's instruction (part 383) breaks `update-writes-only-what-it-changes` with exactly this cost.
- **D2.** `reply-to-message.use-case.ts:88`, `if (started.status === 'failed')`, a branch on one case of `RunPickupOutcome`. Its note: "likely not a violation (weak/nit; probably drop)".
- **D3.** The init migration renamed and edited in place (`kernel/data/migrations/20261222142056_init/migration.sql`): a database that applied `20261218142557_init` fails on it and holds the old enum values. Its note: "nit/important (lab docs record resets)".
- **D4.** `QueueHandlers.fromConfig` now dies where it failed `ConfigError`. Its note: "weak". I saw `Effect.orDie` at `packages/aws/queue/queues.ts:275` and the old `ConfigError` at base `:276`, as grep lines only.
- **D5.** Convention candidates it never confirmed with a quoted rule: the verb `select` on repositories, and `create…` on pure builders.

**The read was not fully independent of the plan.** Before settling its list the skill ran two `git grep`s over `docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md` (lines above 8300, the `Later` list) and read the messages of `b045bb4956`, `d69d956ba4` and `88f2a8ab4f`. P1's text cites the lab's `Later` list, and D1 was dropped on a commit's `Decision:`.

### Part 2: each finding against the goals

Goals: the Intent (`lab.md:5-25`), and the four added later. I number the later ones G1 (repositories take and answer whole models), G2 (no domain unit named `…Aggregate`, `…Service` or for its use case's act), G3 (`usage`, `user`, `identity`, then `packages/`, take the chat's form) and G4 (the code is restructured, not changed, and must match what there is now).

- **F1** bears on G4 and the Intent's "Preserve existing policies and behavior". Fixing it serves G4: the old pickup took the active Run by status. Of the skill's two fixes, a read of the active Run by status is neutral to G1; carrying the Run's id in `MessageRetried` works against the Intent's "the queues … stay the same" (`lab.md:21`), as it changes an event's payload.
- **P1** bears on G4 and "the refusals … stay the same". Fixing it here works against G4: the 500 is the behaviour before the change. The wider window comes from the limits placed after the chat's check, which the Intent asks for (`lab.md:16`, `:21`).
- **P2** bears on G4 and the No-go "No new table or column". Fixing it as the skill proposes (a lease or heartbeat time) works against both.
- **P3** bears on G4 only. Fixing it is a small behaviour change, so slightly against G4 and neutral to the rest. Under G1 the fix has a trap: a chat read before the model call and written whole after it puts back a `context` cut meanwhile, so the early read must not be the one written.
- **P4** bears on G4 only. Fixing it works against G4 in this change; the logic moved unchanged.
- **D1** bears on G1 and G4, which pull apart here. Writing only the changed column serves G4 and works against G1. A guard on what was read keeps G1 and restores "a rival's column keeps its value", at the price of a rename that can now miss. That guard already exists for prices: `llm-price-refresher.service.ts:58`, `prices.update(price, { updatedAt: [price.updatedAt] })`.
- **D2** bears on the Intent's "Code branches by a total match over a union" (`lab.md:14`). A total match there serves it and is neutral to G1 to G4.
- **D3** bears on the No-go "the one `init` migration regenerated". It is what the Intent asks for; adding a second migration would work against it.
- **D4** bears on G4. Restoring the `ConfigError` serves it; neutral otherwise.
- **D5** bears on G2 loosely (verbs, not unit names). Neutral: `b045bb4956`'s message names `verb-marks-the-kind-of-work` as bent on the owner's instruction.

### Goals the tree at HEAD visibly does not meet (my own reading, not the skill's)

1. **Intent `lab.md:13`: `ChatAsk`, `ChatRetry`, `MessageReply`, `ensureAllowed`, `build…Fields`, the verbs `queue`/`start`/`complete`/`fail`.** None exists: `git grep -E "ChatAsk|ChatRetry|MessageReply\b|ensureAllowed|build[A-Z][A-Za-z]*Fields"` over `application apps kernel packages runtime` (no `.md`) returns nothing.
   - The acts are `MessageAdmission.createUserMessage` (`domain/message/message-admission.ts:12`), `RunRetry.createQueuedRun` (`domain/run/run-retry.ts:16`), `RunPickup.startOrAbandonRun` (`domain/run/run-pickup.ts:24`) and `RunFactory.create…`/`moveTo…` (`domain/run/run-factory.ts:22-54`).
   - "A skipped check does not compile" no longer holds: `MessageFactory.createUserMessage` takes `Pick<Chat, 'id' | 'userId'>` (`domain/message/message-factory.ts:26-27`), so a use case that skips the admission compiles.
   - G2 overrides the names, so the Intent's sentence is stale; the compile-time property is a real loss, which `b045bb4956`'s message names.
2. **Intent `lab.md:14`: total match over a union.** `use-cases/reply-to-message.use-case.ts:88` branches on one status. `domain/run/run-policy.ts:6` and `:9` admit variants by a list (`Run.isAnyOf(…)`), so a status added later is refused with no compile error.
3. **Intent `lab.md:16`: use cases "read in their main function and hand prepared values to their steps".** `cutChat` reads the chat inside a step, inside the transaction (`reply-to-message.use-case.ts:125`). This follows from G1's whole-model write.
4. **Intent `lab.md:18`: "Repositories that answer in rows, a row mapper per record".** They answer models (`infra/data/chat.repository.ts:54`, `:61`; `run.repository.ts:52`, `:58`) and `infra/` has no mapper file. G1 overrides; the Intent's line is stale.
5. **Intent `lab.md:21` and its quote at `:23`: behaviour stays but for the listed changes.** Three changes at HEAD are not on the list in lines 5 to 25:
   - the pickup by the newest Run, not the active one (F1, `reply-to-message.use-case.ts:165`);
   - a chat's update writing `title` and `context` both (`chat.repository.ts:92`, whose doc at `:46-48` says a rival's change "is overwritten");
   - `fromConfig` dying (`packages/aws/queue/queues.ts:275`, seen as grep lines).
6. **G3, the folders.** `usage`, `user` and `identity` do not have the chat's layout.
   - Chat: `infra/data/`, `infra/adapters/`, `infra/settings/`, `services/<name>.ts` with no suffix.
   - Usage: `application/supporting/usage/data/llm-price.repository.ts`, `…/adapters/llm-price-page.client.ts`, `…/services/facade/llm-price-refresher.service.ts`, and a setting beside its service (`…/services/facade/user-llm-usage-calculator/user-llm-usage-limit.ts`).
   - User: `application/generic/user/data/user.repository.ts`, `…/services/facade/user-reader.service.ts`.
   - Identity: `application/generic/identity/services/facade/identity-authenticator.service.ts`.
   - `application/CLAUDE.md:7` and `:16-19` keep the two layouts apart on purpose. Whether "the chat's form" includes the folders is the owner's to say.
   - On the repositories they did take it: whole models in and out (`llm-price.repository.ts:27-50`, `llm-usage.repository.ts:59-69`, `user.repository.ts:27-37`), and no `Store`, `Entity`, `Statement`, `Keyed` or `makeInsert` name is left in source by `git grep`.
7. **G3 and G2, the instruction file lags the code.** `application/CLAUDE.md` still states the older form:
   - `:16` "entities";
   - `:63-64` "user's and usage's Stores";
   - `:65-69` "`<Model>Factory` (the moves, named for the act…)" and "a domain service `<FirstModel><Operation>` … (`ensureAllowed` …)";
   - `:72-73` "Aggregates: …" and "`UserStore.create`";
   - `:84-86` "a Store", `makeInsert`;
   - `:104-113` `<Name>Entity`, `<Name>Statement`, `setColumns`, `Keyed`.

   The lab's `Later` list seems to record these as pending rule diffs (`lab.md:8334-8335`, seen only as lines of the skill's grep output).
8. **G2, the names.** No class in `application` carries `Aggregate` or `Service` (`git grep -E "class [A-Za-z]*(Service|Aggregate)"` returns nothing). `RunRetry` (`domain/run/run-retry.ts:11`) is named for the act of `RetryMessageUseCase.retry`. `RunPickup` (`run-pickup.ts:18`) and `MessageAdmission` (`message-admission.ts:10`) are named for a moment or act rather than for what they make. Whether any of the three falls under the ban is the owner's call; `RunRetry` is the closest.

### Unverified

- **Nothing was run.** Every scenario above is read from code, by the skill and by me.
- **Not reviewed by the skill:** `.claude/`, `docs/` (so `docs/knowledge/` too) and `.misc/` — about 525 of the range's 769 files by its count. The 105 test files were "not reviewed in detail". `apps/web` got a stat and one grep for the old status words. `Makefile` and `scripts/` never appear in its commands.
- **Read by the skill as diff only** (cut to 170 to 260 characters a line): `packages/aws`, `packages/config`, `packages/ui`, `runtime/`, `application/generic`, usage's services and domain. The chat module, `packages/schema`, `packages/db` and `kernel/data` it read as whole files.
- **Never tried at this size:** the skill's conventions angle produced no finding with a quoted rule, and its output cap of 10 was not reached.
- **Read by me:** at HEAD only the lines cited above, `application/CLAUDE.md` whole, `application/core/chat/CLAUDE.md`, the file lists of `application/` and `packages/`, and `lab.md:5-25`. I did not read the diff itself, any test, `docs/knowledge/`, the migration, `apps/`, `runtime/` or `kernel/`.
- **G3 for `packages/`:** I found no criterion in what I read for what "the chat's form" means there, so it is not judged.
- **No-gos not checked:** "No new table or column", "No tests of types alone", and "No edit of a rule or a `CLAUDE.md` line before the code is accepted". On the last, the range edits 37 rule files and `application/CLAUDE.md`; a line of the skill's grep output (`lab.md:3973`) says the owner lifted it for two steps, which I did not open.
- **"No chat examples in the rules":** checked only by a grep of the added lines of `.claude/rules` for chat words, which found none.
- **Lab text outside lines 5 to 25:** `lab.md:8334-8335` and `lab.md:3973` are known only as lines of the skill's grep output.
