# L9's Shape, first draft, reviewed: Rules, Design, and a refuter

What a workflow of four `reviewer`s returned on 2026-12-24 for
[kernel-runtime-shape-v1.md](kernel-runtime-shape-v1.md) and its diffs (1,021,229 tokens,
171 tool calls, 26 minutes): a Rules pass over the code and tests (RC, `opus high`), a
Rules pass over the docs, the instruction line and the two proposed rule edits (RD,
`opus medium`), a Design pass (D, `opus high`), then a fourth agent that tried to refute
each finding (`opus high`). Under each finding: the refuter's verdict, and how the main
session ended it (`review.md`, step 4). None was refuted; four hold in part. Their stack
held L4's seventh revision with its `version` option, L6's three code diffs, L7's and
L8's. "Option (a)" and "option (b)" are the two ends of the Shape's question 1, a match
in each place or a detail of the rule.

## Rules, the code and tests

### RC1 — one-source-per-fact (strict: a copy that cannot import its source is compared with it by a test), test-checks-

- **Where:** runtime/__tests__/common/app-process.test.ts:43-48 (describe 'Makefile')
- **What:** The Makefile case does not tie a port to its make target. It looks for the whole recipe line anywhere in the file, so it ties the port to the app's folder alone. It also holds the line's spacing and its `$(if …)` form. The L5 report's build note asks the opposite: "runtime-2's test must tie each offset to its own make target" (research/l5/report.md, Unit 3).
- **Harm:** I ran both edits. (1) The recipes of `api-dev` and `workers-dev` swapped, so `make api-dev` runs the workers on base + 3: `vitest --project unit runtime kernel` gives 54 passed, still green. (2) `$(( $(TREE_PORT_BASE) + 2 ))` respaced to `$(($(TREE_PORT_BASE)+2))`, the same shell value: 1 failed. So the suite misses a real break and goes red on a harmless one. Swapping only the offsets does go red, as the Shape says.
- **Fix proposed:** Anchor on the target and compare the number alone: `const recipe = makefile.match(new RegExp(`^${app}-dev:.*\\n\\tcd apps/${app} && .*?\\+ *(\\d+)`, 'm'))`, then `assert.strictEqual(recipe?.[1], String(inspectorPort))`. I ran this form: green today, 2 red on the swapped recipes, green on the respacing, 1 red on a changed offset. Format it with `bun fmt`.
- **Shown or claimed:** shown; strict for the missed divergence, form for the wording
- **Refuter:** holds. The Makefile case ties the offset to the folder `apps/<app>`, not to the make target. The build note in l5/report.md:107 asks for the target. It also freezes the line's spelling. Same finding as D2; the two fixes conflict, so take one. RC1's regex is the cheaper one. It type-checks and passes `bun lint`. One harmless edit still turns it red: `@` before `cd`. Shown by: Shown in my copy. As drafted: targets swapped over their recipes 4 passed of 4; respaced arithmetic 1 failed; `+ 4` 1 failed; `@cd` 1 failed. With RC1's regex: base 4 passed, swap 2 failed, respaced 4 passed, `+ 4` 1 failed, `@cd` 1 failed. `make typecheck` clean.
- **End:** Fix in the draft, one edit with D2: the Makefile case anchors on the target's name and compares the offset alone, RC1's form (`^<app>-dev:` then the recipe's `+ <n>`), a leading `@` allowed; seen red with the two recipes swapped and with a changed offset, green with the arithmetic respaced. D2's `make -n` is not taken: under `make test-unit` GNU Make 4 prints its directory lines into the text the case would run.

### RC2 — minimal-inside-each-unit (form: dead code goes with its tests)

- **Where:** kernel/data/data-where.ts:26-33 (left by row 14; the removed case is kernel/data/__tests__/data-where.test.ts:49-56)
- **What:** Row 14 removes the only reader of a type mapping and leaves the mapping in place. `EncodedWhereValue` maps over the range's own keys "so a bound it requires stays required". Decision 5 itself says no production code needs that type today.
- **Harm:** In the L9 tree I replaced the mapping with a plain `{ gte?: …; lte?: … }`, and separately made the mapped key optional. `make typecheck` reported no error either time. After the step, a conditional key-remapping type and a comment stating its purpose remain, with nothing that needs or checks them.
- **Fix proposed:** Either simplify the branch to the plain optional pair in the same commit and drop its comment, or add a `Later` line naming it. The removal of the case itself is right: the Intent says "No tests of types alone", and its run-time half is held by `turns a range into its bounds…` (red when I changed `gte` to `gt`).
- **Shown or claimed:** shown; form
- **Refuter:** holds in part. True: after row 14 nothing in the tree needs the mapped required key, and its comment states a purpose nobody uses. Not quite true: this is not dead code as the rule defines it (a type no production path reads). The type is read; only its precision is unneeded. The replacement is also not clearly plainer: my plain pair still needed `Exclude<Value['from' & keyof Value], undefined>` twice. One place still declares a required bound (`SetRequired<WhereRange<…>, 'from'>`, application/supporting/usage/infra/data/llm-usage.repository.ts:32, L4's code). A `Later` line, or the one-word change to an optional key, is the smallest end. Shown by: Shown: both edits (plain optional pair; mapped key made optional) give a clean `make typecheck` over L9. On the stack without L9 the optional key fails only at kernel/data/__tests__/data-where.test.ts:54 (TS2322).
- **End:** A `Later` line, as the refuter sizes it: after row 14 nothing needs the required bound `EncodedWhereValue` keeps (`kernel/data/data-where.ts:26-33`, `minimal-inside-each-unit`), the type itself is read, and L4's `LlmUsagesWhere` declares a required `from`; asked at L9's close, after L4 is built. The case's removal stands.

### RC3 — claim-only-what-was-seen does not reach a doc; the harm is a false line in the map people read

- **Where:** runtime/common/app-process.ts:1-14 and docs/knowledge/architecture.md:387-389
- **What:** The Shape places two units by opposite readings of one sentence. The first Assumed line puts `apiDeadline` in `runtime/apps/` because "`runtime/common/` holds what knows no app". Row 5 puts `AppProcess` in `runtime/common/`, though it names `'api' | 'workers'`, `<app>.main.ts` and the inspector path `/<app>`. The diff then lists `AppProcess.buildCommand` under the sentence "`runtime/common/` holds what else knows no app".
- **Harm:** A reader of architecture.md is told that a unit naming two apps knows none, and the next shared value has two contrary precedents for its folder.
- **Fix proposed:** Keep both places and correct the reason. In architecture.md, take `AppProcess` out of the "knows no app" list and give it its own clause (what the stack does with the apps as processes). In the Assumed line, give the reason that holds for both: the deadline sits beside its two readers in `runtime/apps/`. The name of `runtime/common/` is already a roadmap item.
- **Shown or claimed:** shown; minor
- **Refuter:** holds. The diff lists a unit that names two apps under 'knows no app', and the Assumed line uses that same sentence to place `apiDeadline` elsewhere. Same finding as RD6. The sentence was already untrue before L9: it lists `AppEnvResource`, whose `buildPorts` names the api, the web and the workers. So the wording must be corrected whichever folder is chosen. The fixes conflict: RC3 keeps the file in `common/`, RD6 moves it. RC3's is the smaller and also ends the older error. Shown by: Read: the architecture.md:387-391 hunk; runtime/common/app-process.ts (`app: 'api' | 'workers'`); runtime/common/app-env.ts `buildPorts`; the Shape's first Assumed line.
- **End:** Fix in the draft, one edit with RD6, RC3's side: `app-process.ts` stays in `runtime/common/`; the sentence of `architecture.md` no longer says that folder "knows no app" (it was untrue before, of `AppEnvResource.buildPorts`), `AppProcess` gets its own clause, and the `Assumed:` line on the 60 seconds gives the reason that holds for both units: the value sits beside its two readers.

### RC4 — comment-says-why

- **Where:** runtime/common/app-env.ts:123-125
- **What:** The rewritten workaround note is three `//` lines in a body. The rule gives a note of several lines in a body the `/* … */` block.
- **Harm:** Reading only. The change writes these lines, so the text applies. In `runtime/`, the neighbours that met the choice agree with the rule: the body notes at runtime/apps/web.app.ts:69 and :109 are `/*` blocks opening with `WORKAROUND(`. One neighbour goes the other way (runtime/app.stack.ts:126), fewer than the two needed to outvote the clause.
- **Fix proposed:** Write the same text as `/* … */` above `AWS_SECRET_ACCESS_KEY`.
- **Shown or claimed:** shown; form
- **Refuter:** holds. Form only. The note is three `//` lines in a body, and the rule gives several lines a `/* … */` block. In `runtime/`, two body notes take the block and one takes `//`, so nothing outvotes the text. If the note is rewritten, correct its false fact too (first item of `missed`). Shown by: Read: comment-says-why; runtime/common/app-env.ts:123-125; blocks at runtime/apps/web.app.ts in `WebDeploy` and `WebDev`; `//` at runtime/app.stack.ts:126-127.
- **End:** Fix in the draft: the note is a `/* … */` block, and its fact is corrected in the same edit (the refuter's first added item).

### RC5 — effect-test-comparators (a row or rows a storage read returns)

- **Where:** kernel/data/__e2e__/chat/chat.table.e2e.ts:68-69 and kernel/data/__e2e__/user/user.table.e2e.ts:52-53
- **What:** Two reads of stored rows now compare by `assert.deepStrictEqual(rows, [])`, where the rule asks for rows encoded through the read's shape. The two neighbours in the same folder keep the rule's form: message.table.e2e.ts:61 and run.table.e2e.ts:294 use `assertSchemaEquals`.
- **Harm:** Consistency only; no proof is lost. On my own Postgres 18, dropping `ON DELETE CASCADE` from the key of `chats`, then of `credentials`, turned exactly that table's case red.
- **Fix proposed:** The claim is that no row is left, a count, which assertion-sees-what-it-claims compares as a number: `assert.lengthOf(rows, 0)`, the form used at application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:447. No column schema is needed for it.
- **Shown or claimed:** shown; form
- **Refuter:** holds. Form only. Two suites in the folder, message.table.e2e.ts:61 and run.table.e2e.ts:294, 306, 325, compare an empty read through the columns' schema, and the draft departs from them. `assert.lengthOf(rows, 0)` also departs from those neighbours. It rests on assertion-sees-what-it-claims (a count is compared as that number), so it is a legal end but not the neighbours' form. No proof is lost either way. Shown by: Shown on my own Postgres 18: the 100 integration cases pass. With `lengthOf` in both files typecheck is clean and 8 of 8 pass. With the cascade of `chats` dropped, that case alone fails (1 failed, 4 passed), and it fails on the delete itself, before the assertion.
- **End:** Fix in the draft: both cascade cases compare a count, `assert.lengthOf(rows, 0)`, as `assertion-sees-what-it-claims` gives a claim that no row is left; the neighbours' form needs the column schemas row 13 removes.

### RC6 — one-change-per-commit (strict: a unit of change with its docs)

- **Where:** kernel-runtime-shape-v1.md:173 (question 1, option (a)) with option-a-matches.diff
- **What:** Option (a) is priced at "3 files, 47 lines added and 45 removed", but it makes two docs false and the diff changes neither. docs/knowledge/aws.md:26-28 says the stage differs in four places, "each a table by kind …, its row picked by `CurrentStage.pick`", the state store and the web among them; under (a) both are matches. docs/knowledge/architecture.md:345 names `appsByShape`, which (a) deletes. The diff also leaves the doc of `CurrentStage.pick` broken mid-line (runtime/common/current-stage.ts:13-14).
- **Harm:** The owner compares the options on an understated cost, and (a) built as drafted lands with two stale docs. The code claim holds: with the diff applied, typecheck and lint pass and 571 unit cases pass; `git diff --shortstat` gives 3 files, 47 and 45.
- **Fix proposed:** Add to (a)'s cost line: two docs change too (aws.md:26-28, architecture.md:345). Rewrap the doc of `pick` in the diff.
- **Shown or claimed:** shown; strict if (a) is taken; no effect under (b)
- **Refuter:** holds. Under option (a) two docs go stale and the diff edits neither. The doc of `pick` is left broken mid-line. This joins D5: both correct the cost stated for (a). It matters only if the owner takes (a). Shown by: Shown: option-a-matches.diff applies, `make typecheck` is clean, lint finds nothing, 3 files, +47 -45. Read: aws.md:26-32 ('each a table by kind … picked by `CurrentStage.pick`': the state store, the web); architecture.md:345 names `appsByShape`; runtime/common/current-stage.ts:12-13 in the diff.
- **End:** Fix in the draft, one edit with D5: option (a)'s cost line is rewritten (two docs change too, `aws.md:26-28` and `architecture.md:345`; a second reader in `CurrentStage`; one flat table becomes nested choices; nothing a plan or a destroy does changes), and `option-a-matches.diff` edits the two docs and rewraps the doc of `pick`.

### RC7 — one-change-per-commit (one deliverable unit of change and meaning); removed-case-leaves-its-claim-proven asks 

- **Where:** kernel-runtime-shape-v1.md:240 and :245 (commits 5 and 10)
- **What:** Two commits hold more than one unit of change. Commit 5 joins two workaround markers with their roadmap rows, the order of service reads in three files, one callback turned into a lambda, and four removed docs. Commit 10 is titled "Name the table suites for their tables (tests only)" but also adds a new constraint case (`a queued Run holding a failure`) and removes the `Where.encode` case.
- **Harm:** A reader of commit 10's subject expects pure renames and passes over a removed proof and a new one. All eleven commits are green alone: I replayed the shaper's eleven commits over my stack and ran lint with format, typecheck, migration-check, api-client-check and the unit project on each: 567, 567, 571, 571, 571, 572, 572, 572, 572, 571, 571 passed. `make doc-lint` fails on each with the same two errors it gives on the stack before L9.
- **Fix proposed:** Split commit 10 in two: the three renames with tooling.md, then the case added and the case removed (with data-where.ts if RC2 is taken). Split commit 5 into the markers with their roadmap rows, and the form edits.
- **Shown or claimed:** shown; strict rule; the split itself is a judgement
- **Refuter:** holds in part. True: the title of commit 10 says renames only, while the commit adds a constraint row and removes a case; commit 5 gathers four unrelated form findings. Overstated: the rule's Tier makes strict 'whole and green, one author a commit', and these commits are that, so how finely to split is a judgement. The message rule for a removed case is not broken either: no message exists yet, and the Shape's table names the case that holds the claim. Smallest fix: a truthful subject for commit 10, or its split. Commit 5 may stay. Shown by: Shown: I replayed the shaper's eleven commits over my stack. Typecheck, lint and format are ok on each; unit cases 567, 567, 571, 571, 571, 572, 572, 572, 572, 571, 571. Read: commit-scope.md Tier line; levels.md removed-case-leaves-its-claim-proven; `git show --numstat` of each commit.
- **End:** Fix in the draft, the part that holds: commit 10 is split in two, the three renames with `tooling.md`, then the case added and the case removed. Commit 5 stays one commit, as the refuter reads the rule's Tier.

## Rules, the docs and the instruction lines

### RD1 — rules-agree-where-they-meet (strict): 'they never ask for different things in one case'

- **Where:** /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l9/rule-choices-v1.diff (choices.md:51-54) against /Users/v/lab/app-template/.claude/rules/effect/modules.md:28-32
- **What:** The proposed detail makes two rules that load on the same files ask for different things in one case. `effect-module-for-the-shape` asks, for 'a total choice of behaviour over a closed set … over a literal', 'Match.value with a Match.when per case and Match.exhaustive'. Its Applicability names no table of functions. The detail says that same choice 'may' be a table row. The Shape names choices.md alone and says '(b) The rule gains a detail, four lines; no code changes'.
- **Harm:** The two files have identical `paths:`. After (b) a reviewer holding effect/modules.md still reports all eight tables, so the question put to the owner does not end the difference.
- **Fix proposed:** Draw (b) as two edits and show the owner both: the detail in choices.md, and one item in the Applicability of effect-module-for-the-shape leaving a table that only selects a function to the rule on choices.
- **Shown or claimed:** shown; strong; read at both lines, scopes compared by listing every rule file's `paths:`
- **Refuter:** holds. The detail would let choices.md admit what effect-module-for-the-shape still turns down: 'a total choice of behaviour … over a literal … `Match.value` with a `Match.when` per case'. The two files load on the same paths, so the eight tables stay reportable. Option (b) needs a second edit in effect/modules.md, and the Shape should cite both rules today. Shown by: Read: identical `paths:` in choices.md and effect/modules.md; the 'for a purpose' item of effect-module-for-the-shape and its Applicability, which names no such table.
- **End:** Fix in the draft, one rewrite with RD2, RD3, RD4 and D4: option (b) is drawn as two edits shown to the owner together, the detail of `choice-over-a-closed-set-is-total` and one item in the Applicability of `effect-module-for-the-shape` that leaves a table which only selects a function to the rule on choices; the Shape cites both rules. The rewritten lines are read once more against the rules for rules before the owner sees them.

### RD2 — difference-ends-in-rule-or-code (strict); line-read-two-ways-has-an-example

- **Where:** rule-choices-v1.diff, 'where the code that picks the row calls or runs it at once'; runtime/app.stack.ts (stack with the draft) in the stack's last Effect.gen
- **What:** The detail does not admit one of the five runtime/ tables it is written for. `databaseOutputByKind` is picked by `const buildDatabaseOutput = yield* CurrentStage.pick(databaseOutputByKind)`. Then `yield* Resources` and `yield* appsByShape[shape](resources)` run, and only in the return is `buildDatabaseOutput(resources.databases.app)` called. That is not 'at once'.
- **Harm:** With (b) taken and 'no code changes', this place still departs from the rule, though the Shape tells the owner the question is closed for all eight.
- **Fix proposed:** Either move the pick beside its call in the same commit (a one-line move, so (b) then changes code), or drop 'at once' and say what is really asked: the row is a function or an effect that nothing runs while the table is built.
- **Shown or claimed:** shown; strong; read in the code
- **Refuter:** holds. `databaseOutputByKind` is picked before `Resources` and the apps run, and its row is called only in the returned object, so 'at once' does not cover it. Same finding as D4. The literal words also fail on `CurrentStage.pick`: the code that picks the row returns it, and its caller runs it. So the wording needs changing even if the one pick is moved. Shown by: Read: the last `Effect.gen` of runtime/app.stack.ts; runtime/common/current-stage.ts. Shown: with the pick moved below `appsByShape[shape](resources)` typecheck is clean (one line moved).
- **End:** One rewrite with RD1: the detail drops "at once" and "the code that picks the row" and says what is asked: nothing is called or run while the table is built, and the flow that asks for the row calls or runs it. No pick moves in `app.stack.ts`, so (b) still changes no code.

### RD3 — line-read-two-ways-has-an-example (strict)

- **Where:** rule-choices-v1.diff, 'all rows of one shape'
- **What:** 'One shape' reads two ways: the same parameters, or the same parameters and the same result. On the second reading three of the five runtime/ tables fail. `databaseOutputByKind` answers `{endpoint}` or `{endpoint, url}`. `appsByShape` and `webByKind` answer different records and are checked only as `Record<…, unknown>`. The example (`publish`, `preview`) does not settle it.
- **Harm:** One agent keeps `appsByShape` as a table and the next review reports it.
- **Fix proposed:** Write 'every row taking the same arguments', which is what the pick needs, and say nothing of the result.
- **Shown or claimed:** shown; medium
- **Refuter:** holds. 'One shape' can mean the same arguments or also the same result, and the example does not settle it. Three `runtime/` tables return different records per row. 'Every row taking the same arguments' settles it and covers all eight places; an effect row takes none. Shown by: Read: runtime/app.stack.ts `databaseOutputByKind`, `appsByShape`; runtime/apps/web.app.ts `webByKind`; scripts/stage/stage.service.ts:90; scripts/stage/stage.model.ts `refusalByKind`; apps/web/vite.config.ts `serverByCommand`.
- **End:** One rewrite with RD1: "every row taking the same arguments", nothing said of the result.

### RD4 — rules-agree-where-they-meet; the rule's own Purpose

- **Where:** rule-choices-v1.diff, 'A row may be a function …', against choices.md Requirement ('Behaviour, an arm that calls something … is a match') and Purpose ('One form per kind of choice leaves the writer and the reviewer nothing to differ on')
- **What:** 'May' leaves both forms open for one case. Any choice over a literal key whose arms call something can now be a match or a table, so the Requirement's 'an arm that calls something' no longer decides anything for a literal key. The detail's last sentence only repeats the Requirement's 'or reads its own case's fields'.
- **Harm:** Two writers pick differently and neither is wrong, which is what the Purpose says the rule prevents. The Shape does not name this cost under (b).
- **Fix proposed:** Make the case decide the form: over a key's literal, where every row takes the same arguments, a table; where an arm reads its own variant's fields, a match. Drop the repeated last sentence. Otherwise state the lost 'one form' as a cost of (b).
- **Shown or claimed:** shown; medium; the clause is form tier
- **Refuter:** holds. 'May' leaves both forms open for one case, against the rule's own Purpose, and the Shape names no such cost. The last sentence repeats the Requirement. The proposed fix (a table wherever all rows take the same arguments) fits today's code, which has eight such tables and no `Match.when` over a key's literal. But it contradicts effect-module-for-the-shape head on, so it works only together with RD1's second edit. RD1 to RD4 and D4 are one rewrite of one detail. Shown by: Shown: `git grep` for `Match.value(` and `Match.when` over tracked .ts. Every use is over a where's shape, a predicate on a value, or a discriminator whose arms read their own fields. Read: choices.md Requirement and Purpose.
- **End:** One rewrite with RD1: the case decides the form, no "may": over a key's literal where every row takes the same arguments, a table; where an arm reads its own variant's fields, a match. The detail's repeated last sentence goes.

### RD5 — one-change-per-commit (strict): 'its tests and docs with it'

- **Where:** docs/knowledge/architecture.md:332 (stack with the draft)
- **What:** The draft leaves this row false. It describes 'a table with the values its checks declare and its `<Name>Columns`' and gives `kernel/data/chat/chat.table.ts` as the file and `chats` as the example. Row 13 removes `ChatColumns`, so that file holds no `<Name>Columns`.
- **Harm:** The row is the map a new table is copied from. A reader opens the example, does not find the schema, or adds an unread one again.
- **Fix proposed:** In commit 9, point the row at `kernel/data/chat/run.table.ts` (`runs`, `RunColumns`), or add 'where a neighbour's read nests it', as database.md:17-19 says.
- **Shown or claimed:** shown; strong; `git grep -nP '\b[A-Z][A-Za-z]*Columns\b'` over the copy
- **Refuter:** holds. Row 13 makes the example of architecture.md:332 false: chat.table.ts then holds no `<Name>Columns`. Same finding as D6. The fixes combine: name run.table.ts, `runs` and `RunColumns`, and add 'where a read nests its row'. Shown by: Read: architecture.md:332; the chat.table.ts hunk. Shown: `git grep -nP '\b[A-Z][A-Za-z]*Columns\b'` finds none in chat.table.ts.
- **End:** Fix in the draft, one edit with D6, in commit 9: the row of `architecture.md` names `kernel/data/chat/run.table.ts`, `runs` and `RunColumns`, and says "where a read nests its row". L6's docs diff edits the same row, so its rebuild takes this text.

### RD6 — claim-only-what-was-seen; one-home-per-requirement (a doc line the code makes false)

- **Where:** docs/knowledge/architecture.md:387-391 (the draft's own hunk) and runtime/common/app-process.ts
- **What:** The hunk adds `AppProcess.buildCommand` to the sentence '`runtime/common/` holds what else knows no app'. The unit's parameter is `app: 'api' | 'workers'`, and it builds `<app>.main.ts` for those two. The Shape's first Assumed line puts `apiDeadline` in `runtime/apps/` for the opposite reason: '`runtime/common/` holds what knows no app, and this value is the api's'.
- **Harm:** The doc states a rule of place that its own example breaks, and two new units of one step are placed by opposite readings of it.
- **Fix proposed:** Put `app-process.ts` in `runtime/apps/` beside `api-deadline.ts` and take it out of the sentence. If it stays in common/, reword the sentence and the Assumed reason.
- **Shown or claimed:** shown; medium
- **Refuter:** holds. Same finding as RC3, with the opposite fix. Moving the file to `runtime/apps/` breaks no rule I found, but the sentence would still be untrue of `AppEnvResource`, and architecture.md:103 would then lack one more file of the stack's static graph. Shown by: Read: the lines given under RC3; architecture.md:103.
- **End:** One edit with RC3, RC3's side.

### RD7 — one-change-per-commit (strict): 'one deliverable unit of change and meaning, its tests and docs with it'

- **Where:** Shape, Commits table, rows 3 and 4; docs/knowledge/architecture.md:387-389
- **What:** The doc of `AppProcess` lands a commit after its code. In the shaper's tree commit 3 (14314a82) adds runtime/common/app-process.ts with no docs file. The architecture.md hunk naming `AppProcess.buildCommand` is in commit 4 (b395d39e), whose subject is the renames.
- **Harm:** The reader of commit 3 must open commit 4 for its doc, and commit 4 holds a line its subject does not cover.
- **Fix proposed:** Move the `AppProcess` words of the hunk to commit 3. Say in the table which docs each commit carries.
- **Shown or claimed:** shown; medium; `git show --numstat` of each of the eleven commits in the shaper's tree, read only
- **Refuter:** holds. The doc of `AppProcess` lands one commit after its code. The fix is to move those words of the hunk to commit 3. Low cost. Shown by: Shown: `git show --numstat` in the shaper's tree. 14314a82 (commit 3) has app-process.ts, its test and app.stack.ts, no doc; b395d39e (commit 4) has architecture.md +6 -6.
- **End:** Fix in the draft: the words of `architecture.md` on `AppProcess` move to commit 3, and the commits table says which docs each commit carries.

### RD8 — one-change-per-commit (strict), docs with the change; finding kernel-14

- **Where:** docs/knowledge/database.md:454; docs/knowledge/tooling.md:105
- **What:** Row 14 renames the suites and corrects one sentence of tooling.md ('a table's `.table.e2e.ts`'), but two lines still describe the old suites. database.md:454 says 'An entity's integration test checks, in entities only, what the schema itself refuses'. tooling.md's ring table says the suites of `kernel/data/__e2e__/<topic>/` run 'in entities'. The table suites insert and select rows of `chats`, `messages`, `runs` and `credentials`; only the bucket's suite speaks entities.
- **Harm:** tooling.md sends its reader to database.md › Tests for what these suites check, and there the suite is called by the name just removed.
- **Fix proposed:** In commit 10: 'A table's integration test checks, in rows, what the schema itself refuses', and 'in rows; the bucket's in entities' in the ring table.
- **Shown or claimed:** shown; medium
- **Refuter:** holds. Both lines are wrong for the table suites, which insert and select rows. Half of it already has an end elsewhere: L6's current docs diff (user-identity-commit2-docs-v5.diff:412) rewrites the database.md line to 'A table's e2e checks, in its rows'. I found no edit there of tooling.md's ring row, so that half stays with row 14. Shown by: Read: database.md:454; tooling.md ring table, row `data`; the four table suites; L6's v5 docs diff, line 412, and a search of it for the ring row (none).
- **End:** Fix in the draft, the half that is L9's: `tooling.md`'s ring row reads "in rows; the bucket's in entities", in the commit of the renames. `database.md:454` stays with L6's docs diff, which already rewrites that line; the Shape names it.

### RD9 — claim-only-what-was-seen (strict); line-earns-its-place

- **Where:** Shape, Decision 1 ('a ban on two names the type checker already refuses'); claude-line-v1.diff; application/CLAUDE.md:31-32
- **What:** This is true of the entry `@app-template/kernel/data` only. A file in application/core/chat/services/ importing `migrationsFolder` from `@app-template/kernel/data/migrations` type-checks with no error. The same import, or `relations`, from `/data` fails with TS2305. After the edit no line of application/CLAUDE.md speaks of `/data/migrations` for `services/`, `use-cases/` and `controllers/`.
- **Harm:** The owner is told the clause protects nothing. For `migrationsFolder` its intent is still held by review alone, on another path.
- **Fix proposed:** Correct the sentence. If the ban is meant to live, write 'of `@app-template/kernel/data` only its root entry, and of that no `Database…` name'.
- **Shown or claimed:** shown; low harm; two probe files under the Effect tsc in my copy, then removed
- **Refuter:** holds in part. True: `migrationsFolder` can still be imported from `/data/migrations` in a module's inner folder, and only review stops it. Not true: that the Shape's sentence is wrong. The clause speaks of `@app-template/kernel/data`, and of that entry the type checker does refuse both names. The subpath was never in the clause's text, so Decision 1 (a) takes away nothing it said. The proposed new wording guards an import nobody makes, against line-earns-its-place. At most, add half a sentence to Decision 1. Shown by: Shown: two probe files in application/core/chat/use-cases/. `/data/migrations` compiles and lints clean; `relations` and `migrationsFolder` from `/data` give TS2305. Read: application/CLAUDE.md:31-32.
- **End:** Fix in the draft, as the refuter sizes it: half a sentence in Decision 1, that the clause speaks of the entry alone and `migrationsFolder` from `/data/migrations` in a module's inner folders is held by review before and after. The proposed new wording of the clause is not taken (`line-earns-its-place`).

### RD10 — one-change-per-commit (strict), docs with the change

- **Where:** docs/knowledge/architecture.md:89
- **What:** The import table still says a module's `services/`, `use-cases/` and `controllers/` may import `kernel/data` 'but `DatabaseClient` and the relations', refused by 'review'. After commit 7 the relations are not exported and the type checker refuses them. Decision 1 presents the CLAUDE.md clause as the one line that goes idle, and the diff leaves this twin, which the No-go does not cover.
- **Harm:** After the CLAUDE.md edit the doc and the instruction disagree on what review must hold.
- **Fix proposed:** Cut 'and the relations' in commit 7, whichever way Decision 1 goes.
- **Shown or claimed:** shown; low
- **Refuter:** holds. architecture.md:89 still leaves 'the relations' to review, while after commit 7 no entry exports them. Cutting the words in commit 7 is right whichever way Decision 1 goes. Low. Shown by: Read: architecture.md:89; kernel/data/index.ts in the diff (only the type `SelectOptionsOf`); kernel/package.json `exports`. TS2305 as under RD9.
- **End:** Fix in the draft: `architecture.md:89` loses "and the relations" in commit 7, whichever way Decision 1 goes.

### RD11 — difference-ends-in-rule-or-code (strict): the open item is written 'naming each rule and each place'

- **Where:** Shape, 'Lines to add to `Later`', both lines
- **What:** Neither line names the rule it departs from. The parameter group's comment is a case of comment-says-why (finding runtime-4). `LlmPriceColumns` and `LlmUsageColumns` are a case of minimal-inside-each-unit, the rule the Shape itself cites for removing the other two. Each line names its place and way out, so neither difference is set aside.
- **Harm:** The next step that searches the open work by rule id does not find them.
- **Fix proposed:** Add the rule id to each line.
- **Shown or claimed:** shown; low
- **Refuter:** holds. Neither proposed `Later` line names its rule, which difference-ends-in-rule-or-code asks of an open item. The lab's other lines mostly do. Two words each: `comment-says-why`, `minimal-inside-each-unit`. Shown by: Read: the Shape, 'Lines to add to `Later`'; the lab.md `Later` section, whose items cite rule ids; rules-for-rules.md.
- **End:** Fix: each line the Shape proposes for `Later` names its rule (`comment-says-why`, `minimal-inside-each-unit`).

## Design

### D1 — one-source-per-fact (strict); minimal-inside-each-unit (form: the plainest body)

- **Where:** /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l9/kernel-runtime-shape-v1.diff: runtime/app.stack.ts (AppsDev), runtime/common/app-process.ts (buildCommand)
- **What:** `AppProcess.buildCommand(app, { inspectorPort })` takes the app and its port as two free values, so the pairing the step wants held (api with `apiInspector`, workers with `workersInspector`) is still written by hand in the stack. The new test writes its own pairing in `processes` and never sees the stack's.
- **Harm:** I swapped the two ports in runtime/app.stack.ts. The type check passed and `vitest run --project unit runtime` gave 12 passed of 12. `make app-start` would then give the api the workers' inspector port while `make api-dev` keeps the right one, which is the divergence rows 5 and 6 exist to catch.
- **Fix proposed:** Narrow the interface: let the function pick the port. `buildCommand = (app: 'api' | 'workers', ports: Pick<ReturnType<typeof AppEnvResource.buildPorts>, 'apiInspector' | 'workersInspector'>)`, reading ``ports[`${app}Inspector`]``. The stack calls `AppProcess.buildCommand('api', ports)`. The test's first table then needs only the app's name, and the pairing is tested. This falls away if D3 is taken.
- **Shown or claimed:** shown; Strong
- **Refuter:** holds. The stack still pairs each app with its port by hand, and no check sees a swap. The proposed interface type-checks and removes the pairing from the stack. The last sentence of the fix is wrong: it does not fall away with D3. Under D3 the stack would still write `INSPECT_PORT` from `ports.apiInspector` or `ports.workersInspector` by hand, with the same unseen swap. Shown by: Shown: ports swapped in runtime/app.stack.ts, `make typecheck` clean and 12 of 12 runtime cases pass. D1's signature built: typecheck clean, 12 of 12.
- **End:** Fix in the draft: `AppProcess.buildCommand(app, ports)` picks the port itself from the ports `AppEnvResource.buildPorts` returns, the stack passing `ports` whole, and the case's table needs the app's name alone; seen red with the pairing swapped. It is a change of a drawn signature inside the plan, with nothing for the owner to weigh: without it the step's own claim, the pairing held, is false (12 of 12 green with the ports swapped).

### D2 — L5 report.md, Unit 3, Build notes: "runtime-2's test must tie each offset to its own make target"; one-source-

- **Where:** /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l9/kernel-runtime-shape-v1.diff: runtime/__tests__/common/app-process.test.ts, describe('Makefile'); Shape row 6 and its Examples row
- **What:** Row 6 says each port is "compared with its own make target". The test looks for one recipe line anywhere in the Makefile, so it ties the offset to the folder `apps/<app>`, not to the target. It also holds the line's exact spelling.
- **Harm:** Runs in my copy. With the names `api-dev` and `workers-dev` swapped over their recipes, 4 passed of 4: a real divergence stays green. With `$((base+2))` written without spaces, or `@` put before `cd`, the case turns red though the port is right. An offset changed to 4 does turn it red.
- **Fix proposed:** Ask make instead of reading its text. `make -n <app>-dev TREE_PORT_BASE=3000` prints the recipe expanded, and `sh -c` of that line, with `bun run dev` replaced by an echo of `$PWD $INSPECT_PORT`, gives the folder and the port the target really uses. I wrote it as two rows: green on the base, on the no-spaces edit and on the `@` edit; red on the swapped targets and on `+ 4`. Cost: each row starts make and a shell.
- **Shown or claimed:** shown; Strong
- **Refuter:** holds in part. The finding is RC1's and holds. The proposed fix breaks as written: with GNU Make 4, a `make -n` started under `make test-unit`, which is how CI runs it, also prints `make[1]: Entering directory …` and `Leaving directory …`, so handing the output to `sh -c` runs those lines as commands. macOS's Make 3.81 prints none, so the author's run was green. It needs `--no-print-directory`. RC1's regex avoids a child make and a shell. Shown by: Shown: runs under RC1. In a throwaway container, GNU Make 4.4.1 with `MAKELEVEL=1 make -n api-dev TREE_PORT_BASE=3000` prints the two directory lines; with `--no-print-directory` only the recipe. On macOS 3.81 with MAKELEVEL=1, only the recipe. Read: .github/workflows/ci.yml, `make ${{ matrix.gate }}` on test-unit.
- **End:** One edit with RC1, RC1's form.

### D3 — one-source-per-fact (strict: a comparing test is for "a reader that cannot import the source at all"); L5 runt

- **Where:** /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l9/kernel-runtime-shape-v1.diff: runtime/common/app-process.ts, runtime/app.stack.ts:80-92; apps/api/package.json and apps/workers/package.json, `dev`
- **What:** A derivation looks reachable, so the class, its file and the two `dev` rows may not be needed: the stack can run the script itself, `command: 'bun run dev'`, with `INSPECT_PORT` added to `env`. L5 set this option aside only because a stop and a save through the extra process were "not checked", and the Shape takes option A without returning to it.
- **Harm:** As drawn, the command stays written twice and is compared by words alone. A second flag such as `--hot` in the script, or the entry moved before the flags (`bun api.main.ts --env-file=…`, where the flags then reach the script and not Bun), leaves 4 passed of 4. A harmless edit turns it red: `--env-file ../../.env` for `--env-file=../../.env`, or another default port in `${INSPECT_PORT:-0}`.
- **Fix proposed:** Put option B to the owner with what I ran on a stand-in script of the same words: the inspector listened on the given port and path; a value set by the parent won over the same key in `.alchemy/app.env`; a missing `.alchemy/app.env` stopped nothing; a SIGTERM to the process group, or to the leader alone, left no process. Alchemy kills the process group (repos/alchemy/packages/alchemy/src/Command/Dev.ts:167-176). Not run: `alchemy dev` itself, a save under it, Ctrl+C, a crash's exit code. If option A stays, take D1 and say in the Shape why B was refused.
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds in part. True: the word comparison misses real changes and goes red on harmless ones, and `bun run dev` behaves on a stand-in as described. Not shown: that option B is ready. The accepted unit takes option A (l5/report.md:101), and L5 marks B as a change of behaviour: one more process, and the process also loads `.alchemy/app.env`. The stack edit was not built, nor run under `alchemy dev`. B does not remove D1's hand pairing. So it is an option to name to the owner, not a defect of the draft. Shown by: Shown: script mutants `--hot` added, entry moved first, the two env files swapped: 4 passed of 4 each; `--env-file ../../.env` and another default port: 1 failed each. Stand-in: the parent's value won, the inspector stayed on its port and path after a save, a rewrite of app.env restarted nothing, SIGTERM to the group left no process, a missing app.env gave exit 0. Read: l5/runtime.md runtime-3.
- **End:** A `Later` line, and one sentence in the Shape on why option B of runtime-3 is not drawn: the stack running `bun run dev` itself is one process more and loads `.alchemy/app.env`, the accepted unit takes option A (`research/l5/report.md`), and B was run on a stand-in alone, never under `alchemy dev`. It would not end D1's pairing.

### D4 — choice-over-a-closed-set-is-total (form clause, the proposed detail); difference-ends-in-rule-or-code

- **Where:** /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l9/rule-choices-v1.diff; Shape, question 1 (b)
- **What:** The proposed detail allows a row that is a function only "where the code that picks the row calls or runs it at once". One of the eight places it is meant to settle does not do that: in runtime/app.stack.ts the body picks `buildDatabaseOutput` by `CurrentStage.pick(databaseOutputByKind)`, then declares `Resources`, runs the apps, and calls it only in the returned object.
- **Harm:** After the edit a reviewer reading the text can still raise `databaseOutputByKind`, so the question is not ended for `runtime/`. The other places fit: `stateByKind`, `shapeByKind`, `appsByShape`, `webByKind`, scripts/stage/stage.service.ts:90, `refusalByKind` and apps/web/vite.config.ts:80 call or run the row in the same or the next statement.
- **Fix proposed:** Either say "where the flow that picks the row calls or runs it itself, never handing it on", or keep the text and move the one pick in app.stack.ts down to its use. With that, I would take end (b): see D5.
- **Shown or claimed:** shown; Strong
- **Refuter:** holds. Same finding as RD2. Its wording 'never handing it on' trips on `CurrentStage.pick`, which does hand the row to its caller. Say that nothing runs while the table is built and that the flow that asks for the row runs it. The recommendation of (b) stands only with RD1's second edit. Shown by: Read and run as under RD2; the other seven places call or run the row in the same or the next statement.
- **End:** One rewrite with RD1; the refuter's wording, not "never handing it on", which `CurrentStage.pick` would trip.

### D5 — claim-only-what-was-seen

- **Where:** Shape, question 1 (a), "Cost: `APP_MODE` is then read after the resources are declared"; /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l9/option-a-matches.diff
- **What:** The cost named for option (a) is true as a reading order but changes nothing a user or operator sees, so the owner would weigh a cost that is not one. A deploy builds the whole program before it plans (`buildStack`, then `Plan.make`), so a bad `APP_MODE` fails before anything is applied in both ends. A destroy never runs the program (`buildWithoutProgram`): repos/alchemy/packages/alchemy/src/Alchemist/Operations.ts:269-289.
- **Harm:** The real costs are missing from the question. I built (a) over the main diff: type check, lint and format pass, 12 runtime unit cases pass, 3 files, +47 -45. It adds a second selector beside `pick` (`CurrentStage.kind`), and it splits the one flat list of four shapes into two nested choices, with `AppsLambda` named in both. A new `AppMode` still fails the type check in both ends, so (a) catches nothing more.
- **Fix proposed:** Replace the cost line with: "no change to a plan or a destroy; one flat table of four shapes becomes two nested matches, and `CurrentStage` gets a second reader". I would take (b) with D4's wording: the strict half already holds, and `CurrentStage.kind` has no use without (a).
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds. The cost the Shape names for (a) changes nothing a user or operator sees: the program is built before the plan, and a destroy never runs it. (a) catches no more than the tables do. One proposed cost is weak: `AppsLambda` is named twice in today's flat table too. Merge with RC6, so (a)'s cost reads: a second reader in `CurrentStage`, nested choices, two docs. Shown by: Read: repos/alchemy/packages/alchemy/src/Alchemist/Operations.ts `buildStack`, `buildWithoutProgram` and `plan`. Shown: a fourth `AppMode` fails the type check in runtime/app.stack.ts both with the tables (TS2741) and with (a) (TS2345).
- **End:** One edit with RC6.

### D6 — L5 Unit 3, "stale docs"; the harm is a doc the step itself makes false

- **Where:** docs/knowledge/architecture.md:332 (line of the built stack with L9), against row 13 of the Shape
- **What:** The row on tables says "a table with the values its checks declare and its `<Name>Columns`" and gives `kernel/data/chat/chat.table.ts` and `chats` as its example. Row 13 removes `ChatColumns` from that very file and `CredentialColumns` from `user.table.ts`. The diff edits other rows of the same table and not this one. L6's docs diff (research/l6/user-identity-commit2-docs-v4.diff:159) rewords the row and keeps the claim.
- **Harm:** A reader who opens the example file finds no `<Name>Columns` there and may add one back as the documented form. The Shape's own check (`git grep … ChatColumns …`) cannot see it, as the doc writes the pattern and not the name.
- **Fix proposed:** In commit 9, change the row to "and, where a read nests its row, its `<Name>Columns`" (docs/knowledge/database.md:18 already says it so), and name `kernel/data/chat/run.table.ts` with `runs` as the example. Redraw it after L6's docs diff, which touches the same line.
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds. Same finding as RD5. L6's docs diff now has a v5, whose line 159 keeps the same claim and the same example, so the edit must be redrawn over that one, not v4. Shown by: Read: research/l6/user-identity-commit2-docs-v5.diff:159; database.md:17-19.
- **End:** One edit with RD5.

### D7 — claim-only-what-was-seen; L5 report.md, Unit 3, Build notes ("kernel-15 still needs an e2e run and a Lambda bu

- **Where:** Shape, Unverified: "Alchemy's own Lambda bundle was not built. A `Bun.build` …"; row 15
- **What:** `Bun.build` is a weak stand-in. Alchemy bundles a Lambda with rolldown: `platform: 'node'`, Node conditions, `@aws-sdk/*` external, a generated entry that imports `@alchemy.run/aws/Bootstrap/Lambda` (repos/alchemy/packages/aws/src/Lambda/FunctionBundle.ts, `resolveBundlePlan`). It can pick other files of a package than Bun does.
- **Harm:** The one risk of row 15 is that the smaller manifest changes which copy of a package a Lambda resolves. The Shape's evidence does not answer that for the bundler that ships.
- **Fix proposed:** Use this evidence instead; I ran it. rolldown 1.2.16 from the install, with those options and the bootstrap entry, on two fresh installs (stack and L9): the api's bundle has 902 modules before and after, differing only by `api-deadline.ts` in and `resource-name.ts` out; the workers' 842 and 841, differing only by `resource-name.ts`. The unresolved optional imports are the same in both. `kernel`, `packages` and `runtime` link the same `@alchemy.run/aws` copy after the change. Still open for the build: that such a bundle starts in floci, which `MODE=stack` or the e2e run shows.
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds. The Shape's `Bun.build` is weaker evidence than a rolldown build with Alchemy's options, and the rolldown result repeats. The script is still a stand-in: it leaves out Alchemy's own plugins and minifying. A Lambda started from the bundle stays unshown. Shown by: Shown: rolldown 1.2.16 on two fresh installs. api 902 modules before and after, `api-deadline.ts` in and `resource-name.ts` out; workers 842 and 841, `resource-name.ts` out; the unresolved imports are the same. `kernel`, `packages` and `runtime` link one `@alchemy.run/aws` copy. Read: FunctionBundle.ts `resolveBundlePlan`.
- **End:** Fix in the draft: under Unverified the `Bun.build` sentence gives place to the review's rolldown build with Alchemy's options (the api's bundle 902 modules before and after, the workers' 842 and 841, differing by the files the step adds and removes), named as the review's run and still a stand-in; a Lambda started from the bundle stays unshown.

### D8 — choice-over-a-closed-set-is-total

- **Where:** kernel/llm/llm-call.ts:46-68 (row 1)
- **What:** No change needed; the answer to the question asked. The drawn `Match.valueTags` is total and keeps today's behaviour. `AiError.reason` is the reason itself, one level deep, and only `NetworkError` holds a second closed set, `reason`, of three literals (repos/effect/packages/effect/src/ai/AiError.ts:98-107, :1552-1571).
- **Harm:** None found. An arm removed fails the type check (TS2345 at llm-call.ts:47). Old and new forms answer alike for 21 of 21 (18 reasons and `NetworkError` in its three forms). With `InvalidOutputError: () => true` the 206 unit cases of `kernel/llm` and the chat still pass, as decision 2 says.
- **Fix proposed:** Keep it. The one shorter total form is a grouped `Match.tag('AuthenticationError', …, () => false)` beside the `NetworkError` arm, ended by `Match.exhaustive`: it compiles, and a missing tag fails there too (TS2345). It saves lines, not concepts, and the four other matches by tag in the code use `valueTags`. A table keyed by `_tag` cannot read `NetworkError`'s field.
- **Shown or claimed:** shown; Speculative
- **Refuter:** holds. No change needed. The match is total over the 19 reasons and today's behaviour is kept. Shown by: Read: AiError.ts union of 19 and `NetworkError.reason` of three literals. Shown: an arm removed gives TS2345 at kernel/llm/llm-call.ts:47; `InvalidOutputError: () => true` leaves 206 of 206 passing; `TransportError: false` fails 2. The 21-of-21 comparison was not rerun.
- **End:** No change.

### D9 — one-source-per-fact; module-publishes-a-small-surface; minimal-inside-each-unit

- **Where:** runtime/templates/aurora-database.template.ts:21-33 (row 3); runtime/apps/api-deadline.ts (row 4); kernel/data/index.ts, kernel/data/file/index.ts, kernel/data/chat/chat.table.ts (rows 11 and 13)
- **What:** No change needed; the answers to the questions asked. (1) The secret: the new text equals the old schema's and `JSON.stringify({ password, username })` for four passwords (plain, quotes and a backslash, a newline, non-ASCII with U+2028). Its one reader takes `JSON.parse(...).username` and `.password` (repos/alchemy/packages/aws/src/RDS/ConnectHttp.ts:216-243), so order would not matter. The gain is one declaration and no copy of fields by hand. (2) `apiDeadline` earns its own file from both sides: the api's Lambda may not import `web.app.ts`, and the stack loads `web.app.ts` statically, so it may not import `api.app.ts` (runtime/CLAUDE.md). (3) The entries: no file outside the kernel reads `relations`, `FileObject`, `ChatColumns` or `CredentialColumns`, in the stack or in the drawn diffs of L6, L8 and L10. (4) `ChatContext` typed the column by `$type<ChatContext>()` before and still does; chat decodes with its own schema.
- **Harm:** None found. The whole tree type-checks with 571 unit cases, and with L10's draft on top it type-checks with 580.
- **Fix proposed:** Keep them. In the Shape, give the second reason for `api-deadline.ts` too, as it is the one that stops a later fold into `api.app.ts`.
- **Shown or claimed:** shown; Speculative
- **Refuter:** holds. No change needed. The secret's text is unchanged, the own file for the deadline is justified from both sides, and nothing outside the kernel reads the names that leave the entries. The new file is missing from one doc row (see `missed`). Shown by: Shown: new text equals old and equals `JSON.stringify` for 4 passwords of 4. `git grep` finds `FileObject` and `relations` only in kernel files. Read: runtime/CLAUDE.md on the barrel and the stack's static graph; ConnectHttp.ts parses by key.
- **End:** No change to the code. The Shape gives the second reason for `api-deadline.ts` (the stack loads `web.app.ts` statically, so it may not import `api.app.ts`), and the file joins the static graph's row of `architecture.md` (the refuter's third added item).

### D10 — claim-only-what-was-seen

- **Where:** Shape, decisions 4 and 5
- **What:** No change needed; both are stated truly. Decision 4: at floci's tag `2.4.0-alchemy.6` a cluster's image comes from `imageForEngine(engine, engineVersion)`, which turns the default `postgres:16-alpine` (EmulatorConfig.java:2048) and `18` into `postgres:18-alpine` (RdsService.java:9122-9132, :9221-9254), and Alchemy's `RDS.Aurora` passes `engineVersion` to the cluster and to the writer whatever the parameter group is. An operator's own default image, if set in floci, would win over the version; the pinned setup was not searched for one. Decision 5: with the mapped key made optional, the type check of the stack fails only in kernel/data/__tests__/data-where.test.ts:54, and after L9 nowhere.
- **Harm:** None. The image choice is read, not run, as the Shape says.
- **Fix proposed:** Keep both, and keep the `Later` line that names the run settling decision 4.
- **Shown or claimed:** shown; Speculative
- **Refuter:** holds. Both decisions are stated truly. The gap it leaves open closes: the pinned floci's RDS image override is commented out, and the shared container sets no variable for it. (An active `default-postgres-image` further down application.yml belongs to MWAA, not RDS.) A cluster container now running is on Postgres 18, but it was declared with the parameter group, so that does not settle the `Later` run. Shown by: Read: RdsService.java:9122-9132, :9221-9254; EmulatorConfig.java:2066-2068; application.yml:651-653 at tag 2.4.0-alchemy.6. Shown: `docker inspect` of alchemy-floci by variable name only; the cluster's image is `postgres:18-alpine`. Decision 5 as under RC2.
- **End:** No change. The refuter closes the gap: the pinned floci's image override for RDS is commented out. The `Later` line on the parameter group stays.

### D11 — one-change-per-commit (each commit green)

- **Where:** Where L9 meets L10: docs/knowledge/architecture.md, docs/knowledge/roadmap.md
- **What:** The Shape says nothing of L10, which was drawn beside it. The two diffs share exactly these two files. L10 renames `pollProcess` to `pollQueues` in `apps/workers/` and in the docs; no `runtime/apps/*.app.ts` names it, and L8's diff edits no file of `runtime/`, `kernel/` or `apps/`.
- **Harm:** None today: L10's draft applies over L9 (type check passes, 580 unit cases), and L9's diff applies over L10's. The order matters only if question 1 ends in (a): apps/web/vite.config.ts then becomes a row of L10, as its draft says, and the two places in `scripts/` have no step.
- **Fix proposed:** Add one line to the Shape: "L10 shares architecture.md and roadmap.md alone; either order applies", and under question 1 (a) name the step that takes scripts/stage/stage.service.ts:90 and stage.model.ts, since L7 is already settled.
- **Shown or claimed:** shown; Speculative
- **Refuter:** holds. L9 and L10 share only architecture.md and roadmap.md, and either order applies. One line in the Shape is enough. Shown by: Shown: `comm` of the two diffs' file lists gives those two. L10 over L9: typecheck clean, 580 unit cases passed. L9 over L10: `git apply --check` passes.
- **End:** Fix in the draft: one line, that L10 shares `architecture.md` and `roadmap.md` alone and either order applies; under option (a) of question 1 the Shape names where the two places of `scripts/` and the one of `apps/web/` would go (a round of their own after L7 and L10).

## What the refuter added

- Row 9's new workaround marker states a false fact, in the code and in the roadmap (library-facts-from-the-pinned-version, strict). Places: runtime/common/app-env.ts:123-125 ('cuts a secret's text out of any word … so a short or common one garbles their logs') and the new row at docs/knowledge/roadmap.md:490 ('out of any word that holds it'). At the pin a secret under 4 characters is already matched as a whole word alone (alchemy beta.88, src/Util/Redaction.ts, `SHORT_SECRET_LENGTH = 4`; the installed file is the same as the vendored one). Shown by a run of `makeCommandRedactor`: `key`, `x` and `tes` leave 'monkey', 'extra' and 'latest' whole, while `test` turns 'the latest contest' into 'the la[REDACTED] con[REDACTED]'. The Shape probed `test` only. Fix: say 'a common word of four letters or more' in both, and point the roadmap at src/Util/Redaction.ts as well.
  - **End:** Fix in the draft with RC4 (`library-facts-from-the-pinned-version`): the note and the roadmap's row say "a common word of four letters or more", and the row points at `src/Util/Redaction.ts`.
- Row 13 makes docs/knowledge/database.md:144-145 false, and the diff does not edit it (one-change-per-commit, docs with the change). The line says a `jsonb` column's shape is 'declared as a schema beside the table'. After row 13 the shape of `chats.context`, `ChatContext` in kernel/data/chat/chat.table.ts:12, is an interface. L6's docs v5 (lines 291-293) keeps the sentence. Shown by reading both. Fix in commit 9: 'declared beside the table, as a schema where the row's columns schema reads it'.
  - **End:** Fix in the draft, commit 9: `database.md:144-145` says "declared beside the table, as a schema where the row's columns schema reads it". L6's docs diff keeps the old sentence, so its rebuild takes this text.
- Row 4 adds a file to the stack's static graph that docs/knowledge/architecture.md:103 does not list. The row names `runtime/common/` and `runtime/apps/web.app.ts`, and the next row the two Lambdas' files. `runtime/apps/api-deadline.ts`, which web.app.ts:12 and api.app.ts:12 import, is in neither, so its import rules are stated nowhere. Shown by reading. Fix in commit 2: add the file to the static graph's row. RD6's move would need the same for app-process.ts.
  - **End:** Fix in the draft, commit 2, with D9.
- docs/knowledge/aws.md:7 describes `runtime/` as holding 'the naming rule with the dead-letter suffix'. That unit was `ResourceName`, which row 7 folds away; the suffix is now a literal in the queue's template. Low, by reading. Cut the words in commit 4.
  - **End:** Fix in the draft, commit 4: `aws.md:7` loses "the naming rule with the dead-letter suffix".
- How the fixes combine. RC1 and D2 are one finding: take RC1's regex, or D2's with `--no-print-directory`. RC3 and RD6 are one finding with opposite fixes. RD5 and D6 are one. RD2 and D4 are one, and with RD1, RD3 and RD4 they make a single rewrite of the rule detail plus one edit of effect/modules.md. RC6 and D5 both correct option (a)'s cost. D1 is needed whether or not D3 is taken.
  - **End:** Taken as the ends above read: RC1 with D2; RC3 with RD6; RD5 with D6; RD1 to RD4 with D4; RC6 with D5; D1 whether or not D3 is ever taken.
- L4's eighth revision is now in the folder (usage-shape-v8.diff, usage-instructions-v8.diff). I built the chain with v8 in place of v7, without option B: L9's diff applies whole. What breaks there is L7's: three hunks of scripts-shape-v2.diff are refused (roadmap.md:913, tooling.md:102, scripts/llm-price/refresh-llm-price.command.ts:5), and the type check then fails only in that scripts file (`readAppEnv`), with 570 of 571 unit cases passing.
  - **End:** Kept for the order of the rebuilds: L9's diff applies whole over L4's eighth revision; L7's three refused hunks there are L7's to rebuild, as L4's note says.
- What nobody ran: `alchemy dev`, a plan or a deploy before and after the change (so the unchanged logical id `<queue>-dlq`, the unchanged secret and the two dev commands are by reading); `make test-e2e`, so e2e.test-setup.ts's new import is only type-checked; file.repository.e2e.ts after `client-s3` moved; a Lambda started from the smaller manifest; the edge's 60 s on CloudFront; floci with `parameterGroup` removed; option B of D3 under Alchemy.
  - **End:** Stays under Unverified in the Shape.
- What I did not judge, file by file. rule-scopes-v1.diff: I only confirmed that it applies and that `make review-rules` then lists neither file for app.stack.ts, llm-call.ts and llm-usage-meter.ts, and still lists one for file.repository.ts; I did not check each principle's Subject against the folders. kernel/data/__e2e__/file/file.repository.e2e.ts and runtime/__tests__/testing/e2e/e2e.test-setup.ts: type-checked only. bun.lock: through the frozen install only. kernel/config/app-env.ts, kernel/config/config-stage.ts, kernel/data/database.client.ts, runtime/app.e2e.stack.ts, runtime/common/project-name.ts: read, type-checked and covered by the unit run, with no finding of my own. In run.table.e2e.ts the new `runs_failure_check` row passes on my Postgres; I did not repeat the weakened check that turns it red.
  - **End:** No change. `rule-scopes-v1.diff` was judged by the Rules pass over the docs, with no finding.

## The tags of the `Decisions:` and `Assumed:` lines (Rules pass over the code)

- **Decision 1: the No-go on CLAUDE.md lines, lifted for one clause** — `open`. Only the owner can lift it. The Intent says "No edit of a rule or a `CLAUDE.md` line before the code is accepted" (lab.md:25). The draft names the line it bends and asks, as two-rules-pull-apart step 1 needs. The fact behind it holds: importing `relations` or `migrationsFolder` from `/data` gives TS2305 (probe run).
- **Decision 2: a cut answer keeps today's behaviour, and no case is added** — `decided`. Owner's answer 12: "the choice is made total and today's behaviour kept; billing stays the roadmap's." behaviour-lands-with-its-failing-test: a change of structure "that alters no behaviour owes no new test". I rebuilt the probe: 21 of 21 answers equal, `true` for TransportError alone. The claim that no case fixes it holds: with `InvalidOutputError` turned to `true`, all 304 unit cases of kernel and application pass. The same is so for `UnknownError`, `InvalidResponseError` and `EncodeError`, which the Shape does not say. Deleting an arm gives TS2345 at llm-call.ts:47; deleting an inner row gives TS2339 at :57.
- **Decision 3: no case of a kind never deferred** — `decided`. deployed-name-renamed-by-migration, Applicability: it binds "once an environment that must keep what it holds … has deployed the name. Before that … it is a plain rename". The secret's text is identical for 8 passwords by 2 user names (quotes, backslash, newline, non-ASCII, empty). `String(secret)` prints `<redacted>`, and a failed encode's error holds no password.
- **Decision 4: no workaround marker on the parameter group's comment, and a Later line** — `decided`. difference-ends-in-rule-or-code: "Until its end is made, the difference is an item of the open work". claim-only-what-was-seen: the floci fact is marked read, not run. I did not re-read floci's source.
- **Decision 5: kernel-8's reason is out of date, and the case still goes** — `decided`. Intent, No-gos: "No tests of types alone" (lab.md:25). test-checks-a-requirement: "a case of compile-time type assertions alone checks the type checker". What the removal leaves behind is RC2.
- **Decision 6: first of its kind, none** — `decided`. one-concept-one-form asks each new unit for its neighbour or the search that found none. Each new unit in the rows (4, 5, 6) names one.
- **Assumed: where the 60 seconds sit, `runtime/apps/`** — `open`. No line settles the folder; it needs the owner's taste. operations-grouped-by-meaning settles only that a value another file reads is a top-level constant of the file that declares it, and name-carries-its-role the file's name. The roadmap's `runtime/common/` binds no agent. The reason given is contradicted by row 5 (RC3).
- **Assumed: every word of the two `dev` commands is compared, the port aside** — `decided`. one-source-per-fact: a copy its reader cannot import "is compared with its source by a test (the same values accepted and refused)". Run: `--watch`, the entry, the inspector's path, the root `.env` and `--inspect` each changed in one script turned that app's case red. An extra word in the script (`--hot`) stays green, as the Shape chose.
- **Assumed: the file left with `projectName` alone becomes `project-name.ts`** — `decided`. name-carries-its-role (form): a file no suffix fits is `<part>-<what>` "or the kebab form of the one name it exports"; `resource-name.ts` would be neither. A search finds no reader of the old name left in code, docs/knowledge, rules, Makefile or CI.
- **Assumed: `ChatColumns` and `CredentialColumns` removed; `LlmPriceColumns` and `LlmUsageColumns` left to a Later line** — `decided`. minimal-inside-each-unit: dead code is what "no production path, caller of the API or operator reads" and "goes with its tests and doubles, without a proposal". In the stack the two llm schemas are read by llm-price.table.e2e.ts:7 and llm-usage.table.e2e.ts:9 alone, as the draft says. Leaving them is recorded as open work, as difference-ends-in-rule-or-code asks.
- **Assumed: the numbers printed in README.md and docs/knowledge/tooling.md stay uncompared** — `open`. It needs a view on cost. one-source-per-fact loads on `.ts` files and speaks of a place "wherever a literal or a formula is written"; no line says whether prose for people is such a place. test-checks-a-requirement leans to the draft's side: no case restates wording.

The main session's reading of the tags: the two lines tagged `open` (where the 60 seconds
sit; the numbers printed in `README.md` and `tooling.md` left uncompared) join Decision 1
among what the owner reads, each with its pick, and the rest are counted as `decided`.
One line the Rules pass over the code reports outside its findings, as it is an
instruction file under the No-go: `.claude/skills/review-brief/example.md:50-51` names an
invented `shipment.entity.e2e.ts`, a form no suite has after row 14. It is a `Later`
line, a skill's edit being the owner's word.

## What each pass did not judge

**Rules, the code and tests**

- Checked with no finding, row 1: the inner table over NetworkError's reason meets choice-over-a-closed-set-is-total (an object literal indexed at once by the union, refused by tsc when a row is missing), and `Match.valueTags` is the form effect-module-for-the-shape names for a `_tag` union.
- Checked with no finding, row 11: in runtime/, `relations`, `migrationsFolder` and `FileObject` from `/data` give TS2305, and no import of them outside the kernel is left on `/data`.
- Checked with no finding, row 15: in kernel/, `type-fest`, `@effect-aws/client-sqs` and `@effect/platform-bun` give TS2307 after the change. The one import of `@effect-aws/client-s3` is kernel/data/__e2e__/file/file.repository.e2e.ts:1. The manifest uses the named catalog, and `bun install --frozen-lockfile` passes.
- Checked with no finding, removed cases: a `delete` that does nothing turns `removes the file on a destroy` red; `runs_failure_check` weakened to one direction turns only the new row red; each cascade dropped turns its own case red. With the diff applied, 100 integration cases pass on my own Postgres 18 (chat, llm and user of the kernel, and application), and 571 unit cases, lint, format and typecheck pass.
- Rules: I listed them with `make review-rules PATHS=…` and read those that bind a changed line. Findings came from choices.md (through question 1), simplicity.md, comments.md, tests/effect.md, tests/cases.md, tests/levels.md and commit-scope.md. business-rules, records, services, writes, module-flows, flows, deliveries, data/models and data/repositories: none; no changed line is their Subject. tests/checks.md: satisfied by the probes above for the kernel's manifest and entries.
- kernel/data/__e2e__/file/file.repository.e2e.ts: talks to S3, only type-checked, not run.
- runtime/__tests__/testing/e2e/e2e.test-setup.ts: its new import is type-checked, not run, as it deploys to the shared floci. `make test-e2e`, `make app-start` and the Lambda bundle were not run.
- bun.lock: read only through the frozen install.
- docs/knowledge/architecture.md, roadmap.md, tooling.md, claude-line-v1.diff, rule-choices-v1.diff and rule-scopes-v1.diff: outside my part, except where a code finding touches them (RC3, RC6). I did not judge the wording of the two rule edits.
- docs/knowledge/tooling.md in my stack lacks the one refused hunk of l7/scripts-shape-v2.diff, as the task says.
- That CloudFront waits 60 s, that Alchemy cuts the handler at 60, and floci's choice of its Postgres image: not re-checked. I read at the pin only that Alchemy types the cluster's `endpoint` and `port` `| undefined` (repos/alchemy/packages/aws/src/RDS/DBCluster.ts:248, :256) and that the Router's default read timeout is 20 seconds (src/Website/Router.ts:279).
- .claude/skills/review-brief/example.md:50-51 names an invented `shipment.entity.e2e.ts`, a form no suite has after row 14. It is an instruction file under the No-go, so I report it here and not as a finding.

**Rules, the docs and the instruction lines**

- Code bodies, tests and form of kernel/ and runtime/ in kernel-runtime-shape-v1.diff: read only to check the docs and the Shape's statements; they belong to the other passes.
- floci's choice of Postgres image (Decision 4: RdsService.java at 2.4.0-alchemy.6): floci is not vendored and I did not open its source, so the claim stays unverified by me.
- The Shape's break probes, except one: with `InvalidOutputError: () => true` the 206 unit cases of kernel/llm and the chat still pass, as Decision 2 says. The 21-of-21 probe, the secret's JSON over 4 passwords, the redactor run and the Bun.build comparison were not rerun.
- Per-commit greenness and unit counts of commits 1 to 10, and the check results claimed for option (a): not rerun. At the end of the range `make typecheck` exits clean and the unit project gives 571 passed, on a stack that includes L4's seventh revision and option B. No integration case was run.
- option-a-matches.diff: judged only for size. `git apply --numstat` gives 47 added, 45 removed, 3 files, as the Shape says.
- Checked with no finding, size and counts: the size table matches `git diff --numstat` (22 files 118/100, 8 files 95/28, 3 files 11/16, 2 files 3/9; 35 files). My own search finds the same eight tables of functions or effects at the lines given: runtime/ 5, scripts/ 2, apps/web/ 1, kernel/ 0. WORKAROUND markers in runtime/ go from 10 to 12. The visible-check grep prints nothing.
- Checked with no finding, rule-scopes-v1.diff: five globs go and one narrows. With it `make review-rules` lists neither file for kernel/llm/llm-call.ts, packages/db/db-filter.ts and runtime/app.stack.ts, and lists arguments.md for kernel/data/file/file.repository.ts. `make doc-lint` gives the same two errors with and without it, at architecture.md:332-333 in my stack (the Shape's 330-331, before L4's option B).
- Rule by rule for the scopes: argument-shapes-derive-from-the-model can be broken in kernel/ by FileRepository's types; packages/ and runtime/ declare no module service or repository. kernel/llm/llm-usage-meter.ts declares the shape a module's service takes, but generic over the owner, so I count it as no case. sync-call-or-event and cross-module-flow-is-one-use-case: no file of kernel/, packages/ or runtime/ holds a module's flow. From the Subjects of the other principles files I found none wrongly kept; I did not read each of their Requirements whole.
- claude-line-v1.diff: application/CLAUDE.md stays at 113 lines, within 120.
- docs/knowledge lines left false by L6 or by the refused L7 hunk (the user module's entity and repository paths, tooling.md): known to the brief and not part of this range. README.md is not touched by the diff, and I found no line of it made false.

**Design**

- What the draft leaves out of report.md's Unit 3 without saying so: I found only the build note on runtime-2 (D2). runtime-4's line 129, kernel-15's e2e run and the uncompared numbers in README.md and tooling.md are each named in the Shape.
- Question 2 (rule-scopes-v1.diff): left to the Rules pass. From the Subjects I read in arguments.md and module-flows.md (`argument-shapes-derive-from-the-model`, `sync-call-or-event`, `cross-module-flow-is-one-use-case`), each binds a module's units or a flow across modules, and I found no code in packages/ or runtime/ they would bind; I did not search for one file by file.
- kernel/data/__e2e__/chat/chat.table.e2e.ts, message.table.e2e.ts, run.table.e2e.ts and kernel/data/__e2e__/user/user.table.e2e.ts: type-checked only. I started no Postgres, so the new `runs_failure_check` row and the cascade cases against `[]` were not run.
- kernel/data/__e2e__/file/file.repository.e2e.ts and runtime/__tests__/testing/e2e/e2e.test-setup.ts: type-checked only, as they reach S3 or the shared floci.
- runtime/app.e2e.stack.ts, runtime/common/project-name.ts, runtime/templates/sqs-queue.template.ts, kernel/config/app-env.ts, kernel/config/config-stage.ts, kernel/data/database.client.ts, kernel/data/user/user.table.ts, kernel/data/chat/message.table.ts, kernel/data/chat/run.table.ts, kernel/llm/index.ts: read, built and covered by the passing unit suite; no design finding, and their names and docs are the Rules pass's.
- runtime/__tests__/common/app-env.test.ts (row 10): read and run green; the claimed break (a delete that does nothing) was not repeated.
- docs/knowledge/tooling.md and the edited rows of docs/knowledge/architecture.md and roadmap.md: read in the diff; only architecture.md:332 was checked against the code. `make doc-lint` still reports two missing paths in architecture.md, now at lines 332-333 over L4's seventh revision, from L6's docs left out of the stack.
- claude-line-v1.diff (decision 1): the clause and the two names it drops were read; whether to lift the No-go is the owner's.
- The two new workaround markers (row 9): the redactor's behaviour and DBCluster.ts:248/:256 were not re-run by me.
- Nothing was run through alchemy, floci or AWS: the edge's 60 s, a Lambda started from the smaller manifest, and `bun run dev` under `alchemy dev` (D3) stay unshown.
