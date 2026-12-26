# Review of the names: `AskableChat`, the checks that hand a value back, the domain's classes and methods

What a workflow of ten agents returned on 2026-12-24 for the owner's order of parts 293 and 294 of
[request.md](../../request.md): one `researcher` (`opus medium`) mapped the places; four `shaper`s
(`opus high`) each built one proposal in a scratch copy; four `reviewer`s (`opus high`) each tried to
refute one; one `reviewer` (`opus high`) compared them and looked for what all missed. 2,142,493
tokens, 313 tool calls. Nothing of it is in the tree: the owner picks first.

Beside this file, as each agent returned it: `names-<a|b|c|d>-proposal.md` with its code, rules and
docs diffs (a: names alone; b: ready models; c: one call per act; d: policies apart), and
`names-mix.diff`, the option the last reviewer built. The main session reran none of the agents'
checks; "run" in these texts is the agent's own.

## The comparison and the recommendation (the last reviewer)

`=` means the proposal says "unchanged" or does not touch the place. **OPEN** in the first column means the map raises a doubt there and no proposal ends it. "(not built)" means named in the text only.

| Place | A: names | B: ready models | C: one call per act | D: split |
|---|---|---|---|---|
| P1 `ChatAsk.ensureAllowed` | `requireSettledChat(chat): Result<SettledChat, RunActiveError>` | same name, takes `Chat`, answers the class `SettledChat` | `ChatAsk.ask(chat, text): Result<MessageFields<'user'>, RunActiveError>` | `ChatPolicy.ensureNoActiveRun(chat): Result<void, …>`, called by `ChatAsk.buildMessageFields(chat, text): Result<MessageFields<'user'>, …>` |
| P2 `ChatRetry.ensureAllowed` | `requireFailedRun(chat): Result<FailedRun, …>` | `requireFailedRun` | `ChatRetry.retry(chat): Result<RunFields<'queued'>, …>` | `ChatRetry.buildRunFields(chat): Result<RunFields<'queued'>, …>` |
| P3 `RunPolicy.ensureActive` | `requireActiveRun` | `requireActiveRun` | gone, folded into P33 | gone, folded into P33 |
| P4 `LlmCall.ensureFinished` | = (pipe step, excepted in the rule edit) | `requireFinished` (not built) | = (excepted) | = (excepted) |
| P5 `RunLimitPolicy.ensureBelow` | parameter `activeCount` | = | = | = |
| P6 `RunLimiter.ensureWithinLimits` | = | = | = | = |
| P7 `LlmUsageTotalsPolicy.ensureBelow` | `ensureBelowLimit` (not built) | = | = | `ensureBelowLimit` (not built) |
| P8 `ensureBelowBudget` | = | = | = | = |
| P9 `ensureBelowLimit` | = | = | = | = |
| P10 `LlmUsageGlobalBudgetLimiter.ensureBelowBudget` | = | = | = | = |
| P11 `ConfigWriter.ensureWritable` | = | = | = | = |
| P12 `AskableChat` | type `SettledChat`, same three fields | class `SettledChat`, a whole chat, plus the union `SettledRun` | gone | gone |
| P13 `MessageFields` | = | = (only the insert makes an id and a time) | = | = |
| P14 `RunFields` | = | = (same reason) | = | the type stays; `RunFactory.queue` becomes the one builder |
| P15 `ChatFields`, `ChatWhere`, `ChatSet` | = | = | = | = |
| P16 `RunWhere`, `MessageWhere` and the like | = | = | not mentioned | = |
| P17 the use cases' `…Where` | = | = | not mentioned | = |
| P18 `ContextMessage` | = | = | not mentioned | = |
| P19 `ContextUsage` | `RunUsageTokens` (its reviewer: hides two of the four counts) | = ("weak name") | named, not solved | named, not solved |
| **OPEN** P20 `StoredChatContext` | = | = | named, not solved | named, not solved |
| **OPEN** P21 `ChatContextCut.summarised` | = (`toSummarise` "slightly truer") | = | not mentioned | = |
| P22 `RunStartOutcome` | = | = | = | moves to `message-reply.ts` |
| **OPEN** P23 anonymous `reply` arguments and answers | = | = | not mentioned | = |
| P24 answers of `insert` and `update` | = | = (a rule gives them) | not mentioned | = |
| P25 `LlmUsagePricing.build` | `buildUsageFields` (not built) | = | = | = |
| P26 the price types | = | = | = | = |
| P27 `UserLlmUsageOwner` | `UserLlmUsageBilling` (not built; the glossary bans "billing") | = | "needs a rename", none given | named, not solved |
| P28 `LlmUsageTotalsFields` | = (take the model) | type gone; `UserLlmUsageState.build(totals: LlmUsageTotals, …)`, built over L4 v8 | = | take the model (not built) |
| P29 `LlmUsageWhere`, `LlmPriceWhere` | = | = | not mentioned | = |
| P30 `UserCredential`, `UserWhere` | = | = | = | = |
| P31 `recognise`, `generateSecret` | = | `RecognisedUser` for `recognise` (not built) | = | = |
| P32 `RunFactory.start`, `complete`, `fail` | = | = | = | = |
| P33 `RunFactory.buildStartOutcome` | = | = | `buildStartOutcome(newest: Run): Result<RunStartOutcome, RunNotFoundError>` | `MessageReply.buildStartOutcome(newest: Run): Result<…>` |
| P34 `MessageReply.complete` | = | = | = | = |
| P35 `ChatContextCutter.cut` | = | = | = | = |
| P36 `LlmPriceChanges.diff`, usage's State groups | = | = | = | = |
| P37 the parameter `askable` | `settledChat` | `settledChat` | gone; `fields` | gone; `fields` |
| P38 the name `ensureAllowed` | `require<Model>` | `require<Model>` | the act's verb | `build…` that can refuse |
| **OPEN** P39 `ChatContextBuilder`, two senses of "context" | = ("the odd name is the model") | left open | named, not solved | = |
| **OPEN** P40 `RunStartedError`, `RunNotFoundError` | = (stored text, wire) | left open | named, not solved | = |
| **OPEN** P41 `AskedMessage` | = | left open | named, not solved | named, not solved |
| **OPEN** P42 budget typed `LlmUsageLimit`, model file with an error alone | = | = | not mentioned | = |
| `ChatAsk.isNew` | `isNewChat` | = | =, asked of the read `chat` | `ChatPolicy.isNew` |

| Overall | A | B | C | D |
|---|---|---|---|---|
| `ensure` in chat answers nothing | yes | yes | yes | yes |
| A ready model comes back before the write | no | a chat, yes; a message, no | no | no |
| Forgotten check fails to compile | yes | yes | yes | yes |
| Hand-written `{ id, run: none, userId }` is refused | no | yes, but `new SettledChat({ …, run: none })` compiles | no | no |
| Rules to edit, plus one line of `application/CLAUDE.md` | 2 | 2 | 4 | 4 |
| Source lines | +50 −45 | +48 −43 | +72 −83 | +113 −118 |

### Where the proposals and their reviewers disagree

- Is the verb `require` unused? A says no function of the project starts with it. B's reviewer says a search of docs/knowledge finds nothing. A's reviewer cites one use. A's reviewer is right: `git grep -nF requireActive` prints docs/knowledge/architecture.md:449, `yield* customers.requireActive(customerId)`, a check whose answer is dropped. The other search used `\b…\w` in a pattern; run that way here it prints nothing, so the pattern failed, not the text.
- Can the hand-written `{ id, run: Option.none(), userId }` still be passed? C says that hole closes. D says 'no such argument exists'. D's reviewer says it still compiles, and C's reviewer did not catch it for C. D's reviewer is right, and the same holds for C. I type-checked `ChatAsk.ask({ id: chat.id, run: Option.none(), userId: chat.userId }, 'x')` in names-gaps/mix, whose `ask` has the same parameter type as C's and D's: no error. Only B refuses that literal.
- Does the drawn stack have type errors? C reports 35 errors over HEAD with L4 v9, L6 and L10. C's reviewer reports none. The reviewer is right: in names-gaps/stack all six diffs applied (L4 v9 code and instructions, three of L6, L10 v2) and the type check with `-b --force` exited 0 with 0 errors. B's 3 errors belong to L4 v8, which imports `@effect/sql-pg` in scripts (usage-shape-v8.diff:5084). A search of v9 for that package finds nothing.
- Does L10's diff fail on a documentation hunk? A's reviewer says it fails at architecture.md:326 and D at roadmap.md:677, while C says it applies. It applies whole when L4 v9's instruction diff is applied before it (run in names-gaps/stack). So the first failure comes from a missing earlier diff, not from a proposal. D's failure at roadmap.md:677 came over D's own docs diff, which I did not rerun.
- Which checks in scripts/ hand a value back? A names three (`ensureStage`, `ensureLinked`, `ensureKind`). C and D name `ensureStage` and `ensureLinked`. That is HEAD. In the settled drawing research/l7/scripts-shape-v2.diff, `ensureKind` and `ensureLinked` answer `Result<void, …>`, while `ensureStage` answers a string and the new `ensureListed` answers a `Worktree`. So a void `ensure` leaves two places to settle, and no proposal names `ensureListed`. A's reviewer found it.
- Does D's code already fit `verb-marks-the-kind-of-work`? D says yes, its reviewer says no. The reviewer is right. The rule gives refusing on a condition to `ensure` and adds 'a verb below never names another kind of work'; three of D's `build…` refuse. D's own rule edit adds 'or refuses where a rule forbids it' to `build`. The act's own verb needs no such edit: 'Domain act: its own verb … in place of this list'.
- Do the owner's words support C's one call? C quotes part 152 ('accept verify and return fields yes? So it should reflect action') as support. Its reviewer says they do not. The reviewer is right (request.md:1926-1945): he was questioning a one-word verb, and in part 154 he took the split. Part 143 calls `MessageAsk.decide(chat, text): Result<MessageFields<'user'>, RunActiveError>` 'wrong, it outof line', and part 146 says 'bad and it hard to understand from namings what it does and why'.
- Is D free of that same reversal? D lists what it reverses but not part 143, and its reviewer did not raise it. D's `ChatAsk.buildMessageFields` has the same signature and nearly the same body as the `decide` he quoted there: `Result.map(ChatPolicy.ensureNoActiveRun(…), () => …)`. A search of the four proposal.md files for `MessageAsk` and `143` finds nothing. Both C and D bring that form back. His newest words ('aggregator service compose policies and factories') ask for it again, so it is his to reverse, but he must be told.
- May `SettledChat` be a `Model.Class`? B says yes, by its neighbour `AskedMessage`. Its reviewer says no. The reviewer is right by the text: `effect-model-variants` is strict, 'a record no table holds is a `Schema.Class`', and a strict clause does not follow neighbours. B's reviewer built the `Schema.Class` form: type check 0, 228 tests pass.

### What all four missed

- AN OPTION NOBODY DREW, built and green: D's structure with the acts' own verbs. The policy answers nothing, one pure service per act calls it, and the method is named for the act, so no `build` refuses.

  ```ts
  // chat-ask.ts
  static readonly ask = (
    chat: Pick<Chat, 'id' | 'run' | 'userId'>,
    text: string,
  ): Result.Result<MessageFields<'user'>, RunActiveError> =>
    Result.map(ChatPolicy.ensureNoActiveRun(chat), () => ({
      author: 'user', chatId: chat.id, text, userId: chat.userId,
    }))
  // ask-message.use-case.ts
  const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
  const messageFields = yield* Effect.fromResult(ChatAsk.ask(chat, text))
  yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
  const message = yield* createMessage(messageFields) // AskedMessage, the ready model
  ```
  The others: `ChatRetry.retry(chat)` and `MessageReply.start(newest: Run): Result<RunStartOutcome, RunNotFoundError>`. Run in /private/tmp/claude-501/s/081770698815/scratchpad/names-gaps/mix: type check exit 0; lint clean on 72 files; 228 tests of chat and apps/api pass; 550 in the whole unit project. A started Run let through turns 3 cases red; the check dropped from `ask` turns 2 red. Over L4 v9, L6 and L10 it type-checks and 556 unit tests pass. Diff: /private/tmp/claude-501/s/081770698815/scratchpad/names-gaps/mix.diff (source +111 −118, tests +162 −138).

- RULE EDITS THE MIX NEEDS, each on the owner's word, none drawn as a diff yet. (1) `business-rule-is-pure`: 'a check and a build apart, the build taking what the check hands back' becomes one function named for the act, which calls the void check. C's text plus D's sentence on the policy is a base. (2) `status-move-is-a-typed-function`: 'hands back the record narrowed', only if the reply's part is taken; D's wording is false for four direct calls, as its reviewer showed. (3) `verb-marks-the-kind-of-work`: `ensure` hands back nothing, or a pipe step's own value; `build` stays as it is. (4) `pure-code-returns-plain-values`: one phrase. (5) application/CLAUDE.md, rule groups: `ensureAllowed` leaves; 'the act's verb' is already there.
- WHAT THE MIX REVERSES: parts 143 and 146 (the one-call form he called wrong, now under the act's name); parts 145, 149, 152 and 154 (`ensureAllowed` with `AskableChat`; `ChatPolicy.ensureNoActiveRun` returns); part 156 (`ChatRetry.ensureAllowed`, `isNew` in `ChatAsk`, no `ChatPolicy`); part 212, answer 4 (`RunPolicy.ensureActive` apart from `buildStartOutcome`), only with the reply's part; the Intent, lab.md:13, 'a `Result` check and a pure build, which the use case composes'. Kept: 'We should do it as DDD service', 'it should reflect action', and no `ChatAggregator`.
- A SECOND OPTION NOBODY DREW, type-checked in a probe only: keep one name, `chat`, and put the check in the read's pipe, `const chat = yield* chats.getOne(…).pipe(Effect.flatMap((read) => Effect.fromResult(ensureSettled(read))))`. The check hands back every field of the chat with `run` narrowed, by a type derived from `Chat`: no second class, no `askable`, no rule edit on `ensure`. The bare three-field literal is refused (TS2739). But `ensure` still answers a value, which is his complaint.
- NOT SAID PLAINLY ENOUGH TO THE OWNER: no option hands back a ready message before the write. `effect-model-variants` lets only the insert make the id and the time, and the lab's No-gos exclude `DraftMessage`. The ready model is what `createMessage` answers after the insert, `AskedMessage`, as today.
- PLACES WITH A DOUBT NO PROPOSAL ENDS: P20 `StoredChatContext`, P21 `summarised`, P23 the anonymous shapes, P39 the two senses of 'context', P40 `RunStartedError` and `RunNotFoundError`, P41 `AskedMessage`, P42 the budget typed as a limit. P19 and P27 got a name only from A, and its reviewer refuted both. The owner asked to 'audit names of classes and methods': only A tried it, and no one drew a list he can answer name by name.
- NAMES IN THE MAP'S AUDIT THAT NO PROPOSAL WEIGHS BY NAME: `RetryMessageWhere` and `TitleChatWhere` (each names another model than its object), `ReplyMessageWhere` beside `ReplyToMessageUseCase`, `LlmModel`, `LlmTokenPrices` under the parameter `price`, `UserLlmUsage` beside `LlmUsage`, `RefreshLlmPriceUseCase` (singular).
- THE EDITED `ensure` RULE LEAVES OPEN WORK in every proposal: L7's drawn `WorktreePolicy.ensureStage` and `ensureListed` hand a value back. They need L7 redrawn or a `Later` line.
- CLAIMS NOBODY RAN: any e2e file; `make check`; an agent writing code under any of the new rule texts; A's renames in usage; B's `RecognisedUser`, `requireFinished` and `requireStage`; D's Markdown lint, not rerun by its reviewer; C without the reply's part (226 tests), claimed by C and not rerun; the mix without the reply's part; the regenerated module-design.svg (C and D edit the readme's drawing).
- RULES NOBODY READ among the 36 files that `make review-rules` lists for the ask's two files: data/tables, effect/layers, principles/deliveries. Of the test rules: tests/backend and tests/doubles. By their Subjects none governs what changes here. I read whole four files the others left closed: principles/imports, principles/module-edges, principles/module-flows and tests/levels. I found no break by the mix; `removed-case-leaves-its-claim-proven` (strict) asks the commit message to name where the claims of the removed `RunPolicy` cases now live.
- FOR THE MAIN SESSION, not part of the choice: nine packages nested inside themselves are still in /Users/v/lab/app-template/node_modules/.bun, dated Dec 24 11:38 to 11:40 (alchemy, drizzle-kit, drizzle-orm, pg, testcontainers, type-fest, vite, vitest 5.0.5 and 5.1.0). Two more links dated Nov 24 are older. I removed nothing. `git status` of the main tree is clean.

### Its recommendation

Take the mix: D's structure with the acts' own verbs. `ChatPolicy.ensureNoActiveRun` answers nothing. `ChatAsk.ask`, `ChatRetry.retry` and `MessageReply.start` refuse, or answer what the use case stores.

Why: it is the split he added last. `AskableChat` disappears instead of being renamed. `ensure` in chat is always void or an error, and no `build` refuses. Built, tests green.

Cost: he gets the message's fields, not a ready message; the insert makes the id and time. Only the ask has a separate policy. The check is hidden inside `ask`. Four rules and one `application/CLAUDE.md` line change. It brings back the one-call form he called "wrong" in part 143, so tell him first.

Ask him separately about `MessageReply.start`: it reverses part 212, and without it one `ensure` still returns a value.

If he prefers a visible check step, take B with `SettledChat` as a `Schema.Class`.

The remaining names need their own list.

### Not judged by it

Not run: e2e files and `make check`, as the limits forbid them. I did not rerun each reviewer's own breaks or the four proposals' own test runs; I ran the mix, the probes and the drawn stack. The mix has no docs or rules diff, so L4's instruction hunks over such edits were not checked for it. usage, user and identity were applied, type-checked and unit-tested, not reviewed line by line. In request.md I read parts 143 to 160 and 212; in lab.md the Intent and the lines on the ask and the retry. The rule files data/tables, effect/layers, principles/deliveries, tests/backend and tests/doubles were read by their Subjects alone.

## The four proposals, each with its refuter's verdict

### A — Names alone: `require<Model>` hands a model back, `ensure<Condition>` hands nothing back

The proposal whole: `names-a-proposal.md`. Its summary:

