# The review of L3's second build, the rules and docs
Three `reviewer` agents on `opus` over `a03a28ce4e..af89b5e362` (`L3.22`, `L3.23`), read-only,
723,526 tokens: an Intent pass (`medium`) and a Rules pass in two halves (`high`). Each report as
returned; what the main session decided is in `lab.md`, L3's Notes.

## intent

The range stands as the settled text: the only line that differs from rules-v2.diff is the ordered roadmap line. Five corrections are due: 1 lost-text, 3 wrong-fact, 1 message-fact.

### I1 (lost-text)

- **Where:** /Users/v/lab/app-template/.claude/rules/principles/business-rules.md:66
- **Held to:** Brief item 5 (lost guard); old strict clause of `status-move-is-a-checked-transition`
- **Problem:** The old rule covered every status field with a closed set of moves: moves checked against one table, and a refused move is a defect. The new Applicability makes a status change on a record that is no union "a plain rule", so no landed rule asks that such a record's illegal move be refused. Row 35 told the owner only that a check at run time becomes one by the compiler, not that records outside a union lose the check.
- **Evidence:** claimed: old Requirement and Applicability read with `git show a03a28ce4e:.claude/rules/principles/business-rules.md`, new lines 65-69 at af89b5e362. rules-v2-changes.md and owner-table.md do not name the drop; only shape.md:289-290 carries the sentence. Input: an order with a `status` and no field that differs by status. A plain function setting `paid` to `draft` now breaks no clause.
- **Fix:** Replace "and its change is a plain rule" with "and its move is a pure function that checks the status it leaves against the closed set of moves, a move the set does not allow being a defect". Or put the drop to the owner as a row of its own.

### I2 (wrong-fact)

- **Where:** /Users/v/lab/app-template/.claude/rules/data/repositories.md:28
- **Held to:** `repository-question-is-a-where` (strict: "every insert field the write does not generate required on insert") against the accepted chat code
- **Problem:** The strict clause asks an insert to take every insert field but the generated ones, "never a partial set". Chat's `ChatFields` leaves `title` and `context` optional through their constructor defaults, and its controller passes `userId` alone. The Purpose at line 46 ("A column an insert leaves out fails the type check") is false for such a field. The change also has no row in owner-table.md.
- **Evidence:** claimed (read, not compiled): user-chat-controller.ts:93 `chats.insert({ userId })`; chat.model.ts gives `context` and `title` `Schema.withConstructorDefault(Effect.succeedNone)`; chat.repository.ts types `ChatFields` as `Omit<Chat.insert['~type.make.in'], 'createdAt' | 'id' | 'updatedAt'>`.
- **Fix:** Line 28: "an insert takes every insert field of the model but those the write generates (an id, a time) or its constructor gives a default, never a partial set". Add the same exception to the Tier (line 51) and to the Purpose (line 46).

### I3 (wrong-fact)

- **Where:** /Users/v/lab/app-template/docs/knowledge/glossary.md:400
- **Held to:** Brief item 6; `flow-commits-whole-or-writes-nothing` ("Writes that belong together commit in one transaction")
- **Problem:** The Aggregate entry says each command's writes are "in one transaction where they are several", and architecture.md:253-254 says the use case "orders the writes of the aggregate's records in one transaction". The reply commits its Run's start on its own before the model call and its completion later. The ask commits the failure of a refused send after its transaction.
- **Evidence:** claimed: reply-to-message.use-case.ts, where `withRun` calls `runs.update(to, …)` outside `transaction.run` and `completeRun` alone is piped to it; ask-message.use-case.ts, where `runs.update(RunFactory.fail(…))` follows `createMessage`.
- **Fix:** glossary.md:400-401: "are one use case's, those that belong together in one transaction". architecture.md:253-254: "the use case of a command orders the writes of the aggregate's records, those that belong together in one transaction".

### I4 (wrong-fact)

