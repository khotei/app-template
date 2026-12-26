# L4's redrawn Shape (the history of prices), reviewed: Rules, Design, and a refuter

What a workflow of four `reviewer`s returned on 2026-12-24 for
[usage-shape-v5.md](usage-shape-v5.md) and its two diffs (822,805 tokens, 113 tool calls, 11
minutes): a Rules pass over the code and tests (RC, `opus high`), a Rules pass over the
instructions and docs (RD, `opus medium`), a Design pass (D, `opus high`), then a fourth
agent that tried to refute each finding (`opus high`). Under each finding: the refuter's
verdict, and how the main session ended it (`review.md`, step 4). None was refuted. The
Shape is revised by its `shaper` from this file.

## Rules, the code and tests

### RC1 — behaviour-lands-with-its-failing-test

- **Where:** Decision 10, row 8, Tests ("The order between two rows of one millisecond has no case"); application/supporting/usage/__e2e__/infra/data/llm-price.repository.e2e.ts:86
- **What:** The `id` tiebreak of "the newest" is new behaviour with no test. The Shape says a case for it "proved nothing", but a red case exists, over `selectNewest` rather than `getOne`. Two inserts of one model at one TestClock instant, with `id` dropped from `newestFirst`, make `selectNewest` answer the older row. Run on my own postgres:18-alpine over the copy's migrations: as drawn it passes; with `[desc(llmPrices.createdAt)]` alone, five runs of five, `selectNewest` is wrong and `getOne` right. The new index probably hides the missing key from `getOne`, which would explain what the shaper saw.
- **Harm:** Input: Sonnet inserted at 2,000 and then at 2,010 in one millisecond, `id` lost from the order. `selectNewest` then gives 2,000, so the next refresh stores a price that did not change. Usage's 13 e2e cases stayed green under that mutation.
- **Fix proposed:** Add one case to `describe('selectNewest')`: insert `sonnet`, then `dearerSonnet`, with no clock move, and expect the second. UUIDv7s are monotonic within one JS realm, so the verdict is determined. Drop the paragraph in Tests that says no case can show it.
- **Shown or claimed:** shown; strict
- **Refuter:** holds. The id tiebreak has a case that can fail, over selectNewest, and the Shape's sentence that no case can show it is wrong. behaviour-lands-with-its-failing-test (strict) covers it: the order is new behaviour. Two limits: getOne's own tiebreak still has no red case (with created_at alone it stayed right 5 of 5), and the red verdict relies on Postgres sorting a small table rather than walking the index, which it did every time here. The library fact is right: ids are monotonic within one JS realm, and a stalled or reversed clock keeps the last timestamp and raises the counter. Shown by: Own postgres:18-alpine with the copy's migration. As drawn, five tie cases on selectNewest and five on getOne passed (26 of 26 with usage's 13). With newestFirst = [desc(createdAt)], all 5 selectNewest ties failed (`expected 2000 to equal 2010`), all 5 getOne ties passed, and usage's own 13 stayed green. repos/effect/packages/effect/src/internal/uuid.ts, makeV7Monotonic.
- **End:** Fix in the draft: one case of `selectNewest` over two prices of one model stored at one instant, seen red with `id` dropped from the order; the Tests paragraph that says no case can show it goes.

### RC2 — one-source-per-fact; application/CLAUDE.md:105 "orders share the kernel's `EntityOrder`"

