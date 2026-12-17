# Merged: conflicts, totals and root causes

Lab `rules-cleanup`, step L1 (learn), second phase. Researcher, 2026-12-16. Tree
`/Users/v/lab/app-template` at `0baa8dbf9a` (`docs/rules-cleanup`), read-only. Inputs: the seven
`matrix-*.md` (each read whole), the 88 conflict entries the workflow handed over, `history.md`
and `code-sweep.json`. These are facts and proposed verdicts. The owner decides.

**In short.**
- 88 conflict entries came in. 52 are real, and they merge into 41 groups.
- 38 groups are settled by the code and the record; each has its exact edit. 3 need the owner,
  and two of the three can be put as one decision of principle.
- The matrices score 643 rows (647 units) over 8,057 lines, about 5,900 after every verdict.
  Their 35 `owner` verdicts drop to 8 after this merge.
- Eight mechanisms produce the disputes (section 4).
- The largest gap: `docs/knowledge/` beyond `decisions.md` and `roadmap.md` (3,571 lines) was
  never scored, though 13 of the 41 groups edit it or cite it as a side.

**Entry ids used below.** They follow the order of the JSON handed over:
- `D1`–`D21`: design;
- `L1`–`L11`: libraries;
- `T-C1`–`T-C19`, `T-P1`, `T-P3`, `T-P4`, and `T-M1`/`T-M2`/`T-M3` for its three "Missed" entries:
  toolkit;
- `DC-C1`…`DC-C9`, `DC-C2b`, and `DC-N` for the architecture.md example: decisions;
- `RM1`–`RM20`: roadmap-memory.

Code-sweep items are cited by their 0-based index in `code-sweep.json`, as the matrices cite them
(`#96` is "recording what a mock was handed").

## 1. Conflicts, deduplicated

Of 88 entries, 52 are marked `real` and 36 refuted (`python3 -I` over the JSON). The 52 merge
into 41 groups: A1–A38 are settled, B1–B3 are the owner's. A refuted entry that names the same
disagreement as a real one is listed with its group. The other refuted entries are at the end of
this section, with the edit each still proposes.

### Settled groups

**A1. A check that guards a create: a count of an owner's active records** (D1, DC-C2)
- **Side A:**
  - `.claude/rules/design/service-roles.md:65-73` (`creating-check-in-its-creator`): "its
    `Aggregator` … a read it makes runs inside the creating transaction; never … the command's
    `Messager`";
  - `docs/knowledge/decisions.md:723-726` restates it.
- **Side B:**
  - `composition.md:27-28`: item 2, a guard each write passes → a wrap;
  - `docs/knowledge/domain-map.md:60-62`: "a check over a read before the flow, … overshoot …
    accepted";
  - `writes-and-sends.md` › `no-lock-in-the-process`: "A count per owner … checks first and
    accepts the overshoot".
- **Code:**
  - `ChatMessager.layerWithLimitsNoDeps` counts at
    `application/core/chat/services/facade/chat-messager/chat-messager.service.ts:153` and calls
    `RunLimitPolicy.ensureBelow` at `:155`, outside any transaction.
  - `ChatPolicy.ensureNoActiveRun` runs at `chat-aggregator.service.ts:80`, before its
    `transaction.run`. The roadmap records that second one as a defect: `roadmap.md:1099-1101`,
    "L5 was to move the check inside, with the user's active Runs, and did not".
- **Owner:** `d256b1ee58` L5.1 `Decision:`, "on the owner's word ('inline it inside chat
  messager with layerWithUserLimits')".
- **Resolution:** rewrite the block as two cases.
  - A check over one aggregate's state stays in its Aggregator, its read inside the creating
    transaction. This is unchanged; `:80` stays the recorded defect.
  - A count across an owner's records is a check that the command's
    `<Model>Messager.layerWithLimits` runs before the flow, with the overshoot accepted (link
    `no-lock-in-the-process`).
  - `decisions.md:723-726` becomes one link.
- **Readers disagreed.** The design-roles matrix (Owner 1) proposed dropping "inside the creating
  transaction" for both cases. That is not supported: `roadmap.md:1099-1101` holds the
  per-aggregate check outside the transaction as the code's defect, not as a choice.