- **Where:** /Users/v/lab/app-template/docs/knowledge/glossary.md:441
- **Held to:** Brief item 6; `verb-marks-the-kind-of-work` ("handing back nothing or the value it checked")
- **Problem:** The Policy entry says each `ensure<Rule>` is a `Result` that is a refusal or the value it checked. Chat's `RunLimitPolicy.ensureBelow` hands back nothing. The replaced text said "handing back nothing or the value it checked", which was right.
- **Evidence:** claimed: run-limit-policy.ts returns `Result.Result<void, RunLimitReachedError>` and ends in `Result.void`.
- **Fix:** "a `Result` that is a refusal, or nothing or the value it checked, narrowed where the check narrows it".

### I5 (message-fact)

- **Where:** 499eb18f6d (commit message, third paragraph; the unlisted lines are /Users/v/lab/app-template/.claude/rules/principles/units.md:46, /Users/v/lab/app-template/.claude/rules/data/repositories.md:28, /Users/v/lab/app-template/.claude/rules/principles/steps.md:63)
- **Held to:** `claim-only-what-was-seen`
- **Problem:** "Each changed line, with the owner's part behind it, is a row of research/l3/owner-table.md" is false two ways. Rows 1 to 17 are headed "not decided by you", and most name no part. Changed lines also have no row: a transport's middleware put outside `wrap-or-compose-by-who-needs-it` (row 19 names only a library's client), the insert's fields, and a recovery at the step whose failure it catches. So the owner's "objected to no row" does not cover these.
- **Evidence:** shown: `grep -n 'middleware' owner-table.md` finds nothing (the exemption stands only in shape.md:951, :1008-1012); `grep -n 'insert' owner-table.md` finds rows 1, 2 and 22, none on which fields an insert takes. The steps.md line was compared with rows 11, 50 and 51 by reading.
- **Fix:** The commit stands. Correct it in the next commit's message or the PR's description: "owner-table.md lists the changes put to the owner; the middleware exemption, the insert's fields and the recovery at its step had no row". Name those three to him.

**Checked:** (1) A script over added and removed lines, `python3 c.py rules-v2.diff landed.diff`: 38 files each, 1375 against 1377 lines. The only difference is the roadmap pair, \"-  on, which usage's two follow in L4.\" / \"+  on, the form usage's two are still to take.\" Both departures are right: the entry sits under `spend-limits`, where L4 is another lab's step, and the six docs lines moved in L3.22 keep the renamed anchor live and leave no net difference.
(2) Landed lines quoted:
- Q1, writes.md:43-44: \"its answer is stored afterwards.\"
- Q2, business-rules.md:77: \"differ by its status, or by a fixed kind of its own\"; also models.md:65.
- Q3, effect/schemas.md: \"a check one field alone holds may stay inline on that field\".
- Part 212, writes.md:38-39: \"A write that commits alone is that one statement, with no transaction opened.\"
- Refusals, units.md:44: \"a check only some callers need stays a composed unit\"; units.md:46: \"A refusal around a library's client … outside this rule\".
- words.md: \"`process`, `handle`, `manage`, `decide`, `data` and `helper` fail\".
- Part 226, business-rules.md:24-25: \"hands back, with each outcome its caller stores, the next value to write\".
- Part 230, effect/modules.md: \"`Config.flatMap` over the toggle with `Boolean.match` in it, never a union of the two shapes\".
(3) Rows Q1, Q3, 5, 7, 10, 12, 19, 26, 35, 52; rows 19 and 35 gave I5 and I1.
(4) Both messages: 27 rule files, the 120-line limit, no old rule id outside docs/tickets, rule links resolve, 87 unit and 20 e2e files, the three Decision paragraphs of part 236.
(5) Old and new text of the four renamed rules, `argument-shapes-derive-from-the-model`, `wrap-or-compose-by-who-needs-it`, `not-found-is-a-value-below-its-reader`, application/CLAUDE.md.
(6) Five statements opened in application/core/chat. Confirmed: `ChatAsk` as a domain service (architecture.md:323), a module entry's exports (architecture.md:92), Variant (glossary.md). Refuted: the aggregate's one transaction (I3), Policy (I4).