Split the one verb into two and change no shape. `ensure…` stays a check that passes or fails. `require…` is a check that hands a value back, and its name ends with that value's type: `ChatAsk.requireSettledChat`, `ChatRetry.requireFailedRun`, `RunPolicy.requireActiveRun`. `AskableChat` becomes `SettledChat`, the glossary's word for a completed or failed Run. Four smaller names in chat are corrected too. Built and green in a copy. It needs one rule edit, one rule example and one CLAUDE.md line. The limit: `SettledChat` is still `{ id, userId, run }`, so the owner gets a true name, not the ready model he also asks for.

**Reverses:**

Names only; the form of each decision stays.
- lab.md, [D] 2026-12-23 (parts 145, 146, 149, 152, 154): "`ensureAllowed` hands back an `AskableChat`, `buildMessageFields` takes it and answers the insert's fields". The names `ensureAllowed` and `AskableChat` go.
- lab.md, [D] 2026-12-23 (part 156): "the retry takes the ask's form (`ChatRetry.ensureAllowed`, `buildRunFields`), `isNew` joins `ChatAsk`". The names `ensureAllowed` and `isNew` go.
- The Intent, lab.md line 13: "its `ensureAllowed` hands back the narrowed value its `build…Fields` takes, so a skipped check does not compile". The name goes; the property holds.
Kept: "We should do it as DDD service", and a name "should reflect action", though `requireSettledChat` names a need more than an act.

**Size:** Source: 11 files, +50 -45. Tests: 4 files, +23 -23. Docs (glossary.md, roadmap.md): 2 files, about +8 lines. Rules and application/CLAUDE.md: 3 files, +10 -8.

**Where it corrected the brief:**

- "Link the dependencies … a symlink `node_modules`": a plain symlink is unsafe here. `tsc -b` writes to `node_modules/.cache/tsc`, so into the owner's tree, and each workspace's `@app-template/*` link then resolves to the owner's sources, so `apps/api` would test his tree and not the copy. I made real folders holding copied links, with only `.bun` linked. The other three shapers' results may have this fault.
- The ninth revision of L4 is no longer "being drawn": usage-shape-v9.diff and usage-instructions-v9.diff stand in research/l4, and I checked against them too.
- The map misses one check that hands a value back: `StagePolicy.ensureKind` (scripts/stage/stage-policy.ts:10); its three callers in stage.service.ts ignore the value.
- P1's two statements read from types are now shown by a run: both are true.

**The refuter's verdict:** holds in part

**For the owner:** You gain clearer calls: `requireSettledChat` and `requireFailedRun` say what comes back, and in chat `ensure` keeps to checks that return nothing new. Behaviour and safety stay as today; all tests pass. You do not gain the ready model you asked for: `settledChat` is still the same three fields. You take on a new verb and a rule edit, and the names must change if the ask gets another condition. Three names it suggests or leaves need correcting first.

**Claims checked:**

- **claim:** The type check passes before and after the change.
  - **verdict:** true
  - **shown_by:** My copy: `"$(bunx effect-tsgo get-exe-path)" -b --force` exits 0 with the proposal, and 0 in a baseline copy with the proposal reversed.
- **claim:** Lint and format are clean on the 15 changed files.
  - **verdict:** true
  - **shown_by:** `bun lint <15 files>`: "No problems in 15 files", exit 0. `bun fmt --check`: "All 15 files are formatted.", exit 0.
- **claim:** Unit tests of application/core/chat and apps/api: 29 files, 228 passed, before and after.
  - **verdict:** true
  - **shown_by:** `bun --bun vitest run --project unit application/core/chat apps/api` after: 29 files, 228 passed. Baseline JSON report: 228 cases, exit 0.
- **claim:** No test case is removed or added, and no expected value changes.
  - **verdict:** true
  - **shown_by:** Diff of the two JSON reports: 19 names left and 19 came, one to one. Only the method names and two titles (`allows` to `returns`) differ. The test hunks change no expected value.
- **claim:** The renamed cases still prove their claims, and two breaks were seen red.
  - **verdict:** true
  - **shown_by:** Six breaks of mine, each undone. Refusing a chat with no Run: 5 red, among them `requireSettledChat returns a chat no ask has reached`. Letting a queued Run through: 1 red. Dropping the completed Run: 3 red. Inverting `isNewChat`: 8 red. `cutShare` at 0.9: 8 red in chat, 1 of them of `isCutDue`, as claimed. Refusing a started Run in `requireActiveRun`: 3 red. I broke nothing in `requireFailedRun`; its cases differ by name alone (read).
- **claim:** A skipped check still does not compile, with the same errors before and after, and a value forged by hand compiles.
  - **verdict:** true
  - **shown_by:** My probe `use-cases/probe-skip.ts` in the proposal's copy and in the baseline: exit 2 both times, and `diff` of the two outputs is empty. It refuses the ask, the retry (two forms) and the reply. The hand-written `{ id, run: Option.none(), userId }` gives no error.
- **claim:** No behaviour changes, so the ask's interrupt window is kept.
  - **verdict:** true
  - **shown_by:** Read: ask-message.use-case.ts keeps the order of its steps, `Effect.interruptible` on the limits' check and `Effect.uninterruptible` on the whole. Its unit cases on interrupts pass in the 228.