**A2. The Controller and a command's Messager** (D2, DC-C2b)
- **Side A:**
  - `service-roles.md:54-58`: "It runs another module's check before a flow, and forwards each act
    … (a `Messager`'s command)", with the Purpose "one unit per resource";
  - `decisions.md:753-756`;
  - `docs/knowledge/architecture.md:253`: "its ask over `ChatMessager`";
  - `effect/functions.md` › `variable-named-after-the-span` Applicability: "a handler group holds
    one unit per resource".
- **Side B:**
  - `handlers.md:11-13`: "before it at most the `<Actor><Root>Controller`'s `getOne`";
  - `layering.md:62-63` and `composition.md:39-40`: another module's check and the sends stay the
    Messager's.
- **Code:**
  - `apps/api/chat/chat.handler.ts:13-14` yields both units, and `:58-59`/`:63-64` call `getOne`,
    then `messager.ask`/`retry`;
  - `UserChatController` has no `ask` or `retry` (`user-chat-controller.service.ts:25-46`);
  - usage's check sits in the wrap (`chat-messager.service.ts:132-147`).
- **Owner:** `d256b1ee58` `Decision:`, "The owner chose it ('move chat messager into facade')".
- **Resolution:**
  - Rewrite `service-roles.md:54-58`: the Controller holds the actor's reads and plain acts; the
    handler calls a command's Messager after the Controller's `getOne`, and that Messager runs
    another module's check in its wrap.
  - Fix `architecture.md:253`, `decisions.md:753-756` and the `functions.md` clause.

**A3. Who sends the event after one module's write** (DC-C1)
- **Side A (a use case):**
  - `use-cases.md:11-12`: "or one service's call with the event its fact raises after it";
  - `composition.md:40-42`: item 4, "what an entry adds to one service's call";
  - `layering.md:77-78`, the Purpose of `role-service-is-the-last-grouping`.
- **Side B (the module's service):**
  - `decisions.md:147-150`: "the events sent after them, sits in that module's `Messager`";
  - `module-reactions.md:14-15`.
- **Code:** all three sends sit in `ChatMessager` (`chat-messager.service.ts:101`, `:109-112`,
  `:123`); `application/use-cases/` does not exist.
- **Owner:**
  - `6683f79de6` (2026-11-27) chose the use-case form.
  - The owner's "a OK" of L1.71 (`cffb6c59e8`, 2026-12-14) then accepted the Shape row
    "`AskChatService` (`ask`, `retry`, now sending `ChatInitialized`) … `AskChatUseCase`
    deleted" (`git show cffb6c59e8^:docs/tickets/2026-12-13-1450_spend-limits/lab.md`, line 357).
    The later word reverses the earlier.
- **Resolution:** delete that clause at `use-cases.md:11-12`, `composition.md:40-42` and
  `layering.md:77-78`.
- **Readers disagreed.** Three matrices asked the owner (design-roles Owner 2, design-structure
  Owner 1, decisions Q1). None cited the L1.71 Shape row, which is this exact case.

**A4. A transaction over two modules in a use case** (D3, DC-C7, DC-N)
- **Side A:**
  - `use-cases.md:20`: `make` yields `Transaction`;
  - `architecture.md:367-386`: the only use-case example, with `const transaction`, "the writes of
    both modules commit together", `.pipe(transaction.run)`, Store verbs `place`/`reserveCredit`
    and `requireActive`.
- **Side B:** `use-cases.md:39-40`, `writes-and-sends.md` › `writes-in-one-transaction`,
  `module-reactions.md:21-22`, `decisions.md:137-140` and `architecture.md:339-340`.
- **Code:** none; there is no use case.
- **Owner:** `2a4190fff7` L1.64 (OWNER, "ok"). Its body says architecture.md "say[s] the same",
  yet the example at `:373-385` was left as it was.
- **Resolution:**
  - Delete `Transaction` from `use-cases.md:20`.
  - Rewrite `architecture.md:367-386`: no transaction, each module's service commits its own
    write, compensation for an undone step, role verbs, `ensureActive`.

**A5. `this` in a static** (D4)
- **Side A:** `naming-groups.md:36-39`: "by its class's name, never `this`".
- **Side B:** `layers.md:20` and its example at `:38-39`; `composition.md:48-59`.
- **Code:** `Layer.effect(this` on 38 lines; `Layer.effect(<Class>, <Class>.make)` on 0. Statics
  that call each other name their class.
- **Owner:** `8f08e9be12` made the rule for rule groups' function statics.
- **Resolution:** narrow `naming-groups.md:36-39` to a static function held as a value. A static
  field's initializer keeps `this`.

**A6. Exported functions that stay functions** (D5, DC-C8)
- **Side A:**
  - `naming-groups.md:19-21` Applicability, which has no per-element template;
  - `decisions.md:771-773`: "Every exported function … in any folder, is a static".
- **Side B:** `naming.md:47`, the `.template` row (`<Template>(<element>)`); test support.
- **Code:**
  - `runtime/templates/sqs-queue.template.ts:19`, `lambda-worker.template.ts:44` and
    `aurora-database.template.ts:83` are exported arrow functions;
  - 9 exported test-support recorders.
- **Owner:** the `naming.md` row came in #118, merged by the owner.
- **Resolution:**
  - Add the per-element template to `naming-groups.md:19-21`.
  - `decisions.md:771-773` ends with "save the exceptions naming-groups.md lists", or the
    sentence goes (fix S of matrix-decisions).

**A7. A step used once that is a piece of its model's rule** (D6, L11; L10 refuted, same pull)
- **Side A:** `rule-conflicts.md:15-17`: "a step leaves it … only when two places use it";
  `composing.md:27-33`.
- **Side B:** `name-and-body.md:43-47`, question 4: "or its model's rule holds it", with its own
  `ensureOrderNotEmpty` example.
- **Code:** 4 of 4 rule checks called once are cut out into a group's static:
  - `chat-aggregator.service.ts:80`;
  - `chat-messager.service.ts:155`;
  - `llm-price-refresher.service.ts:40`;
  - `llm-usage-global-budget-limiter.service.ts:34`.
- **Owner:** `6b953c2d1f` pulled out a used-once tail's recovery, which is another case and now
  sits in `composing.md:33`. Nothing on this clause.
- **Resolution:**
  - `rule-conflicts.md:16-17` ends "… or its model's rule holds it"; the same exception goes into
    `composing.md:27-33`; match `decisions.md:2228-2229`.
  - If B1 makes rule-conflicts.md the only tie-break, its question-4 sentence can go whole.
- **Readers disagreed.** design-roles (Owner 5) and effect-core (Owner 2) asked the owner. The
  code (4/4) and question 4's own example settle it.

**A8. One handler for messages that ask the same work** (D9)
- **Side A:** `naming-messages.md:16`: the handler is named for the event
  (`OrderShippedHandler.handle`).
- **Side B:** `handlers.md:40-41`; `naming.md:45` (`<work>.handler.ts`); `architecture.md:256`.
- **Code:** `apps/queues/queues.ts:29-30` sends both queues to `ReplyToMessageHandler.handle`.
- **Owner:** #114 (`b0b1782daf`), merged by the owner.
- **Resolution:** `naming-messages.md:16` adds "or `<Work>Handler.handle` when several messages
  ask the same work". The design-roles matrix cuts the clause instead; either ends the pull.

**A9. A generic module's Store in its entry** (D10)
- **Side A:** `module-entries.md:38`: "a supporting module's `<Model>Store`".
- **Side B:** `domain-map.md:136-138`: "supporting or generic".
- **Code:** `application/generic/user/index.ts:1-5` exports `UserStore`; identity calls it
  (`identity-authenticator.service.ts:5,31,69`).
- **Resolution:** `module-entries.md:38` reads "a supporting or generic module's".

**A10. What "minimal" counts** (D11, RM4)
- **Side A:** "less code in each unit" at `minimal.md:12`, `composition.md:8`,
  `decisions.md:663` and `.misc/readme/build.py:636`.
- **Side B:**
  - memory `minimal-means-simple-not-short`: the owner, 2026-11-23, "not about amount of code";
  - `reviewer.md:50`: "a plainer implementation inside one unit".
- **Code:** no count can settle it.
- **Owner:**
  - the memory quote;
  - four overrides of `minimal.md` (history.md §3C, rows 1-4).
- **Resolution:**
  - All four copies read "the plainest body in each unit (few concepts, flat), no dead code, never
    fewer units".
  - The memory folds into the rule, and L5 deletes the memory file.
- **Readers disagreed.** design-structure (Owner 2) asked the owner; the owner's own words decide.

**A11. A Store's `count`** (D16)
- **Side A:** `naming-verbs.md:38-39` and the Store list at `:52-53`, which name no `count`.
- **Side B:** the code, `run-store.service.ts:44,74-75` and `RunRepository.count`
  (`run.repository.ts:24`).
- **Record:**
  - `d256b1ee58` `Decision:`, merged in #124;
  - the Later lines at `roadmap.md:1149-1152`.
- **Resolution:**
  - Add a `count` line after `naming-verbs.md:39`, and add `count` to the Store list.
  - Add a count's Applicability to `repositories.md` › `one-shape-per-entity` and to
    `row-codec.md`.

**A12. A service whose only closed layer is a wrap** (D17)
- **Side A:** `layers.md:15` ("`static readonly layer` closes the service") and `:44-50` (the
  routes provide each `layer`).
- **Side B:** `ChatMessager` has no `layer`, and `layerWithLimits` is "its only closed layer"
  (`chat-messager.service.ts:173-174`); `apps/api/api.layer.ts:40` provides it.
- **Record:** `d256b1ee58` `Decision:`; Later at `roadmap.md:1141-1142`.
- **Resolution:** two Applicabilities in `layers.md`. A service every host must take wrapped has
  that wrap as its only closed layer, and the routes provide it.

**A13. The wrap example: its span and its spread** (D18, plus design-structure Owner 3)
- **Side A:**
  - `composition.md:29-30`: "the spread forwarding what it leaves as is";
  - the example at `:46-59`: span `'OrderStore.delete'` reused, `{ ...inner, delete }`.
- **Side B:** `chat-messager.service.ts:132-171`: `ask`/`retry` are `Effect.fnUntraced`, the span
  is on `ensureBelowLimits` alone, and `:168` reads "No spread of `inner`: a command added later
  fails tsc here until it names its checks".
- **Record:** `d256b1ee58` `Decision:`; Later at `roadmap.md:1143-1144`.
- **Resolution:**
  - The example's method becomes `Effect.fnUntraced`, with a span on the added step only.
  - `composition.md:29-30` gains a boundary: a wrap that guards every command names each method
    and spreads nothing. Its loss is concrete, since a later command would skip the guard.
  - The spread stays for a wrap of one method, such as an audit.

**A14. The handlers.md mapper example** (D19, DC-C4)
- **Side A:** `handlers.md:14`: `buildApiOrder(order)`.
- **Side B:** `naming-groups.md:14-15`; the `naming.md:44` `.mapper` row.
- **Code:** `apps/api/chat/chat.mapper.ts:5` declares `export class ChatMapper`, and
  `ChatMapper.build` is called 4 times.
- **Resolution:** `handlers.md:14` reads `Effect.map((order) => OrderMapper.build(order))`.

**A15. domain-map's building blocks** (D20)
- **Side A:**
  - `domain-map.md:73`: a Calculator is "`services/`, not exported";
  - `domain-map.md:76`: "the `Messager` in `services/<model>/`";
  - `architecture.md:395` names a queue's `listen`, which does not exist.
- **Side B:** `modules.md` › `layer-folders-by-entry-and-model`; the code:
  - `ChatMessager` sits in `services/facade/chat-messager/`;
  - usage exports `UserLlmUsageCalculator` from `services/facade/`.
- **Owner:** `d256b1ee58` ("move chat messager into facade").
- **Resolution:**
  - `domain-map.md:76`: the Messager sits in `services/facade/` when its entry exports it.
  - `domain-map.md:73`: a Calculator or Builder is exported when another module or app reads it.
  - `architecture.md:395`: `listen` → the queue chain's `.handle`.

**A16. An absent key spelled with `=== undefined`** (L1)
- **Side A:** `schemas.md:49` and `where.md:46` (rule examples).
- **Side B:** `.misc/lint/biome-effect.grit:95-98`, which refuses the form.
- **Code:**
  - 0 `=== undefined` outside `repos/`;
  - `UndefinedOr.map` at `kernel/data/data-where.ts:47-48`.
- **Resolution:**
  - Both examples become `...UndefinedOr.map(x, (x) => ({ key: x }))`.
  - Restate the reason given at `docs/research/biome-to-bun.md:57` and `roadmap.md:493`.
  - Optionally point the grit message at `schemas.md`. That changes a message, not a check.

**A17. The RowCodec example** (L2)
- **Side A:** `row-codec.md:29-31` and `database.md:113-115`, with a lone `flatMap` piped on a
  `yield*`.
- **Side B:** `style.md:45-46` (`generator-stays-flat`); `functions.md:19-25`.
- **Code:** 9 of 9 decodes are `Effect.fn` arguments (`chat-store.service.ts:58-65`). Three model
  tests use the banned form; that is a separate Later line.
- **Owner:** #50 (`c67ba4550e`), merged.
- **Resolution:** replace both examples with the store form of `chat-store.service.ts:58-60`.

**A18. Who reads a client's secret** (L3; effect-core Owner 3; toolkit O2)
- **Side A:** `layers-clients.md:12-13`: "never a key of its own".
- **Side B:** `workflow/tooling.md:13-20` (`service-reads-its-settings`):
  - a secret is read in the service's own layer;
  - a variable one layer reads is read inline there;
  - a value the stack owns comes from the root.
- **Code:** it follows Side B for both clients.
  - `LlmClient.layerClientFromConfig` reads `anthropicApiKey` (`kernel/llm/llm.client.ts:50-57`,
    `kernel/config/config.ts:11`), provided at `apps/workers/workers.layer.ts:43`.
  - `DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL)` (`workers.layer.ts:53`) takes a value
    the stack writes, which tooling.md also gives to the caller.
- **Loading** (run: `bun .misc/lint/rule-filters.mjs --paths kernel/llm/llm.client.ts`): it lists
  `layers-clients.md` and not `tooling.md`. The line the code follows never loads where it binds.
- **Owner:** nothing found.
- **Resolution:**
  - `layers-clients.md:12-13` gains an Applicability. A setting neither code nor stack knows (a
    secret) is read by the client's own layer, beside a `layerClientFromKey` for tests; a value the
    stack or host knows comes from the caller.
  - Give `service-reads-its-settings` a `paths:` that reaches `application/**` and `kernel/**`, or
    move it into `services.md`, which loads on `**/*.ts`.
- **Readers disagreed.** effect-core recommended changing `LlmClient` to take the key from its
  caller. That is barred by the lab's proposed No-go ("no change to application code, a rule is
  fitted to the code"), and the two clients that take values from the caller take stack-known
  values, which both lines already send to the caller. The fitted rule holds.

**A19. The "nothing changed" comparator** (L5; tests matrix Owner 2)
- **Side A:** `errors-and-logs.md:41`: "compares models with `Equal.equals`".
- **Side B:** `core.md:35-36`: "sameness `Equivalence`".
- **Code:**
  - `Equal.equals` 0 in source; `Schema.toEquivalence` at
    `application/supporting/usage/domain/llm-price/llm-price-policy.ts:7`;
  - in tests, `assertEquals` 46 against `assert.deepStrictEqual` 313 (sweep #99, real);
  - #121's body records "Equal.equals on a class … deleted".
- **Resolution:**
  - `errors-and-logs.md:41` reads "compares by the model's `Schema.toEquivalence`, errors by their
    encoded form".
  - `test-writing.md:49` gains "models and plain data: `assert.deepStrictEqual`", the 87% form. The
    other sites become one Later line.

**A20. `Layer.provideMerge` at the scripts' root** (L8)
- **Side A:** `layers.md:76-79`: only two cases.
- **Side B:** `scripts/main.ts:28-30`, whose comment gives the reason.
- **Code:** of 6 sites outside tests, 5 fit the two cases; this is the sixth.
- **Resolution:** extend the Applicability at `layers.md:79`: "and a program's root whose runner
  reads the same services (Bun's, for the CLI)".

**A21. A wrap's errors on its service's shared Shape** (DC-C9)
- **Side A:** `error-classes.md:26`: "exactly the errors its body raises".
- **Side B:** the code, `chat-messager.service.ts:44-63`, where the Shape lists 3 errors only the
  wrap raises (`:138-152`).
- **Owner:** "2. A", 2026-12-16 (spend-limits `lab.md:466-467`, `roadmap.md:1145-1148`).
- **Resolution:** write that Applicability in `errors-flat-and-declared`.

**A22. The step-size limit** (T-C3; toolkit O4 disagreed)
- **Side A:** `SKILL.md:44-45` "~400 lines of code, tests apart"; `decisions.md:2302`.
- **Side B:** `implementer.md:35-36`: "~400 changed lines of code and tests".
- `SKILL.md:76` sizes a micro against a macro, which is another subject.
- **Owner:** the OWNER round `9aece1328e` (L0.14) wrote "tests apart" into rail 5: its diff adds
  "A step past ~400 lines of code, tests apart".
- **Resolution:** `implementer.md:35-36` reads "~400 changed lines of code, tests apart".
- **Readers disagreed.** Toolkit O4 recommended "code and tests"; the OWNER round says otherwise.

**A23. A step's lab.md lines and the one commit** (T-C4; toolkit O5)
- **Side A:** `SKILL.md:41-42`: "its tests, docs and `lab.md` lines with it".
- **Side B:** `implementer.md:48`: "Never edit `lab.md`". The implementer makes that commit
  (`:37-43`).
- **Practice:**
  - L6.1, L7.1, L8.1 and L9.1 carry lab.md lines written before the run;
  - L5.5's lines landed later, in L5.6 (`79879800b1`).
- **Owner:** `9aece1328e`, "only create new after new change (OWNER) or we add something new".
- **Resolution:** `SKILL.md:42` reads "its tests, docs and the `lab.md` lines written before it;
  the report's lines land with the review's or the close's round". Rail 5 is a rail, not a move,
  so this is L4's.

**A24. A red learn-step draft at close** (T-C6)
- **Side A:** `SKILL.md:205-206`: the draft is committed on `wt/<name>`.
- **Side B:**
  - `.husky/pre-commit` runs `make typecheck`;
  - `docs/knowledge/tooling.md:666-669` forbids `--no-verify`.
- **Code:** the refusal at `scripts/worktree/worktree.model.ts:68` reads "commit or drop it
  first".
- **Resolution:** `SKILL.md:205-206` adds "or dropped by `git restore` or `rm` by name".
- **Route:** `close` is a move, so the edit goes to `lab-team-harness`.

**A25. A lesson about one layer** (T-C9; toolkit O3)
- **Side A:** `toolkit.md:21`: "never a `CLAUDE.md`".
- **Side B:** `claude-md.md:37`: "`<layer>/CLAUDE.md`".
- **Owner:** `2f8ce40565` `Decision:`, "the owner's choice over keeping it in runtime/CLAUDE.md".
- **Resolution:** `claude-md.md:37` adds "; a lesson's constraint goes to a rule scoped by
  `paths:`".

**A26. A lab's close: its row, section and folder** (T-C11, RM1, T-M2; memory-roadmap Owner 1;
toolkit O7 disagreed)
- **Side A:**
  - `SKILL.md:211-212`: "mark the slug's roadmap row done with a link to the folder";
  - `roadmap.md:26-27`: the steps stay "in … its `lab.md`".
- **Side B:** `roadmap.md:11`, `:22` and `:28-29`; `sdd.md:106`; `decisions.md:13-14`.
- **Tree:**
  - `999a0d451f`, squashed into `e059c1c526`, removed 28 folders and the 22 done rows;
  - `docs/tickets/` keeps `_template`, `lambda`, `shared-files`, `alchemy-move` (research read by
    entry 37) and `spend-limits` (merged; 4 roadmap links).
- **Owner:** `999a0d451f` quotes "delete done tasks, and leave only open things" and "just remove
  folders which is done". Its `Decision:` left the SKILL line "for the owner's word, as a skill's
  line".
- **Resolution:**
  - `SKILL.md:211-212` reads "delete the slug's roadmap row and its entry's section";
  - `roadmap.md:26-27` reads "… and in `git log`";
  - spend-limits' folder goes after its roadmap links move to `docs/research/`.
- **Route:** the SKILL line is the `close` move, so `lab-team-harness`; the rest is L5.
- **Readers disagreed.** Toolkit O7 recommended keeping folders and cutting `sdd.md:106`. That
  runs against the owner's quoted words.

**A27. "Run everything through make" against one test file** (T-C15)
- **Side A:** `.claude/CLAUDE.md:13`.
- **Side B:** `docs/knowledge/tooling.md:30-34`.
- **Code:** `Makefile:176-177` takes no file.
- **Resolution:** `.claude/CLAUDE.md:13` reads "every task a `make` target exists for, through
  it; one test file: tooling.md".

**A28. A reviewer's brief: "nothing else" against the safety lines** (T-C17, RM3)
- **Side A:** `SKILL.md:223-225`.
- **Side B:** memory `reviewer-briefs-carry-safety.md:8`.
- **Code:** `.claude/agents/reviewer.md` holds 0 safety lines (grep for `git clean`,
  `reset --hard`, `secret`, `.env`). `researcher.md:15`, `shaper.md:26-28` and
  `implementer.md:48-53` carry theirs.
- **Owner:** the memory records the incidents of 2026-12-02 and 2026-12-03.
- **Resolution:**
  - Put the safety lines into the body of `reviewer.md`, as `toolkit.md` ›
    `tool-limits-on-the-agent` asks.
  - Narrow the memory to a workflow's `agent()` prompts.
  - Word its grep line as a secrets limit (RM11).

**A29. The pairing order** (T-C18)
- **Side A:** `sdd.md:47-48`: the commit is shown "before its review".
- **Side B:** `SKILL.md:180-182`: a Rules pass, then the diff.
- **Record:** `sdd.md:5` makes the skill binding; the OWNER round `9aece1328e`.
- **Resolution:** `sdd.md:47-48` reads "its commit, after a Rules pass, shown to you before its
  review". It follows B2 if that pass is dropped.

**A30. Branches deleted on merge** (T-C19)
- **Side A:** `sdd.md:121`.
- **Side B:** memory `keep-monorepo-setup-branch` (the owner, 2026-12-10).
- **Tree:** `origin/chore/monorepo-setup` exists; `feat/spend-limits` is gone.
- **Resolution:**
  - `sdd.md:121` adds "save one the owner keeps".
  - The "branch kept" line of memory `spend-limits-merged` is false today (L5).

**A31. A hard finding whose fix changes a signature** (T-P1; toolkit O10; T-C2 refuted, same
pull)
- **Side A:** `SKILL.md:249`: fix a hard finding.
- **Side B:** `SKILL.md:250-251`: a `[D:ai]` when the fix changes the shape.
- **Practice:** such findings were fixed: `b675a584bc`, `94fb056d19`, and the 17 findings folded
  at L1.5.
- **Resolution:** `SKILL.md:246` reads "Decide on each finding by the first bullet that fits".
- **Route:** Review is a move, so `lab-team-harness`.

**A32. A seen commit's unrun fact** (T-M1; toolkit `body-says-what-and-why`)
- **Side A:** `commit-scope.md:17-18`: only seen facts.
- **Side B:** `SKILL.md:47-48`: a seen commit is never amended.
- **Record:** 10 rejections (history.md §1); 4 Later lines.
- **Resolution:** add an Applicability to `body-says-what-and-why`. A body the owner has seen is
  not rewritten; its wrong fact is corrected in the PR body, which `main` keeps
  (`sdd.md:104-105`).
- **Readers disagreed.** The toolkit matrix put the correction in "the next commit's body". Rail
  5 lets a later commit hold "only something new", so the PR body holds.

**A33. A micro's commit scope** (RM2; toolkit O1; history A7; `roadmap.md:851-855`)
- **Side A:** `commits.md:28-29`: "the lab's slug …, else the area".
- **Side B:** `SKILL.md:85`: "the area".
- **Reading:** `SKILL.md:72` opens the micro case with "When no lab holds the change", so
  commits.md's "else the area" covers it. Both lines say area.
- **Practice:** 2 to 2. #118 and #119 used the slug; #116 and #122 used the area.
- **Owner:** none.
- **Resolution:** `commits.md:28-29` names the micro ("the lab's slug; a micro's and any other
  commit's area"), and `roadmap.md:851-855` goes.
- **Readers disagreed.** The JSON marked this for the owner, and toolkit O1 recommended the slug
  so that `git log` finds a micro by its branch. The texts agree on the area; a switch to the slug
  is the owner's optional call.

**A34. oxlint as an interim** (RM5)
- `roadmap.md:485-486` against memory `bun-lint-ticket` and the `9135a5a6bd` `Decision:`
  ("oxlint between is not taken").
- **Resolution:** strike option C; then the memory deletes itself, as it asks.

**A35. Roadmap 39: its Goal against its Cut** (RM6)
- `roadmap.md:512-513`, `:518` and `:527` against the Cut at `:538-543` (the owner's "yes",
  2026-12-16).
- **Resolution:** Goal and Scope keep the uncut items, and the rest move under "Waits for: a
  measured overshoot".

**A36. Roadmap 18: paused or planned** (RM7)
- `roadmap.md:42` says paused; `roadmap.md:279` says planned.
- **Resolution:** `:279` reads "Paused: attachments removed, to be rethought".

**A37. A spike's draft PR** (RM8; T-C16, refuted as the same pull)
- memory `ask-only-critical.md:8` ("Ask … opening a PR") against `experiments-as-draft-prs.md:8`
  (the owner, 2026-11-24, later and narrower). `push-each-commit-to-pr` defers to the second.
- **Resolution:** `ask-only-critical` adds "(a spike's draft PR excepted)", or the two merge.

**A38. A helper the tests of one file share** (D13; tests matrix Owner 1). It was marked for the
owner; I settle it, flagged.
- **Side A:** `test-support.md:18-19`: "only when several tests of the module, not of one file …".
- **Side B:** `stops.md:22`, question 5: "Does each test helper sit beside its one test?".
- **Dates:** both lines came in #39 (`8172aa869c`).
- **Code:** about 78 top-level helpers in 36 test files (approximate grep, from the JSON),
  including usage's 9 local `<x>Over` builders (sweep #97, real). #121, "Organise tests by
  rules", was merged by the owner with them in place.
- **Owner:** none.
- **Resolution:**
  - `test-support.md:18-19` reads "a helper the cases of one file share stays in it; one two files
    share moves to the area's testing folder", and the untestable "clearly longer" and "drops the
    minor assertion" go.
  - stops question 5 merges into it.
- **Ground:** the code, the proposed No-go, and `rule-conflicts.md`'s "when neither [loss] does,
  leave the code".
- **Alternative:** if the owner wants fewer helpers, the rule stays and the 78 sites become one
  Later line.

### The owner's groups

These are B1, B2 and B3, posed as questions in 2(b).
- **B1:** two lines that pull apart. Entries: T-C1 (real); D7 and DC-C6 (refuted as code
  conflicts, but the same mechanism).
- **B2:** the review loop. Entries: T-C8 (real); T-C5 and RM17 (refuted, folded in).
- **B3:** one floci per machine. Entry: RM9 (real).

### Refuted entries (36) and what they still propose

| Entry | Why it is no conflict | Edit it still proposes |
|---|---|---|
| D7, DC-C6 | The decision at `decisions.md:2223-2229` orders the two lines; no code differs | Into B1 |
| D8 | A grouping is no value `aggregate` takes | Optional example in `variation-is-a-value` |
| D12 | Removing a wrap removes its behaviour | stops Q1 merges into `minimal.md` › `deletion-test` |
| D14 | `8f08e9be12` already decided the copy | Optional Applicability line |
| D15 | The memory lists operations, a fold is design | None |
| D21 | A Purpose, not a Requirement | Edit the stale `layering.md:21` anyway |
| L4, DC-C5 | General permission against a narrower ban | Optional link at `errors-and-logs.md:19` |
| L6 | The subjects split: a key-chosen step against a step each caller writes | Reword `style.md:72` to "a predicate parameter chosen by the key" |
| L7 | Both sources hold 2.0.0-beta.88 | Optional: `core.md:24-25` names `repos/alchemy` |
| L9 | A refusal against an absence that is an answer | None |
| L10 | Part of A7 | A7 |
| T-C2 | Not every draft finding changes the shape | A31 |
| T-C5, RM17 | Moves on the owner's word; a cost, not two outcomes | Into B2 |
| T-C7 | "None on the shape" predates the Shape review | Optional `reviewer.md:34` "on the design itself" |
| T-C10 | The owner's newer memory narrows SKILL's "or" | Align `SKILL.md:278-279` (L4) |
| T-C12, RM10 | `decisions.md:7-8` scopes a decision to its flow | Optional `reviewer.md:55` "on this flow" |
| T-C13 | A permission removes a prompt and orders nothing | None; the settings are the owner's |
| T-C14 | Evidence in a skill is no tombstone | None |
| T-C16 | Part of A37 | A37 |
| T-P3, T-P4 | A designed routing | Worth questions for L3/L4 (root cause 6) |
| T-M3 | The squash happens at merge | Optional `SKILL.md:48` "on the branch" |
| DC-C3 | Neither line lets the edge pass without a decision | Align `decisions.md:89-90,117-118` to "a critical finding, kept only with a decision" |
| RM11 | The safety line picks no built-in tool | Sharpen memory `no-tool-blocking` |
| RM12 | Both stop an unasked proposal | Memory reads "unasked; held as roadmap Ideas › Effect SQL" |
| RM13 | The Later items list the rule as a way out | Drop the Biome options at `roadmap.md:731-734,998-1001`, or let entry 38 close them |
| RM14 | A Later proposal, not an instruction | Delete the Later item at `roadmap.md:664-666` |
| RM15 | The SKILL line governs a lab's Later, not roadmap order | Scheduling of 33 is the owner's (2b) |
| RM16, RM18, RM20 | Different situations | None |
| RM19 | `<name>` is free | Optional `SKILL.md:176` example |

### Where readers disagreed, and which holds

| Group | One reader | The other | Holds, and why |
|---|---|---|---|
| A1 | design-roles: drop "inside the transaction" | JSON: keep it | Keep it: `roadmap.md:1099-1101` records the code as the defect |
| A3 | three matrices: owner | JSON: settled | Settled: the L1.71 Shape row, accepted with "a OK" |
| A7 | design-roles, effect-core: owner | JSON: settled | Settled: the code (4/4) and question 4's example |
| A10 | design-structure: owner | JSON, memory-roadmap: settled | Settled: the owner's quote of 2026-11-23 |
| A18 | effect-core: change the code | JSON, toolkit: fit the rule | Fit the rule: the No-go, and tooling.md already sends stack values to the caller |
| A22 | toolkit: "code and tests" | JSON: "tests apart" | Tests apart: the OWNER round `9aece1328e` |
| A26 | toolkit: keep folders | JSON, memory-roadmap: remove | Remove: the owner's words in `999a0d451f` |
| A32 | toolkit: next commit's body | JSON: the PR body | The PR body: rail 5 lets a later commit hold only something new |
| A33 | JSON: owner; toolkit: slug | memory-roadmap: both say area | Area: `SKILL.md:72` |
| A37 | T-C16: refuted | RM8: real | A real textual clash that the owner's later memory settles; one edit |
| A38 | JSON, tests matrix: owner | — | Settled by the code, flagged |
| DC-C3 | design-structure: owner | JSON: refuted | Refuted: align the wording |
| L6 | effect-core: owner | JSON: refuted | Refuted: no code site meets both lines; reword one phrase |
| RM12, RM18 | memory-roadmap: owner | JSON: refuted | Refuted |
| verb list | design-roles: "drop `aggregate<By>`, per the owner's L9.1" | D8: no conflict | Keep it. `git show 33b1222d0f` changes `orderBy` and does not touch `aggregate<By>` (`git log -S` dates it to `e059c1c526`) |

## 2. The split

### (a) Settled by the code and the record: the edit

Ground codes:
- **O:** the owner's recorded word.
- **M:** a merged PR or `Decision:` with the code.
- **C:** the code with a rule, a check or a lint. These rest on the lab's proposed No-go, "a rule
  is fitted to the code".
- **T:** the text, or a tool's fact.

| # | Line to edit | The edit | Ground | Step |
|---|---|---|---|---|
| A1 | `service-roles.md:65-73`; `decisions.md:723-726` | Two cases: an aggregate's check inside its transaction; an owner's count in `<Model>Messager.layerWithLimits` before the flow; decision → a link | O (L5.1) | L3, L2 |
| A2 | `service-roles.md:54-58`; `architecture.md:253`; `decisions.md:753-756`; `functions.md` `variable-named-after-the-span` | The Controller holds reads and plain acts; the handler calls the command's Messager after `getOne` | O (L5.1) | L3, L2 |
| A3 | `use-cases.md:11-12`; `composition.md:40-42`; `layering.md:77-78` | Delete "one service's call with its event" | O (L1.71) | L3 |
| A4 | `use-cases.md:20`; `architecture.md:367-386` | Drop `Transaction`; an example without a transaction, with role verbs | O (L1.64) | L3 |
| A5 | `naming-groups.md:36-39` | Scope it to a static function held as a value | C | L3 |
| A6 | `naming-groups.md:19-21`; `decisions.md:771-773` | Add the per-element template; the decision links the exceptions | M (#118) | L3, L2 |
| A7 | `rule-conflicts.md:16-17`; `composing.md:27-33`; `decisions.md:2228-2229` | "… or its model's rule holds it" | C | L3 |
| A8 | `naming-messages.md:16` | Add `<Work>Handler.handle` | M (#114) | L3 |
| A9 | `module-entries.md:38` | "supporting or generic" | C | L3 |
| A10 | `minimal.md:12`; `composition.md:8`; `decisions.md:663`; `.misc/readme/build.py:636` | "the plainest body in each unit"; the memory folds in | O (memory 2026-11-23) | L3, L2, L5 |
| A11 | `naming-verbs.md:39,52-53`; `repositories.md`; `row-codec.md` | Add `count` | M (#124) | L3 |
| A12 | `layers.md:15-22,44-50` | A wrap as the only closed layer; the routes provide it | M (#124) | L3 |
| A13 | `composition.md:29-30,46-59` | An untraced wrap method; no spread for a guard of every command | M (#124) | L3 |
| A14 | `handlers.md:14` | `OrderMapper.build` | C | L3 |
| A15 | `domain-map.md:73,76`; `architecture.md:395` | A facade Messager; an exported Calculator; `.handle` | O (L5.1) | L3 |
| A16 | `schemas.md:49`; `where.md:46`; `biome-to-bun.md:57`; `roadmap.md:493` | `UndefinedOr.map` | C (lint) | L3, L5 |
| A17 | `row-codec.md:29-31`; `database.md:113-115` | The store's `Effect.fn` form | M (#50) | L3 |
| A18 | `layers-clients.md:12-13`; the `paths:` of `workflow/tooling.md` | A secret's Applicability; widen the `paths:` | C | L3 |
| A19 | `errors-and-logs.md:41`; `test-writing.md:49` | `Schema.toEquivalence`; `deepStrictEqual` for models in tests | C, M (#121) | L3 |
| A20 | `layers.md:79` | A program root's runner | C | L3 |
| A21 | `error-classes.md` › `errors-flat-and-declared` | A wrap on its own tag declares on the shared Shape | O ("2. A") | L3 |
| A22 | `implementer.md:35-36` | "tests apart" | O (`9aece1328e`) | L4 |
| A23 | `SKILL.md:41-42` | The lab.md lines written before it | O (`9aece1328e`) | L4 |
| A24 | `SKILL.md:205-206` | "or dropped" | T | lab-team-harness |
| A25 | `claude-md.md:37` | A lesson goes to a rule scoped by `paths:` | O (`2f8ce40565`) | L3 |
| A26 | `SKILL.md:211-212`; `roadmap.md:26-27` | Delete the row and the section; `git log` | O (`999a0d451f`) | lab-team-harness, L5 |
| A27 | `.claude/CLAUDE.md:13` | A target where one exists; one test file: tooling.md | T | L4 |
| A28 | `.claude/agents/reviewer.md` intro; memory `reviewer-briefs-carry-safety` | The safety lines on the agent | O (memory) | L4, L5 |
| A29 | `sdd.md:47-48` | "after a Rules pass" (follows B2) | T | L4 |
| A30 | `sdd.md:121`; memory `spend-limits-merged` | Name the exception; drop the stale line | O (memory) | L4, L5 |
| A31 | `SKILL.md:246` | "by the first bullet that fits" | T, practice | lab-team-harness |
| A32 | `commit-scope.md` › `body-says-what-and-why` | A seen body is corrected in the PR body | O (`9aece1328e`) | L3 |
| A33 | `commits.md:28-29`; `roadmap.md:851-855` | Name the micro: its area | T | L3, L5 |
| A34 | `roadmap.md:485-486`; memory `bun-lint-ticket` | Strike option C; delete the memory | O (`9135a5a6bd`) | L5 |
| A35 | `roadmap.md:512-535` | The uncut items; "Waits for" | O (Cut) | L5 |
| A36 | `roadmap.md:279` | "Paused" | T | L5 |
| A37 | memory `ask-only-critical.md:8` | The draft-PR exception | O (memory) | L5 |
| A38 | `test-support.md:18-20`; `stops.md:22` | A helper of one file stays there; cut the vague clauses | C (flagged) | L3 |

By ground: O 17, M 6, C 9 (counting A19 once), T 6. The 9 `C` rows (A5, A7, A9, A14, A16, A18,
A19, A20, A38) reopen only if the owner rejects the proposed No-go "a rule is fitted to the code".
Four rows edit the lab's moves (A24, A26's SKILL line, A31, and B2), which the No-gos give to
`lab-team-harness`.

### (b) The owner's: three questions, ordered by the disputes and lines each touches

**B1. One tie-break for two lines that pull apart.** It touches 6 places and 7 matrix questions.
- **Side A:**
  - `rule-conflicts.md:10-17`: apply the line whose loss is concrete; when neither is, leave the
    code; ask only when both are.
  - `reviewer.md:38-39` already follows it.
- **Side B:**
  - `shaper.md:29-30`: every pull is a `[Q:ai]`;
  - `SKILL.md:117-119`: a `[Q:ai]` when two stops pull apart;
  - `name-and-body.md:16-17` and `decisions.md:2223-2229`: the six questions outrank naming
    lines, and the other line is "a defect";
  - `reviewer.md:36-37`: such a line is reported as `judgement`, which `SKILL.md:249` sends to
    Later.
- **Record:**
  - 5 of 121 recorded rejections were "two rules pull apart";
  - L1.6 used `rule-conflicts.md`, and the owner reversed it two rounds later (history.md §3A
    row 6);
  - 15 `judgement` Later lines in spend-limits;
  - the matrices asked this 7 times (design-roles 4, design-structure 5, decisions Q3, toolkit
    O11, plus A7's two).
- **Recommendation:**
  - `rule-conflicts.md` is the one tie-break, and the shaper, the reviewer and SKILL point to it.
  - A `[Q:ai]` remains only where both losses are concrete or a deployed contract changes.
  - The six questions stay as the test of a name, without rank, and "Names judged by one rule"
    goes.
- **Question:** "Do I make `rule-conflicts.md` the one tie-break, so that the shaper and the
  reviewer settle a pull themselves where one loss is concrete, leave the code where neither is,
  and ask you only where both are?"

**B2. The review loop: how many rounds per step, and who starts them.** It touches 8 places and 5
questions. These lines are the lab's moves, so the edit is `lab-team-harness`'s.
- **Side A:**
  - `SKILL.md:195-197`: an unattended run is "a workflow that gives each step to an `implementer`
    this way", review included;
  - `SKILL.md:122-125`, `:180-182` and the `review L<n>` and `review all` moves: up to four review
    occasions per step.
- **Side B:**
  - `SKILL.md:222-223`: reviewers are "never inside a Workflow";
  - `SKILL.md:216`: "One round per step … no pass runs again".
- **Also:** `SKILL.md:58` ("each move starts on" the owner's word) against memory
  `ask-only-critical`.
- **Record:**
  - `c7f5c35cb9` (#116): four replay sessions ran their review inside a Workflow, one of them
    about 80 agents and $27;
  - 341 `(REVIEW)` commits, 243 of them `.md` only (history.md:20-21).
- **Owner:**
  - 2026-12-16: "сам что-то реализовал, потом запустил аудиты, потом опять с этим спорит";
  - memory `approval-gate-purpose`.
- **Recommendation:**
  - One Shape review before the code and one `review L<n>` after it.
  - No separate Rules pass at `implement`.
  - An unattended workflow only builds, and the main session then runs each step's review by the
    Agent tool.
- **Question:** "Do I write down for `lab-team-harness`: one review before the code and one after
  it, no separate Rules pass at implement, and an unattended workflow that only builds?"

**B3. One floci per machine against per-tree isolation.** It touches 4 places and 1 override.
- **Side A:** the owner's global `worktrees.md`: "its own … containers, never a share of another
  tree's".
- **Side B:**
  - `docs/knowledge/aws.md:23-24`: `alchemy-floci` runs once per machine on port 4566, shared by
    every tree, in every `MODE` (`:16-18`);
  - `scripts/worktree/worktree-policy.ts:57-61`: a recreate empties every tree's stages;
  - `.misc/readme/build.py:357`.
- **Owner:** the override alchemy-move-01 (`decisions-coverage.md:116` on `chore/lab-team-harness`)
  reads "a production-like mode on heavy shared infrastructure runs once per machine". The
  development modes use the same floci, and that wording leaves them to isolation.
- **Recommendation:** keep one floci per machine, as runs today and costs least, and add to the
  global rule "except an emulator the project's docs name as per machine". The file is the
  owner's.
- **Question:** "Do I propose that exception to your global worktrees rule, keeping one floci per
  machine?"

**Grouped as principles.** B1 and B2 can be asked as one decision: "the agents settle what a rule
answers, inside one review round per step; you see only a pull with both losses concrete, a
deployed contract, or a Strong design candidate". B3 stands alone.

**Two more for the owner, outside the conflicts.**
- Confirming the proposed No-go "a rule is fitted to the code" carries the 9 `C` rows of (a).
- When security-hardening (entry 33) runs is a priority choice, not a conflict (RM15).
  `packages/aws/queue/message-queue.ts:160` still holds `concurrency: 'unbounded'`.

## 3. Totals

### Units per verdict, per slice

Counts come from parsing each table's verdict column. Where this merge changes a count, the cell
reads "matrix → after".

| Slice | Units | Lines today | Lines after | Keep | Sharpen | Pointer | Merge | Delete | Owner |
|---|---|---|---|---|---|---|---|---|---|
| Design: roles, naming, stops | 50 | 653 | ~540 | 15→16 | 16→19 | 2 | 11 | 1 | 5→1 |
| Design: structure | 39 | 560 | ~460 | 11→12 | 17→19 | 0 | 6 | 1 | 4→1 |
| Effect core | 59 | 754 | ~635 | 11 | 26→30 | 12 | 3 | 3 | 4→0 |
| Tests, Drizzle, Alchemy | 54 | 697 | ~560 | 19 | 12→13 | 15 | 5 | 2 | 1→0 |
| decisions.md | 52 | 2,380 | ~1,340 | 17→18 | 19→20 | 1 | 11 | 1 | 3→1 |
| Toolkit | 162 | 1,089 | ~1,005 | 105→107 | 29→36 | 4 | 7 | 4 | 13→4 |
| Memory, roadmap | 227 rows (231 units) | 1,924 | ~1,360 | 98→101 | 36→37 | 0 | 72 | 16 | 5→1 |
| **All** | **643 rows** | **8,057** | **~5,900** | **276→284** | **155→174** | **34** | **115** | **28** | **35→8** |

- **"Lines after"** is each matrix's own estimate, made by hand.
- **Count drift.** design-structure states 40 units with 12 keep, but its tables hold 39 rows with
  11 keep. tests-drizzle-alchemy states 55 units with 13 sharpen, but its tables hold 54 with 12.
- **The 8 owner units left:**
  - B1: `six-questions-head-the-naming-rules`, `two-rules-pull-apart`, "Names judged by one rule",
    shaper "Decisions are the owner's";
  - B2: rail 8, `run`, the Review header;
  - roadmap entry 33.

### Lines per verdict, where a unit maps to a block

A block runs from its `### id` (or decisions.md section, or memory file) to the next heading.

| Slice | Mapped lines | Keep | Sharpen | Pointer | Merge | Delete | Owner | Not mapped |
|---|---|---|---|---|---|---|---|---|
| Design: roles, naming | 464 of 653 | 81 | 241 | 24 | 38 | 0 | 80 | stops.md (92 lines, 13 units); name-and-body's Q1–Q6 sit inside the owner block |
| Design: structure | 399 of 560 | 102 | 211 | 0 | 43 | 8 | 35 | composition's list of placements; headers |
| Effect core | 628 of 754 | 126 | 288 | 127 | 20 | 19 | 48 | headers and intros |
| Tests, Drizzle, Alchemy | 506 of 697 | 167 | 160 | 122 | 34 | 14 | 9 | alchemy's table; headers |
| decisions.md | 2,378 of 2,380 | 510 | 1,291 | 34 | 380 | 26 | 137 | — |
| Memory | 476 of 476 | 133 | 138 | 0 | 165 | 15 | 25 | — |

Toolkit and roadmap lines per verdict were not measured, as their units are bullets and
paragraphs.

### Where a matrix verdict contradicts a resolution above

1. **design-roles › `creating-check-in-its-creator`:** owner → settled (A1). Its proposal to drop
   "inside the creating transaction" goes against `roadmap.md:1099-1101`.
2. **design-roles › `use-case-is-what-a-handler-calls`; decisions › "Use cases above the
   modules"; design-structure › "Where a change goes":** owner → settled (A3, A13).
3. **design-roles › Q4; effect-core › `step-used-once-stays-in-its-flow`:** owner → settled (A7).
4. **design-roles › `method-argument-types-from-the-model`:** owner → settled. The rule decides,
   its `<Model><Method>Where` widening is drafted at `roadmap.md:1153-1155`, and the four
   old-order names are Later lines (No-go).
5. **design-roles › `verb-marks-the-kind-of-work`:** "Drop `aggregate<By>`, per the owner's L9.1".
   L9.1 never touched it, and D8 finds no conflict.
6. **design-structure › `less-code-never-fewer-units`:** owner → settled (A10).
7. **design-structure › `depend-toward-stability`:** owner → refuted (DC-C3); align the wording.
8. **effect-core › `rule-by-key-indexes-a-table`, `one-frame-takes-the-step`:** owner → refuted
   (L6); reword one phrase.
9. **effect-core › `client-takes-settings-from-its-caller`:** owner, recommending a code change →
   fit the rule (A18).
10. **tests › `test-code-at-the-bar-of-app-code`:** owner → settled, flagged (A38).
11. **decisions › "Services named by role":** owner → settled (A1, A2).
12. **toolkit:**
    - `scope-of-the-subject`, O1 (slug) → area (A33);
    - `service-reads-its-settings` → A18;
    - `lesson-changes-a-rule` → A25;
    - rail 5 and implementer "Test first", O4 (code and tests) → tests apart (A22);
    - implementer "One commit" → A23;
    - `init`, O7 (keep folders) → remove (A26);
    - Review 4 → A31;
    - reviewer "Design", O12 → refuted.
13. **memory-roadmap:**
    - Header 7-12 → settled (A26);
    - `pr-comments-signed-claude`, `prefer-effect-native`, the Effect SQL idea → refuted (RM18,
      RM12).
14. **design-roles › `event-names` cuts the handler clause, where A8 extends it.** Either ends the
    pull; pick one.

## 4. Root causes: what makes an implementing agent and a reviewing one disagree here

**1. A line without its boundary.**
- The text column marks 37 units `absolute-but-broken` and 19 `no-boundary` (56 of 643).
- 14 of the 38 settled groups close by writing one Applicability or widening one clause: A1, A5,
  A6, A7, A9, A11, A12, A13, A18, A20, A21, A32, A33, A38.
- In all 13 cases where a written line met the owner's word (history.md §3C), the owner won. The
  follow-ups ask for a narrower line or an Applicability, not the rule's removal: 21 such Later
  lines in spend-limits L5 alone (history.md:16-18).
- "The rule does not apply here" is the largest rejection reason, 50 of 121 (history.md:111).
- **Edit:** write the boundary as an Applicability in the commit that meets the second case,
  never a new rule.

**2. An example that breaks another rule or the lint.**
- 11 units are `bad-example`, and 6 groups are an example alone (A2's architecture.md:253, A4,
  A13, A14, A16, A17).
- Two examples fail `make lint` (A16), the only use-case example breaks four rules (A4), and the
  `Struct.pick` advice returned `{}` (`roadmap.md:881`).
- `instruction-patterns.md` asks that a `+` line pass, but no check runs a fence.
- The code shows the line in 146 of the 254 units of the four rule slices and decisions.md, yet
  only 34 units in all became pointers.
- **Edit:** an example becomes a pointer to the exemplar `path:line`, which tsc and lint check, or
  a copy of it.

**3. One fact written in N places, and a change updates some of them.**
- A4: "a transaction is local to one module" has 6 copies; the OWNER round L1.64 said
  architecture.md agreed and missed its example.
- A10: 4 copies. A26: 5 places. A1 and A2: 4 places each.
- 115 units are `merge`, and decisions.md holds 1,291 lines under `sharpen`, mostly statements
  that restate a rule.
- `claude-md.md` › `one-author-per-fact` has no row for skills, agents or memory (toolkit matrix).
- **Edit:** one home per fact, every other place a link, and the table's missing rows added.

**4. A binding line that does not load where it binds.**
- `make review-rules` lists only `.claude/rules/` files (`.misc/lint/rule-filters.mjs:32-46`). For
  `chat-messager.service.ts` it lists 40 files of 2,284 lines, and nothing from
  `docs/knowledge/`, SKILL.md, a `CLAUDE.md` or memory.
- The neighbour lab found that of 29 owner answers a written line already gave, 20 sit where
  `review-rules` never looks (rules-cleanup `lab.md`, L1 Notes).
- `paths:` gaps:
  - `tooling.md`'s settings line never loads for `kernel/llm/llm.client.ts`, while the
    contradicting `layers-clients.md` does (A18, run);
  - module-entries, module-imports, module-reactions and modules never load on `runtime/`,
    `packages/` and `apps/queues/`, where four of their blocks bind (design-structure matrix);
  - `alchemy.md` misses `kernel/data` and `packages/aws`.
- 28 of the 41 groups have a side outside `.claude/rules/`: `docs/knowledge/`, a skill, an agent,
  a `CLAUDE.md`, the memory or the roadmap.
- **Edit:** a binding line lives in a rule whose `paths:` match the files it governs; docs explain
  and link; fix the `paths:` gaps.

**5. Several tie-breaks for one pull.**
- Six mechanisms answer "two lines disagree" differently (B1).
- The matrices raised this one pull 7 times.
- 5 recorded rejections, one owner reversal (L1.6), and 15 `judgement` Later lines.
- **Edit:** B1.

**6. A procedure that sends findings to Later or to the owner, and passes that repeat.**
- Two Review bullets fit one finding (A31).
- `judgement` goes to Later by construction (`reviewer.md:36-37` with `SKILL.md:249`): 15 lines.
- Findings on a seen commit's body are rejected by rule: 10 times (A32).
- There are up to four review occasions per step, against "one round" (`SKILL.md:216`).
- Of 11 spend-limits questions to the owner, a written line already answered 2 (history.md §5).
- 243 of 341 `(REVIEW)` commits edited `.md` files only.
- **Edit:** A31, A32, B2.

**7. Code with two styles, so the neighbour an agent copies decides which rule it breaks.**
- Of 111 claimed inconsistencies, 71 were verified real:

  | Area | Real / claimed |
  |---|---|
  | chat | 9/18 |
  | generic-supporting | 14/18 |
  | kernel-data | 12/14 |
  | processes | 4/14 |
  | web | 5/10 |
  | runtime-scripts | 14/22 |
  | tests | 13/15 |

- About 42 of the 71 sit in test code, for example #96 (recorders, `Ref` 38 : push 19) and #99
  (`assertEquals` 46 : `deepStrictEqual` 313). In source: #41 (`findFirst` against `limit(1)`),
  #42 (parameter annotations, 19:8), #82 (WORKAROUND without an exit clause), #83 (comment form).
- The rule slices mark 34 units `mixed`.
- Only 30 of the 71 real items are cited by any matrix.
- **Edit:** where a rule decides, its exemplar names the majority form and the other sites become
  one Later line (the No-go bars code changes). Where no rule decides and no review cited it,
  write nothing (memories `shape-over-size`, `no-guards-for-unseen-harm`).

**8. The owner's word kept beside the rule instead of in it.**
- The owner won all 13 rule-against-owner cases (history.md §3C). The results were kept as
  `Decision:` paragraphs (11, history.md:15-16) and as Later lines (21 in spend-limits L5).
- `d256b1ee58` deferred the docs on the owner's word.
- Still unwritten: A21 ("2. A"), A1 and A2 (L5.1), A10 (2026-11-23), A26's SKILL line, A34 and
  A35.
- `SKILL.md:253-255` already asks that "the code and the rule's edit [land] in one commit".
- **Edit:** an override lands with its rule's edit; Later holds only what nobody decided.

## 5. What is missing

**Units no matrix scored.**
- `docs/knowledge/` beyond decisions.md and roadmap.md: 3,571 lines.
  - architecture.md 619, tooling.md 698, glossary.md 686, database.md 417, aws.md 369, ai.md 205,
    testing.md 198, sdd.md 185, domain-map.md 157, observability.md 37.
  - 6 groups edit them (A2, A4, A15, A17, A29, A30) and 7 more cite them as a side (A1, A8, A9,
    A24, A26, A27, B3). Agents read architecture.md through `.claude/CLAUDE.md`'s Map, and the
    Design reviewer reads it.
  - No step of the lab's Map holds them; L2 covers decisions.md alone.
- `.claude/skills/review-brief/` (SKILL.md 52 lines, example.md 81).
- The lint messages that cite rules and decision titles: 86 citations of 8 decision titles. One
  sends `UndefinedOr` readers to core.md, which has no such line.
- `.claude/settings.json`, `.claude/hooks/make-check.sh` and `.husky/`: read as tool facts, never
  scored.
- `README.md` and `.misc/readme/build.py`, which holds a copy of "minimal" at `:636`.
- The owner's global `worktrees.md` and `communication-style.md`: four entries cite them (RM9,
  RM18, RM19, RM20), and no matrix scored them.

**Claims nobody verified.**
- 41 of the 71 verified-real code inconsistencies are scored by no matrix. Examples: #12, Option
  assertions 29:119; #46, plain-data comparison 9:42; #22 and #108, the service-under-test
  variable; #74, log message casing.
- "`Equal.equals` on errors fails at random under Bun" (`test-writing.md:52`): not probed.
- Facts the deletes rest on:
  - tsgo `missingReturnYieldStar` firing on a bare `yield* new …Error()`;
  - tsc refusing a v4 `Cause` walk.
- Behaviours never run:
  - `this` in a static arrow held as a value;
  - whether a spawned agent loads skills;
  - whether `disallowedTools` accepts `Bash(git push:*)`;
  - Biome on `export *` in a model entry.
- Whether `runtime/apps/web.app.ts:108` and `runtime/app.stack.ts:152`, typed
  `Record<…, unknown>`, are "tables of effects" in `style.md`'s sense.
- Facts taken from the JSON and not reopened:
  - `runtime/apps/web.app.ts:111` (`WebSite`) as a third exported-function case;
  - the stale cites `decisions.md:1172` and `roadmap.md:1136` ("decisions.md:974-977");
  - Alchemy's floci defaults (`Floci.ts:165,242`);
  - the ~78 test helpers (an approximate grep).
- Estimates and readings:
  - every "lines after" figure is a hand estimate per matrix;
  - history.md's rejection grouping is one reader's;
  - the worth grades are each matrix author's reading.

**Sources nobody read.**
- The owner's chat. Rejections for spend-limits L2–L9, test-organisation, chat-layout and
  rules-traits were reported only there (history.md:53-56), so their counts are unknown, not zero.
- GitHub review comments, and the repository's merge settings: squash-only was not queried.
- `corpusA.json` and `corpusB.json`: reused, not redone.
- The Drizzle skill against the `Makefile` (history.md §3B): no record of a choice.
- `.claude/worktrees/` (excluded): lab-team-harness's state was read only from its branch.