**Not judged:** - `make check` results in both messages (exit 0, lint 365 files, 550 and 134 cases): not rerun, by the brief's limits; only the test file counts were matched.
- The `rule-filters.mjs --paths` claim: not rerun.
- The authors' type check of the rule examples: not rerun; the message marks it as theirs.
- docs/knowledge/ai.md, testing.md, tooling.md, README.md and kernel/CLAUDE.md: compared with the settled diff and read as a diff only, their facts not opened in code.
- docs/knowledge/roadmap.md: only the run-limit entry and the relations.ts anchor were opened.
- The other 50 rows of owner-table.md: not checked one by one.

## principles

The principles half stands once three strict places where rules pull apart are fixed. 8 findings: 3 strict-break, 1 form, 4 nit.

### P1 (strict-break)

- **Where:** .claude/rules/principles/flows.md:67
- **Held to:** rules-agree-where-they-meet, strict
- **Problem:** The new text sends every command that orders more than one call through the actor's unit to its use case. For a command whose writes span two modules, module-flows.md:34 says its use case is "called only by a handler". An agent writing such a command (place an order, reserve its stock) gets opposite answers. Following flows.md would also make a module's controller import a use case above the modules, which `dependencies-point-one-way` forbids. The old text ("the handler calls that command's own service after this unit's read") had no such pull.
- **Evidence:** claimed: flows.md:66-68 "A command that orders more than one call … is forwarded to its use case as one call"; module-flows.md:34-36 "called only by a handler"; the diff of flows.md. shown: `make review-rules PATHS=application/core/chat/domain/chat/chat-ask.ts` lists both files. Shape section 5's list of rules that meet pairs F4 with B5 and B6, and never with B7.
- **Fix:** "A command that orders more than one call (a check and a write, writes of several records, a send) is forwarded to its use case as one call; one whose writes span two modules is not: the handler calls its use case, after this unit's read where one is made."

### P2 (strict-break)

- **Where:** .claude/rules/principles/business-rules.md:23
- **Held to:** rules-agree-where-they-meet (each example passes every rule loaded with it), strict
- **Problem:** The example builds a cancel by `OrderCancel.buildFields(open)`. Cancelling is a status move, and line 60 of the same file writes that act as `cancel(open: DraftOrder | SentOrder): CancelledOrder`, which returns the variant it reaches. `verb-marks-the-kind-of-work` also gives a domain act its own verb (`cancel`). A writer of a move that can refuse sees two forms for one act, and one of them returns fields, not the target variant.
- **Evidence:** claimed: business-rules.md:23-24 beside :58-61, and names.md "Domain act: its own verb (`ship`, `cancel`)". In the chat, the `build…Fields` functions make a new record's fields (chat-retry.ts:29, chat-ask.ts:41), while its moves are `start`, `complete` and `fail` in run-factory.ts.
- **Fix:** Use an act that stores a new record: "(`OrderReorder.decide(order)` → `OrderReorder.ensureAllowed(order)`, then `OrderReorder.buildFields(shipped)`)". arguments.md already has `OrderReorder` build `OrderFields`. Row 24 of the owner's table showed him the `OrderCancel` example, so tell him of the swap.

### P3 (strict-break)

- **Where:** .claude/rules/principles/failures.md:31
- **Held to:** rules-agree-where-they-meet, strict
- **Problem:** The unchanged item of `error-channel-holds-what-callers-settle` says "a lookup that finds nothing" is "no failure at its source". The rewritten `not-found-is-a-value-below-its-reader` now has the source itself, a repository's `getOne`, raise a not-found failure. For a repository read of one named record that finds nothing, the two lines of one file can be read as opposite answers.
- **Evidence:** claimed: failures.md:31 beside :47-50. shown: `git show a03a28ce4e:.claude/rules/principles/failures.md | grep -n 'lookup that finds'` prints the same line 31, so it predates the change and was written when the record owner above the source raised the failure.
- **Fix:** "- An answer that may be empty (a list, an optional a caller reads as an answer) is no failure at its source; an absence that fails its caller is outside this item."

### P4 (form)