- **claim:** `require`: no function of the project starts with it.
  - **verdict:** false
  - **shown_by:** True of the source, false of the project's documents. docs/knowledge/architecture.md:449 (at HEAD) shows `yield* customers.requireActive(customerId) // the customer's rule, called`, a void check. That is the opposite of the meaning proposed. The proposal does not mention it.
- **claim:** `scripts/` keeps three `ensure…` that hand a value back (`ensureStage`, `ensureLinked`, `ensureKind`) and needs a Later line or a commit.
  - **verdict:** false
  - **shown_by:** True of HEAD, wrong for what will be built. In research/l7/scripts-shape-v2.diff (settled by the owner, part 285) `ensureKind` and `ensureLinked` return `Result<void, …>`. The ones that hand a value back are `ensureStage` and a new `ensureListed` (`Result<Worktree, …>`). The proposal never checked L7.
- **claim:** L4 v9, L6 (three diffs) and L10 v2 source diffs apply over the proposal.
  - **verdict:** true
  - **shown_by:** `git apply` in order on my own extracted trees: L4 v9 and the three L6 diffs give exit 0. L10 v2 with `--exclude='docs/*'` gives exit 0. L10's docs hunk at architecture.md:326 fails with and without the proposal.
- **claim:** Two hunks of usage-instructions-v9.diff need redrawing.
  - **verdict:** true
  - **shown_by:** `git apply --reject` over the proposal with its rule edits: exit 1, 2 rejected hunks (application/CLAUDE.md, docs/knowledge/glossary.md). Over the baseline: 0 rejected.
- **claim:** Doc lint leaves only errors about paths into docs/tickets.
  - **verdict:** true
  - **shown_by:** `bunx markdownlint-cli2 --config .misc/lint/markdownlint-cli2.mjs` in the copy: exit 1, and every output line names docs/tickets, which the copy leaves out. application/CLAUDE.md is 120 lines.
- **claim:** The diff sizes given (source +50 -45, tests +23 -23, rules and application/CLAUDE.md +10 -8).
  - **verdict:** true
  - **shown_by:** `git diff --stat` between the copy's commits: 15 files, +73 -68. The three instruction files are +10 -8 by the working tree's stat.
- **claim:** A rename of `RunStartedError` would change stored text.
  - **verdict:** true
  - **shown_by:** run-factory.test.ts:74-79 matches `^RunStartedError: Run … was started by a worker` against `failure.cause`, the stored text.
- **claim:** Stray folders in the owner's node_modules/.bun, and /tmp/x overwritten.
  - **verdict:** true
  - **shown_by:** `stat -f %SB` (read only): self-nested copies in alchemy, vite, pg, drizzle-orm, vitest 5.0.5, vitest 5.1.0+7ce3…, type-fest, testcontainers and drizzle-kit+108d…, born 11:38:01 (drizzle-orm) or about 11:40 on 24 December. Two more nested links (vitest 5.1.0+2687…, drizzle-kit+e4c0…) are from 24 November and are not this run's. /tmp/x holds 416 bytes. What /tmp/x held before is unverified.
- **claim:** `make review-rules` lists 36 rules for these files, and the unopened ones would show nothing.
  - **verdict:** unverified
  - **shown_by:** My run for the 15 code files printed 42 lines, always-loaded rules included. How the 36 was counted is not said.

**Findings:**

- **where:** application/core/chat/domain/chat/chat-ask.ts:8 and use-cases/ask-message.use-case.ts:58,75
  - **rule:** design (the owner's words: "Instead dump chunks of objects it is better to return ready to use models")
  - **what:** The value is the same hand-built three-field object under a new name. The tooltip he pasted shows the same three lines, with only the parameter's name changed.
  - **harm:** `settledChat` reads as a `Chat` but is not one: `settledChat.title` does not compile, while `chat.title` does. The name now promises more of a model than `askable` did, and his main complaint stays.
  - **fix:** Offer this option as names only, which the proposal admits, or keep `Chat`'s other fields on the value so the noun is true. That is another lens.
  - **shown:** shown: a probe calling `settledChat.title` gives TS2339, and the error prints the same `{ readonly id…; readonly userId…; readonly run: Option<CompletedRun | FailedRun>; }`
- **where:** docs/knowledge/architecture.md:449
  - **rule:** one-concept-one-form (form): "not a word already used for another concept: one verb for two acts is a pun"
  - **what:** The project's own example of a use case calls `customers.requireActive(customerId)`, a check that hands nothing back. The proposal gives `require` the meaning "hands a value back" and says no function starts with it.
  - **harm:** The document that teaches agents the use case form would contradict the new verb on the day it lands.
  - **fix:** Add `requireActive` to `ensureActive` in architecture.md to the proposal's docs diff, and correct the claim.
  - **shown:** shown: `git grep -n requireActive`
- **where:** proposal row P27, `UserLlmUsageOwner` to `UserLlmUsageBilling`
  - **rule:** one-concept-one-form (form): "A thing keeps one noun wherever it is used"
  - **what:** The glossary's Meter entry says the call is billed "to an owner, `billTo(owner)`" and lists "_Avoid_: Payer, billee, billing" (docs/knowledge/glossary.md:181).
  - **harm:** The proposal picks a word the owner's glossary bans, in an audit said to be done by the glossary's words.
  - **fix:** Leave `UserLlmUsageOwner`.
  - **shown:** shown: glossary.md:174-181 read. L4's drawn instructions keep that line (usage-instructions-v9.diff:501)
- **where:** application/core/chat/domain/chat-context/chat-context-policy.ts:12, `RunUsageTokens`
  - **rule:** name-and-body-say-one-thing (form): "the name, its parameters, its result … read as one true sentence about the body"
  - **what:** `RunUsage` holds four token counts (`cacheReadTokens`, `cacheWriteTokens`, `outputTokens`, `promptTokens`, run.model.ts:19-25). The type picks two, but the name says a Run's usage tokens.
  - **harm:** A reader expects all four counts, or thinks the cache's were forgotten. The old name at least said what the pick is for.
  - **fix:** Keep `ContextUsage`, or name both the two counts and the use.
  - **shown:** shown: run.model.ts:19-25 read against the type
- **where:** application/core/chat/domain/run-limit/run-limit-policy.ts:10, `ensureBelow`
  - **rule:** one-concept-one-form (form): "A new function or type takes the form its neighbours of the same kind have"
  - **what:** The proposal renames usage's `ensureBelow` to `ensureBelowLimit` because "it does not say below what". It leaves chat's `RunLimitPolicy.ensureBelow(activeCount, { limit })`, which has the same fault, and renames only its parameter.
  - **harm:** The proposal's own rule, `ensure<Condition>`, is broken in the file it edits, and the two limit policies end with two forms.
  - **fix:** Rename both or neither.
  - **shown:** shown: proposal.diff and row P7 read side by side
- **where:** every `require…` in chat, against .claude/rules/principles/names.md `verb-marks-the-kind-of-work`
  - **rule:** verb-marks-the-kind-of-work (form): "where its work is one of the kinds below, the verb is that kind's"
  - **what:** Until the rule is edited, a check that hands back a narrowed value is `ensure` by the rule's text, so the code breaks it. The Intent also says "No edit of a rule or a `CLAUDE.md` line before the code is accepted" (lab.md:25). The proposal names the edit, not this order.
  - **harm:** The lab meets a gap where the accepted code and the loaded rule disagree, or the owner bends that no-go.
  - **fix:** Say it: on his yes, the rule edit lands in the same change as the code, and the message names the no-go it bends.
  - **shown:** shown: names.md and lab.md:25 read
- **where:** proposal-rules.diff, the new `require` clause
  - **rule:** rule-reads-whole-alone (strict): "it reads whole and binds the same"
  - **what:** The clause covers pure checks alone. The rule's Applicability still speaks only of "A service's `ensure<Condition>`", so it does not say whether a service's method may be `require…`. `require` also overlaps `get…`, which "fails with a not-found failure where it can be absent".
  - **harm:** Two agents would name a service's check that hands a value back in two ways. The documented `customers.requireActive` is exactly that case.
  - **fix:** Add one line to the Applicability on a service's `require<Model>` and on where `get` ends and `require` begins.
  - **shown:** claimed: read from the rule's text, no agent was run on it
- **where:** proposal, "What edit 1 makes false elsewhere"
  - **rule:** claim-only-what-was-seen (strict): "it names what showed it … or it is marked unverified"
  - **what:** The list of leftovers in scripts/ is HEAD's. L7's settled drawing already makes `ensureKind` and `ensureLinked` void, and adds `ensureListed`, which hands a `Worktree` back.
  - **harm:** A Later line written from this list would name two places that no longer need it and miss one that does. It also hides that the owner has already accepted a void `ensure` in two of the three.
  - **fix:** Name `ensureStage` and `ensureListed`, and have L7's Shape redrawn for them if he takes this option.
  - **shown:** shown: research/l7/scripts-shape-v2.diff read. The proposal's checks name L4, L6 and L10 only
- **where:** application/core/chat/domain/chat/chat-ask.ts:18, `ChatAsk.requireSettledChat`
  - **rule:** design
  - **what:** The name now states today's one condition instead of the act. If the ask gains a second condition, the name turns false and must change with its type. If a second act needs a settled chat, it must call the check on `ChatAsk`, whose name is about asking.
  - **harm:** `ensureAllowed` would survive a new condition; the new name would not. The shared form of the ask and the retry, which the owner chose in part 156, also goes at the method's name.
  - **fix:** State this cost to the owner. The check of a condition alone would sit better on a policy (`ChatPolicy`), which is his fourth option.
  - **shown:** claimed: reasoned from the code
- **where:** docs/knowledge/glossary.md, Chat state entry; `SettledChat`
  - **rule:** one-concept-one-form (form)
  - **what:** The glossary calls a Run settled, in `completed` or `failed`. A chat that never had a Run has nothing settled, yet it is a `SettledChat`, and the code then asks `isNewChat(settledChat)`. The word also stands beside the state's three words, `queued`, `failed` and `idle`, as a fourth.
  - **harm:** The new user's first ask, a common case, is the one the name describes worst.
  - **fix:** Keep it only with the glossary line the proposal draws, which defines it, or say "a chat with no active Run", the glossary's existing term.
  - **shown:** claimed: a judgement of wording. The glossary lines were read
- **where:** application/core/chat/domain/run/run-factory.ts:27
  - **rule:** comment-says-why (form): "A comment or a doc never restates the code, a name or a type"
  - **what:** The new class doc spells out what each method returns, which the signatures below it already state.
  - **harm:** It goes stale with the next signature change, as the sentence it replaces did.
  - **fix:** Shorten it to "The moves of a Run, each named for the arrow it draws, and the outcome of a reply's start."
  - **shown:** claimed: read

**Not judged:** Not run: e2e files, `make check`, and any agent run on the new rule text. The drawn modules usage, user and identity: I checked the renames against the drawn diffs and the glossary by reading and built none of them. Of the listed rules I read whole: names, business-rules, words, comments, arguments, steps, modules, effect/modules, the always and workflow rules, and layers-and-form; the test, choices, functions, units, simplicity and typescript rules only in part. Not opened, so inconclusive: the data rules, effect errors, functions, layers and schemas, deliveries, failures, flows, imports, module-edges, module-flows, records, services, writes, the backend, doubles, effect, levels and verdicts test rules, and toolkit. The claim that `tsc -b` with a plain node_modules link writes into the owner's tree, and the state of the other three shapers' copies, I did not check. My probe copies are in /private/tmp/claude-501/s/081770698815/scratchpad/names-a-refute. The owner's tree was read, never written.

### B — Ready models: a check that answers hands back a named model, and its name says which (SettledChat, require<Model>)

The proposal whole: `names-b-proposal.md`. Its summary:

`AskableChat` becomes `SettledChat`: a whole chat whose newest Run, if any, has ended ("settled" is already the glossary's word). It is a model class made from `Chat` the way `AskedMessage` is made from `UserMessage`, over a new union `SettledRun` beside `ActiveRun`. `ensure…` now always answers nothing or a refusal. A check that hands a value back is named `require<Model>`: `ChatAsk.requireSettledChat`, `ChatRetry.requireFailedRun`, `RunPolicy.requireActiveRun`. The use cases keep their steps and order. `MessageFields`, `RunFields` and the `…Where` types stay: ids and times may only come from the insert, and a filter must stay a pick. Three rule texts need the owner's word. A fallback, `ensureSettledChat` and so on, needs only the `application/CLAUDE.md` line.

**Reverses:**

- 2026-12-23 (parts 145, 146, 149, 152, 154): "`ensureAllowed` hands back an `AskableChat`, `buildMessageFields` takes it and answers the insert's fields". Name and type reversed. ChatAsk as a domain service and the check-then-build order are kept.
- 2026-12-23 (part 156): "the retry takes the ask's form (`ChatRetry.ensureAllowed`, `buildRunFields`)". The method's name is reversed; the shared form is kept.
- 2026-12-23 (part 212, Q1 A): "`RunStart.decide` splits into `RunPolicy.ensureActive` and a `RunFactory.buildStartOutcome`". Only the name `ensureActive` is reversed.
- Intent, line 13: "its `ensureAllowed` hands back the narrowed value its `build…Fields` takes, so a skipped check does not compile". The name in the line changes; the property holds.
- Settled since (parts 7 to 20): "the chat one model", and the Intent's "A chat stays one model with its newest Run, if any". Bent: there is now a second class of a chat. It is no union, so the No-go "No chat union" stands.
- No-go "No edit of a rule or a CLAUDE.md line before the code is accepted": the rules diff lands only after acceptance.

**Size:** Chat source: 8 files, +48 -43. Chat tests: 3 files, +17 -16. Docs: 2 files, +7 -6. Rules and CLAUDE.md: 3 files, +11 -10. The usage diff over L4, apart: 3 files, +10 -15.

**Where it corrected the brief:**

1. The setup by symlinks does not isolate the copy. With node_modules linked to the main tree, tsc -b reads and writes the main tree's cache (outDir is ../node_modules/.cache/tsc) and answered in 0.5 s without checking my copy. The workspace links also resolve to the main tree's kernel, packages and application. A sibling's results made that way may prove nothing about its own code. I replaced the links with real node_modules folders whose workspace links point into the copy (link.py in my folder) and ran every reported check after that.
2. Before I saw this, one type check and one vitest run went through those links. The vitest run may have written to the gitignored caches of the main tree (node_modules/.vite and .vite-temp). The tsc cache there was also rewritten at 11:38, and I cannot tell by whom. No tracked file of the main tree was touched by me.
3. The map calls the literal case "by reading": it is confirmed by a run. { id, userId, run: Option.none() } compiles today without the check.
4. L4's ninth revision is no longer only being drawn: usage-shape-v9.diff and usage-instructions-v9.diff are in research/l4, and I checked both.
5. The map lists WorktreePolicy.ensureLinked as handing a value back. That is true at HEAD; L7's draft v2 calls it without reading an answer.

**The refuter's verdict:** holds in part. The code builds, its behaviour is unchanged, and every check I reran came out as reported. Refuted: that the tests prove "the whole chat comes back". Understated: the ways left to skip the check. One strict rule clause is broken and is excused by a neighbour.

**For the owner:** You gain: `AskableChat` becomes a whole chat, `SettledChat`, and each check's name says what it returns. The flow, refusals and interrupt protection stay the same. The bare three-field object no longer compiles.

You lose: a second chat class to keep, a new verb close to `ensure`, three rule texts to edit, and three functions elsewhere left to rename. Skipping the check is still possible by building `SettledChat` by hand. The message and Run builds still return plain fields, because only the insert creates ids and times.

**Claims checked:**

- **claim:** Type check is clean before and after the change
  - **verdict:** true
  - **shown_by:** I deleted the tsc cache in each of my two copies, then ran "$(bunx effect-tsgo get-exe-path)" -b. Exit 0 with the proposal, exit 0 with the diff reversed. The chat files of my reversed copy are identical to the main tree's (cmp, no difference).
- **claim:** Lint and format are clean: chat before, the 11 changed files after
  - **verdict:** true
  - **shown_by:** bun lint application/core/chat on the reversed copy: 'No problems in 72 files'. bun lint on the changed files: 'No problems in 11 files'. bun fmt --check: 'All 11 files are formatted'.
- **claim:** application/core/chat and apps/api: 228 unit cases pass before and after; the whole unit project: 550 after
  - **verdict:** true
  - **shown_by:** bun --bun vitest run --project unit application/core/chat apps/api, JSON reports compared: 228 of 228 before, 228 of 228 after. Whole unit project: 87 files, 550 passed.
- **claim:** No test case removed or added
  - **verdict:** true
  - **shown_by:** Comparing the two reports by case name: 14 names change and pair one to one (5 ChatAsk, 5 ChatRetry, 4 RunPolicy). Only the describe names and two titles ('allows' to 'returns') differ.
- **claim:** The new expected values also prove that the whole chat comes back
  - **verdict:** false
  - **shown_by:** I made the check drop the context: new SettledChat({ ...chat, run, context: Option.none() }). All 191 chat cases still pass. The fixture chat has no context and no title, so only an invented value is caught, not a lost one. A changed title does turn 3 cases red, as reported.
- **claim:** Broken on purpose: a queued Run let through turns 1 case red, a changed title 3
  - **verdict:** true
  - **shown_by:** Rerun: 1 failed and 3 failed. My own breaks also turn cases red: a started Run let through, 2; the Run dropped, 4; a completed Run let into the retry, 2; a failed Run let through RunPolicy, 1. The refusal claims are still proven.
- **claim:** Skipped-check probe: the Chat as read is refused in both; the three-field literal compiles today and is refused by the proposal; the spread { ...chat, run: Option.none() } compiles in both; any Run is refused by the other two builds
  - **verdict:** true
  - **shown_by:** My own probe.ts type-checked in both copies: TS2345 before and after for the Chat; no error before and TS2739 after for the literal; no error in either for the spread; TS2345 for ChatRetry.buildRunFields and RunFactory.buildStartOutcome in both.
- **claim:** One form of deliberate skip remains
  - **verdict:** false
  - **shown_by:** Same probe: new SettledChat({ ...chat, run: Option.none() }) compiles and passes to buildMessageFields. So does new SettledChat({ createdAt, id, run: Option.none(), updatedAt, userId }) with title and context left out, because their constructor defaults carry over. new SettledChat(chat) is refused (TS2769).
- **claim:** The usage diff applies over L4 v8 plus L6; 98 cases of usage and apps/api pass; the type check shows 3 errors, all in L4's llm-price e2e file
  - **verdict:** true
  - **shown_by:** git apply in a third copy: ok. vitest on application/supporting/usage and apps/api: 98 passed. tsc: 3 errors, all in scripts/__e2e__/llm-price/refresh-llm-price.command.e2e.ts, the first being the missing '@effect/sql-pg'. I did not run the type check there without the usage diff, so 'the same before' is unverified.
- **claim:** L4 v8 code, L4 v9 code and the three L6 diffs apply over the proposal; the v8 and v9 instruction diffs do not
  - **verdict:** true
  - **shown_by:** git apply for v8 and L6: ok. git apply --check for v9 code: ok. Both instruction diffs fail in application/CLAUDE.md and docs/knowledge/glossary.md:440.
- **claim:** Result.transposeMapOption is stable and does what the code needs
  - **verdict:** true
  - **shown_by:** repos/effect/packages/effect/src/Result.ts:1761-1805: '@stability stable'. None gives Success(None) without calling the function; a Failure passes through.
- **claim:** The extra validation is not measured
  - **verdict:** true
  - **shown_by:** The shaper said so. I measured 20,000 calls after a warm-up: 3.5 microseconds for a chat with a completed Run, 2.0 with none, against 0.1 for a plain three-field object. It is no cost for a request.
- **claim:** The glossary already calls such a Run settled
  - **verdict:** true
  - **shown_by:** docs/knowledge/glossary.md:111: 'The last two are terminal: a Run in either is settled.' It says this of a Run, never of a chat.
- **claim:** doc-lint gives no message on the five changed Markdown files; application/CLAUDE.md stays at 120 lines
  - **verdict:** true
  - **shown_by:** markdownlint-cli2 with the project's config, filtered to those five files: nothing printed. wc -l: 120.
- **claim:** The setup by symlinks does not isolate a copy; the main tree's caches may have been written
  - **verdict:** unverified
  - **shown_by:** I did not reproduce it. My copies used real node_modules folders with their workspace links pointed into my copy.
- **claim:** L10 v2 applies once L4 v8's docs are in
  - **verdict:** unverified
  - **shown_by:** Not rerun.

**Findings:**

- **where:** application/core/chat/domain/chat/chat.model.ts:59 (SettledChat, in the proposal)
  - **rule:** effect-model-variants, strict: "a record no table holds is a `Schema.Class`"
  - **what:** SettledChat is a Model.Class, while its own doc says it is "never read or stored". The proposal quotes the clause and sets it aside because the neighbour AskedMessage is a Model.Class. The clause is strict, and tier-sets-how-a-rule-is-read judges a strict clause from its text "whatever the neighbours do".
  - **harm:** The class carries insert, update and json variants that nothing uses. They tell a reader that a settled chat can be stored or served.
  - **fix:** class SettledChat extends Schema.Class<SettledChat>('SettledChat')({ ...Struct.omit(Chat.fields, ['run']), run: Schema.OptionFromNullOr(SettledRun) }). Correct its doc sentence about variant fields with it.
  - **shown:** shown: I built that form in my copy. tsc exit 0, lint of chat.model.ts clean, 228 of 228 cases pass.
- **where:** application/core/chat/__tests__/domain/chat/chat-ask.test.ts:22-37 (in the proposal)
  - **rule:** assertion-sees-what-it-claims, strict: "the comparator sees every field of what it compares"
  - **what:** The cases claim to prove the whole chat comes back, but the fixture chat has no title and no context, so losing either one is not seen.
  - **harm:** A check that drops the chat's context passes every test. Nothing reads that field from a SettledChat today, so no user sees it now. The next caller who trusts "a whole, ready chat" would.
  - **fix:** Give the chat of these cases a title and a context. Or stop claiming wholeness and carry only what is read.
  - **shown:** shown: context: Option.none() added in the check, 191 of 191 chat cases pass
- **where:** application/core/chat/domain/chat/chat.model.ts:59; the proposal's skipped_check and cost
  - **rule:** design (the Intent: "a skipped check does not compile")
  - **what:** The class adds a skip that did not exist: its public constructor. new SettledChat({ ...chat, run: Option.none() }) compiles anywhere, also without title or context. The report names only the plain spread.
  - **harm:** The new line looks more legitimate than a hand-written object, so a later writer may take it for the normal way to make one. The gain over today is narrow: only the bare three-field literal is newly refused.
  - **fix:** Tell the owner of both forms. State in the class's doc that only the ask's check makes one, and that review holds it.
  - **shown:** shown: probe.ts, tsc gives no error on either constructor form
- **where:** application/CLAUDE.md:65-69 (proposal-rules.diff)
  - **rule:** design
  - **what:** The edited line for a domain service replaces `ensureAllowed` with `require<Model>` and lists no `ensure…`. An act that can refuse but needs nothing back has no name there, although the edited verb rule keeps `ensure` for exactly that work.
  - **harm:** The first void check on a chat's act forces another edit of the same line.
  - **fix:** List both for a domain service: `ensure…`, `require<Model>`, `is…`, `build…`, the act's verb.
  - **shown:** claimed: read from the diff
- **where:** application/core/chat/domain/chat/chat-ask.ts:18 and chat-retry.ts:14 (in the proposal)
  - **rule:** design
  - **what:** The new names state today's condition, not the act's permission. ChatAsk.requireSettledChat says nothing of asking. If an ask gains a second condition, the name and the type SettledChat become untrue. If another act needs a settled chat, it must call ChatAsk for a check that is not about asking.
  - **harm:** A second condition forces a rename of the method, the type and the rule's example. ensureAllowed survived such a change.
  - **fix:** Show the owner this trade. If he takes the names, a check that a second act shares moves to a ChatPolicy, the project's kind for a model's checks.
  - **shown:** claimed: by reading; no second act exists today
- **where:** .claude/rules/principles/names.md:68-73 (proposal-rules.diff)
  - **rule:** one-concept-one-form, form: "A new name is not a synonym of the word already used for its concept"
  - **what:** `require` and `ensure` both mean check and refuse. The new text itself says `require<Model>` "checks the same way". No function of the project is named require… today.
  - **harm:** A writer must recall the rule to pick the verb. The noun after it carries most of the meaning, and the fallback `ensureSettledChat` has that noun too.
  - **fix:** Put both to the owner as an even choice: `require<Model>` costs a rule edit and three more renames; `ensure<Model>` costs one CLAUDE.md line, but an `ensure` still returns a value.
  - **shown:** shown: git grep for require[A-Z]… over application, apps, kernel, packages, runtime, scripts, .claude and docs/knowledge finds nothing
- **where:** kernel/llm/llm-call.ts:84; scripts/worktree/worktree-policy.ts:17 and :26
  - **rule:** difference-ends-in-rule-or-code, strict: "Until its end is made, the difference is an item of the open work"
  - **what:** The edited verb rule makes three existing functions break it at once: LlmCall.ensureFinished, WorktreePolicy.ensureStage and WorktreePolicy.ensureLinked. The proposal names them but builds none and adds no open-work item. `require<Model>` also fits them badly: requireFinished names no model, and ensureLinked hands back a folder path.
  - **harm:** The rule and the code disagree from the first day, and the next review raises all three again.
  - **fix:** Rename them in the same change, or list them in the lab's Later. Word the rule `require<What it hands back>` rather than `require<Model>`.
  - **shown:** shown: git grep of ensure… declarations; the bodies read at those lines
- **where:** docs/knowledge/glossary.md:122-130 (Chat state), beside the proposal's edit at :111
  - **rule:** one-concept-one-form, form: "one concept has one word and one form across the codebase"
  - **what:** The glossary already names what the newest Run makes of a chat: queued, failed or idle. "Settled chat" adds a fourth word covering failed and idle, a chat with no Run included. The proposal does not touch or mention that entry.
  - **harm:** Two vocabularies for one thing, on a subject where the owner had ChatState removed and ruled out a chat union. A reader may take the class for that state coming back.
  - **fix:** Relate the two in that entry, for example: a chat that is failed or idle is a settled chat. Tell the owner the class resembles the IdleChat of his first sketch (request.md:230).
  - **shown:** claimed: read at those lines
- **where:** application/core/chat/domain/chat/chat-ask.ts:18 and :30 (in the proposal)
  - **rule:** business-rule-is-pure, form: "typed over the fields it reads (a pick of them …), never the model's class where one of those serves"
  - **what:** The check now takes the whole Chat and the build the whole SettledChat, while the build reads two fields. The proposal names this for the build only. Title, context and both times are copied and validated again with no reader.
  - **harm:** Reading cost only: a caller or a test needs a full chat to build two ids and a text.
  - **fix:** Keep it if the owner wants whole models, and name it for the check as well.
  - **shown:** shown: the only uses of settledChat are its id, userId and run (ask-message.use-case.ts:57-94)
- **where:** MessageFields and RunFields
  - **rule:** design (the owner: "Instead dump chunks of objects it is better to return ready to use models")
  - **what:** The two builds still answer picked fields, not a model. The reason given is right: ids and times come only from the insert, and DraftMessage is a No-go.
  - **harm:** The owner may expect this option to end every such object. It ends one type in chat and one in usage.
  - **fix:** Say this in the first lines put to the owner, not only under costs.
  - **shown:** shown: effect-model-variants, "Ids and times come only from these variants"; the lab's No-gos, "no `DraftMessage`"

**Not judged:** No e2e file was run (not allowed); they are covered by the type check only. L10 and the symlink warning were not rerun. RecognisedUser, requireFinished and requireStage are not built, so they were judged as names only. Of the rule files that `make review-rules` lists, I did not open data/repositories, data/tables, effect/layers, deliveries, failures, flows, imports, module-edges, module-flows, modules, writes, tests/backend, tests/doubles and tests/levels: the diff changes no repository, table, layer, queue, import boundary or double.

### C — One call per act: ChatAsk.ask and ChatRetry.retry refuse, or answer the value the use case stores

The proposal whole: `names-c-proposal.md`. Its summary:

An act that can be refused becomes one pure function. It fails with the refusal or answers what the use case stores. `ChatAsk.ask(chat, text)` answers the user message's insert fields, and `ChatRetry.retry(chat)` answers the new Run's. The reply's start takes the newest Run and refuses by itself, so `RunPolicy` goes. `AskableChat`, both `ensureAllowed` and both builds behind them go. Whether the chat is new is asked of the chat already read, so the ask answers one thing. The limits stay between the check and the write. Every `ensure` left in chat answers nothing. The answer is not a full model: the insert makes the id and time. It reverses decisions of 2026-12-23 and needs four rule edits. Built; type check and tests pass.

**Reverses:**

1. The lab's Intent, lab.md line 13: "its `ensureAllowed` hands back the narrowed value its `build…Fields` takes, so a skipped check does not compile. Every act of the chat that can refuse is a `Result` check and a pure build, which the use case composes (part 212)". The form is reversed. The aim holds as far as it does today: `ChatAsk` and `ChatRetry` stay domain services and still answer a `Result`.

2. 2026-12-23, parts 145, 146, 149, 152, 154: "`ensureAllowed` hands back an `AskableChat`, `buildMessageFields` takes it and answers the insert's fields". Kept: "We should do it as DDD service", and a name that "should reflect action". Note part 152, his words on an earlier name `accept`: "accept verify and return fields yes? So it should reflect action". `ask` is again one call that verifies and returns fields, under the act's name.

3. 2026-12-23, part 156: "the retry takes the ask's form (`ChatRetry.ensureAllowed`, `buildRunFields`)". The retry still takes the ask's form, now the new one. "`isNew` joins `ChatAsk`" stays.

4. 2026-12-23, part 212, Q1 (A): "`RunStart.decide` splits into `RunPolicy.ensureActive` and a `RunFactory.buildStartOutcome`, `withRun` keeping `Match.valueTags`". The split is undone and `Match.valueTags` stays. This reversal goes away if the reply's part is left out.

**Size:** Source: 7 files, +72 −83 (one file, run-policy.ts, removed). Tests: 4 files, +55 −78 (run-policy.test.ts removed). Docs: 6 files, +11 −12. Rules and application/CLAUDE.md: 4 files, +20 −20. From `git diff --numstat` and `--stat` (run).

**Where it corrected the brief:**

- Linking each node_modules folder whole is not isolated. The type check writes its output into the real tree's node_modules/.cache/tsc, and the workspaces' @app-template links resolve to the real tree, so apps/api would be checked against the unchanged chat module. I used real folders with the links copied instead.
- A ninth revision of L4 already exists (usage-shape-v9.diff, usage-instructions-v9.diff), so I checked v8 and v9.
- The brief says the L4 and L6 diffs give the form to judge. The full stack (L4 v9, L6, L10) over plain HEAD prints 35 type errors, for example a missing `ConfigToggle` in packages/config and a missing `version` column. My guess is that it leans on steps not listed.
- The map's P1 statements, not compiled there, are now confirmed by a run: a Chat does not fit AskableChat, and a hand-written literal does.

**The refuter's verdict:** holds in part

**For the owner:** You gain: `AskableChat` is gone, the ask and the retry are each one call that refuses or answers, and every `ensure` in chat returns nothing. Tests still prove every rule.
You lose: it is the form you called "wrong" as `MessageAsk.decide`, and the proposal does not say so. You still get insert fields, not a ready model. The check cannot be called alone. A `build` can now refuse. Four rules and one `CLAUDE.md` line change. The reply's part is best left out.

**Claims checked:**

- **claim:** Type check exits 0 before and after the change
  - **verdict:** true
  - **shown_by:** `"$(bunx effect-tsgo get-exe-path)" -b --force` in my copies: exit 0 at the baseline commit 04c1d83 and exit 0 on the proposal. `diff -rq` of the baseline against a `git archive` of HEAD showed no differing source file in the output I read (cut at 10 lines).
- **claim:** `bun lint application/core/chat` finds no problems in 70 files after the change, and all 70 are formatted
  - **verdict:** true
  - **shown_by:** `bun lint application/core/chat`: "No problems in 70 files". `bun fmt --check application/core/chat`: "All 70 files are formatted". The count of 72 files before was not rerun.
- **claim:** Unit tests of chat and apps/api: 228 passed before, 224 after; the whole unit project 546 after
  - **verdict:** true
  - **shown_by:** `bun --bun vitest run --project unit application/core/chat apps/api`: baseline 29 files, 228 passed; proposal 28 files, 224 passed. Whole unit project on the proposal: 86 files, 546 passed.
- **claim:** Skipped-check probe today: three TS2345 errors, and a hand-written AskableChat compiles
  - **verdict:** true
  - **shown_by:** My probe file at the baseline: errors at (9,28), (10,55) and (11,30); no error for `const byHand: AskableChat = {…}` given to `buildMessageFields`.
- **claim:** Skipped-check probe proposed: three TS2345 errors, and hand-written insert fields still compile
  - **verdict:** true
  - **shown_by:** My probe on the proposal: errors at (13,11), (14,11) and (15,11). No error for `insertM({ author: 'user', chatId, text, userId })`. The three errors only show that a `Result` is not `MessageFields`: they catch a refusal nobody raised, not a rule nobody called.
- **claim:** No guarantee is lost on a skipped check, except the hand-written insert that is open today too
  - **verdict:** false
  - **shown_by:** Probe `(done: CompletedRun) => RunFactory.buildStartOutcome(done)`. Baseline: TS2345, 'CompletedRun' is not assignable to 'QueuedRun | StartedRun'. Proposal: no error, a refusal at run time. By reading, the step `createMessage` also loses its typed gate: it took an `AskableChat` and now takes any `MessageFields<'user'>`.
- **claim:** Red checks 1 and 2 each turn one case red
  - **verdict:** true
  - **shown_by:** `ChatAsk.ask` accepting a queued Run: 1 failed, 223 passed ("refuses a chat whose newest Run is queued…"). `buildStartOutcome` taking a failed Run: 1 failed, 223 passed ("refuses a failed Run with RunNotFoundError…"). The shaper's 186 came from a smaller test path.
- **claim:** 228 cases become 224 and no claim is dropped
  - **verdict:** true
  - **shown_by:** Breaks I made, each turning a named case red. ask refuses completed: 9 failed. ask refuses failed: 1. New chat loses its text: 5. retry allows completed: 2. retry stores the wrong message id: 2. Start refuses queued: 21. Start refuses started: 3. The last two cover the removed "returns a queued / started Run" cases.
- **claim:** The order chat refusal, then limits, then write is kept, with its interrupt window
  - **verdict:** true
  - **shown_by:** Limits moved before `ChatAsk.ask`: 1 failed ("refused by its chat's Run in work is RunActiveError, before a limit…"). `Effect.interruptible` removed: 2 failed ("interrupted while a limit is checked…", "interrupted while its chat is read…"). `ChatAsk.ask` is pure, so building the fields before the limits stores nothing.
- **claim:** The name follows the owner's words: part 152 supports a one-call `ask`
  - **verdict:** false
  - **shown_by:** docs/tickets/2026-12-22-1158_chat-domain-unions/request.md, parts 143, 146, 152 and 154. Part 152, "accept verify and return fields yes? So it should reflect action", questions a one-word verb that verifies and returns fields. In part 154 he accepted the split `ensureAllowed` and `buildMessage`. The shaper's proposal.md admits closeness to `accept`; the JSON shown to the owner turns it into support.
- **claim:** The `reverses` list is complete
  - **verdict:** false
  - **shown_by:** request.md part 143 quotes `MessageAsk.decide(chat: Pick<Chat, 'id' | 'run' | 'userId'>, text: string): Result.Result<MessageFields<'user'>, RunActiveError>`, the same signature as the proposed `ChatAsk.ask`, and he answers "is wrong, it outof line maybe just remove it". Part 146, on that form: "It is bad and it hard to understand from namings what it does and why." A grep for 143, 146 and MessageAsk in proposal.md finds nothing, and the JSON does not name them.
- **claim:** Every `ensure` left in chat answers nothing
  - **verdict:** true
  - **shown_by:** `git grep` for `ensure…` in application/core/chat: apart from the three removed, only `RunLimitPolicy.ensureBelow` (`Result<void, …>`) and `RunLimiter.ensureWithinLimits` stay.
- **claim:** The three diffs pass `git apply --check` on the working tree
  - **verdict:** true
  - **shown_by:** `git apply --check` run on each of the three files from /Users/v/lab/app-template: all passed, nothing written.
- **claim:** The drawn steps apply over the proposal but for one glossary hunk, and unit tests pass (552)
  - **verdict:** true
  - **shown_by:** L4 v9 shape and instructions, L6 commit1-v4, commit2-v4 and atomicity-v4, then L10 v2, applied in order: one failure, docs/knowledge/glossary.md:440; unit project 552 passed. L4 v8 shape and instructions alone also fail only at glossary.md:440.
- **claim:** The full drawn stack prints 35 type errors with or without the proposal
  - **verdict:** false
  - **shown_by:** `-b --force` on that same stack, over HEAD and over the proposal: exit 0 and empty output both times. The 35 errors are not in my copies; I did not find their cause in the shaper's. The conclusion that the proposal adds none stands.
- **claim:** Markdown lint reports no length or limit error on the edited rules
  - **verdict:** true
  - **shown_by:** `bunx markdownlint-cli2 --config .misc/lint/markdownlint-cli2.mjs` in the copy: only missing-path errors, for docs/tickets, which the copy does not hold. Line counts: application/CLAUDE.md 120 (the limit), names.md 106, modules.md 109, business-rules.md 94.
- **claim:** Size: 7 source files +72 −83, 4 test files +55 −78
  - **verdict:** true
  - **shown_by:** `git diff --numstat 04c1d83 7a448d4`, summed. The sizes of the docs and rules parts were not recounted.
- **claim:** Without the reply's part, the rest type-checks and 226 tests pass
  - **verdict:** unverified
  - **shown_by:** Not rerun.
- **claim:** Stray nested copies made at 11:40 are still in the real tree's node_modules
  - **verdict:** true
  - **shown_by:** Read-only `stat` under /Users/v/lab/app-template/node_modules/.bun: nested directories or links dated Dec 24 11:40:09 to 11:40:14 inside vitest, vite, type-fest, testcontainers, pg, alchemy, drizzle-kit and drizzle-orm packages. Self-links dated Nov 24 are older. Who made them is not shown; I left them alone.

**Findings:**

- **where:** /private/tmp/claude-501/s/081770698815/scratchpad/names-c/proposal.diff, application/core/chat/domain/chat/chat-ask.ts `ask`
  - **rule:** two-rules-pull-apart: "names both rules, or the line the owner's instruction bends, and what the losing side costs"
  - **what:** The proposed `ChatAsk.ask(chat, text): Result<MessageFields<'user'>, RunActiveError>` has the exact signature of `MessageAsk.decide`, which the owner called "wrong, it outof line" (part 143) and "bad and it hard to understand from namings what it does and why" (part 146). The proposal does not name either part, and it quotes part 152 as support although that line questions a one-verb name that verifies and returns fields.
  - **harm:** The owner would pick a form he turned down on 2026-12-23 without being told, and may turn it down again.
  - **fix:** Add parts 143, 146 and 152 to `reverses`, with his words, and say what differs now: the class is the act's own (`ChatAsk`), and the verb is `ask` rather than `decide`.
  - **shown:** shown: read in request.md parts 143, 146, 152, 154; grep of proposal.md for 143, 146 and MessageAsk is empty
- **where:** application/core/chat/domain/run/run-factory.ts `buildStartOutcome` (proposed)
  - **rule:** verb-marks-the-kind-of-work: "a verb below never names another kind of work"; "`build` derives a domain value from others … `ensure` checks a condition and fails when it does not hold" (form)
  - **what:** A `build…` that refuses. No `build…` in application or kernel returns a `Result` today. It also breaks the proposal's own edited line, "An act that can refuse is one function named for the act", since `buildStartOutcome` is not named for the act. The proposal lists this under cost, not as a rule departure.
  - **harm:** It is the owner's complaint turned round: he objects to an `ensure` that returns a value, and this is a `build` that refuses. A reader of `RunFactory.buildStartOutcome(newest)` does not expect a refusal.
  - **fix:** Leave the reply's part out, or name the function for the act on a unit of its own. Do not put a refusal behind `build`.
  - **shown:** shown: `git grep -A6 'static readonly build'` over application and kernel, filtered for Result, finds nothing
- **where:** application/core/chat/domain/run/run-factory.ts `buildStartOutcome(newest: Run)` (proposed)
  - **rule:** status-move-is-a-typed-function, Purpose: "a move from another status is a type error, not a defect found in a run"
  - **what:** The function took an `ActiveRun`, so a completed or failed Run was refused by the type checker. It now takes any `Run` and refuses at run time. `RunFactory.start` and `fail` stay typed, so the strict clause on the moves themselves is not broken.
  - **harm:** A later caller holding a settled Run compiles and learns of the mistake only when it runs. The proposal's skipped-check answer does not report this loss.
  - **fix:** Report it in `skipped_check`, or keep `RunPolicy.ensureActive` with the typed build by dropping the reply's part.
  - **shown:** shown: probe `buildStartOutcome(done: CompletedRun)` gives TS2345 at the baseline and no error on the proposal
- **where:** application/core/chat/use-cases/ask-message.use-case.ts, `const fields = yield* Effect.fromResult(ChatAsk.ask(chat, text))`
  - **rule:** name-and-body-say-one-thing: "The name says the intent: what is true after the call or what it returns" (form); one-concept-one-form: "one verb for two acts is a pun" (form)
  - **what:** `ChatAsk.ask` asks nothing: it returns a message's insert fields, before the limits are checked. The method around it, `AskMessageUseCase.ask`, is the real ask, and `LlmCall.ask` sends a request to the model. `ChatRetry.retry` sits the same way inside `RetryMessageUseCase.retry`. `RunFactory.queue`, which also returns fields under an act's verb, is a precedent for the form, but it cannot refuse. The local name `fields` does not say whose fields they are, in the ask or in the retry.
  - **harm:** Read top to bottom, the flow says: asked, then checked the limits, then created. A reader must open the type to learn that `fields` are a user message's, which is the owner's first complaint about `askable`.
  - **fix:** Name the locals `messageFields` and `runFields`, and offer the owner a static whose name says what it answers.
  - **shown:** claimed: read at the call sites; the verbs found by `git grep`
- **where:** proposal as a whole, against the owner's request
  - **rule:** design
  - **what:** The answer is still insert fields, not a "ready to use model". The proposal says so honestly. The type `AskableChat` goes, but a picked bundle still crosses from the domain to the use case.
  - **harm:** His main sentence, "Instead dump chunks of objects it is better to return ready to use models", is met only in part, and the proposal gives him no way to meet it in full.
  - **fix:** State it in the title or the first line of the option: no ready model exists before the insert, because the insert makes the id and the time.
  - **shown:** shown: application/core/chat/domain/message/message.model.ts, where `MessageFields` omits `createdAt` and `id`
- **where:** application/core/chat/domain/chat/chat-ask.ts, the removed `ensureAllowed`
  - **rule:** design
  - **what:** The check no longer exists on its own. A second caller of "may this chat take an ask?" must pass a text and throw the fields away, or have the check pulled out again. A new act shaped as check, then store, does fit the form.
  - **harm:** The first caller that needs only the check brings back an `ensure…` or an `is…`, so names change again. Removing `RunPolicy` also moves away from his added option, where policies ensure and give void or an error.
  - **fix:** If he picks this lens, keep the condition as an unexported function beside the act, so a later caller only has to export it.
  - **shown:** claimed: no second caller exists today
- **where:** /private/tmp/claude-501/s/081770698815/scratchpad/names-c/proposal-rules.diff, names.md hunk
  - **rule:** difference-ends-in-rule-or-code: "Until its end is made, the difference is an item of the open work … naming each rule and each place"
  - **what:** After the edit, `ensure` hands back nothing, or a pipe step's value unchanged. `WorktreePolicy.ensureStage` and `ensureLinked` hand a value back outside a pipe, and `ensureLinked` even returns another value, the common dir. The proposal names both but calls them only a follow-up.
  - **harm:** The rule and accepted code would say different things from the day the edit lands.
  - **fix:** Put the two functions in the same change, or add them to the lab's `Later` with the rule's id.
  - **shown:** shown: read at scripts/worktree/worktree-policy.ts:17-35
- **where:** proposal JSON, `checks` and `wrong_in_brief`
  - **rule:** claim-only-what-was-seen: "it names what showed it … or it is marked unverified, or it is left out"
  - **what:** The proposal reports 35 type errors for the drawn stack and guesses that it leans on steps not listed. The same diffs type-check clean in my copies, over HEAD and over the proposal.
  - **harm:** The owner or the main session could look for a fault in L4, L6 or L10 that the diffs do not show.
  - **fix:** Drop the 35 errors and the guess; keep "adds no error".
  - **shown:** shown: `-b --force` on both stacks, exit 0 with empty output

**Not judged:** Rules read whole: business-rules, names, steps, functions, simplicity, choices, words, units, flows, failures, arguments, typescript, tests/cases, tests/source, tests/verdicts, effect/functions, effect/modules, and the always and workflow rules. Breaks found are the ones above.
Read in part: effect/errors, data/models, principles/writes.
Inconclusive, listed by `make review-rules` but not opened: data/repositories, data/tables, effect/layers, effect/schemas, principles/deliveries, imports, module-edges, module-flows, modules, records, services, tests/backend, doubles, effect, levels.
Both CLAUDE.md files above the code (application, application/core/chat) were read; only the Rule groups line is touched, and the proposal names it.
Not judged: the proposal without the reply's part (not rerun); .misc/readme/build.py and module-design.svg beyond reading their diff; the drawn forms of usage, user and identity, whose diffs I applied, type-checked and tested but did not review for names; e2e, which was not run.

### D — Policies apart: ensure answers nothing, one pure service per act composes check and factory

The proposal whole: `names-d-proposal.md`. Its summary:

In chat, no `ensure…` hands a value back. Each act has one pure composing unit, the domain service that already exists (`ChatAsk`, `ChatRetry`, `MessageReply`). It answers a `Result`: what the act stores, or its refusal. `AskableChat` and both `ensureAllowed` go; `ChatPolicy` returns with a void `ensureNoActiveRun`. The literal split fits only the ask. The retry and the reply need the narrowed Run, so there the service's own total match is the check and no policy remains. The composing unit must not be the use case: with a void check and a public factory, a skipped check compiles. "Ready model" is not reached for the ask, because the insert mints the id and time.

**Reverses:**

- Intent, lab.md:13: "its `ensureAllowed` hands back the narrowed value its `build…Fields` takes, so a skipped check does not compile. Every act of the chat that can refuse is a `Result` check and a pure build, which the use case composes (part 212)". The property is kept; the form and who composes change. That sentence must be rewritten.
- 2026-12-23, parts 145, 146, 149, 152, 154: "`ensureAllowed` hands back an `AskableChat`, `buildMessageFields` takes it" and "`MessageAsk`, `ChatPolicy.ensureNoActiveRun` and `MessageFactory.ask` go". ChatPolicy.ensureNoActiveRun returns; the other two stay gone. "We should do it as DDD service" is kept.
- 2026-12-23, part 156: "the retry takes the ask's form (`ChatRetry.ensureAllowed`, `buildRunFields`), `isNew` joins `ChatAsk` and `ChatPolicy` goes".
- 2026-12-23, part 212, Q1 (A): "`RunStart.decide` splits into `RunPolicy.ensureActive` and a `RunFactory.buildStartOutcome`". This joins them again as MessageReply.buildStartOutcome. It is separable: he can take the ask and the retry without it.
- Not reversed: the removal of `ChatAggregator`. That one (read at dbd8bd788e^) was a service holding the stores and the transaction, which checked, wrote and committed. The composing unit here reads and writes nothing, and the word "aggregator" is not used for it.

**Size:** Source: 9 files, +113 -118 (chat-policy.ts new, run-policy.ts deleted). Tests: 6 files, +162 -138. Docs and the README diagram: 5 files, +14 -13. Rules and application/CLAUDE.md: 4 files, +20 -17.

**Where it corrected the brief:**

- Linking each workspace's whole node_modules, as the brief asks, does not isolate a copy: the workspaces' `@app-template/*` links then resolve to the main tree, and the type check writes its cache to the main tree's node_modules/.cache/tsc. A copy needs real node_modules folders holding the links.
- The rule group line of application/CLAUDE.md already allows a domain service "the act's verb" and `build…`, so the composing unit needs no new role; only `ensureAllowed` leaves the line.
- The map (P1) says by reading that a hand-written literal passes for an AskableChat. The type check confirms it: today's compile-time proof can be forged.

**The refuter's verdict:** holds in part

**For the owner:** You gain: `AskableChat` is gone, `ensure` in chat only passes or refuses, the active-Run check can be reused, and forgetting a check still fails to compile. You lose: the ask and retry no longer show a line named for the check, because `build…` can now refuse. Your policy split appears only in the ask; the retry and reply check and build in one step. You still get fields, not a ready message. Four rules change, and your decision on the reply's start is reversed.

**Claims checked:**

- **claim:** Type check exits 0 before and after.
  - **verdict:** true
  - **shown_by:** The compiler that `bunx effect-tsgo get-exe-path` prints, run with `-b`. My copy of the proposal: exit 0 for `application` and for the whole tree. A second copy with proposal.diff reversed: exit 0 for `application`.
- **claim:** Lint and format are clean.
  - **verdict:** true
  - **shown_by:** `bun lint application/core/chat`: no problems in 72 files. `bun fmt --check`: all 398 files formatted. I ran both on the proposal only, not on the base.
- **claim:** application/core/chat with apps/api: 228 tests before, 228 after; the whole unit project after: 550.
  - **verdict:** true
  - **shown_by:** `bun --bun vitest run --project unit application/core/chat apps/api`: 29 files, 228 passed in the base copy and in the proposal copy. The whole unit project on the proposal: 87 files, 550 passed.
- **claim:** Red 1 (a started Run let through) fails 3 cases; Red 2 (the check dropped from ChatAsk) fails 2.
  - **verdict:** true
  - **shown_by:** I made both breaks again. Red 1 failed one case each in ChatPolicy, ChatAsk and AskMessageUseCase. Red 2 failed one each in ChatAsk and AskMessageUseCase.
- **claim:** No proven behaviour is lost by the removed or rewritten cases.
  - **verdict:** true
  - **shown_by:** I compared the case names of both runs, then made six more breaks in the proposal, and each went red. A failed Run refused by ChatPolicy: 1 case. isNew inverted: 8. A completed Run allowed to retry: 2. The reply's refusal naming a wrong id: 2. A started Run started again: 4. A wrong message id in RunFactory.queue: 4. Only the claims that a check hands its Run or chat back are gone, along with that behaviour.
- **claim:** Skipping the check is a compile error for the ask, the retry and the reply, today and in the proposal.
  - **verdict:** true
  - **shown_by:** Probe file and `tsc -b application`. Today: TS2345 three times. Proposal: the ask's and the retry's Result is not assignable to the insert's fields (TS2322 in my probe, which assigns to a typed constant instead of calling insert). `from` and `to` are missing on the reply's Result (TS2339). `RunFactory.start(run)` is TS2345.
- **claim:** A hand-written `{ id, run: Option.none(), userId }` forges today's proof, while in the proposal 'no such argument exists' (proposal.md, the skipped-check table).
  - **verdict:** false
  - **shown_by:** The first half is true. The second is false: `ChatAsk.buildMessageFields({ id: chat.id, run: Option.none(), userId: chat.userId }, 'x')` also compiles in the proposal. A throwaway unit test passed showing the real chat with a started Run gives Failure and the hand-written object gives Success. Both forms can be forged the same way.
- **claim:** The literal split (void policy, public message factory, composed by the use case) lets a skipped check compile.
  - **verdict:** true
  - **shown_by:** Probe: `MessageFactory.ask(chat, 'x')` with no check, and `ChatPolicy.ensureNoActiveRun(chat)` with its answer dropped, both gave no type error and no lint finding. `RunFactory.fail(newest, …)` on an un-narrowed Run is TS2345.
- **claim:** The code already fits `verb-marks-the-kind-of-work`; only the text on `ensure` changes.
  - **verdict:** false
  - **shown_by:** The rule as it stands says `build` 'derives a domain value from others', gives failing on a condition to `ensure`, and adds that 'a verb below never names another kind of work'. Three `build…` functions in the proposal now refuse. The shaper's own diff adds 'or refuses where a rule forbids it' to `build`, which it would not need if the code already fitted.
- **claim:** Drawn steps: L4's code applies, L4's instructions fail in three hunks, L6 applies, L10 fails in one hunk.
  - **verdict:** true
  - **shown_by:** `git apply` in order over an export of HEAD with the three proposal diffs. usage-instructions-v8 fails at application/CLAUDE.md:51, architecture.md:237 and glossary.md:440. The three L6 diffs apply. apps-shape-v2 fails at roadmap.md:677. My export lacked bun.lock, so I checked usage-shape-v8 alone in the full copy, where it applies. The newer usage-shape-v9 also applies, and usage-instructions-v9 fails in the same three hunks.
- **claim:** Size: source +113 -118, tests +162 -138; application/CLAUDE.md stays at 120 lines.
  - **verdict:** true
  - **shown_by:** `git diff HEAD --numstat -- application` summed: source 113/118, tests 162/138. `wc -l application/CLAUDE.md`: 120.
- **claim:** The edited rules leave only two checks in scripts as open work.
  - **verdict:** false
  - **shown_by:** For `ensure` handing a value back it is true: `git grep` of every `ensure…` outside tests finds only WorktreePolicy.ensureStage and ensureLinked, plus two pipe steps the edit excepts. But the new sentence in `status-move-is-a-typed-function` is broken by four calls the proposal keeps in chat (see the findings).
- **claim:** ChatAggregator does not come back.
  - **verdict:** true
  - **shown_by:** Read: ChatAsk, ChatRetry and MessageReply in the proposal take plain values and answer a Result, with no service or transaction. I did not open the old class at dbd8bd788e^.
- **claim:** Nested package folders were written into the main tree's node_modules/.bun by mistake.
  - **verdict:** true
  - **shown_by:** `ls -ld` of the nine named paths in /Users/v/lab/app-template/node_modules/.bun: all nine exist, dated Dec 24 11:40. `git status` of the main tree printed nothing. I touched none of them.
- **claim:** Markdown lint finds no width or limit problem after the edits.
  - **verdict:** unverified
  - **shown_by:** Not rerun. I only counted lines: names.md 108, business-rules.md 95, effect/modules.md 109, application/CLAUDE.md 120.

**Findings:**

- **where:** /private/tmp/claude-501/s/081770698815/scratchpad/names-d/proposal.md, section 'A skipped check', last table row
  - **rule:** claim-only-what-was-seen: "it names what showed it … or it is marked unverified, or it is left out" (strict)
  - **what:** The table says a hand-written chat with no Run cannot be passed in the proposal. It can: buildMessageFields takes Pick<Chat, 'id' | 'run' | 'userId'>, and the same literal compiles and answers Success.
  - **harm:** The owner would choose this option partly for a safety gain that does not exist. On forging, it equals today's form.
  - **fix:** Correct the row to 'compiles, answers Success' and drop forging as an argument for the proposal.
  - **shown:** shown: type-check probe with no error on that line, and a throwaway unit test that passed
- **where:** application/core/chat/domain/chat/chat-ask.ts:11, chat-retry.ts:11, domain/message/message-reply.ts:31 (proposal)
  - **rule:** verb-marks-the-kind-of-work: "a verb below never names another kind of work"; name-and-body-say-one-thing: "The sentence needs no \"and\"" (both form)
  - **what:** Three `build…` functions now check a business condition and refuse. `ChatAsk.buildMessageFields` checks the chat and builds the message. The proposal names the first rule but says its code already fits it, and does not name the second.
  - **harm:** It repeats the owner's complaint the other way round. Before, `ensure` surprised him by returning a value; now `build` surprises the reader by refusing. The use case's doc says it 'checks' the chat, but no line there is named for a check, so the 409 is found only by opening ChatAsk or reading the Result type.
  - **fix:** Name the composing function for the act or for its two-sided answer, which application/CLAUDE.md already allows ('the act's verb'), and say in the proposal that both rules are bent.
  - **shown:** shown: read of the four rule clauses and of ask-message.use-case.ts:75-78 in the copy
- **where:** .claude/rules/principles/business-rules.md, status-move-is-a-typed-function (proposal-rules.diff)
  - **rule:** design (rule text): "A move is called in the arm of a total match that holds its variant, and an arm with no move fails with a typed failure"
  - **what:** The new sentence is false for code the proposal keeps. Moves are called outside any match, on a value already typed as its variant, at ask-message.use-case.ts:88, retry-message.use-case.ts:71, reply-to-message.use-case.ts:85 (RunFactory.fail) and message-reply.ts:66 (RunFactory.complete).
  - **harm:** Once accepted, the rule marks four correct calls in chat as breaks, and later reviews will raise them.
  - **fix:** Limit it to the narrowing: 'where a record is read as the union, a total match narrows it; an arm with no move fails with a typed failure'. A caller that already holds the variant calls the move directly.
  - **shown:** shown: grep of `RunFactory.` in the copy's application/core/chat
- **where:** application/core/chat/domain/message/message-reply.ts:31 and :51, chat-ask.ts:11 (proposal)
  - **rule:** one-concept-one-form: "one concept has one word and one form across the codebase" (form)
  - **what:** One name has two forms. `ChatAsk.buildMessageFields` answers a Result that can refuse, while `MessageReply.buildMessageFields` answers plain fields. Inside MessageReply, `buildStartOutcome` is a Result and its sibling build is not.
  - **harm:** A reader who learned one `buildMessageFields` guesses wrong about the other. The name does not say which builds can refuse, so a new act must choose again.
  - **fix:** Keep `build…` for functions that cannot refuse and give the refusing composer another name.
  - **shown:** shown: read of both signatures
- **where:** docs/knowledge/glossary.md, 'Domain service', and architecture.md:239 (proposal-docs.diff)
  - **rule:** design (false doc text)
  - **what:** The new text says a domain service's `build<Value>` runs the act's checks and answers a Result. MessageReply.buildMessageFields and MessageReply.complete run no check and answer plain values.
  - **harm:** The definition is wrong for one of the three services it describes.
  - **fix:** Write 'a build of an act that can be refused answers a Result; any other answers its value'.
  - **shown:** shown: read of glossary.md and message-reply.ts in the copy
- **where:** The proposal as a whole: chat-retry.ts, message-reply.ts, and the deleted run-policy.ts
  - **rule:** design
  - **what:** The owner's split (policies check, a composer calls them) exists in only one of the three chat acts. The retry and the reply have no policy: check and build are one match. The shaper says so. It also brings back the 'one static that checks and makes' form that part 212 had the owner split for the reply's start.
  - **harm:** After four rule edits there are still two forms of an act, and yesterday's decision on the reply's start is undone. An owner who asked for policies apart from aggregation gets that only for the ask.
  - **fix:** Offer the ask alone as the smallest version, with the reply's start as a separate yes or no. State plainly that a void policy fits only where the next step needs nothing narrowed.
  - **shown:** shown: read of the diff and of lab.md, the decision of part 212
- **where:** application/core/chat/use-cases/ask-message.use-case.ts:59 and :76 (proposal)
  - **rule:** design
  - **what:** The owner asked for ready models in place of chunks of objects. The call site now carries `fields: MessageFields<'user'>`, still a partial object: author, chatId, text, userId. The shaper discloses this. The type's name does say what it is, unlike AskableChat.
  - **harm:** The complaint about the name is met; the wish for a ready model is not.
  - **fix:** Tell the owner directly that no option that keeps the id and time minted by the insert can hand back a ready Message before the write.
  - **shown:** shown: read; the type is printed in the type checker's error for my probe
- **where:** application/core/chat/__tests__/domain/chat/chat-ask.test.ts, the two-row buildMessageFields table (proposal)
  - **rule:** rule-tested-once-at-its-lowest-unit: "A test of an outer unit checks only what that unit adds to the units below it" (form)
  - **what:** The rows 'no ask has reached' and 'newest Run has ended' both repeat what ChatPolicy's cases prove. One passing chat shows what ChatAsk adds.
  - **harm:** A change of the policy's passing cases can break two test files.
  - **fix:** Keep one passing case and the one refusal case, which proves the check is called.
  - **shown:** shown: with a failed Run refused in ChatPolicy only ChatPolicy's case failed; the duplicate itself is read
- **where:** /Users/v/lab/app-template/node_modules/.bun (main tree, nine nested entries the shaper lists)
  - **rule:** design (side effect of the drafting, not of the proposal)
  - **what:** The shaper's relinking left packages nested inside themselves in the main tree's dependency store. Two of them are links that point to their own parent folder.
  - **harm:** No tracked file changed, and type check and tests pass over that store. A tool that follows links could loop, and the extra copies stay until someone removes them.
  - **fix:** The owner or the main session decides: remove the nine nested entries by full path, or reinstall the dependencies. I removed nothing.
  - **shown:** shown: `ls -ld` of the nine paths

**Not judged:** - E2E files: not run, as the brief forbids it. They type-check.
- Markdown lint of the edited docs and rules: not rerun.
- `.misc/readme/module-design.svg`: not regenerated from build.py, so I did not check that the two match.
- Drawn `usage`, `user` and `identity` code: I checked only that the diffs apply. I did not review the shaper's 'unchanged' verdicts on those places.
- The map of places (P1 to P42): not opened, so I did not check whether the shaper's list is complete.
- Rules on the `make review-rules` list that I did not open: data/repositories, data/tables, effect/layers, effect/schemas, principles/deliveries, imports, module-edges, module-flows, records, services, and tests/backend, doubles, effect, levels. I saw data/models without its path header. The changed files hold no repository, table, layer or queue code.
- CLAUDE.md files read: root, application and chat. The others sit above no changed file.
- The old ChatAggregator at dbd8bd788e^: not opened.

My copies and probes are under /private/tmp/claude-501/s/081770698815/scratchpad/names-d-refute; the probe files are removed.

## The map (the first agent)

### Places

- **id:** P1
  - **kind:** check-hands-back-value
  - **where:** application/core/chat/domain/chat/chat-ask.ts:18
  - **unit:** ChatAsk.ensureAllowed
  - **signature:** (chat: Pick<Chat, 'id' | 'run' | 'userId'>) => Result.Result<AskableChat, RunActiveError>
  - **returns:** A new plain object { id, run, userId } typed AskableChat, built three times by hand (:22, :26, :28). It is not the Chat it was given: title, context and times are dropped.
  - **callers:** application/core/chat/use-cases/ask-message.use-case.ts:75 raises it by Effect.fromResult and holds it as `askable`; :77 passes it to createMessage, which passes it to ChatAsk.buildMessageFields at :59; :94 passes it to ChatAsk.isNew. No other production caller (git grep ChatAsk).
  - **note:** buildMessageFields reads only chat.id and chat.userId (:44). isNew takes Pick<Chat,'run'> (:38), the un-narrowed type. So no code reads the narrowed `run` as narrowed: the narrowing serves only as the compile-time proof that the check ran. By reading (not compiled): a Chat does not fit AskableChat because Chat.run is Option<Run>, while a hand-written literal { id, userId, run: Option.none() } would fit without the check.
- **id:** P2
  - **kind:** check-hands-back-value
  - **where:** application/core/chat/domain/chat/chat-retry.ts:14
  - **unit:** ChatRetry.ensureAllowed
  - **signature:** (chat: Pick<Chat, 'run'>) => Result.Result<FailedRun, RunNotRetryableError>
  - **returns:** FailedRun, a named model (a variant of the Run union). It is another value than the one passed in: it takes a chat and answers that chat's Run.
  - **callers:** application/core/chat/use-cases/retry-message.use-case.ts:56 holds it as `failed`; :58 passes it to ChatRetry.buildRunFields. The chat read at :55 is not used after :56.
  - **note:** Same method name as P1 with a different kind of answer: ChatAsk's hands back a cut-down chat, ChatRetry's hands back a Run. Doc at :13: 'A retry needs a chat whose newest Run failed, and answers that Run'.
- **id:** P3
  - **kind:** check-hands-back-value
  - **where:** application/core/chat/domain/run/run-policy.ts:8
  - **unit:** RunPolicy.ensureActive
  - **signature:** (newestRun: Run) => Result.Result<ActiveRun, RunNotFoundError>
  - **returns:** The value it checked, narrowed to the named union ActiveRun (QueuedRun | StartedRun).
  - **callers:** application/core/chat/use-cases/reply-to-message.use-case.ts:75 holds it as `active`; :76 passes it to RunFactory.buildStartOutcome.
  - **note:** The only Policy that hands a value back; its class doc says so: 'each refuses or hands its narrowed Run back' (:5).
- **id:** P4
  - **kind:** check-hands-back-value
  - **where:** kernel/llm/llm-call.ts:84
  - **unit:** LlmCall.ensureFinished
  - **signature:** <A extends { readonly finishReason: Response.FinishReason }, E, R>(answer: Effect.Effect<A, E, R>) => Effect.Effect<A, E | LlmError, R>
  - **returns:** The same answer A, not narrowed: a pipeable step over an effect (Effect.filterOrFail).
  - **callers:** kernel/llm/llm-call.ts:107, the last step of LlmCall.ask, whose result is the model's answer.
  - **note:** A pipeline combinator, not a domain check.
- **id:** P5
  - **kind:** check-hands-back-nothing
  - **where:** application/core/chat/domain/run-limit/run-limit-policy.ts:10
  - **unit:** RunLimitPolicy.ensureBelow
  - **signature:** (active: number, { userId, limit }: { readonly userId: UserId; readonly limit: RunLimit }) => Result.Result<void, RunLimitReachedError>
  - **returns:** void
  - **callers:** application/core/chat/services/run-limiter.ts:48 raises it; there is no value to use.
  - **note:** First argument `active` is a count of Runs, while `active` in reply-to-message.use-case.ts:75 is an ActiveRun.
- **id:** P6
  - **kind:** check-hands-back-nothing
  - **where:** application/core/chat/services/run-limiter.ts:20
  - **unit:** RunLimiter.ensureWithinLimits
  - **signature:** (userId: UserId) => Effect.Effect<void, LlmUsageGlobalBudgetReachedError | LlmUsageLimitReachedError | RunLimitReachedError>
  - **returns:** void
  - **callers:** application/core/chat/use-cases/ask-message.use-case.ts:76 and application/core/chat/use-cases/retry-message.use-case.ts:57, each as a bare statement piped to Effect.interruptible.
  - **note:** The line directly after P1's and P2's calls: in both use cases two `ensure` calls stand together, the first assigned to a value and the second not.
- **id:** P7
  - **kind:** check-hands-back-nothing
  - **where:** copy: application/supporting/usage/domain/llm-usage-totals/llm-usage-totals-policy.ts:18
  - **unit:** LlmUsageTotalsPolicy.ensureBelow
  - **signature:** (totals: Pick<LlmUsageTotals, 'costNanousd'>, { limit, period }: { readonly limit: LlmUsageLimit; readonly period: Pick<LlmUsagePeriod, 'endsAt'> }) => Result.Result<void, LlmUsageLimitReachedError>
  - **returns:** void
  - **callers:** copy: application/supporting/usage/services/user-llm-usage-limiter.ts:33, raised by Effect.fromResult.
  - **note:** Drawn form. At HEAD it is an Effect.fnUntraced.
- **id:** P8
  - **kind:** check-hands-back-nothing
  - **where:** copy: application/supporting/usage/domain/llm-usage-totals/llm-usage-totals-policy.ts:36
  - **unit:** LlmUsageTotalsPolicy.ensureBelowBudget
  - **signature:** (totals: Pick<LlmUsageTotals, 'costNanousd'>, { budget, term }: { readonly budget: LlmUsageLimit; readonly term: Pick<LlmUsageGlobalBudgetTerm, 'endsAt'> }) => Result.Result<void, LlmUsageGlobalBudgetReachedError>
  - **returns:** void
  - **callers:** copy: application/supporting/usage/services/llm-usage-global-budget-limiter.ts:33, raised by Effect.fromResult.
  - **note:** 
- **id:** P9
  - **kind:** check-hands-back-nothing
  - **where:** copy: application/supporting/usage/services/user-llm-usage-limiter.ts:18
  - **unit:** UserLlmUsageLimiter.ensureBelowLimit
  - **signature:** (userId: UserId) => Effect.Effect<void, LlmUsageLimitReachedError>
  - **returns:** void
  - **callers:** application/core/chat/services/run-limiter.ts:37, a bare statement.
  - **note:** The UserLlmUsage it reads at :31 is not handed back.
- **id:** P10
  - **kind:** check-hands-back-nothing
  - **where:** copy: application/supporting/usage/services/llm-usage-global-budget-limiter.ts:17
  - **unit:** LlmUsageGlobalBudgetLimiter.ensureBelowBudget
  - **signature:** () => Effect.Effect<void, LlmUsageGlobalBudgetReachedError>
  - **returns:** void
  - **callers:** application/core/chat/services/run-limiter.ts:39, a bare statement.
  - **note:** 
- **id:** P11
  - **kind:** check-hands-back-nothing
  - **where:** packages/config/writer/config-writer.ts:103
  - **unit:** ConfigWriter.ensureWritable
  - **signature:** (entries: ConfigEntries) => Effect.Effect<void>
  - **returns:** void; it dies rather than fails
  - **callers:** scripts/worktree/worktree.service.ts:163, a bare statement.
  - **note:** Tally of the asked folders: 11 `ensure…`, of which 4 hand back a value (P1 to P4) and 7 nothing (P5 to P11). Outside them, scripts/worktree/worktree-policy.ts also has both kinds under one class: ensureStage (:17) and ensureLinked (:26) hand a value back; ensureOutside, ensureHoldsNone and ensureClean hand back nothing.
- **id:** P12
  - **kind:** ad-hoc-object-type
  - **where:** application/core/chat/domain/chat/chat-ask.ts:8
  - **unit:** AskableChat
  - **signature:** Types.Simplify<Pick<Chat, 'id' | 'userId'> & { readonly run: Option.Option<CompletedRun | FailedRun> }>
  - **returns:** An intersection of a Pick with a narrowed field; no class, no schema
  - **callers:** Made by ChatAsk.ensureAllowed (:20). Taken by ChatAsk.buildMessageFields (:42) and by createMessage at ask-message.use-case.ts:58. Not exported from domain/index.ts.
  - **note:** No rule names this form. The nearest are business-rule-is-pure ('typed over the fields it reads (a pick of them, or the union, or its variant, it acts on), never the model's class where one of those serves') and argument-shapes-derive-from-the-model ('A shape a domain function makes or takes is a domain value: declared … in the file of the group it serves'). The settled pair CompletedRun | FailedRun has no name of its own, while the other half of Run does: ActiveRun (run.model.ts:139).
- **id:** P13
  - **kind:** ad-hoc-object-type
  - **where:** application/core/chat/domain/message/message.model.ts:68
  - **unit:** MessageFields<A>
  - **signature:** { readonly [K in A]: Types.Simplify<Omit<(typeof Message.cases)[K]['insert']['~type.make.in'], 'author' | 'createdAt' | 'id'> & Pick<(typeof Message.cases)[K]['Type'], 'author'>> }[A]
  - **returns:** Derived insert fields
  - **callers:** Built by ChatAsk.buildMessageFields (chat-ask.ts:41) and MessageReply.buildMessageFields (message-reply.ts:10); taken by MessageRepository.insert (message.repository.ts:83).
  - **note:** A rule gives it this form: argument-shapes-derive-from-the-model, 'The fields a repository's insert takes are `<Model>Fields`, the model's insert variant without what the repository generates', and its place, 'declared in its model's file where two or more groups make it'.
- **id:** P14
  - **kind:** ad-hoc-object-type
  - **where:** application/core/chat/domain/run/run.model.ts:128
  - **unit:** RunFields<S>
  - **signature:** { readonly [K in S]: Types.Simplify<Omit<(typeof Run.cases)[K]['insert']['~type.make.in'], 'createdAt' | 'id' | 'status' | 'updatedAt'> & Pick<(typeof Run.cases)[K]['Type'], 'status'>> }[S]
  - **returns:** Derived insert fields
  - **callers:** Built by RunFactory.queue (run-factory.ts:33) and ChatRetry.buildRunFields (chat-retry.ts:29); taken by RunRepository.insert (run.repository.ts:32).
  - **note:** Same rule as P13. RunFactory.queue and ChatRetry.buildRunFields answer the same type, RunFields<'queued'>, one named by the move and one by build.
- **id:** P15
  - **kind:** ad-hoc-object-type
  - **where:** application/core/chat/infra/data/chat.repository.ts:18
  - **unit:** ChatFields, ChatsWhere (:23), ChatSet (:26), ChatWhere (:29)
  - **signature:** Simplify<Omit<Chat insert, 'createdAt'|'id'|'updatedAt'>>; Simplify<Pick<Chat,'userId'>>; RequireAtLeastOne<Pick<Chat,'context'|'title'>>; Simplify<Partial<Pick<Chat,'title'>> & Pick<Chat,'id'|'userId'>>
  - **returns:** Repository arguments
  - **callers:** The methods of ChatRepository in the same file.
  - **note:** A rule gives all four: argument-shapes-derive-from-the-model ('the repository's `<Model>Where` for one record, `<Models>Where` for many … `<Model>Fields` … those an update writes `<Model>Set`'), and application/CLAUDE.md Data: 'their where is a pick of the model'.
- **id:** P16
  - **kind:** ad-hoc-object-type
  - **where:** application/core/chat/infra/data/run.repository.ts:12
  - **unit:** RunsWhere, RunWhere (:17), RunUpdateWhere (:20); MessagesWhere (message.repository.ts:32), MessageWhere (:42)
  - **signature:** Picks of Run or Message, some with a narrowing field (status, id range, author)
  - **returns:** Repository arguments
  - **callers:** The methods of RunRepository and MessageRepository.
  - **note:** Given by the same rule, `<Model><Method>Where` included for RunUpdateWhere.
- **id:** P17
  - **kind:** ad-hoc-object-type
  - **where:** application/core/chat/use-cases/ask-message.use-case.ts:23
  - **unit:** AskMessageWhere, RetryMessageWhere (retry-message.use-case.ts:20), ReplyMessageWhere (reply-to-message.use-case.ts:32), TitleChatWhere (title-chat.use-case.ts:21), ContextChatWhere (services/chat-context-reader.ts:12), and UserChatFields, UserChatsWhere, UserChatWhere, UserMessageWhere, UserRunWhere (controllers/user-chat-controller.ts:25-37)
  - **signature:** Types.Simplify<Pick<Model, keys>>
  - **returns:** Arguments of use cases, a service and a controller
  - **callers:** Each its own unit's method; the ones in application/core/chat/index.ts:3-14 are also exported to the apps.
  - **note:** A rule gives the form: 'a use case's `<Verb><Object>Where`', 'an actor's unit's or a service's `<Aspect><Model>Where`', 'an actor's unit's `<Aspect><Model>Fields`'. Pick<Chat,'id'|'userId'> stands four times under four names: AskMessageWhere, RetryMessageWhere, ContextChatWhere, UserChatWhere.
- **id:** P18
  - **kind:** ad-hoc-object-type
  - **where:** application/core/chat/domain/message/message.model.ts:76
  - **unit:** ContextMessage
  - **signature:** Types.Simplify<Pick<Message, 'author' | 'text'>>
  - **returns:** A pick standing for a domain value
  - **callers:** ChatContextBuilder.build (chat-context-builder.ts:17), ChatContextCut.summarised (chat-context-cutter.ts:12), ChatAssistant.reply and summarise (chat-assistant.llm.ts:109-116); exported from domain/index.ts:5.
  - **note:** No rule names it; it falls under 'a shape a domain function makes or takes is a domain value'. Its props match its name: a message's author and text.
- **id:** P19
  - **kind:** ad-hoc-object-type
  - **where:** application/core/chat/domain/chat-context/chat-context-policy.ts:12
  - **unit:** ContextUsage
  - **signature:** Types.Simplify<Pick<RunUsage, 'outputTokens' | 'promptTokens'>>
  - **returns:** A pick as an argument type
  - **callers:** ChatContextPolicy.buildUsageTokensSize (:20) and isOverLimit (:28); ChatContextCutter.cut's options (chat-context-cutter.ts:90). reply-to-message.use-case.ts:112 passes a whole RunUsage.
  - **note:** Allowed by business-rule-is-pure ('typed over the fields it reads (a pick of them…)'). By the owner's test: the props are two token counts of a Run's usage; nothing in them is about a context.
- **id:** P20
  - **kind:** ad-hoc-object-type
  - **where:** application/core/chat/services/chat-context-reader.ts:18
  - **unit:** StoredChatContext
  - **signature:** interface { readonly context: Option.Option<ChatContext>; readonly messages: ReadonlyArray<Message> }
  - **returns:** An interface returned by ChatContextReader.read
  - **callers:** reply-to-message.use-case.ts:100 holds it as `current`; its two fields go to ChatContextBuilder.build (:102) and ChatContextCutter.cut (:109-110).
  - **note:** No rule gives it. It has a field `context` of the model ChatContext inside a type also called a chat context.
- **id:** P21
  - **kind:** ad-hoc-object-type
  - **where:** application/core/chat/domain/chat-context/chat-context-cutter.ts:10
  - **unit:** ChatContextCut
  - **signature:** interface { readonly summarised: ReadonlyArray<ContextMessage>; readonly remain: Arr.NonEmptyReadonlyArray<Message> }
  - **returns:** An interface returned by ChatContextCutter.cut as an Option
  - **callers:** reply-to-message.use-case.ts:109-115 hands it to ChatContextSummariser.summarise (services/chat-context-summariser.ts:27,37).
  - **note:** Built whole by one function; `summarised` holds messages still to be summarised (the summary is asked after, summariser:39).
- **id:** P22
  - **kind:** ad-hoc-object-type
  - **where:** application/core/chat/domain/run/run-factory.ts:21
  - **unit:** RunStartOutcome
  - **signature:** Data.TaggedEnum<{ Abandoned: { error: RunStartedError; from: StartedRun; to: FailedRun }; Started: { from: QueuedRun; to: StartedRun } }>
  - **returns:** A tagged union whose fields are ready models
  - **callers:** RunFactory.buildStartOutcome makes it (:56); reply-to-message.use-case.ts:76-82 matches it and writes `to`.
  - **note:** Given by business-rule-is-pure: 'a choice between outcomes hands back, with each outcome its caller stores, the next value to write'. This is the one domain function that answers a decision with models ready to store.
- **id:** P23
  - **kind:** ad-hoc-object-type
  - **where:** application/core/chat/domain/message/message-reply.ts:22
  - **unit:** MessageReply.complete, argument `reply`; ChatContextCutter.cut's options (chat-context-cutter.ts:87); completeRun's second argument (reply-to-message.use-case.ts:125); ChatAssistant.reply's answer (chat-assistant.llm.ts:112)
  - **signature:** { readonly message: Omit<AssistantMessage, 'run'>; readonly usage: RunUsage } and the like, anonymous
  - **returns:** Anonymous objects in signatures; the last is a returned value, { text; usage }
  - **callers:** reply-to-message.use-case.ts:139-141 and :160.
  - **note:** Omit<AssistantMessage,'run'> is what MessageRepository.insert answers: F & Pick<Message,'createdAt'|'id'> (message.repository.ts:85), a message without its Run, which no model names. ChatAssistantAnswer<'reply'> (chat-assistant.llm.ts:198) names the assistant's answer by derivation.
- **id:** P24
  - **kind:** ad-hoc-object-type
  - **where:** application/core/chat/infra/data/chat.repository.ts:43
  - **unit:** ChatRepository.update and MessageRepository.insert, return types
  - **signature:** update: (set: ChatSet, where: ChatWhere) => Effect.Effect<Pick<Chat, 'updatedAt'>>; insert: <F extends MessageFields>(fields: F) => Effect.Effect<F & Pick<Message, 'createdAt' | 'id'>>
  - **returns:** A pick, and an intersection, where RunRepository.insert and update answer a model variant
  - **callers:** user-chat-controller.ts:115-116 spreads updatedAt into new Chat(…); ask-message.use-case.ts:59-61 spreads the insert's answer into new AskedMessage({ ...stored, run }); reply-to-message.use-case.ts:138-141 passes it to MessageReply.complete.
  - **note:** A rule gives both: write-names-its-rows, 'returns the record as stored where the write holds all of the model …, else the fields the write generated (`{ updatedAt }`), with an insert's given fields'. A stored message has no Run yet, so the insert does not hold all of the model.
- **id:** P25
  - **kind:** ad-hoc-object-type
  - **where:** copy: application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts:12
  - **unit:** LlmBilledRequest; LlmUsageFields (:36)
  - **signature:** Data.TaggedEnum<{ Answered: Simplify<Pick<LlmUsage, 8 keys> & { model: LlmModel }>; Unanswered: Simplify<Pick<LlmUsage, 3 keys> & { model; bytes; maxTokens }> }>; Simplify<Omit<LlmUsage insert, 'createdAt'|'id'>>
  - **returns:** Argument and result of LlmUsagePricing.build
  - **callers:** copy: services/user-llm-usage-meter.ts:78 builds the request and inserts the fields; LlmUsageRepository.insert takes LlmUsageFields.
  - **note:** LlmUsageFields is given by the `<Model>Fields` clause. No rule names LlmBilledRequest beyond 'a shape a domain function makes or takes is a domain value'.
- **id:** P26
  - **kind:** ad-hoc-object-type
  - **where:** copy: application/supporting/usage/domain/llm-price/llm-price.model.ts:35
  - **unit:** LlmPriceFields, LlmListedPrice (:40), LlmTokenPrices (:43)
  - **signature:** Simplify<Omit<LlmPrice insert, 'createdAt'|'id'>>; Simplify<Omit<LlmPriceFields,'version'>>; Simplify<Omit<LlmListedPrice,'model'>>
  - **returns:** A chain of Omits, each from the one before
  - **callers:** LlmPriceChanges.diff (llm-price-changes.ts:22), LlmPriceRepository.insert, LlmPricePageClient, LlmUsagePricing.build and LlmUsageCost.
  - **note:** LlmPriceFields is given by the rule; the other two are not named by one. The brief says a ninth revision moves the price files.
- **id:** P27
  - **kind:** ad-hoc-object-type
  - **where:** copy: application/supporting/usage/services/user-llm-usage-meter.ts:14
  - **unit:** UserLlmUsageOwner
  - **signature:** Types.Simplify<Pick<LlmUsage, 'purpose' | 'userId'>>
  - **returns:** Argument of billTo
  - **callers:** application/core/chat/services/chat-context-summariser.ts:40, use-cases/title-chat.use-case.ts:54, use-cases/reply-to-message.use-case.ts:104, each a literal { purpose, userId }.
  - **note:** No rule names it. By the owner's test: one of its two props, `purpose`, is not about an owner; its doc says 'Whom … billed to, a user, and what for'.
- **id:** P28
  - **kind:** ad-hoc-object-type
  - **where:** copy: application/supporting/usage/domain/llm-usage-totals/llm-usage-totals.model.ts:15
  - **unit:** LlmUsageTotalsFields
  - **signature:** Schema.Struct.Type<typeof LlmUsageTotals.fields>
  - **returns:** The plain-object type of a Schema.Class
  - **callers:** UserLlmUsageState.build's `totals` (user-llm-usage-state.ts:18), which then makes new LlmUsageTotals(totals) (:34). The caller, user-llm-usage-calculator.ts:32, already holds an LlmUsageTotals, as LlmUsageRepository.sum returns one.
  - **note:** `Fields` elsewhere in the modules names an insert's fields; here it is a read model's whole shape. The same method takes `period` as Schema.Struct.Type<typeof LlmUsagePeriod.fields> and rebuilds it (:23, :29).
- **id:** P29
  - **kind:** ad-hoc-object-type
  - **where:** copy: application/supporting/usage/infra/data/llm-usage.repository.ts:21
  - **unit:** LlmUsageWhere, LlmUsagesWhere (:29); LlmPriceWhere (llm-price.repository.ts:17), LlmPricesWhere (:20)
  - **signature:** Picks of LlmUsage or LlmPrice with ranges; LlmPricesWhere is an anonymous object { model: ReadonlyArray<LlmPrice['model']> }
  - **returns:** Repository arguments
  - **callers:** Their repositories' methods.
  - **note:** Given by argument-shapes-derive-from-the-model (`<Model>Where`, `<Models>Where`).
- **id:** P30
  - **kind:** ad-hoc-object-type
  - **where:** copy: application/generic/user/infra/data/user.repository.ts:10
  - **unit:** UserWhere, UserCredentialFields (:15), UserCredential (domain/user/user.model.ts:12)
  - **signature:** { credentials: UserCredential }; Simplify<UserCredential & { userId: User['id'] }>; interface { kind: 'secret'; hash: UserSecretHash }
  - **returns:** Repository arguments and a domain interface
  - **callers:** UserReader.read (services/user-reader.ts:18), RegisterUserUseCase.register (:24), IdentityAuthenticator (services/identity-authenticator.ts:40).
  - **note:** UserCredential's own doc says 'no model of its own declares its row'. The names of UserWhere and UserCredentialFields follow the rule.
- **id:** P31
  - **kind:** ad-hoc-object-type
  - **where:** copy: application/generic/identity/use-cases/recognise-user.use-case.ts:18
  - **unit:** RecogniseUserUseCase.recognise and IdentityAuthenticator.generateSecret (services/identity-authenticator.ts:25), return types
  - **signature:** Effect.Effect<{ readonly claims: IdentityClaims; readonly secret: UserSecret }>; Effect.Effect<{ readonly credential: UserCredential; readonly secret: UserSecret }>
  - **returns:** Anonymous objects handed back by public methods
  - **callers:** copy: apps/api/identity/identity.handler.ts:32 destructures claims and secret; recognise-user.use-case.ts:27 destructures credential and secret.
  - **note:** No rule gives an anonymous return its form. Each field is itself a named type.
- **id:** P32
  - **kind:** check-and-build-in-one
  - **where:** application/core/chat/domain/run/run-factory.ts:42
  - **unit:** RunFactory.start, .complete (:46), .fail (:52)
  - **signature:** start(queued: QueuedRun): StartedRun; complete(started: StartedRun, reply: { assistantMessageId: MessageId; usage: RunUsage }): CompletedRun; fail(active: ActiveRun, cause: Cause.Cause<unknown>): FailedRun
  - **returns:** A ready model (new StartedRun, CompletedRun or FailedRun)
  - **callers:** start: buildStartOutcome (:58). complete: MessageReply.complete (message-reply.ts:26). fail: buildStartOutcome (:64), ask-message.use-case.ts:87, retry-message.use-case.ts:71, reply-to-message.use-case.ts:86. The write takes the model whole: runs.update(…).
  - **note:** The other form in the codebase: no check at run time, the parameter's variant is the check, and the answer is a model. A wrong status does not compile (status-move-is-a-typed-function).
- **id:** P33
  - **kind:** check-and-build-in-one
  - **where:** application/core/chat/domain/run/run-factory.ts:56
  - **unit:** RunFactory.buildStartOutcome
  - **signature:** (active: ActiveRun) => RunStartOutcome
  - **returns:** A tagged union holding the next model and, for a started Run, the error to fail with
  - **callers:** reply-to-message.use-case.ts:76: Started writes `to`; Abandoned writes `to`, then fails with `error`.
  - **note:** The closest thing here to one call that decides and builds. The refusal travels as a value because its caller must store the FailedRun before it fails, so it is not a Result failure.
- **id:** P34
  - **kind:** check-and-build-in-one
  - **where:** application/core/chat/domain/message/message-reply.ts:20
  - **unit:** MessageReply.complete
  - **signature:** (started: StartedRun, reply: { readonly message: Omit<AssistantMessage, 'run'>; readonly usage: RunUsage }) => AssistantMessage
  - **returns:** A ready model, AssistantMessage, its CompletedRun nested
  - **callers:** reply-to-message.use-case.ts:141 holds it as `replied` and :143 writes replied.run.
  - **note:** The codebase's one domain service that composes a factory (RunFactory.complete) and answers a whole model. Of the model only `run` is read by its caller. The ask has no such step in the domain: its use case does it, new AskedMessage({ ...stored, run }) at ask-message.use-case.ts:61 and new UserMessage({ ...message, run: sent }) at :93.
- **id:** P35
  - **kind:** check-and-build-in-one
  - **where:** application/core/chat/domain/chat-context/chat-context-cutter.ts:81
  - **unit:** ChatContextCutter.cut
  - **signature:** (messages: ReadonlyArray<Message>, { context, tokensLimit, usage }) => Option.Option<ChatContextCut>
  - **returns:** None when the policy says no cut, else the cut
  - **callers:** reply-to-message.use-case.ts:109.
  - **note:** Checks ChatContextPolicy.isOverLimit (:93) and builds in one call; it refuses nothing, so None is an answer. It composes a Policy (`is…`) and a Builder.
- **id:** P36
  - **kind:** check-and-build-in-one
  - **where:** copy: application/supporting/usage/domain/llm-price/llm-price-changes.ts:22
  - **unit:** LlmPriceChanges.diff; also the drawn usage groups LlmUsagePeriodState.buildCurrent (llm-usage-period-state.ts:17), LlmUsageGlobalBudgetTermState.buildCurrent (:8), UserLlmUsageState.build (user-llm-usage-state.ts:17)
  - **signature:** diff(listed: ReadonlyArray<LlmListedPrice>, stored: ReadonlyArray<LlmPrice>): ReadonlyArray<LlmPriceFields>; the others answer LlmUsagePeriod, LlmUsageGlobalBudgetTerm and UserLlmUsage
  - **returns:** diff answers insert fields; the State groups answer ready models
  - **callers:** copy: use-cases/refresh-llm-price.use-case.ts:35; services/llm-usage-period-calculator.ts:34; services/llm-usage-global-budget-limiter.ts:29; services/user-llm-usage-calculator.ts:32.
  - **note:** None refuses. In usage the checks (LlmUsageTotalsPolicy, void) and the builders that answer models (State groups) are already apart, and the services compose them.
- **id:** P37
  - **kind:** name-says-not-what-it-is
  - **where:** application/core/chat/domain/chat/chat-ask.ts:8
  - **unit:** AskableChat, and the parameter `askable`
  - **signature:** { id: ChatId; userId: UserId; run: Option<CompletedRun | FailedRun> }
  - **returns:** Two ids and an optional settled Run
  - **callers:** ask-message.use-case.ts:58, :75, :77, :94.
  - **note:** By the owner's test: `id` is a ChatId and `userId` the chat's owner; title, context and times are absent, and the field that makes it askable, `run`, is about the Run. `askable` drops the noun. Neighbours name a narrowed value by its status: ActiveRun, FailedRun, and the local names `failed`, `active`, `started`, `queued`.
- **id:** P38
  - **kind:** name-says-not-what-it-is
  - **where:** application/core/chat/domain/chat/chat-ask.ts:18
  - **unit:** ensureAllowed (ChatAsk and ChatRetry)
  - **signature:** see P1 and P2
  - **returns:** AskableChat in one, FailedRun in the other
  - **callers:** see P1 and P2
  - **note:** The name states neither the condition (no active Run; newest Run failed) nor that a value comes back. Neighbours state their condition: ensureActive, ensureBelow, ensureWithinLimits. application/CLAUDE.md prescribes `ensureAllowed` for a domain service.
- **id:** P39
  - **kind:** name-says-not-what-it-is
  - **where:** application/core/chat/domain/chat-context/chat-context-builder.ts:17
  - **unit:** ChatContextBuilder.build, beside ChatContextFactory.compact (chat-context-factory.ts:9)
  - **signature:** build<M extends ContextMessage>(context: Option.Option<ChatContext>, messages: ReadonlyArray<M>): ReadonlyArray<ContextMessage | M>; compact(remain, compacted: string): ChatContext
  - **returns:** build answers messages, not a ChatContext; compact answers the ChatContext
  - **callers:** build: reply-to-message.use-case.ts:102 and chat-context-cutter.ts:101. compact: services/chat-context-summariser.ts:45.
  - **note:** The model ChatContext holds { compacted, headMessageId } (chat-context.model.ts:9), a summary and its head; the policy and the builder call 'a chat's context' what a reply sends the model (chat-context-policy.ts:14, builder:6). Two senses of one noun; the class named Builder answers neither the model nor a type named for what it is.
- **id:** P40
  - **kind:** name-says-not-what-it-is
  - **where:** application/core/chat/domain/run/run.model.ts:50
  - **unit:** RunStartedError, RunNotFoundError as RunPolicy uses it, RunActiveError (:57)
  - **signature:** RunStartedError { id }; RunNotFoundError { where: { id } | { userMessageId } }; RunActiveError { id }
  - **returns:** errors
  - **callers:** RunStartedError: run-factory.ts:60, in the outcome called Abandoned. RunNotFoundError: run-policy.ts:11,13, for a Run that was found and is completed or failed.
  - **note:** RunStartedError's message reads 'was started by a worker that stopped before it ended', which the outcome calls Abandoned. RunNotFoundError from ensureActive means 'no active Run for message …' (run.model.ts:43).
- **id:** P41
  - **kind:** name-says-not-what-it-is
  - **where:** application/core/chat/domain/message/message.model.ts:59
  - **unit:** AskedMessage, beside UserMessage
  - **signature:** class { ...fields of UserMessage but run; run: QueuedRun }
  - **returns:** A user's message with its queued Run
  - **callers:** ask-message.use-case.ts:61 builds it; :93 turns it into a UserMessage.
  - **note:** Every UserMessage was asked, so the adjective does not state the difference, which is that its Run is queued. The doc at :56 states it.
- **id:** P42
  - **kind:** name-says-not-what-it-is
  - **where:** copy: application/supporting/usage/domain/llm-usage-global-budget/llm-usage-global-budget.model.ts:4
  - **unit:** The file and folder llm-usage-global-budget; LlmUsageLimit as the budget's type
  - **signature:** export class LlmUsageGlobalBudgetReachedError
  - **returns:** The model file holds an error alone; no budget is declared there
  - **callers:** The setting LlmUsageGlobalBudget is Option<LlmUsageLimit> (infra/settings/llm-usage-global-budget.ts:11-13); ensureBelowBudget takes budget: LlmUsageLimit (llm-usage-totals-policy.ts:42).
  - **note:** The names distinguish a user's limit from the global budget; the type of both is LlmUsageLimit.

### Names

- **where:** application/core/chat/domain/chat/chat.model.ts:36
  - **class_or_type:** Chat (Model.Class)
  - **role:** model, aggregate
  - **methods:** none
  - **doubt:** 
- **where:** application/core/chat/domain/chat/chat.model.ts:14,22; chat.util.ts:3
  - **class_or_type:** ChatTitle, ChatId, ChatNotFoundError
  - **role:** value, id, error
  - **methods:** none
  - **doubt:** 
- **where:** application/core/chat/domain/chat/chat-ask.ts:8
  - **class_or_type:** AskableChat
  - **role:** none; a type in a domain service's file
  - **methods:** none
  - **doubt:** Not a whole chat: two ids and an optional settled Run (:9). The name says what may be done with it, not what it is (P37).
- **where:** application/core/chat/domain/chat/chat-ask.ts:13
  - **class_or_type:** ChatAsk
  - **role:** domain service <FirstModel><Operation>
  - **methods:** ensureAllowed: Result<AskableChat, RunActiveError>, isNew: boolean, buildMessageFields: MessageFields<'user'>
  - **doubt:** ensureAllowed names neither its condition nor its answer (:18-20). isNew is a fact of the chat (Option.isNone(chat.run), :38), not of the ask.
- **where:** application/core/chat/domain/chat/chat-retry.ts:12
  - **class_or_type:** ChatRetry
  - **role:** domain service <FirstModel><Operation>
  - **methods:** ensureAllowed: Result<FailedRun, RunNotRetryableError>, buildRunFields: RunFields<'queued'>
  - **doubt:** ensureAllowed takes a chat and answers a Run (:14-16). The use case is RetryMessage and its event MessageRetried, while the service retries a Chat and the glossary line in .claude/CLAUDE.md says a failed Run is retried.
- **where:** application/core/chat/domain/chat-context/chat-context.model.ts:9
  - **class_or_type:** ChatContext (Schema.Struct)
  - **role:** value
  - **methods:** none
  - **doubt:** Its fields are compacted and headMessageId, what a chat keeps once cut (:5-7); elsewhere 'a chat's context' is what a reply sends the model (chat-context-policy.ts:14).
- **where:** application/core/chat/domain/chat-context/chat-context-policy.ts:12
  - **class_or_type:** ContextUsage
  - **role:** none; a pick
  - **methods:** none
  - **doubt:** Two token counts of RunUsage; no prop is about a context (P19).
- **where:** application/core/chat/domain/chat-context/chat-context-policy.ts:15
  - **class_or_type:** ChatContextPolicy
  - **role:** Policy
  - **methods:** buildUsageTokensSize: number, isOverLimit: boolean, cutShare (constant)
  - **doubt:** isOverLimit is true above 0.8 of tokensLimit, not above the limit (:17, :31).
- **where:** application/core/chat/domain/chat-context/chat-context-factory.ts:7
  - **class_or_type:** ChatContextFactory
  - **role:** Factory
  - **methods:** compact: ChatContext
  - **doubt:** 
- **where:** application/core/chat/domain/chat-context/chat-context-builder.ts:7
  - **class_or_type:** ChatContextBuilder
  - **role:** value group <Model><Value>, `build`
  - **methods:** build: ReadonlyArray<ContextMessage | M>, summaryLead (constant)
  - **doubt:** Answers messages to send, not a ChatContext; Builder and Factory stand side by side for one model (P39).
- **where:** application/core/chat/domain/chat-context/chat-context-cutter.ts:10
  - **class_or_type:** ChatContextCut
  - **role:** value
  - **methods:** none
  - **doubt:** `summarised` holds messages not yet summarised (P21).
- **where:** application/core/chat/domain/chat-context/chat-context-cutter.ts:74
  - **class_or_type:** ChatContextCutter
  - **role:** value group with its own verb (named in application/CLAUDE.md as `<Model>Cutter.cut`)
  - **methods:** cut: Option<ChatContextCut>
  - **doubt:** It splits messages; the ChatContext it is given is only read (:101-104).
- **where:** application/core/chat/domain/message/message.model.ts:37,43,50
  - **class_or_type:** UserMessage, AssistantMessage, Message (union)
  - **role:** model
  - **methods:** Message.match, cases, isAnyOf (from the tagged union)
  - **doubt:** 
- **where:** application/core/chat/domain/message/message.model.ts:59
  - **class_or_type:** AskedMessage (Model.Class)
  - **role:** model
  - **methods:** none
  - **doubt:** What differs from UserMessage is a QueuedRun; 'asked' is true of every user message (P41).
- **where:** application/core/chat/domain/message/message.model.ts:68,76
  - **class_or_type:** MessageFields<A>, ContextMessage
  - **role:** insert fields; value
  - **methods:** none
  - **doubt:** 
- **where:** application/core/chat/domain/message/message.model.ts:11; message.util.ts:5
  - **class_or_type:** MessageNotFoundError, MessageId
  - **role:** error, id
  - **methods:** none
  - **doubt:** 
- **where:** application/core/chat/domain/message/message.util.ts:12
  - **class_or_type:** MessageText
  - **role:** value group in a .util
  - **methods:** isBlank: boolean, buildOpening: string, openingLength (constant)
  - **doubt:** 
- **where:** application/core/chat/domain/message/message-reply.ts:8
  - **class_or_type:** MessageReply
  - **role:** domain service <FirstModel><Operation>, by its shape over Message and Run
  - **methods:** buildMessageFields: MessageFields<'assistant'>, complete: AssistantMessage
  - **doubt:** Doc 'The assistant's reply to a user's message' reads as a value; the class holds functions. `complete` completes the Run and answers the message (:20-30).
- **where:** application/core/chat/domain/run/run.model.ts:99-140
  - **class_or_type:** QueuedRun, StartedRun, CompletedRun, FailedRun, Run (union), ActiveRun (union)
  - **role:** model
  - **methods:** Run.match, ActiveRun.match, ActiveRun.discriminants
  - **doubt:** CompletedRun | FailedRun has no name, though AskableChat needs it.
- **where:** application/core/chat/domain/run/run.model.ts:12,19,128; run.util.ts:3
  - **class_or_type:** RunFailure, RunUsage, RunFields<S>, RunId
  - **role:** values, insert fields, id
  - **methods:** none
  - **doubt:** 
- **where:** application/core/chat/domain/run/run.model.ts:28-67
  - **class_or_type:** RunNotFoundError, RunStartedError, RunActiveError, RunNotRetryableError
  - **role:** errors
  - **methods:** message
  - **doubt:** RunStartedError means an abandoned Run; RunNotFoundError also means 'found, not active' (P40).
- **where:** application/core/chat/domain/run/run-policy.ts:6
  - **class_or_type:** RunPolicy
  - **role:** Policy
  - **methods:** ensureActive: Result<ActiveRun, RunNotFoundError>
  - **doubt:** The condition is in the name; that the Run comes back is not (P3).
- **where:** application/core/chat/domain/run/run-factory.ts:21,31
  - **class_or_type:** RunStartOutcome, RunFactory
  - **role:** outcome; Factory
  - **methods:** queue: RunFields<'queued'>, start: StartedRun, complete: CompletedRun, fail: FailedRun, buildStartOutcome: RunStartOutcome
  - **doubt:** `queue` answers insert fields while the other moves answer a Run (:33-53). Its class doc says 'Each Run's next variant from the one it was read as' (:28), which is not true of `queue`.
- **where:** application/core/chat/domain/run-limit/run-limit.model.ts:6,10
  - **class_or_type:** RunLimit, RunLimitReachedError
  - **role:** value, error
  - **methods:** none
  - **doubt:** 
- **where:** application/core/chat/domain/run-limit/run-limit-policy.ts:8
  - **class_or_type:** RunLimitPolicy
  - **role:** Policy
  - **methods:** ensureBelow: Result<void, RunLimitReachedError>
  - **doubt:** 
- **where:** application/core/chat/services/chat-context-reader.ts:12,18
  - **class_or_type:** ContextChatWhere, StoredChatContext
  - **role:** service's where; returned interface
  - **methods:** none
  - **doubt:** ContextChatWhere is a chat's id and user, nothing of a context, though the rule gives <Aspect><Model>Where. StoredChatContext holds a ChatContext and messages (P20).
- **where:** application/core/chat/services/chat-context-reader.ts:24
  - **class_or_type:** ChatContextReader
  - **role:** Reader
  - **methods:** read: Effect<StoredChatContext, ChatNotFoundError>
  - **doubt:** 
- **where:** application/core/chat/services/chat-context-summariser.ts:17
  - **class_or_type:** ChatContextSummariser
  - **role:** Summariser
  - **methods:** summarise: Effect<ChatContext, ChatAssistantError<'summarise'>>
  - **doubt:** 
- **where:** application/core/chat/services/run-limiter.ts:17
  - **class_or_type:** RunLimiter
  - **role:** Limiter
  - **methods:** ensureWithinLimits: Effect<void, LlmUsageGlobalBudgetReachedError | LlmUsageLimitReachedError | RunLimitReachedError>
  - **doubt:** 
- **where:** application/core/chat/use-cases/ask-message.use-case.ts:23,26
  - **class_or_type:** AskMessageWhere, AskMessageUseCase
  - **role:** use case and its where
  - **methods:** ask: Effect<UserMessage, …>; inner createMessage: AskedMessage
  - **doubt:** createMessage's parameter `askable: AskableChat` (:58).
- **where:** application/core/chat/use-cases/retry-message.use-case.ts:20,23
  - **class_or_type:** RetryMessageWhere, RetryMessageUseCase
  - **role:** use case and its where
  - **methods:** retry: Effect<Run, …>
  - **doubt:** RetryMessageWhere names a chat: Pick<Chat,'id'|'userId'> (:20); no message is named by the caller.
- **where:** application/core/chat/use-cases/reply-to-message.use-case.ts:32,35
  - **class_or_type:** ReplyMessageWhere, ReplyToMessageUseCase
  - **role:** use case and its where
  - **methods:** reply: Effect<void, …>; inner withRun, answer, completeRun
  - **doubt:** Where is ReplyMessage…, use case ReplyToMessage….
- **where:** application/core/chat/use-cases/title-chat.use-case.ts:21,24
  - **class_or_type:** TitleChatWhere, TitleChatUseCase
  - **role:** use case and its where
  - **methods:** title: Effect<void, …>
  - **doubt:** TitleChatWhere picks a Message: chatId, id, userId (:21); its `id` is a message's.
- **where:** application/core/chat/controllers/user-chat-controller.ts:25-37
  - **class_or_type:** UserChatFields, UserChatsWhere, UserChatWhere, UserMessageWhere, UserRunWhere
  - **role:** controller's fields and wheres
  - **methods:** none
  - **doubt:** 
- **where:** application/core/chat/controllers/user-chat-controller.ts:47
  - **class_or_type:** UserChatController
  - **role:** Controller
  - **methods:** createChat: Chat, listChats: ReadonlyArray<Chat>, getChat: Chat, renameChat: Chat, deleteChat: void, listMessages: ReadonlyArray<Message>, getMessage: Message, getRun: Run, askMessage: UserMessage, retryMessage: Run (each in an Effect)
  - **doubt:** 
- **where:** copy: application/supporting/usage/domain/llm-price/llm-price.model.ts:11,35,40,43,45,54; llm-price.util.ts:3
  - **class_or_type:** LlmPrice, LlmPriceFields, LlmListedPrice, LlmTokenPrices, LlmPriceNotFoundError, LlmPriceVersionTakenError, LlmPriceId
  - **role:** model, insert fields, values, errors, id
  - **methods:** none
  - **doubt:** LlmTokenPrices is one model's price without the model, passed under the parameter name `price` (llm-usage-pricing.ts:42).
- **where:** copy: application/supporting/usage/domain/llm-price/llm-price-changes.ts:16
  - **class_or_type:** LlmPriceChanges
  - **role:** value group <Model><Value>
  - **methods:** diff: ReadonlyArray<LlmPriceFields>
  - **doubt:** diff answers one list to insert, while the rule's diff 'returns what to create and what to update'; already a Later item of the lab.
- **where:** copy: application/supporting/usage/domain/llm-usage/llm-usage.model.ts:12,20; llm-usage.util.ts:5-20
  - **class_or_type:** LlmUsage, LlmUsagePurpose, LlmUsageId, LlmModel, Nanousd, NanousdFromUsd
  - **role:** model, values, id
  - **methods:** none
  - **doubt:** LlmModel is a model's name in the provider's API; .claude/CLAUDE.md says 'a model is a domain model, the language model is LanguageModel or llm…'.
- **where:** copy: application/supporting/usage/domain/llm-usage/llm-usage-cost.ts:5
  - **class_or_type:** LlmUsageCost
  - **role:** value group
  - **methods:** build: number, buildEstimated: number
  - **doubt:** 
- **where:** copy: application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts:12,36,41
  - **class_or_type:** LlmBilledRequest, LlmUsageFields, LlmUsagePricing
  - **role:** value, insert fields, value group
  - **methods:** build: LlmUsageFields
  - **doubt:** LlmUsagePricing.build answers a usage's insert fields, not a pricing (:42); the two insert-fields builders of chat are named buildMessageFields and buildRunFields.
- **where:** copy: application/supporting/usage/domain/llm-usage-limit/llm-usage-limit.model.ts:6,12,15
  - **class_or_type:** LlmUsageLimit, LlmUsageLimitFromUsd, LlmUsageLimitReachedError
  - **role:** value, codec, error
  - **methods:** none
  - **doubt:** LlmUsageLimit also types the global budget (P42).
- **where:** copy: application/supporting/usage/domain/llm-usage-global-budget/llm-usage-global-budget.model.ts:4
  - **class_or_type:** LlmUsageGlobalBudgetReachedError
  - **role:** error
  - **methods:** message
  - **doubt:** A model file with no model (P42).
- **where:** copy: application/supporting/usage/domain/llm-usage-global-budget-term/llm-usage-global-budget-term.model.ts:7; -state.ts:6
  - **class_or_type:** LlmUsageGlobalBudgetTerm, LlmUsageGlobalBudgetTermState
  - **role:** read model; State
  - **methods:** buildCurrent: LlmUsageGlobalBudgetTerm
  - **doubt:** The State group is no state: it is a class of builders of the Term.
- **where:** copy: application/supporting/usage/domain/llm-usage-period/llm-usage-period.model.ts:7; -state.ts:6
  - **class_or_type:** LlmUsagePeriod, LlmUsagePeriodState
  - **role:** read model; State
  - **methods:** buildOpenFrom: DateTime.Utc, buildCurrent: LlmUsagePeriod, duration (constant)
  - **doubt:** As above. buildOpenFrom answers the bound after which a period is still open; 'open from' does not say so without its doc (:9).
- **where:** copy: application/supporting/usage/domain/llm-usage-totals/llm-usage-totals.model.ts:6,15
  - **class_or_type:** LlmUsageTotals, LlmUsageTotalsFields
  - **role:** read model; its plain shape
  - **methods:** none
  - **doubt:** Fields elsewhere means an insert's fields (P28).
- **where:** copy: application/supporting/usage/domain/llm-usage-totals/llm-usage-totals-policy.ts:13
  - **class_or_type:** LlmUsageTotalsPolicy
  - **role:** Policy
  - **methods:** ensureBelow: Result<void, LlmUsageLimitReachedError>, ensureBelowBudget: Result<void, LlmUsageGlobalBudgetReachedError>
  - **doubt:** ensureBelow does not say below what; its sibling does.
- **where:** copy: application/supporting/usage/domain/user-llm-usage/user-llm-usage.model.ts:9; user-llm-usage-state.ts:12
  - **class_or_type:** UserLlmUsage, UserLlmUsageState
  - **role:** read model; State
  - **methods:** build: UserLlmUsage
  - **doubt:** UserLlmUsage is a period's summary with a limit, while LlmUsage is one billed call.
- **where:** copy: application/supporting/usage/services/user-llm-usage-meter.ts:14,23
  - **class_or_type:** UserLlmUsageOwner, UserLlmUsageMeter
  - **role:** argument type; Meter
  - **methods:** billTo(owner): <A, E, R>(calls: Effect<A, E, R>) => Effect<A, E, R> (from the kernel's LlmUsageMeterShape)
  - **doubt:** The Owner holds a purpose (P27).
- **where:** copy: application/supporting/usage/services/user-llm-usage-calculator.ts:12
  - **class_or_type:** UserLlmUsageCalculator
  - **role:** Calculator
  - **methods:** getCurrent: Effect<UserLlmUsage>
  - **doubt:** 
- **where:** copy: application/supporting/usage/services/llm-usage-period-calculator.ts:11
  - **class_or_type:** LlmUsagePeriodCalculator
  - **role:** Calculator
  - **methods:** getCurrent: Effect<LlmUsagePeriod>
  - **doubt:** 
- **where:** copy: application/supporting/usage/services/user-llm-usage-limiter.ts:11
  - **class_or_type:** UserLlmUsageLimiter
  - **role:** Limiter
  - **methods:** ensureBelowLimit: Effect<void, LlmUsageLimitReachedError>
  - **doubt:** 
- **where:** copy: application/supporting/usage/services/llm-usage-global-budget-limiter.ts:10
  - **class_or_type:** LlmUsageGlobalBudgetLimiter
  - **role:** Limiter
  - **methods:** ensureBelowBudget: Effect<void, LlmUsageGlobalBudgetReachedError>
  - **doubt:** 
- **where:** copy: application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:12
  - **class_or_type:** RefreshLlmPriceUseCase
  - **role:** use case
  - **methods:** refresh: Effect<ReadonlyArray<LlmPrice>, LlmPriceVersionTakenError>
  - **doubt:** Singular object, while it refreshes the prices of all models (:32-37).
- **where:** copy: application/generic/user/domain/user/user.model.ts:6,12,18; user.util.ts:5,9
  - **class_or_type:** User, UserCredential, UserNotFoundError, UserId, UserSecretHash
  - **role:** model, value (interface), error, id, value
  - **methods:** none
  - **doubt:** 
- **where:** copy: application/generic/user/services/user-reader.ts:7
  - **class_or_type:** UserReader
  - **role:** Reader
  - **methods:** read: Effect<User, UserNotFoundError>
  - **doubt:** 
- **where:** copy: application/generic/user/use-cases/register-user.use-case.ts:9
  - **class_or_type:** RegisterUserUseCase
  - **role:** use case
  - **methods:** register: Effect<User>
  - **doubt:** 
- **where:** copy: application/generic/identity/domain/identity/identity.model.ts:9,13,27
  - **class_or_type:** IdentityClaims, IdentityUnknownError, UserSecret
  - **role:** value, error, value
  - **methods:** none
  - **doubt:** IdentityClaims holds userId alone (:9-11); its doc says later a token's claims.
- **where:** copy: application/generic/identity/services/identity-authenticator.ts:17
  - **class_or_type:** IdentityAuthenticator
  - **role:** Authenticator
  - **methods:** authenticate: Effect<IdentityClaims, IdentityUnknownError>, generateSecret: Effect<{ credential: UserCredential; secret: UserSecret }>
  - **doubt:** generateSecret also answers the credential made from the secret (:25-28).
- **where:** copy: application/generic/identity/use-cases/recognise-user.use-case.ts:9
  - **class_or_type:** RecogniseUserUseCase
  - **role:** use case
  - **methods:** recognise: Effect<{ claims: IdentityClaims; secret: UserSecret }>
  - **doubt:** `recognise` also registers a new user for an unknown secret (:26-37); its doc says so, its name does not.

### Rules

Paths: chat, kernel, packages, scripts and .claude are under /Users/v/lab/app-template/; places marked "copy:" are under /private/tmp/claude-501/s/081770698815/scratchpad/names-map/copy/ (HEAD plus the five named L4 and L6 diffs).

`make review-rules PATHS="application/core/chat/domain/chat/chat-ask.ts application/core/chat/use-cases/ask-message.use-case.ts"` lists 36 files: always/{always,rules-for-rules}; data/{models,repositories,tables}; effect/{errors,functions,layers,modules,schemas}; principles/{arguments,business-rules,choices,comments,deliveries,failures,flows,functions,imports,module-edges,module-flows,modules,names,records,services,simplicity,steps,units,words,writes}; tests/source; typescript/typescript; workflow/{agents,commit-scope,commits,pull-requests}.

CLAUSES THAT BIND A CHECK'S VERB OR ANSWER
- verb-marks-the-kind-of-work (names.md; Tier form): "`ensure` checks a condition and fails when it does not hold, handing back nothing or the value it checked, narrowed by the check (an optional value made present, a union's variant)"; "`build` derives a domain value from others (a total, a label, a list with one item added, the fields a write stores)"; "`is`/`has` is a predicate"; "Domain act: its own verb (`ship`, `cancel`) in place of this list"; "A service's `ensure<Condition>` reads what the pure check needs, calls it and writes nothing". Read against it: ChatRetry.ensureAllowed is given a chat and hands back that chat's Run.
- business-rule-is-pure (business-rules.md): "typed over the fields it reads (a pick of them, or the union, or its variant, it acts on), never the model's class where one of those serves, and built from small pieces of one condition or one step each, so an act that can refuse is a check and a build apart, the build taking what the check hands back (`OrderReorder.decide(order)` → `OrderReorder.ensureAllowed(order)`, then `OrderReorder.buildFields(shipped)`), and a choice between outcomes hands back, with each outcome its caller stores, the next value to write". "The unit that writes reads what the rule needs, composes its pieces and writes; … a rule group over several models reads nothing." Tier: "strict: a rule is a pure function in its module's group, never in the repository, the model or a handler; form: a pick or a variant, the pieces' size, what an outcome carries, the group's name and where an unexported piece sits."
- status-move-is-a-typed-function (business-rules.md): "each move is one pure function that takes the record as the variant it leaves … and returns the variant it reaches"; "The check before a move fails with a typed failure named for what refuses (`OrderShippedError`) and hands back the record narrowed to the variant the move takes." Tier: "strict: a move typed from its variant …, the write taking its result, a refusal a user can reach typed; form: the refusal's name."
- pure-code-returns-plain-values (effect/modules.md; form): "a check that refuses returns a `Result` of the value it hands back and its failure, which a generator raises by `yield* Effect.fromResult(…)`".
- flow-reads-in-run-order (steps.md; form): "a refused case leaves by an early return, or by raising the refusal a check hands back".
Four rule texts (verb-marks, business-rule-is-pure, status-move, pure-code) therefore allow or ask for a check that hands back a value. An `ensure` that is always void bends status-move's and business-rule-is-pure's lines above; verb-marks and pure-code would still admit it as "nothing".

CLAUSES THAT BIND A NAME OR A TYPE'S FORM
- name-carries-its-role (names.md; form): "A model, a value or a message is named for what it is (`Order`, `OrderId`, `OrderShipped`) and takes no role noun"; "A group (a class that holds only statics and is never instantiated), whatever its functions do, … [is] outside this rule"; a service is "`[<Actor>]<Model>[<Aspect>]<Role>`"; "A new role joins the project's list before it is used".
- name-and-body-say-one-thing (words.md; form for wording): "the name, its parameters, its result and its errors read as one true sentence about the body"; "`process`, `handle`, `manage`, `decide`, `data` and `helper` fail as the name of what a unit does".
- one-concept-one-form (words.md): "one concept has one word and one form across the codebase"; "A new function or type takes the form its neighbours of the same kind have".
- argument-shapes-derive-from-the-model (arguments.md): "the type is derived from the model's own field declarations"; "the repository's `<Model>Where` for one record, `<Models>Where` for many, `<Model><Method>Where` …; an actor's unit's or a service's `<Aspect><Model>Where` …; a use case's `<Verb><Object>Where`. The fields a repository's insert takes are `<Model>Fields` …; those an update writes `<Model>Set`"; "A shape a domain function makes or takes is a domain value: declared in its model's file where two or more groups make it, … else in the file of the group it serves"; "a caller passes a literal, never a whole record" (strict, of filters).
- stored-record-declared-once (models.md; strict): "No shape of the record is written by hand beside the field list"; "A type derived from the field list (a pick of fields a method takes) is no shape written by hand".
- effect-model-variants (models.md): "a stored record is a `Model.Class`, or … a `Model.Union`; a record no table holds is a `Schema.Class`"; "a subset of the variants is a union of its classes built the same way" (how ActiveRun is made; CompletedRun | FailedRun is written inline in chat-ask.ts:9).
- write-names-its-rows (repositories.md; form for what it returns): "returns the record as stored where the write holds all of the model …, else the fields the write generated (`{ updatedAt }`), with an insert's given fields".
- effect-module-for-the-shape (effect/modules.md): "a named type alias whose own expression is a `Pick`, an `Omit`, a `Partial` or an intersection of object types wrapped in `Types.Simplify`".
- generic-carries-the-variant and operations-grouped-by-meaning (typescript.md; form): "it carries that variant by a type parameter bound by the union"; "the function is a static of the group named for its meaning (`OrderLabel.build`)".
- minimal-inside-each-unit (simplicity.md; strict): "a fold, a merge or a dropped pass-through is proposed to the owner, never made in passing".

CLAUDE.md LINES
- application/CLAUDE.md, Roles and rules: "Rule groups by kind: `<Model>Policy` (`ensure…`, `is…`, `build…` of what they compare); `<Model>Factory` (the moves, named for the act, and `build…`, an act's outcome included); `<Model><Value>` for one value (`build`, or the value's own verb: `<Model>Cutter.cut`); a domain service `<FirstModel><Operation>` over several models (`ensureAllowed`, `is…`, `build…`, the act's verb); in usage also `<Model>State`."
- application/CLAUDE.md, service roles: Limiter "(`ensureBelow<Quota>`; `ensureWithinLimits` where it checks several quotas)"; Meter "(`<verb>To(<payer>)`, `billTo`)"; Authenticator "(`authenticate` …)"; Calculator "(`get<Value>`)"; Reader "(`read`)"; Summariser "(`summarise`)". HEAD also lists Refresher, which the drawn L4 text removes. No role in the list is an aggregator or a composer of policies and factories; a domain service is a pure rule group, and what composes check, build and write today is the use case.
- application/CLAUDE.md, Data: "Chat's repositories answer the model through `SchemaRowCodec`, with no entity; their where is a pick of the model".
- .claude/CLAUDE.md: "a chat's state is derived, never stored"; "a model [is] a `Schema` class, a `Model.Class` or a union"; "A Run is the work of answering one user message"; "a failed Run is retried by a new Run"; "a model is a domain model, the language model is `LanguageModel` or `llm…`".

PLACES THAT RECORD THE PRESENT FORM (no requirement, but a change touches them)
- Lab file docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:13 (Intent), :4002-4007 (the ask, parts 145-154), :4008 (the retry, part 156), :4592-4603 (this review, open; parts 293 and 294).
- docs/knowledge/glossary.md:441, Policy: "each an `ensure<Rule>`, a `Result` that is a refusal, or nothing or the value it checked, narrowed where the check narrows it"; and just above it, Rule: "A check that can refuse and the build that follows it are two rules."
- docs/knowledge/architecture.md:236-246 and :318-324 (Domain service, Factory; ChatAsk, RunFactory, RunPolicy as examples); docs/knowledge/database.md:352-356 (ChatRetry.buildRunFields and RunFactory's moves); docs/knowledge/roadmap.md:615.

### Not read

- Nothing was compiled or tested. The two type statements in P1 (a Chat does not fit AskableChat; a hand-written literal would) are read from the types, not run through tsc.
- The copy: application/core of the copy was not re-compared with HEAD on its own (that command did not finish), and chat was read at HEAD. A second copy built from HEAD plus the five diffs in the stated order was compared with the reused one by `diff -rq` and showed no difference. The copy's application/CLAUDE.md holds L4's instruction edits; L6's instruction and docs diffs were not among those named and are not applied, so it still describes user's old layout there.
- The ninth revision of L4 was not seen; the price types are judged as version 8 draws them.
- Of the 36 rule files, read whole: always, rules-for-rules, commit-scope, commits, pull-requests, agents, names, business-rules, models, repositories, arguments, modules (principles), units. Read in part, or searched for words such as ensure, narrow, hand back, pick, Fields and 'named for': steps, words, simplicity, typescript, effect/modules, effect/functions, effect/errors, effect/layers, effect/schemas, choices, failures, records, services, module-flows, deliveries, writes, flows, functions, imports, module-edges, comments, tests/source, data/tables. A clause on names in the second group that uses none of the searched words could be missing.
- In kernel/ and packages/, only the `ensure…` functions and the files they touch were read, plus kernel/llm/llm-usage-meter.ts; their exported Pick and Omit types were seen by grep alone: SelectOptionsOf (kernel/data/relations.ts:31), FileEntityInsert (kernel/data/file/file.entity.ts:11), schema-row-codec.ts:87,130 and message-queue.ts:101. The grep covers Types.Simplify, Pick, Omit, Partial and RequireAtLeastOne; a type written as a bare intersection there would be missed.
- Tests were not read beyond grep hits; HEAD's own usage, user and identity code was not read, as the drawn form is the one to judge. In lab.md only the lines cited were read; the shape and review documents of L4 and L6 were not.