- **Where:** Decision 10 "Cost", row 8; application/supporting/usage/infra/data/llm-price.repository.ts:18-19
- **What:** `newestFirst = [desc(createdAt), desc(id)]` is a second definition of `EntityOrder.newestFirst`, as its own doc says. The Shape presents the copy as forced because `EntityOrder` serves relational queries only. It is not forced: the pinned Drizzle exports `relationsOrderToSQL` (repos/drizzle/drizzle-orm/src/relations.ts:2486), the twin of the `relationsFilterToSQL` that `DbFilter.encode` already uses. In a probe, `selectDistinctOn([llmPrices.model]).from(llmPrices).orderBy(llmPrices.model, new SQL(relationsOrderToSQL(llmPrices, EntityOrder.newestFirst)))` renders exactly the statement Decision 10 quotes.
- **Harm:** A change of `EntityOrder.newestFirst` moves chat's "newest" and leaves the prices' behind, with no compile error and no test comparing the two.
- **Fix proposed:** Render the shared order for the core builder in one function beside `DbFilter.encode` in packages/db, over `relationsOrderToSQL(table, order)`, and pass `EntityOrder.newestFirst` to it in both reads. If the owner prefers the copy, Decision 10 should say that a derivation exists and what it costs.
- **Shown or claimed:** shown; strict (the CLAUDE.md line has no Tier)
- **Refuter:** holds. The copy is not forced. relationsOrderToSQL is exported by the pinned Drizzle and renders EntityOrder.newestFirst for the core builder. one-source-per-fact (strict) covers it: the reader can reach the source and no test compares the two. The Shape's `Cost:` line in Decision 10 states the copy without naming the derivation. Shown by: Probe in the copy: selectDistinctOn(...).orderBy(llmPrices.model, new SQL(relationsOrderToSQL(llmPrices, EntityOrder.newestFirst))) printed `order by "llm_prices"."model", "llm_prices"."created_at" desc, "llm_prices"."id" desc`, the statement Decision 10 quotes. `tsc -b application` accepts the call. repos/drizzle/drizzle-orm/src/relations.ts:2486; packages/db/db-filter.ts uses its twin relationsFilterToSQL.
- **End:** Fix in the draft, as a `Decisions:` line the owner can strike: the order is rendered for the core builder from the kernel's `EntityOrder.newestFirst` by one function in `packages/db`, beside `DbFilter.encode`, over Drizzle's `relationsOrderToSQL`. It is a second reach outside `usage` (the lab skill's rail 5), so it is his to read. Struck: the copy stays, and Decision 10 says a derivation exists and what the copy costs.

### RC3 — concurrent-rule-is-a-guard-in-the-write; invariant-held-by-the-database

- **Where:** Decision 11, "So neither rule asks for a guard here"
- **What:** The conclusion is stronger than the two texts (writes.md:62-69, tables.md:39). The first rule asks for "a conditional insert under a unique index" and excepts only "a rule that no single statement can hold, such as a count across records". The second asks for a constraint against "two writers at once" and excepts "a rule no constraint can express". The Shape's own SQL run (not rerun by me) shows a constraint that does express it: unique `(model, previous_id)` with NULLS NOT DISTINCT. The qualifier "over the columns you asked for" is the Shape's, not the rules'. The first rule's other way out, "a single writer needs no guard", is not discussed.
- **Harm:** The owner is told that (a) is what the rules already allow. Read word by word, (b) meets both rules and (a) needs a reading or his explicit word. Accepted silently, the next review raises it again.
- **Fix proposed:** State it neutrally: (b) satisfies both texts; (a) stands on the owner's word. If he picks (a), commit 5's message names both rules and the cost (two equal rows in a row), or each rule gains a detail that a constraint needing a column added only for the guard is not asked for. This does not decide the question for him.
- **Shown or claimed:** claimed; strict
- **Refuter:** holds in part. True: `So neither rule asks for a guard here` is stronger than the texts. A unique index over (model, previous_id), or over (model, version), does express the rule, and the qualifier `over the columns you asked for` is the Shape's own. Not true: that the owner is simply told (a) is already allowed. The next sentence of Decision 11 says in bold that the text can be read the other way because a new column would make the rule expressible, and that this is why it is a question. The single-writer exemption is indeed not discussed; it would not apply, as the command can have two writers. The fix is a rewording. The choice stays the owner's. Shown by: Read principles/writes.md:58-75, data/tables.md:36-40 and Decision 11 (usage-shape-v5.md:95). SQL on my Postgres: unique nulls not distinct (model, previous_id) refused a second first row; unique (model, version) refused the rival's version 2.
- **End:** Fix in the draft: Decision 11 says that a guard meets both rules' texts and that accepting the doubled row stands on the owner's word; if he takes it, commit 5's message names both rules and the cost, as `two-rules-pull-apart` asks of an instruction of his.

### RC4 — claim-only-what-was-seen

- **Where:** Decision 10 option (a), "`created_at` is the "latest" you named"; Decision 9, `updatedAt` goes
- **What:** The owner did not name `created_at`. Part 277 (request.md:2954) says only "select only latest". The one time he named a column, he named the other: part 276, answer 2 (request.md:2936), "Maybe even make insert and take latest by updatedAt, so we have history of prices". The Shape does not quote that sentence or say that it removes the column he named.
- **Harm:** He reads a pick as his own words and may miss that the column he meant to sort by is gone. The result is the same on rows that never change, but he should see that argument rather than a misattribution.
- **Fix proposed:** Quote part 276 in Decisions 9 and 10 and say: on a row that never changes `updatedAt` would always equal `createdAt`, so the read sorts by `created_at` and `updated_at` goes.
- **Shown or claimed:** shown; strict
- **Refuter:** holds in part. True: the only column the owner ever named for `latest` is updatedAt (part 276, answer 2), part 277 names none, and the Shape does not quote that sentence. Not fully true: that the removal is hidden. Decision 9 says openly that `updatedAt` goes, with options, and Counts lists Decisions 9 and 10 as new for him to read. The phrase `created_at is the "latest" you named` can be read as a gloss on his word `latest`. The missing quote is worth adding; no behaviour changes, as the two times would always be equal on a row that never changes. Shown by: request.md:2936 (part 276, answer 2) and part 277; usage-shape-v5.md:70, :76, :99.
- **End:** Fix in the draft: Decisions 9 and 10 quote his sentence of part 276 that names `updatedAt`, and say why the read sorts by `created_at` and the column goes.

### RC5 — repository-question-is-a-where

- **Where:** Row 8, "`selectNewest` takes no where: it is the catalogue's one whole reader, which `repository-question-is-a-where` allows"; llm-price.repository.ts:32,58
- **What:** The exemption (repositories.md:39-43) is written for "a catalogue: one row per currency or per product offered" and for the reader that "compares the catalogue whole". After this change `llm_prices` is no longer one row per model, and `selectNewest` answers a part of it. The Purpose still holds: the table has no user's rows, the database answers whole, and nothing is filtered after the read. By the letter of the parenthesis, though, the exemption no longer covers this table.
- **Harm:** The rule's text reads two ways on this table, so one reviewer passes the method and another refuses it.
- **Fix proposed:** Keep the code. Say in row 8 that the exemption is read by its Purpose, and propose to the owner a detail in the Applicability, such as "or, where a catalogue keeps its history, each product's newest row". Rule edits need his word.
- **Shown or claimed:** claimed; strict (no where matches every row)
- **Refuter:** holds. The Applicability describes a catalogue as `one row per currency or per product offered` and exempts the reader that `compares the catalogue whole`. After the change the table holds many rows per model and selectNewest answers the newest of each. The rest of the clause still fits: no user's rows, one reader, no filter after the read. So the code can stand, but the strict clause reads two ways and difference-ends-in-rule-or-code asks for an end or an open item. The Shape's row 8 says only that the rule allows it. Same finding as D4. Shown by: data/repositories.md:39-42 and its Tier line; usage-shape-v5.md:254. The instructions diff does not touch repositories.md. research/l4/usage-update-forms.md:118 already called that item `strained`.
- **End:** One end with D4. The code stays. A `Decisions:` line for the owner: a detail in the Applicability of `repository-question-is-a-where` for a catalogue that keeps its history, drawn as a diff of its own and applied only on his yes; without it, a `Later` line naming the rule and the place.

### RC6 — name-carries-its-role (Repository row); repository-question-is-a-where; two-rules-pull-apart

- **Where:** Assumed (new) `selectNewest`; Assumed (new) `getOne`
- **What:** `selectNewest` is not among the Repository row's verbs (`selectOne`, `selectMany`, …), and "one method per kind of statement" would give `selectMany`. `name-and-body-say-one-thing` pulls the other way, as `selectMany` would hide the rows left out. The Assumed line argues only the second side and names no rule. `getOne` has the better case, as the table names it "for a read of one record whose absence fails", but it also fixes its order inside, while the rule calls an order "an option of a read".
- **Harm:** Consistency only. The trade-off stays hidden from whoever adds the next repository read.
- **Fix proposed:** Keep both names. I found no neighbour in chat or usage that met this choice, so step 4 of `two-rules-pull-apart` allows either side. Name both rules and the losing side's cost in the Assumed line and in commit 5's message. For `getOne`, say that its order defines which row is the model's price and is no caller's option.
- **Shown or claimed:** claimed; form
- **Refuter:** holds. Form only. selectNewest is not among the Repository row's verbs, and `one method per kind of statement` (form) would give selectMany; name-and-body-say-one-thing pulls the other way. No repository of chat, usage or user has a comparable read, so either side is allowed and the names may stay. The Assumed lines for selectNewest and getOne cite no rule, and two-rules-pull-apart asks the change's message to name both. For getOne the pull is weak: the table names it for exactly this read, and its fixed order defines which row is the price. Shown by: principles/names.md Repository row, data/repositories.md:22-23 and :34, usage-shape-v5.md:428-429; grep of the get/select/count methods in chat's, usage's and user's repositories: only getOne, selectOne, selectMany, count.
- **End:** Fix in the draft: each of the two `Assumed:` lines names both rules and the losing side's cost; `getOne`'s says that its order defines which row is the model's price and is no caller's option.

## Rules, the instructions and docs

### RD1 — fact

- **Where:** docs/knowledge/database.md:19-21
- **What:** The section on files still says an entity sits "in the `data/` of the module that writes the table, except chat's, whose repositories speak its models". With the code diff applied, usage has no entity file and its repositories speak models too. The same diff says so at database.md:92 and :99.
- **Harm:** The document contradicts itself. A reader looking for usage's entities, or adding a usage table, is told to write an `.entity.ts`.
- **Fix proposed:** "its entities, the schemas read from it, sit in `<name>.entity.ts` in the `data/` of the module that writes the table, except chat's and usage's, whose repositories speak their models, chat's keeping the shape of a read's row in their own file;"
- **Shown or claimed:** shown; the diff makes it false; missed line
- **Refuter:** holds. With the diffs applied, database.md:19-21 still excepts chat alone from having entity files, while usage has none and lines 92 and 99 of the same file say so. Shown by: Read database.md:16-22 and :90-101 in the copy; the diff deletes both usage *.entity.ts files and leaves application/generic/user/data/user.entity.ts as the only module entity.
- **End:** Fix in the instructions diff.

### RD2 — fact

- **Where:** docs/knowledge/tooling.md:106
- **What:** The "assembled" row says `apps/e2e/api/` holds "the journey and the races and rollbacks of a service's or use case's transaction, each a request to the api". The new "flow" row at :101 places a use case's rollback in the module's `__e2e__/use-cases/`. `refresh-llm-price.use-case.e2e.ts` is such a case, and no api request reaches it.
- **Harm:** Two rows of one table give one kind of test two homes. The next rollback case can go to either.
- **Fix proposed:** "`apps/e2e/api/`: the journey and the races and rollbacks a request to the api reaches, each a request to the api"
- **Shown or claimed:** shown; the diff makes it false; contradicts the row it adds at :101
- **Refuter:** holds. The `assembled` row still gives apps/e2e/api/ the races and rollbacks of a use case's transaction, while the new `flow` row gives a use case's rollback to the module's __e2e__/use-cases/. The refresh's rollback is of the second kind. Shown by: tooling.md:101 and :106 in the copy; application/supporting/usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts builds the use case directly and makes no api request.
- **End:** Fix in the instructions diff; it is the line L6's `shaper` named at `L4.20`.

### RD3 — fact

- **Where:** docs/knowledge/tooling.md:102; docs/knowledge/architecture.md:90
- **What:** tooling.md:102 places "an adapter's suite in `application/<type>/<module>/__tests__/adapters/`". usage was the last module with that folder. In the copy the only two adapter suites are `chat/__tests__/infra/adapters/` and `usage/__tests__/infra/adapters/` (`git ls-files | grep adapters/`). architecture.md:90 still says "`queues/` and `adapters/`, under `infra/` in chat's layout", which implies a module that keeps `adapters/` elsewhere, and none is left.
- **Harm:** The path matches no folder, so an adapter's test written by this line does not mirror its source.
- **Fix proposed:** tooling.md:102: "an adapter's suite in `application/<type>/<module>/__tests__/infra/adapters/`". architecture.md:90: "a module's `infra/queues/` and `infra/adapters/`".
- **Shown or claimed:** shown; the diff makes it false; missed line
- **Refuter:** holds in part. tooling.md:102 is false after the diff: no `__tests__/adapters/` folder is left, both suites are under `__tests__/infra/adapters/`. architecture.md:90 is not false: `queues/ and adapters/, under infra/ in chat's layout` stays true, as no module outside that layout has either folder. It is only looser than it needs to be, so that edit is optional. Shown by: `git ls-files | grep adapters/` in the copy: only application/core/chat/__tests__/infra/adapters/ and application/supporting/usage/__tests__/infra/adapters/; architecture.md:90; application/CLAUDE.md's module lines.
- **End:** Fix in the instructions diff for `tooling.md:102`; `architecture.md:90` stays, as the refuter shows it is not false.

### RD4 — fact

- **Where:** docs/knowledge/database.md:237-242 (and :195-198)
- **What:** The diff changed "Chat's take model types" to "Chat's and usage's take model types" and left the description that follows. That description says a `<Model>Where` names one record by its id, a `<Model>UpdateWhere` exists, and a `<Models>Where` is keyed by the user. In usage, `LlmPriceWhere` picks `model`, `LlmUsageWhere` names a user's many usages, no `UpdateWhere` exists, and `LlmUsagesWhere` has a branch with no user. For the same reason :195-198, now widened to every "repository that speaks models", is wrong in saying the where is "one plain type whose key is a required field".
- **Harm:** A reader looks in usage for an id-keyed where and an update where, and may "fix" the price's where to an id.
- **Fix proposed:** "Chat's take model types declared in the repository's file: …" (the rest as today), then after "keyed by the user": "Usage's, which update nothing, name a price by its model (`LlmPriceWhere`), a user's usages by the user (`LlmUsageWhere`), and a sum's by the user or, for every user's, by the time they start from (`LlmUsagesWhere`)."
- **Shown or claimed:** shown; false text written by this diff
- **Refuter:** holds. The sentence the diff widened to `Chat's and usage's take model types` is followed by a description that is false for usage: LlmPriceWhere is keyed by model, LlmUsageWhere names a user's many usages, there is no UpdateWhere, and one branch of LlmUsagesWhere has no user. One correction: the `one plain type whose key is a required field` sentence at :195-198 was already false for usage at HEAD, as it covered `what a caller hands a service` and LlmUsageStore's where was already a union with a branch that needs no user. Shown by: database.md:233-245 and :195-201 in the copy; Shape rows 6 and 8; HEAD's llm-usage-store.service.ts, type LlmUsageWhere.
- **End:** Fix in the instructions diff.

### RD5 — fact

- **Where:** docs/knowledge/ai.md:150-151
- **What:** "inserts a row for each model with none and for each whose four token prices are no longer all equal" can be read as the four prices differing from one another, which is always the case. `LlmPriceChanges.diff` compares each listed price with the model's newest row.
- **Harm:** Read literally, the sentence says every refresh stores every model again. That is the opposite of the owner's answer that an unchanged price writes nothing.
- **Fix proposed:** "and one transaction inserts a row for each listed model that has none, and for each whose newest row differs from the page in any of the four token prices; an unchanged price writes nothing, and the next request is billed at the new row."
- **Shown or claimed:** shown; wording written by this diff
- **Refuter:** holds. A wording fault, not a wrong description of the code. `each whose four token prices are no longer all equal` can be read as the four prices differing from one another, which is always so; the preceding words `LlmPriceChanges.diff compares them` point to the right reading but do not force it. The proposed text is accurate. Shown by: ai.md:149-152 in the copy against llm-price-changes.ts, whose diff compares each listed price with the stored newest rows.
- **End:** Fix in the instructions diff.

### RD6 — fact

- **Where:** docs/knowledge/database.md:262-263 and the Guards list to :306
- **What:** The Guards section opens with "A rule that two writers could break between a read and a write is held by the database" and names one accepted exception, the count per owner. The unique index on `model` goes, so two refreshes at once can store one price twice. Only ai.md:151-152 says so, although architecture.md links to this section for what is accepted.
- **Harm:** A reader of the section on races believes the price refresh is guarded, or adds a guard the owner may have declined. If he picks option (b), ai.md:151-152 becomes false as well.
- **Fix proposed:** With option (a), add a bullet: "**A price stored twice.** Two refreshes at once each read a model's newest price and may both insert the same new one. No index states \"differs from the row before\", so the doubled row is accepted: every read takes the newest row, and the next refresh stores nothing." With option (b), the bullet names the constraint, and ai.md loses "Two refreshes at once can store one price twice, which changes no read."
- **Shown or claimed:** claimed; missed line; its text depends on the owner's answer to Decision 11
- **Refuter:** holds. The Guards section opens by saying such a rule is held by the database and lists only the count per owner as an accepted overshoot. The refresh's duplicate, no longer refused by a unique index, is named only in ai.md. The bullet's text waits for the owner's answer to question 4, and with (b) the ai.md sentence goes too, as the finding says. Shown by: database.md:260-306 in the copy; architecture.md:226 links to that section for what is accepted. The race run through the real use case stored 2000, 2010, 2010.
- **End:** Fix in the instructions diff, by the owner's answer to question 4: the bullet for the doubled row is drawn with option (a); the guard's variant goes with option (b)'s diff.

### RD7 — fact

- **Where:** docs/knowledge/glossary.md:328-330
- **What:** The Facade entry now covers user and identity alone but still says the folder holds "the services and settings its entry exports". Neither module has a setting: their `index.ts` files export `UserStore` with two types, and `IdentityAuthenticator`. The settings in a facade were usage's, and they move to `infra/settings/`.
- **Harm:** It contradicts application/CLAUDE.md:72, which places every setting in `infra/settings/`, so an identity setting could be put in the facade.
- **Fix proposed:** "In user and identity, the `services/facade/` folder, the module's open contract: the services its entry exports, each with the units that share its intent"
- **Shown or claimed:** shown; false text written by this diff; small
- **Refuter:** holds. Neither of the two modules the entry now names exports a setting, and application/CLAUDE.md places every setting in infra/settings/. Shown by: application/generic/user/index.ts exports UserStore and two types; application/generic/identity/index.ts exports IdentityAuthenticator; glossary.md Facade entry and application/CLAUDE.md's per-stage setting line in the copy.
- **End:** Fix in the instructions diff.

### RD8 — fact

- **Where:** docs/knowledge/testing.md:26
- **What:** The table is headed "seam, lowest first", and :15-17 tells the reader to test a rule at the lowest seam that owns it. The new row "a use case's statements" sits above "repository, S3 or SQS", which ranks a use case over its repositories as the lower seam.
- **Harm:** Read by its own heading, the table sends a constraint or a query's behaviour to a use-case e2e before the repository's.
- **Fix proposed:** Move the row below "repository, S3 or SQS" and above "the api, both apps".
- **Shown or claimed:** shown; small
- **Refuter:** holds. Small. The table is headed `lowest first` and the new row sits above `repository, S3 or SQS`. The table is not a strict ranking (its unit rows come before every e2e row), but among the e2e seams the repository is the lower one, so the row belongs below it. Shown by: testing.md:12-29 in the copy.
- **End:** Fix in the instructions diff.

### RD9 — fact

- **Where:** docs/knowledge/database.md:444-446
- **What:** "A repository's e2e runs on `DatabaseClientTest`, in entities". usage's repository e2e now inserts and compares models (`assertSchemaEquals(LlmPrice, …)`), as its repositories speak models.
- **Harm:** A new repository e2e would be written over table rows, against the form of the code.
- **Fix proposed:** "A repository's e2e runs on `DatabaseClientTest`, in what the repository speaks (models; in user and for the bucket, entities), its parent rows written through `DatabaseClient`."
- **Shown or claimed:** shown; small; already false for chat, and the diff makes it false for usage
- **Refuter:** holds. The sentence `in entities` was already false for chat and is now false for usage: its repository e2e inserts through the repository and compares models. Shown by: database.md:444 in the copy; llm-price.repository.e2e.ts uses assertSchemaEquals(LlmPrice, …).
- **End:** Fix in the instructions diff.

### RD10 — fact

- **Where:** docs/knowledge/roadmap.md:991-993
- **What:** The open item says `LlmUsage`'s insert-only fields (`model`, `outcome`, the counts, the cost) lack `Model.FieldExcept(['update', 'jsonUpdate'])`. In `llm-usage.model.ts`, a file neither diff touches, every one of them has it.
- **Harm:** The open work lists a task already done, beside the usage items this step deletes for the same reason.
- **Fix proposed:** Delete the item: "`LlmUsage`'s fields the insert alone writes (…) without `Model.FieldExcept(['update', 'jsonUpdate'])` (…) — `application/supporting/usage/domain/llm-usage/llm-usage.model.ts:25-46`."
- **Shown or claimed:** shown; small; false before this step, in the section the diff cleans
- **Refuter:** holds. The roadmap item describes a state that no longer exists: every insert-only field of LlmUsage has the FieldExcept form; createdAt and id have their own variant helpers. It was stale before this step. Shown by: application/supporting/usage/domain/llm-usage/llm-usage.model.ts:20-52 in the copy, a file neither diff touches; the item in roadmap.md's list on the chat and usage code.
- **End:** Fix in the instructions diff: the stale roadmap item goes, in the commit that edits its section.

## Design

### D1 — Worth exploring

- **Where:** /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-v5.md:97 (Decision 11, option (b)); :445 (question 4)
- **What:** Option (b) is priced on a dearer guard than it needs. `previous_id` takes a column, a foreign key and a `NULLS NOT DISTINCT` constraint, and keeps the plain index beside it. An integer `version` (the newest row's plus one, 1 for a first price) with `unique (model, version)` also closes the race. It needs one column, no foreign key and no null rule, and its index serves `getOne` in place of the plain one. It is the 'conditional insert under a unique index' that `concurrent-rule-is-a-guard-in-the-write` names, and the list may stay outside the transaction (Decision 4 holds).  Other forms: - Advisory transaction lock: stored one row. The list must move into the transaction, against Decision 4, and the rule says 'Never a lock'. - Serializable transaction: stored one row, the rival died with a serialization failure, also on an empty table. The list moves inside, and `DbTransaction.run` needs a variant over the library's `SqlClient.BeginTransaction`. - Unique index over the model and its four prices: refuses a price that returns (2000, 2010, 2000). - `insert … where not exists (newest is equal)` in one statement: does not close it, both rows stored.
- **Harm:** The owner weighs (a) against an inflated (b). With (a) as drawn, the real use case run twice at once stored 2000, 2010, 2010 in 5 of 5 runs. Every read gave 2010 and the next refresh stored nothing. With the page changed between the two, 2000, 2010, 2020 were stored and the last one was read.
- **Fix proposed:** Restate (b) in Decision 11 and question 4 as the `version` form, with its costs: `LlmPriceFields` (what the page lists) and what an insert takes become two types, `diff` returns the next version, the constraint needs an e2e case, and the losing refresh dies whole, its other models included. List the forms above in one line each. The choice stays the owner's. No size is measured for the code.
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds. An integer version with unique (model, version) closes the race with one column, no foreign key and no null rule; its index can serve getOne and the list may stay outside the transaction, since a stale list yields a version already taken. Costs shared with previous_id: a new column (which needs the owner's word), two types for the page and the insert, a constraint case, and the whole losing refresh dies. Not rerun by me: the serializable, advisory-lock and unique-over-prices forms. The options are the owner's to pick. Shown by: SQL on my Postgres: two concurrent inserts of version 2, the second refused on v_model_version_key, stored 1:2000, 2:2010. One-statement `insert … where not exists`, two at once, stored 2000, 2010, 2010, so it does not close it. Two concurrent refreshes through the real use case stored 2000, 2010, 2010, and the next refresh stored nothing.
- **End:** Taken into the question the owner answers: option (b) of Decision 11 is restated as the `version` form (one integer column, `unique (model, version)`), built by the `shaper` as a diff of its own over the drawn Shape, with its size and its runs, so that either answer is ready to build; the other forms get a line each. The choice stays his.

### D2 — Worth exploring

- **Where:** application/supporting/usage/infra/data/llm-price.repository.ts:19 (`newestFirst`); usage-shape-v5.md:75-76 (Decision 10)
- **What:** 'Newest' is the writer's clock, not the order of storing. `created_at` and the UUIDv7 are both minted in the application, from Effect's `Clock`. If a model's stored row was written by a clock ahead of the present one (another machine, or a clock set back), a new price sorts behind it. The Shape does not name this. The `id` alone does not cure it across processes, as it comes from the same clock.
- **Harm:** I stored Sonnet at 2000 with a clock one hour ahead, then refreshed three times at 2010 through the real use case. Each run returned the row as stored, so the command would print `stored`. The table held 2010, 2010, 2010, 2000, and `getOne` still read 2000. Usages are billed at the old price until the clock passes that row, and each rerun adds a row. Today's update in place cannot do this, so the redraw introduces it. It is rare while the command is run by hand on one machine; the roadmap's schedule and deployed stages would make it likelier.
- **Fix proposed:** Name it in Decision 10 as an accepted cost and add it to `Later`, or order by D1's `version`, which ends it: in SQL, a third version stored with an earlier time was read as newest. A database-minted time would break `effect-model-variants` (strict: 'Ids and times come only from these variants').
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds. With the newest stored row timed ahead of the present clock, each refresh stores the changed price again and the read stays at the old price until the clock passes. Today's update in place cannot do this, and Decision 10 does not name it. Inside one process the id alone would still order right, as the generator never goes back; across processes it would not. Shown by: Real use case on my Postgres: Sonnet at 2000 stored one hour ahead, then three refreshes at 2010, each returned 1 stored row, rows 2000, 2010, 2010, 2010, getOne read 2000. roadmap.md `Prices` holds the open item of a daily scheduled run.
- **End:** Taken into Decision 10: with the drawn order, a row stored by a clock ahead of the present one keeps the reads at the old price and makes each refresh store the changed price again; today's update in place cannot do this. Named as a cost of option (a) and as what the `version` form ends; a `Later` line if he takes (a).

### D3 — Worth exploring

- **Where:** application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:31-33; usage-shape-v5.md:425 (first Assumed line)
- **What:** The history removes the first reason for the transaction. Today a refresh mixes inserts and updates, so it needs one. Now it only inserts into one table, and one multi-row `insert … values (…), (…)` is atomic by itself; today's repository already inserts a list. The Assumed line still argues as before the redraw.  Before: `Effect.forEach(diff, (price) => prices.insert(price)).pipe(transaction.run)` After: `prices.insert(diff)`, with an empty list answering `[]`.
- **Harm:** Carried without need: the `DbTransaction` dependency, its layer in two tests and the atomicity e2e, which then proves a guarantee of Postgres.
- **Fix proposed:** Put it to the owner as an option, since the earlier pick was reviewed as decided. It costs an empty-list branch, an `insert` unlike chat's and usage's one-record form, and it bends `variation-is-a-value` (form). Requirement: 'A write that sets other values on each record is one call per record'. Purpose: 'the interface stays deep: few methods to learn'. It would also leave question 1's new e2e entry without its first example. Keeping the drawn form is sound; then the Assumed line should say why, now that updates are gone.
- **Shown or claimed:** claimed; Worth exploring
- **Refuter:** holds in part. The facts are right: a multi-row insert is atomic by itself, today's repository already inserts a list, and the Assumed line was not reworded after the updates went. But it is no defect. The pick was decided in the first review by variation-is-a-value (`A write that sets other values on each record is one call per record`), whose text covers inserts as well as updates, and with one insert per price the transaction is still needed and proven. The Assumed line already lists the one-statement form as option (b). At most, add one sentence saying why the pick stands without updates. Shown by: SQL: a two-row insert whose second row breaks a check stored neither. With `.pipe(transaction.run)` removed, the use case's e2e failed 3 of 3. research/l4/usage-shape-review.md:36 and :171 ([decided] Assumed 1); principles/units.md:71-73.
- **End:** Fix in the draft: the `Assumed:` line on one insert each gains the sentence that says why the pick stands now that no update is left. The form stays; the refuter shows the earlier pick still holds by `variation-is-a-value`.

### D4 — Worth exploring

- **Where:** .claude/rules/data/repositories.md:39-42; usage-shape-v5.md:254
- **What:** The Shape says `repository-question-is-a-where` allows `selectNewest` with no where. The clause describes a catalogue as 'one row per currency or per product offered', compared whole by one reader. After the redraw `llm_prices` holds many rows per model, and the read answers the newest of each, not the whole table. The clause's purpose holds (one reader, no filter after the read), but its text no longer describes this table, and the instructions diff leaves it.
- **Harm:** A later reviewer can read the strict clause ('so no where matches every row') against `selectNewest`, and `difference-ends-in-rule-or-code` asks that such a difference end in the rule or the code.
- **Fix proposed:** On the owner's word, add to the clause: a catalogue that keeps its history counts by its current rows, one per product. Otherwise put it in `Later`, naming the rule and the place.
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds. Same finding as RC5: the clause's purpose holds, its text no longer describes a table with many rows per model, and the instructions diff leaves it. It needs a detail in the rule on the owner's word, or a Later item. Shown by: data/repositories.md:39-42; usage-instructions-v5.diff changes models.md, simplicity.md and backend.md among the rules, not repositories.md.
- **End:** One end with RC5.

### D5 — Worth exploring

- **Where:** application/supporting/usage/__tests__/domain/llm-price/llm-price-changes.test.ts, case 'leaves out a stored model the list lacks'
- **What:** `diff` is now `Arr.filter(listed, …)` and returns only listed prices, so no stored row can appear in its result. The case repeats 'leaves out a model whose four prices equal its stored ones' with one more stored row. The Shape's red-run table (:341-348) names no break that turns it red.
- **Harm:** A case that guards nothing reads as proof of the example at :413.
- **Fix proposed:** Drop the case and keep the sentence in the `diff` doc, or name the break it turns red on.
- **Shown or claimed:** claimed; Worth exploring
- **Refuter:** holds in part. True: diff can only return listed prices, so no stored-only row can appear, and the Shape's red-run table names no break for this case. False: that the case guards nothing. It is the only case of its file that turns red when the comparison asks that the price equal every stored row instead of some row. Keep it, name that break in the table, and better title it for what it shows (an unchanged price is left out though another model is stored). The use case's `stores nothing when no listed price differs` catches the same break one level up. Shown by: Mutation in the copy, Arr.some to Arr.every in llm-price-changes.ts: `leaves out a stored model the list lacks` failed, the file's other cases stayed green, and the use case's `stores nothing…` failed too (2 failed, 8 passed).
- **End:** The case stays, on the refuter's run: it alone in its file goes red when the comparison asks every stored row instead of some. Fix in the draft: its title says what it shows, and the red-run table names that break.

### D6 — Speculative

- **Where:** application/supporting/usage/domain/llm-price/llm-price.model.ts:12-28; usage-shape-v5.md:72
- **What:** The unused update variant is a small trap. `SchemaRowCodec.makeUpdate(LlmPrice)(price)` with a whole `LlmPrice` compiles, and at run time a wider value answers a set and a row holding the `id` alone, so changed prices are dropped in silence. A literal with a price is refused (TS2353). The pinned `Model.Class` has a fixed set of variants and `Model.UuidV7Insert` always declares `update`, so no library form drops it. A hand-built id field would break `effect-model-variants`.
- **Harm:** A later author who adds an `update` could write nothing and see success. `LlmUsage` already has the same shape.
- **Fix proposed:** No change of the model. The barrier is that `LlmPriceRepository` has no `update`, and the model's doc already says a row is never changed.
- **Shown or claimed:** shown; Speculative
- **Refuter:** holds. makeUpdate(LlmPrice) accepts a whole LlmPrice and refuses a literal that names a price. No code uses it and the repository has no update, so there is nothing to change, as the finding itself says. I did not rerun its run-time half (the row holding the id alone). Shown by: tsc -b application in the copy: no error on makeUpdate(LlmPrice)(price), TS2353 on the literal with inputNanousd.
- **End:** No change.

### D7 — Speculative

- **Where:** kernel/data/llm/llm-price.table.ts:29; usage-shape-v5.md:83
- **What:** The index works as the Shape says but buys nothing measurable at this table's size, two models and a row per price change. At 200 rows `getOne` took 0.014 ms with it and 0.043 ms without it.
- **Harm:** Without the index the system loses nothing visible for years. With it the table carries a three-column index and its null-order form.
- **Fix proposed:** Keep it as drawn, or say in Decision 9 that it follows the tables' habit rather than a need. If the owner takes D1's `version`, its unique index replaces it.
- **Shown or claimed:** shown; Speculative
- **Refuter:** holds. The index is used as the Shape says, and its gain at this table's size is hundredths of a millisecond. Keeping it is harmless; it is a remark, not a defect. Shown by: explain analyze on my Postgres, getOne's statement: about 220 rows, 0.023 ms with the index and 0.042 ms without; about 20,000 rows, 0.025 ms and 2.19 ms.
- **End:** Fix in the draft: one clause in Decision 9 that the index is the tables' habit and no measured need at this size; under the `version` form its unique index replaces it.

### D8 — Speculative

- **Where:** usage-shape-v5.md, Decisions 4, 6, 9 and 10; the diff's `llm-price` files
- **What:** Checks that held, no change asked, on my own `postgres:18-alpine` with the diff's migration applied: - **Plans:** `getOne` reads one row through the index at 20 and 20,020 rows. `selectNewest` scans and sorts at 20 and walks the whole index at 20,020. - **Ties:** with equal times the higher `id` wins in both reads. In one process and one millisecond the last stored won 50 of 50. Across processes in one millisecond the winner is arbitrary (read in the library, not run). One refresh lists each model once, so it never ties with itself. - **Dropping `updated_at` and the unique index:** right for a row that never changes and a table that keeps several per model. - **Order by `id` alone:** as right within one process, but it leaves the project's `EntityOrder`; not worth it. - **Reads and the transaction:** the transaction holds no read, so no reader inside it sees a mix. - **List read outside it:** a rival's commit between the list and the insert can store a row equal to the newest, or put an older listing last. Today's update also lets the later writer stand. - **The owner's words:** newest per model is `distinct on`, and prices are written and read through `LlmPrice`. The words `stored`, `selectNewest` and the dropped column were not asked for, but each follows from the history and is marked for him.
- **Harm:** None.
- **Fix proposed:** None.
- **Shown or claimed:** shown; Speculative
- **Refuter:** holds. The checks I repeated agree: getOne reads one row through the index at every size tried, the distinct-on read sorts at small sizes and walks the index at 20,000 rows, and a tie in one process goes to the last stored row. The cross-process tie is read from the library, not run, as the finding says. I did not rerun the page-changed race. Shown by: explain analyze at about 20, 220 and 20,220 rows; 10 of 10 tie cases green as drawn; repos/effect/packages/effect/src/internal/uuid.ts.
- **End:** No change.

## What the refuter said the passes missed

- A rule line the redraw leaves untrue, form: `verb-marks-the-kind-of-work` (.claude/rules/principles/names.md) defines `diff(wanted, stored)` as what `returns what to create and what to update`. LlmPriceChanges.diff now returns one list, the rows to insert. The Shape's Assumed line on the group cites this very rule for the name but does not say the definition no longer matches. End: a detail in the rule on the owner's word (`what to store`), or a Later item. Read, not run.
  - **End:** A `Later` line: the rule's definition of `diff`, or the method's verb, on the owner's word at L4's close.
- A test comment that is false: application/supporting/usage/__e2e__/infra/data/llm-price.repository.e2e.ts, `Prices by model, as the repository leaves their order undefined`. The statement ends with `order by llm_prices.model, …`, so the rows do come ordered by model. Either the comment says the order is no promise of the method, or the `byModel` sort goes. Read, not run.
  - **End:** Taken: the comment says the truth, or the sort goes; the `shaper` picks.
- docs/knowledge/database.md, section Entities and models: the list of what an insert takes (`RunFields<S>`, `MessageFields<A>`, `ChatFields`, `LlmUsageFields`) was widened by this diff for usage but leaves out `LlmPriceFields`, the type the price's insert takes. Small.
  - **End:** Taken: the list names `LlmPriceFields`.
- Checked and sound, so not a finding: the breaks the Shape names for the repository's and the use case's e2e do turn them red. In three runs each: getOne's order dropped or turned round, selectNewest's order dropped, and `transaction.run` removed each failed exactly the named case, and the code as drawn passed 13 of 13. I did not rerun `distinct on` dropped or the table with today's unique index.
  - **End:** No change.

## The tags of the `Assumed:` and `Decisions:` lines (Rules pass over the code)

- **decided** — Assumed (new): `selectNewest` is the read of every model's newest price: Two form lines pull: the Repository row of `name-carries-its-role` ("a kind of statement's verb (`selectOne`, `selectMany`, …)") against `name-and-body-say-one-thing` ("The name says the intent"). `two-rules-pull-apart` step 4 settles it: "either side where none do", as no neighbour met the choice. The change must name both rules (RC6).
- **decided** — Assumed (new): `getOne` keeps its name for a model's newest price: `name-carries-its-role`, Repository row: "`getOne` for a read of one record whose absence fails". `model` is still a record key by the text of `repository-question-is-a-where`: "a field whose value names the records a question is about", in the plural, as a parent's id does; a catalogue's read takes a where "naming the keys it needs".
- **decided** — Assumed (new): one list, printed as `stored`: Part 277, "just inserty any new/update", makes both cases one write. Two lists would only feed a word that is no longer true (`name-and-body-say-one-thing`). `verb-marks-the-kind-of-work` keeps `diff` for what a comparison finds to store. The printed word itself is wording no rule settles; the owner can strike it.
- **open** — Decision 11: two refreshes at once may store one price twice: His question. By the letter, `concurrent-rule-is-a-guard-in-the-write` and `invariant-held-by-the-database` lean to a guard, since a constraint can express the rule once `previous_id` exists. The exceptions ("no single statement can hold", "no constraint can express", "a single writer needs no guard") cover (a) only by a reading. It needs his weighing of a rare doubled row against a column, a key and a constraint (RC3).
- **decided** — Decision 6: a refresh only inserts: Part 277, "just inserty any new/update … select only latest … Do it in l4", and part 276, answer 2, "not change updateAt if price didn't change", so an unchanged price writes nothing. It lifts the Intent's two lines, which the Decision names.
- **decided** — Decision 8: `LlmPriceRepository` has no `update`: Follows from part 277. `minimal-inside-each-unit`: code no production path reads "goes with its tests and doubles, without a proposal".
- **decided** — Decision 9: `llm_prices` loses `updated_at` and the unique index, gains the index: The unique index cannot stand beside a history (part 277). `updated_at` is dead on a row that never changes (`minimal-inside-each-unit`), and `stored-record-declared-once` gives each field its `FieldExcept`. `drizzle-descending-index-states-its-null-order` exempts no not-null column, so `.desc().nullsFirst()` on both is what it asks. The owner named `updatedAt` in part 276, so the text should say why it goes (RC4).
- **decided** — Decision 10: the newest is the first by `created_at`, then `id`, both descending: Part 277 asks for the "latest", and application/CLAUDE.md:105 says "orders share the kernel's `EntityOrder`", whose `newestFirst` is `createdAt` then `id`. The order is settled; writing it a second time is not (RC2), and the claim that he named `created_at` is wrong (RC4).

## Not judged

- (Rules, the code and tests) Checks run in my copy, both diffs applied: drizzle-kit's dry run says no_changes; the type check is clean; lint on usage, kernel/data and scripts/llm-price is clean; 90 unit cases (usage, packages/config) and 28 e2e cases (usage, the llm tables) pass; the atomicity case turns red without `transaction.run`. The migration is one regenerated `init`, and its snapshot matches the table (model asc; created_at and id desc, nulls first).
- (Rules, the code and tests) Library claims checked at the pin: `selectDistinctOn` on the Effect client, repos/drizzle/drizzle-orm/src/pg-core/effect/db.ts:137, builds the quoted statement; `FieldExcept` and `fieldEvolve` are exported by Model.ts; `DateTimeInsertFromDate` is absent from updates and `UuidV7Insert` present, so the derived update variant holds the id alone. I did not open VariantSchema.ts:587-598.
- (Rules, the code and tests) Read, no finding on this range: data/models.md, data/tables.md but RC3, principles/arguments.md, business-rules.md, choices.md, comments.md, records.md, steps.md, functions.md, flows.md, units.md, services.md, imports.md, modules.md, module-edges.md, module-flows.md, failures.md, deliveries.md, deployed-names.md, effect/*, typescript.md, tests/backend.md, cases.md, doubles.md, effect.md, verdicts.md, kernel/CLAUDE.md and scripts/CLAUDE.md. `write-names-its-rows`, `drizzle-where-is-its-filter`, `implied-value-is-stored` and `argument-shapes-derive-from-the-model`: none.
- (Rules, the code and tests) deploy/deploy.md: listed by make review-rules, not opened. inconclusive.
- (Rules, the code and tests) Files the history does not touch, read or run but not judged: llm-usage.repository.ts and its e2e, llm-usage-totals-policy, llm-usage-cost, llm-usage-pricing, the limiters, the calculators, the settings, ConfigToggle, chat's user-run-limit.ts, llm-usage.test-fixture.ts, user-llm-usage-meter.test-fake.ts, and their tests.
- (Rules, the code and tests) llm-price-page.client.ts and its test: read only for the `LlmPriceFields` they return; the parse was judged in the earlier passes.
- (Rules, the code and tests) scripts/llm-price/refresh-llm-price.command.ts: read, type-checked and linted, not run, as it would call the live page.
- (Rules, the code and tests) usage-instructions-v5.diff (docs, CLAUDE.md files, rule texts): applied and used as a source, not judged.
- (Rules, the code and tests) Decision 11's races, the 20,000-row plans and option (b)'s constraint: not rerun.
- (Rules, the instructions and docs) No finding on the edited rule files `.claude/rules/data/models.md`, `.claude/rules/principles/simplicity.md` and `.claude/rules/tests/backend.md`, or on `application/CLAUDE.md` and `kernel/CLAUDE.md`. I read their changed lines and the whole of application/CLAUDE.md against always/rules-for-rules.md, layers-and-form.md and set-and-loading.md. `wc -l` in the copy: 120, 94, 57, 113 and 41, all within 120.
- (Rules, the instructions and docs) Asked checks that hold. `update-writes-only-what-it-changes` is not edited (`data/repositories.md` is in neither diff). The cut is the one line of `one-source-per-fact` and the one example in `stored-record-declared-once`, no more. The new rule lines name no path or symbol of this project.
- (Rules, the instructions and docs) The entry clause of `backend-behaviour-proven-on-the-backend` does not contradict levels-review.md part 5, text 2. It is the narrower wording: "an outcome several statements make together" against "a flow that reads or writes more than once". Its new Applicability bullet is word for word text 2's first. Text 2's last bullet ("Which of the open entries a case takes is not covered here") and its two edits to `doubles.md` and `tests/effect.md` are not in this diff.
- (Rules, the instructions and docs) Removed names: `git grep` over the copy, outside docs/tickets and docs/research, finds none of LlmPriceSet, LlmPriceUpdateWhere, LlmPriceStore, LlmUsageStore, LlmPriceRefresher, LlmPricePolicy, LlmModelPrice, LlmPriceDiff, setColumns or the old usage folders. No line outside those folders still says a price is changed in place or has an `updatedAt`.
- (Rules, the instructions and docs) The `Assumed:` lines of the Shape are not tagged: my part is the instructions diff.
- (Rules, the instructions and docs) Decision 11 itself is the owner's. RD6 only names the document lines that depend on his answer.
- (Rules, the instructions and docs) The interim texts of commits 1 to 4, kept in the Shape and not in the diff, were not judged against the tree of each commit, as I built only the final state.
- (Rules, the instructions and docs) Whether `make doc-lint` passes: my run in the copy, without `repos/` and with its output filtered, gave no usable result. The Shape's claim that it is clean is not confirmed.
- (Rules, the instructions and docs) Whether the new rule text changes what an agent does: no replay was run.
- (Rules, the instructions and docs) docs/research/ and docs/tickets/ were left out of the search for stale lines.
- (Design) The parts of the Shape carried over unchanged from v4 (rows 1 to 6, `ConfigToggle`, the spend checks, the settings and their tests): not reviewed again, as the brief centres on the prices' history.
- (Design) The interim texts of commit 1 and the commit order: not checked commit by commit; I applied both diffs together on HEAD.
- (Design) The instructions, docs and rules diff: read only at its changed lines on prices, refresh and inserts, and at the parts of `ai.md`, `database.md` and `roadmap.md` I opened.
- (Design) The regenerated `snapshot.json`: not read; only `migration.sql` was read and applied.
- (Design) `make check`, the unit and e2e suites, and `make llm-prices` against the live page: not run. `tsc -b application` over the copy reported only my own probe's intended error.
- (Design) The `version` guard as application code: only its constraint, its order and its index were run, in SQL.
- (Design) The web and the e2e stand as readers of a price: I relied on the Shape's statement that the web shows none and did not search them exhaustively.