- **Where:** .claude/rules/principles/flows.md:57
- **Held to:** line-read-two-ways-has-an-example, strict; the clause it blurs (a plain act forwarded) is form
- **Problem:** The Requirement says the unit serves "reads and plain acts" and lists `cancelOrder` among its methods. A cancel is a status move with a rule, so by records.md:36-38 it is a command, not a plain act. names.md:57 calls `cancelOrder` "the command it forwards". A reader can take the example to mean that a cancel is one write the controller sends straight to the repository.
- **Evidence:** claimed: flows.md:57-59 and :64, records.md:36-38, names.md:57.
- **Fix:** "… has one unit (`CustomerOrderController`: `getOrder`, `listOrders`, `listLines`, `renameOrder`, `cancelOrder`) that serves that actor's reads and plain acts on the root and its children (`renameOrder`) and forwards its commands (`cancelOrder`)."

### P5 (nit)

- **Where:** .claude/rules/principles/records.md:49
- **Held to:** rules-agree-where-they-meet (the general rule puts no "every" over the case it leaves), strict
- **Problem:** The Applicability opens with "every command.", and its last item puts a command whose writes span two modules outside the rule. The line it replaced named the case correctly: "a command whose own writes stay in one module". The exception is stated below it, so the cost is small.
- **Evidence:** claimed: records.md:49 beside :54-55, and the removed line in the diff of records.md.
- **Fix:** "- **Applicability:** a command whose own writes stay in one module."

### P6 (nit)

- **Where:** .claude/rules/principles/services.md:49
- **Held to:** line-read-two-ways-has-an-example, strict
- **Problem:** The new item is a noun phrase with an arrow and no verb. It sits in an Applicability list whose other items are mostly exceptions, so it can be read as a case the rule lets stand. Its wrong side also names a static group `OrderNotifier`, while names.md uses Notifier as the role noun of a service.
- **Evidence:** claimed: services.md:49-50 beside :40-48; names.md "(`notify` → `Notifier`)" and `order-notifier.ts` "in a folder of services".
- **Fix:** "- A static that is handed a repository to read or write through takes a dependency from its caller, so it becomes a service built over that repository: `OrderNotice.send(orders, id)` → `notifier.notify(id)`."

### P7 (nit)

- **Where:** .claude/rules/principles/modules.md:40
- **Held to:** rule-reads-whole-alone (examples use a neutral domain), strict; the lab's No-go "No chat examples in the rules"
- **Problem:** "A provider's text with its cost" is the chat assistant's reply with its usage, reworded. It is the one example the range adds under principles/ that comes from the chat. Outside my files, effect/schemas.md:38 (`'reply' satisfies Purpose`) is another, and it predates the range.
- **Evidence:** shown: a `git grep -nwiE` for chat words over the principles, data, effect, typescript and tests rules at af89b5e362, its hits read one by one, left these two. Row 46 of owner-table.md describes the case as "the language model's text with its cost". `git show a03a28ce4e:.claude/rules/effect/schemas.md | grep -n "'reply'"` finds that line at 31.
- **Fix:** "An answer only the edge reads (a carrier's label with its price) is declared by no model of the domain"; in effect/schemas.md, `'refund' satisfies Purpose`.

### P8 (nit)

- **Where:** .claude/rules/principles/arguments.md:2
- **Held to:** rule-loads-where-it-can-be-broken, strict
- **Problem:** The new file's one rule binds a module's units and the literals their callers write. Its `paths:` also load it on kernel/, packages/ and runtime/, which hold no module and call none, so its 57 lines are paid there for nothing. The six globs were copied from flows.md, whose other rules needed them.
- **Evidence:** shown: `git ls-files kernel packages runtime scripts apps | xargs grep -lE '@app-template/application/'` finds files only under apps/ and scripts/. Other principles files whose rules bind modules alone (records.md) carry the same six globs.
- **Fix:** Keep `application/**/*.ts`, `apps/**/*.ts` and `scripts/**/*.ts`; or leave it and settle the scope of all such files together at L5.

**Checked:** The 19 changed files of .claude/rules/principles (arguments, business-rules, choices, deliveries, failures, flows, functions, imports, module-flows, modules, names, records, services, simplicity, steps, units, words, writes: 18 listed by the diff's stat, all read whole with their diff), held to always/rules-for-rules.md (one-home-per-requirement, tier-sets-how-a-rule-is-read, difference-ends-in-rule-or-code), layers-and-form.md (line-sits-in-its-layer, rule-is-one-trait, rule-reads-whole-alone, line-read-two-ways-has-an-example) and set-and-loading.md (rules-agree-where-they-meet, rule-loads-where-it-can-be-broken, instruction-file-within-its-limit, line-earns-its-place). Read beside them for second statements and pulls: module-edges, deployed-names, the data, effect and typescript rules, tests/cases, doubles, effect, source and verdicts, application/CLAUDE.md, application/core/chat/CLAUDE.md, the diffs of .claude/CLAUDE.md and kernel/CLAUDE.md, implementer.md, shaper.md, and by search the lab skill and docs/knowledge.

**Not judged:** As findings targets: the changed files of data/, effect/, tests/ and typescript/, the four CLAUDE.md files, README.md and docs/knowledge/ (the other half; read or searched only where a principles rule meets them). principles/comments.md, module-edges.md and deployed-names.md are unchanged. The rule examples were not compiled, and no gate was run. N3 of the Shape (the id `not-found-is-a-value-below-its-reader` kept though its text lets the read raise) was seen and left as settled there.

## rest

The range stands with small text fixes: 6 findings (1 strict-break, 2 wrong-fact, 1 lost to the lab's No-go rated against-the-owner, 2 nit); the gravest is a strict clause on inserts that chat's accepted code breaks.

### R1 (strict-break)

- **Where:** .claude/rules/data/repositories.md:28 (and :46, Tier :51)
- **Held to:** rules-agree-where-they-meet (strict), against invariant-lives-in-the-schema ("a default is the schema's own, its constructor's … never a builder's"); line-read-two-ways-has-an-example (strict)
- **Problem:** The new strict clause says an insert takes every insert field but those the write generates, "never a partial set", and the Tier requires each such field. A field with a constructor default fits neither side: the schema rule leaves it to the constructor, this one demands it from the caller. The accepted chat code leaves such fields out, so a reviewer would raise a strict break on it. The Purpose's "A column an insert leaves out fails the type check" is also false for such a field.
- **Evidence:** shown: `grep -n "chats.insert"` gives application/core/chat/controllers/user-chat-controller.ts:93 `chats.insert({ userId })`; `ChatFields` (infra/data/chat.repository.ts:18-20) omits only createdAt, id and updatedAt, while `title` and `context` in chat.model.ts carry `Schema.withConstructorDefault`. `RunFactory.queue` likewise omits the three `SchemaField.Never` columns.
- **Fix:** :28 "an insert takes every insert field of the model but those the write generates (an id, a time); one the model gives a constructor default may be left out, any other never". :46 "A column with no default that an insert leaves out fails the type check." Tier: "every insert field the write does not generate and the model gives no default required on insert".

### R2 (wrong-fact)

- **Where:** .claude/CLAUDE.md:73
- **Held to:** line-read-two-ways-has-an-example (strict); the owner's decision of parts 153 and 155 ("as the code's seventeen literal constants are")
- **Problem:** "a constant is camelCase" is false as written. Schemas, unions, `Layer` constants and context references are constants in PascalCase, and the rules call a `Layer` such as `OrdersHandler` or `ShopRoutesLayer` "a constant" (effect/layers.md:44-48). The owner decided it for literal constants only, so an agent could rename or raise a finding on every schema constant.
- **Evidence:** shown: `git grep -hP '^(export )?const [A-Z]\w*' af89b5e362` over application, kernel, packages, apps, runtime and scripts, tests aside, counts 174 lines, among them `ChatId`, `Run`, `ApiRoutesLayer`; apps/CLAUDE.md:20 says "a constant `<Name>Layer`".
- **Fix:** Same single line, 99 characters, as the file is at 120 lines: "- A service or reference key has scope `@app-template`; a literal constant is camelCase (`maxAge`)."

### R3 (wrong-fact)

- **Where:** application/core/chat/CLAUDE.md:7
- **Held to:** library-facts-from-the-pinned-version (strict)
- **Problem:** The line gives `AnthropicConfig` to `effect/ai`. At the pin it belongs to `@effect/ai-anthropic`. The sentence was moved unchanged from application/CLAUDE.md into this new file.
- **Evidence:** shown: grep for AnthropicConfig in repos/effect/packages/effect/src/ai/*.ts finds none; it is declared in repos/effect/packages/ai/anthropic/src/AnthropicConfig.ts and exported at repos/effect/packages/ai/anthropic/src/index.ts:18.
- **Fix:** "`effect/ai`'s `Chat`, `Model` and `ResponseIdTracker`, and `@effect/ai-anthropic`'s `AnthropicConfig`, are left out on purpose."

### R4 (against-the-owner)

- **Where:** .claude/rules/effect/schemas.md:38
- **Held to:** rule-reads-whole-alone (strict: no domain word of this project in an example); the lab's No-go "No chat examples in the rules"
- **Problem:** `invariant-lives-in-the-schema`, a rule this range edits, still has the example `'reply' satisfies Purpose`. `'reply'` is a purpose of the chat's assistant. It is the only chat example in the effect, data, typescript and tests/effect.md files. The line predates the range.
- **Evidence:** shown: `git grep -niP` for chat, assistant, message, reply, run and conversation over those files finds this one domain use; the code has `'reply' satisfies ChatAssistantPurpose` in use-cases/reply-to-message.use-case.ts. `git log -S` dates the line to bc545f88ad.
- **Fix:** "(`'express' satisfies ShippingSpeed`)"

### R5 (nit)

- **Where:** .claude/rules/data/models.md:33
- **Held to:** rules-agree-where-they-meet (strict: a word keeps one sense across the set)
- **Problem:** `stored-record-declared-once` still lists "a where" among the storage's own types, "typed from the table". The changed repositories.md:24 now asks for "a where typed from the model", and the next rule in models.md separates the caller's where from the storage's filter. Both files load on every repository.
- **Evidence:** shown: `make review-rules PATHS=application/core/chat/infra/data/run.repository.ts` lists both files; claimed: models.md:33 read beside repositories.md:24 and models.md's `storage-crossed-in-one-place`.
- **Fix:** "The storage's own types, typed from the table (the entity, the storage's filter, the columns a write may set), are the storage's side, not shapes of the model."

### R6 (nit)

- **Where:** .claude/CLAUDE.md:85
- **Held to:** difference-ends-in-rule-or-code (strict)
- **Problem:** The new text says e2e files mirror their part's source. Three kernel e2e files are named for a source that does not exist: `chat.entity`, `message.entity` and `run.entity`, where the source is `<name>.table.ts`. The files predate the range; the statement that they mirror their source is new.
- **Evidence:** shown: a loop that strips `__e2e__/` and `.e2e` from each tracked e2e path and tests for the source file reports only kernel/data/__e2e__/chat/{chat,message,run}.entity.e2e.ts as e2e files with no source.
- **Fix:** Keep the line and rename the three files to `chat.table.e2e.ts`, `message.table.e2e.ts` and `run.table.e2e.ts`, or add a `Later` item that names them.

**Checked:** Each read whole at af89b5e362 beside its diff: .claude/rules/data/models.md (R5), data/repositories.md (R1), effect/errors.md (none), effect/functions.md (none), effect/layers.md (none), effect/modules.md (none), effect/schemas.md (R4), tests/effect.md (none), typescript/typescript.md (none), .claude/CLAUDE.md (R2, R6), application/CLAUDE.md (none), application/core/chat/CLAUDE.md (R3), kernel/CLAUDE.md (none). Held against all of rules-for-rules.md, layers-and-form.md and set-and-loading.md. The principles files and data/tables.md were read only for where they meet these. The `paths:` of arguments.md and choices.md equal their neighbours', and no .tsx file exists outside repos/. All files are within 120 lines. Match, Schema, Boolean, Config, Result, Array and Model names were opened or searched in repos/effect. The import facts of application/CLAUDE.md were compared with each module file's imports.

**Not judged:** .claude/rules/principles/* as targets (the other half's files); README.md and docs/knowledge/* (outside this half). Rule examples were read, not compiled. The tests/ rule files other than effect.md are unchanged and were not read whole. Whether usage and user meet the new rules is L4's.
