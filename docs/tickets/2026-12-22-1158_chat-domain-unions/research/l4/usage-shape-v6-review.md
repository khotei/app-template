# L4's Shape, sixth revision, reviewed: Rules, Design, and a refuter

What a workflow of four `reviewer`s returned on 2026-12-24 for what
[usage-shape-v6.md](usage-shape-v6.md) and its four diffs add to the fifth revision
(999,605 tokens, 143 tool calls, 22 minutes): a Rules pass over the code and tests (RC,
`opus high`), a Rules pass over the instructions, docs and the rule's detail (RD,
`opus medium`), a Design pass (D, `opus high`), then a fourth agent that tried to refute
each finding (`opus high`). Under each finding: the refuter's verdict, and how the main
session ended it (`review.md`, step 4). None was refuted. "Option (a)" is the main diff,
a price stored twice accepted; "option (b)" the diff over it, the `version` guard.

## Rules, the code and tests

### RC1 — invariant-held-by-the-database (.claude/rules/data/tables.md), strict

- **Where:** Option (b). /private/tmp/claude-501/s/081770698815/scratchpad/l4v6-review-rules/b/kernel/data/llm/llm-price.table.ts:16,22-29; Shape, Decision 11, "No `check` on `version`: the model holds it as `Schema.Natural`"
- **What:** The rule asks a `check` for "a business rule over a value that the code checks before it stores it (a sign, ...)". `version` has a sign rule and no check. The Shape's reason does not hold here: `Nanousd` is also `Schema.Natural` (domain/llm-usage/llm-usage.util.ts:15), and all four price columns of this same table carry `>= 0`, as do the token and cost columns of llm-usage.table.ts:61-65. The exemption covers a value's form (a length, an identifier's format), not a sign.
- **Harm:** A statement past the code inserts Haiku with `version: -1` and Postgres accepts it. After that `selectNewest`, `getOne` for Haiku and every refresh die with a SchemaError on `version`. The meter prices through `getOne`, so a billed call of that model would die too (read, not run).
- **Fix proposed:** Add `check('llm_prices_version_check', sql`${table.version} >= 1`)`, its row in the table's `each` of refused values, and regenerate `init`. Drop the Shape's sentence. Until then question 4's "meets both rules with no exception" is not true as drawn.
- **Shown or claimed:** shown; strict; shown by a probe case on my own postgres:18-alpine over (b)'s migration, 5 of 5: SQL insert ok, then selectNewest, getOne and refresh died with "Expected a value greater than or equal to 0 at [version]"
- **Refuter:** holds. `version` has a sign rule and no `check`, while the four price columns, held by the same `Schema.Natural`, each have one. The rule names 'a sign' among the values that take a `check`; its exemption covers a value's form. Two limits. (1) The harm needs -1 to be the model's only row: beside version 1 the reads take version 1 and the refresh works. (2) `version >= 1` alone would break the same rule ('it never refuses a value the code accepts'), because the model accepts 0. So take `>= 0`, or `>= 1` together with RC5's narrowing. Same finding as D2. Shown by: Probe over (b)'s migration on my own postgres:18-alpine, 3 of 3. -1 as the only row: the SQL insert succeeds, then selectNewest, getOne and refresh die with 'Expected a value greater than or equal to 0'. -1 beside version 1: getOne 2000, refresh stores version 2. Read .claude/rules/data/tables.md (invariant-held-by-the-database), llm-usage.util.ts:15 and llm-price.table.ts in copy (b).
- **End:** Fix in the draft, one instruction with RC5 and D2, option (b): the bound is 1 in both places, as the model's doc says "counted from 1". The table gains `check (version >= 1)` with its row among the refused values, and `init` is regenerated; the Shape's sentence "No `check` on `version`" goes.

### RC2 — behaviour-lands-with-its-failing-test (.claude/rules/tests/source.md), strict

- **Where:** Option (b). application/supporting/usage/infra/data/llm-price.repository.ts:52 and its test __e2e__/infra/data/llm-price.repository.e2e.ts; __e2e__/use-cases/refresh-llm-price.use-case.e2e.ts (race case); Shape, Decision 11, "Cases"
- **What:** No case holds the new behaviour "a refused version dies". It is stated in the repository's `insert` doc, the use case's doc, Decision 11 and Added behaviour. The race case discards both exits and compares rows only, and the table's case uses its own statement. I added `.onConflictDoNothing()` to the insert: all 30 integration and 59 unit cases stayed green.
- **Harm:** With that break, the losing refresh returns `new LlmPrice(set)` for a row that was never stored, and `make llm-prices` prints `stored ...` for it. When the two pages differ, the operator is told a price is in force that is not.
- **Fix proposed:** Add a repository integration case: insert version 1, insert version 1 again, then assert `Exit.hasDies` and that one row is stored. Its verdict is determined, unlike an assertion on which racer dies. The neighbour is application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:178, "dies on a second active Run of one chat, storing none".
- **Shown or claimed:** shown; strict; mutation run 3 times on integration, once on unit
- **Refuter:** holds. No case turns red when the refused version stops dying. The race case drops both exits. The fix is sound and its outcome does not depend on timing: a second insert of the same version dies on `llm_prices_model_version_index` every time. Same finding as D3. Shown by: `.onConflictDoNothing()` added to the insert in copy (b): 30 of 30 integration cases green in three runs, 59 of 59 unit cases green. A probe inserting one version twice: dies as drawn 3 of 3, succeeds under the mutation 3 of 3. Neighbour read: application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:178.
- **End:** Fix in the draft, one case with D3, option (b): the repository's `insert` given a version the model already has dies and one row is stored; seen red with the refusal swallowed. The race case stays as it is.

### RC3 — removed-case-leaves-its-claim-proven (.claude/rules/tests/levels.md), strict

- **Where:** Both options. Shape, Tests, table of removed cases, commit 4, first row; application/supporting/usage/__tests__/services/llm-usage-period-calculator.test.ts:37
- **What:** The old Store's `getFirst` cases ("returns $name, read in creation order") asserted the options `{ orderBy: EntityOrder.inCreationOrder }`. The table says the repository's `selectOne` case proves this claim, but that case passes its own order. The order is now chosen in `LlmUsagePeriodCalculator`, and its double, `selectOne: (where) => ...`, ignores the options. No test sees the order.
- **Harm:** With `EntityOrder.newestFirst` in the calculator, all 59 usage unit cases pass, and no integration case calls the calculator. At HEAD the same change fails 3 cases. In production the wrong order opens the period at the user's latest usage where two period starts are in the window, so the spend counted against the limit is wrong.
- **Fix proposed:** In the period calculator's case, record the options with the where: `[{ options: { orderBy: EntityOrder.inCreationOrder }, where: { ... } }]`. Name that case in the table and in commit 4's message.
- **Shown or claimed:** shown; strict; mutation run in copy (a), green, and on an export of HEAD, 3 failed
- **Refuter:** holds. The order moved from the Store to `LlmUsagePeriodCalculator`, and no case sees it there. The repository's `selectOne` case passes its own order, so it cannot prove which order the calculator picks. The harm needs two period starts inside 24 hours, for example two first usages at once, so it is rare. Chat's neighbours already record `{ options, where }` (user-chat-controller.test.ts:100, chat-context-reader.test.ts:73), which is the form of the fix. Shown by: `EntityOrder.newestFirst` in the calculator, copy (a): 59 of 59 unit and 29 of 29 integration cases green. The same change in HEAD's llm-usage-store.service.ts: 3 failed, 70 passed. The billing effect was read, not run.
- **End:** Fix in the draft, both options: the period calculator's case records the options with the where, and the table of removed cases and commit 4's message name it.

### RC4 — removed-case-leaves-its-claim-proven (.claude/rules/tests/levels.md), strict

- **Where:** Both options. Shape, Tests, table of removed cases (no row for it); application/supporting/usage/infra/adapters/llm-price-page.client.ts:137-142
- **What:** Five cases "dies naming what it cannot read" become "refuses the page ..." over a `Result`. The death moves to `LlmPricePageClient.read`, which has no test, and the table does not list the replacement. The use case's "stores nothing when the page cannot be read" doubles the client with a ready-made defect, so it does not cover this step.
- **Harm:** Replacing `Effect.orDie` in `read` by `Effect.orElseSucceed(() => [])` leaves all 59 unit cases green. A changed pricing page would then print `unchanged`, and the prices would go stale with no sign.
- **Fix proposed:** Add one case of `LlmPricePageClient.read` over a double of `HttpClient` that returns a page `decode` refuses, asserting the defect's text, and give the replacement its row in the table. If it is left out, say so to the owner.
- **Shown or claimed:** shown; strict; mutation run in copy (a)
- **Refuter:** holds. At HEAD `decode` itself dies, so its five cases prove the death. In the Shape `decode` answers a `Result` and the death is the `Effect.orDie` of `read`, which no case reaches. The table of removed cases has no row for it. One thing the finding leaves out: the roadmap already lists '`LlmPricePageClient.read` has no test of its own (the URL, a non-200 dying)' (roadmap.md:1020 in the copy). That item does not say the unreadable page's death now sits there too, so if no test is added, the item must say it. Shown by: `Effect.orDie` replaced by `Effect.orElseSucceed(() => [])` in `read`, copy (a): 59 of 59 unit cases green. Read HEAD's adapters/llm-price-page.client.ts (`decode` ends in `Effect.orDie`) and both test files.
- **End:** Fix in the draft, both options: one case of `LlmPricePageClient.read` over a double of `HttpClient` whose page `decode` refuses, asserting the defect's text, with its row in the table of removed cases; the roadmap's item on `read` keeps what is still untested (the URL, a non-200).

### RC5 — invariant-lives-in-the-schema (.claude/rules/effect/schemas.md), strict

- **Where:** Option (b). application/supporting/usage/domain/llm-price/llm-price.model.ts:28-29
- **What:** The doc says "counted from 1" and question 4 says "1, 2, 3 for each model", but the schema is `Schema.Natural`, which includes 0 (repos/effect/packages/effect/src/Schema.ts:8043-8055). The lower bound lives only in the comment and in `firstVersion` of llm-price-changes.ts.
- **Harm:** `LlmPriceRepository.insert({ ...sonnet, version: 0 })` is accepted and stored. An insert below the model's last version is stored and never read. No production caller does this today, since only `LlmPriceChanges.diff` numbers versions.
- **Fix proposed:** Declare the bound on the field, `Schema.Natural.check(Schema.isGreaterThanOrEqualTo(1))`, next to RC1's `>= 1` check. The comment can then go.
- **Shown or claimed:** shown; strict; the version-0 insert succeeded 5 of 5; impact is small
- **Refuter:** holds. The doc says 'counted from 1' and the schema admits 0. A version 0, or one below the last, is stored. The effect is small: no production caller does it, and a stored 0 still reads and refreshes correctly. The bound must be set in the model and the table's `check` together (see RC1). Shown by: Probe over (b), 3 of 3: `insert({ …, version: 0 })` succeeds; version 2 inserted after 3 succeeds and is never read; with 0 as the only row the refresh stores version 1. repos/effect/packages/effect/src/Schema.ts: `Natural = Int.check(isGreaterThanOrEqualTo(0))`, 'including zero'.
- **End:** One instruction with RC1: the model's field is `Schema.Natural` narrowed to 1 and above.

### RC6 — one-source-per-fact (.claude/rules/principles/simplicity.md), strict

- **Where:** Option (a), row 14. packages/db/db-order.ts:6-8, `TableOrder`
- **What:** `TableOrder` restates by hand a type the pinned Drizzle exports: `DBQueryConfigOrderByObject<TColumns>` (repos/drizzle/drizzle-orm/src/relations.ts:577-579). The neighbour `DbFilter` takes Drizzle's own `TableFilter`.
- **Harm:** The accepted order is stated a second time beside the library's. The effect is small, because the call to `relationsOrderToSQL` would refuse most differences at the type check.
- **Fix proposed:** Type the parameter `DBQueryConfigOrderByObject<TTable['_']['columns']>` and delete `TableOrder`.
- **Shown or claimed:** shown; low; with that change `tsc -b application packages` is clean and the 4 packages/db unit cases pass
- **Refuter:** holds. `DBQueryConfigOrderByObject` is exported by the pinned Drizzle and serves as the parameter's type, so `TableOrder` is a hand copy. The effect is low. One difference: the library's type also admits `undefined` on a key. It falls away under (b). Shown by: In copy (a), `TableOrder` replaced by `DBQueryConfigOrderByObject<TTable['_']['columns']>`: `tsc -b application packages` exits 0 and the 4 packages/db unit cases pass. repos/drizzle/drizzle-orm/src/relations.ts:577.
- **End:** Fix in the draft, option (a): the parameter takes Drizzle's own `DBQueryConfigOrderByObject` and `TableOrder` goes.

### RC7 — behaviour-only-as-asked (.claude/rules/principles/simplicity.md), form clause

- **Where:** Option (a), row 14 and the Shape's "Added behaviour" section; packages/db/db-order.ts:22
- **What:** `DbOrder.encode` handles an order that names no column (`onUndefined: () => []`) and a test covers it. No caller passes one, and "Added behaviour" does not list it or say what is lost without it.
- **Harm:** An empty order gives a statement with no `ORDER BY`. With `limit(1)` or `distinct on` it then returns an arbitrary row without an error. `DbFilter` takes the safe side in the matching case: no condition matches no row.
- **Fix proposed:** List the branch in "Added behaviour" with its reason: Drizzle's function answers `undefined` for an empty order. Nothing changes under (b), where the group goes.
- **Shown or claimed:** claimed; form, low
- **Refuter:** holds. The branch for an empty order is in no line of 'Added behaviour', which claims to list what is added. Drizzle's return type forces some answer (`SQLChunk[] | undefined`), and the rule counts a value written only to satisfy a type as behaviour all the same. Form and low; no caller passes an empty order. It falls away under (b). Shown by: Drawn case db-order.test.ts 'renders an order of no column as none' asserts a statement with no `order by`, and it passes in copy (a). Read simplicity.md:75-95, the Shape's Added behaviour section, and relations.ts (`undefined` if the order is empty).
- **End:** Fix in the draft, option (a): the branch for an order that names no column is listed under Added behaviour with its reason.

### RC8 — one-home-per-requirement (.claude/rules/always/rules-for-rules.md), strict; the CLAUDE.md line is "orders shar

- **Where:** Option (b). application/CLAUDE.md:103-106 as its diff leaves it
- **What:** The option (b) diff rewrites this sentence and keeps "orders share the kernel's `EntityOrder`", while the same diff makes both price reads order by `desc(llmPrices.version)` in the repository.
- **Harm:** The instruction is false for usage from the commit that writes it. An agent following it could move the prices back to `EntityOrder.newestFirst`, which brings the clock fault back.
- **Fix proposed:** "orders by time share the kernel's `EntityOrder`, and a price's reads sort by its `version`".
- **Shown or claimed:** shown; low; read at application/CLAUDE.md:106 and llm-price.repository.ts:40,60 in copy (b)
- **Refuter:** holds. Under (b) the sentence is no longer true of every order: both price reads sort by `desc(llmPrices.version)`. It stays true of chat's reads and of usage's `selectOne`. Same finding as RD1; one edit ends both. Shown by: `git grep -nE 'orderBy|EntityOrder'` in copy (b): application/CLAUDE.md:105-106 against llm-price.repository.ts:40 and :60.
- **End:** Fix in option (b)'s diff, one edit with RD1.

## Rules, the instructions, docs and the rule detail

### RD1 — fact

- **Where:** application/CLAUDE.md:105-106 (option (b))
- **What:** Option (b)'s diff cuts only the tail `which DbOrder.encode renders for one` and leaves `orders share the kernel's EntityOrder` as a claim about every read. Under (b) it is false: both price reads order by `desc(llmPrices.version)` in application/supporting/usage/infra/data/llm-price.repository.ts:40 and :60, and `EntityOrder` holds only the two orders over `createdAt` and `id` (kernel/data/data-entity-order.ts).
- **Harm:** This line loads for every edit under application/. An agent that follows it can `correct` the price reads back to `EntityOrder.newestFirst`, which brings back the clock fault that (b) exists to end.
- **Fix proposed:** In option (b)'s diff: "`DbFilter.encode` renders it for a core-builder statement; orders by time share the kernel's `EntityOrder`, and a price's reads order by its `version`." The bullet stays at 4 lines and the file at 113.
- **Shown or claimed:** shown; `git grep -nE "orderBy|EntityOrder" -- application kernel packages` in the copy with (b); wrap at 100 counted
- **Refuter:** holds. Same finding as RC8. The proposed wording is accurate. `EntityOrder` holds only the two orders over `createdAt` and `id`. Shown by: Same grep; kernel/data/data-entity-order.ts read; application/CLAUDE.md is 113 lines.
- **End:** Fix in option (b)'s diff, one edit with RC8.

### RD2 — fact

- **Where:** docs/knowledge/ai.md:148 and :151 (option (b)); the same word in application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:15
- **What:** Item 4 opens with `A model's price is its last version`, then still says the refresh reads `each model's newest price` and compares `each whose newest row differs`. Under (b) the row compared is the last version, which need not be the newest by `created_at`. The repository's own cases store a last version with an earlier time.
- **Harm:** One paragraph gives two definitions of the row that is read. A reader who takes `newest` as the latest `created_at` gets the order (b) drops. It is small, because the paragraph's first sentence has the right one.
- **Fix proposed:** ai.md:148: "and each model's last version". ai.md:151: "each whose last version differs from the page in any of the four token prices". The use case's comment: "that differ from each model's last version, a new model's included".
- **Shown or claimed:** shown; `grep -nE "newest|new row"` over ai.md and usage's sources in the copy with (b)
- **Refuter:** holds. ai.md:148 ('newest price'), ai.md:151 ('newest row') and the use case's comment (:15) keep 'newest', though under (b) the row read is the last version. The first sentence of ai.md's item 4 is right, so the harm is small. D6 is the same fault over more places. Shown by: `git grep -niE newest` in copy (b). The drawn repository case reads a last version whose `created_at` is the earlier one.
- **End:** Fix in option (b)'s diff, one word with D6.

### RD3 — fact

- **Where:** docs/knowledge/database.md:302-306, the Guards bullet `Insert of a next version` (option (b))
- **What:** The bullet is rewritten for the constraint and names the right index, but it covers only a changed price. `diff` also gives version 1 to a model with none stored (llm-price-changes.ts, `firstVersion`), and two refreshes that both find a new model read no last version at all. The bullet speaks only of `two refreshes at once that read the same last version`. Decision 11's own run includes this case (Haiku, a new model).
- **Harm:** The section that says which races are guarded leaves out the first price of a model, so a reader cannot tell that this case is guarded too.
- **Fix proposed:** "`LlmPriceChanges.diff` numbers a model's first price 1 and a changed one with its last version plus one, and `llm_prices_model_version_index` lets a model have each version once. Of two refreshes at once that number the same version of a model, the second to insert dies, rolled back whole; run again, it stores what still differs."
- **Shown or claimed:** shown; Small. Read in the copy: llm-price-changes.ts against database.md:302-306
- **Refuter:** holds. The bullet covers only 'a changed one' and two refreshes 'that read the same last version'. A model's first price is guarded by the same index and is not mentioned. Small; the proposed text is accurate. Shown by: Probe over (b), 3 of 3: two refreshes at once over an empty table, both listing Haiku. One stores haiku version 1, the other dies on `llm_prices_model_version_index`. database.md:302-306 read in the copy.
- **End:** Fix in option (b)'s diff.

### RD4 — fact

- **Where:** docs/knowledge/database.md:303-305, the Guards bullet `A price stored twice` (option (a))
- **What:** The bullet gives the accepted race as the harmless half only: both insert the same price, `every read takes the newest row, and the next refresh stores nothing`. Decision 11's table has a second row that no doc line carries: when the two refreshes list different prices, both rows stay and one of the two is read until the next refresh. That one can be the older listing.
- **Harm:** This section is where architecture.md sends a reader for what is accepted. He learns that the race never changes a bill, while in the second case usages are billed at whichever price was stored last.
- **Fix proposed:** Append to the bullet: "Where the page changed between the two, both prices are stored and the last stored is read, even the older listing, until the next refresh."
- **Shown or claimed:** claimed; Small; matters only if the owner takes (a). Rests on the run the Shape reports in Decision 11, not rerun by me
- **Refuter:** holds. The bullet names only the harmless half of the accepted race. With different pages both rows stay, and the last stored is read even when its listing is the older one. Matters only under (a). Shown by: Run through the real use case over (a), 3 of 3: refresh A holds page price 2010 while its rival stores 2020, then A stores. Rows 2000, 2020, 2010; getOne reads 2010. database.md:303-305 read in the copy.
- **End:** Fix in the instructions diff, option (a).

### RD5 — line-read-two-ways-has-an-example (strict)

- **Where:** usage-shape-v6.md:459, the interim text of commit 1 for application/CLAUDE.md:26-28 (both options)
- **What:** `Inside user's and identity's layout, and usage's `data/`, `domain/` and `data/` import none of the module's other folders` can be read as a list of three folders of usage, or as usage's `data/` being a layout that holds `domain/` and `data/`. The sentence meant is that user's and identity's `domain/` and `data/`, and usage's `data/`, import none.
- **Harm:** The line binds from commit 1 until commit 5 only, but commits 2 to 4 are written under it.
- **Fix proposed:** "- Inside user's and identity's layout, `domain/` and `data/` import none of its other folders, nor does usage's `data/`; `services/` import `domain/` and `data/`, and usage's price refresh its page client in `infra/adapters/` too." It wraps to 3 lines, as drawn, so the file stays at 120.
- **Shown or claimed:** shown; Small, interim text. Wrap at 100 counted for both wordings
- **Refuter:** holds. The interim line can be read as a list of three folders of usage. It binds commits 2 to 4 only. The rule asks for an example; a wording that leaves one reading ends the finding as well, and the proposed one does. Small. Shown by: usage-shape-v6.md:459 read against line-read-two-ways-has-an-example (.claude/rules/rules-for-rules/layers-and-form.md:76).
- **End:** Fix in the Shape's interim text.

### RD6 — fact

- **Where:** docs/knowledge/roadmap.md:1017-1019 (both options)
- **What:** The kept item `The meter's test asserts the literal costs the cost test owns` is re-pointed to user-llm-usage-meter.test.ts:216-259. That range starts at the closing lines of the previous case and stops before the last literal (`[130_000]`, line 262). It also misses the two literal costs in the first table, `210_000` at :172 and the timeout's `240_276_000` at :192, which the Shape's Tests section says are now compared whole.
- **Harm:** Whoever takes the item fixes two cases and leaves the table's literals.
- **Fix proposed:** "`application/supporting/usage/__tests__/services/user-llm-usage-meter.test.ts:172,192,219-264`"
- **Shown or claimed:** shown; Nit. `grep -nE costNanousd` and the lines read in the copy; the file is the same under (a) and (b)
- **Refuter:** holds. The range 216-259 opens on the previous case's closing lines and leaves out the literals at 172, 192 and 262. Nit. Shown by: `grep -nE 'costNanousd|cost: |130_000'` on user-llm-usage-meter.test.ts in the copy: literals at 172, 192, 220, 221 and 262; lines 214-218 read.
- **End:** Fix in the instructions diff.

## Design

### D1 — Strong

- **Where:** research/l4/usage-shape-v6.md:352-354 (row 11); in the diff application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:28-29
- **What:** Under (b) the version guards only the gap from list to insert, not the page fetch before it. `page.read()` runs before `selectNewest()`, so a refresh holding an older page can list the rival's fresh version and store the old price as the next one. Nobody dies. Decision 11 (:104), 'the first to store stands; the other dies', holds only when both listed before either stored.
- **Harm:** Sonnet is at v1 2000. A fetches the old page (2000). B fetches the new page (2010) and commits v2. A then lists, sees a difference and stores v3 2000. `getOne` read 2000 in 5 of 5 runs, under (a) and (b) alike, so usages are billed at the old price until the next refresh. By reading, today's refresher has the same window. (b) can close it; (a) cannot.
- **Fix proposed:** With (b), swap the two lines: read `stored` first, then the page. Both stay outside the transaction, so Decision 4 holds. The guard then covers everything read since the list. With the swap, 5 of 5 runs ended at v2 2010; the two-at-once and stale-by-two runs were unchanged. State the reason for the order in the use case, and correct Decision 11's row.
- **Shown or claimed:** shown; Strong
- **Refuter:** holds in part. True: the version guards only from the list to the insert, so a refresh holding an older page can store the old price as the next version and nobody dies. Reading `stored` before the page closes this under (b). Not true: that (a) cannot gain from it. The exact scenario reported ends right under (a) too once the two lines are swapped. What only (b) closes is the case where the older page itself differs from the stored price. So the swap is worth taking under either option. Its cost under (b): the guarded window now includes the page fetch, so two overlapping refreshes of one change end with one dying more often than today's drawing. Shown by: Real use case, 3 of 3 each. As drawn, stored 2000, A holds page 2000, rival stores 2010: (a) and (b) both end reading 2000. Swapped: both read 2010, A stores nothing. Second case, A holds page 2010 and the rival stores 2020: as drawn both read 2010; swapped, (b) dies and reads 2020, (a) still reads 2010. With the swap under (b), 59 unit cases and the 2 use-case integration cases pass.
- **End:** A `Decisions:` line for the owner, the swap drawn as the pick in both diffs: the refresh lists the stored prices before it reads the page. As drawn, under either option, a refresh that holds an older page than a rival's stores the old price again after the rival, and nobody dies (the reviewer's and the refuter's runs). The swap ends that case under both; what only option (b) closes is an older page that itself differs from the stored price. Its cost, told to him: under (b) the guarded window then holds the page's fetch, so of two overlapping refreshes of one change one dies more often.

### D2 — Worth exploring

- **Where:** research/l4/usage-shape-v6.md:111 ('No `check` on `version`'); option (b) diff, kernel/data/llm/llm-price.table.ts:16,25-28
- **What:** The reason given, that the model holds `version` as `Schema.Natural`, applies equally to the four prices beside it: `Nanousd` is `Schema.Natural`, and each price has a `>= 0` check. `invariant-held-by-the-database` (strict) names 'a sign' among the values that take a check. The model's doc says 'counted from 1', but `Natural` admits 0.
- **Harm:** I wrote rows past the model. With -1 as a model's only row, `getOne` dies with a SchemaError and so does every later refresh, so the meter cannot price that model and make cannot repair it. Version 0 is harmless: it reads, but the next refresh stores the same price again only if it differs in value from what is listed.
- **Fix proposed:** Add `check('llm_prices_version_check', sql`${table.version} >= 0`)` and one row in the table's existing `it.effect.each` of checks. If 'counted from 1' is meant as a rule, narrow the model and the check together to 1.
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds. Same finding as RC1. The reason the Shape gives would drop the four price checks as well. -1 harms only as a model's only or highest row, and then a refresh cannot repair it. Version 0 is harmless. If the bound is 1, the model and the check must change together. Shown by: The probe of RC1 for -1 and 0, each alone and beside version 1, 3 of 3.
- **End:** One instruction with RC1 and RC5.

### D3 — Worth exploring

- **Where:** option (b) diff, application/supporting/usage/infra/data/llm-price.repository.ts:23 (doc of `insert`); __e2e__/use-cases/refresh-llm-price.use-case.e2e.ts, 'stores one row of a changed price…'
- **What:** The repository promises to die on 'a version the model already has', and database.md promises the losing refresh 'dies, rolled back whole'. No case asserts either: the race case discards both exits and compares rows alone.
- **Harm:** I added `.onConflictDoNothing()` to the insert. The table held the same rows in 5 of 5 races, but both refreshes answered 'stored 2'. `insert` returns the value it made, not the row, so the command would print prices it never stored. By reading, no drawn case turns red.
- **Fix proposed:** Add one deterministic case to the repository's `describe('insert')`: insert `firstSonnet` twice, the second exit dies, and one row is left. Leave the race case as it is, because asserting its exits would depend on timing.
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds. Same finding as RC2. With the refusal swallowed, the losing refresh also reports prices it never stored. The race case is right to compare rows only. Shown by: With `.onConflictDoNothing()`, two refreshes at once both answered 2 stored, 3 of 3, over the same rows; all 30 integration cases green.
- **End:** One case with RC2.

### D4 — Worth exploring

- **Where:** research/l4/usage-shape-v6.md:82-90, :541, :544
- **What:** The recommendation of (b) holds, but its three reasons do not weigh the same. (1) The clock fault is real and reproduced, but it needs the clocks to differ by more than the time between two price changes of one model; the Shape does not say so. (2) Meeting both strict rules is the firm reason. (3) 'Cheapest now' is true but small.
- **Harm:** The owner may pick on a rare fault and an overstated migration cost. Runs: under (a), a row stored one hour ahead made three refreshes each report 1 stored while `getOne` stayed at 2000; under (b), 1, 0, 0 stored and 2010 read. The later move, run on (a)'s table with a doubled row, took five statements: add the column, number by `row_number()` over (created_at, id), set not null, create the unique index, drop the old one. It keeps doubled rows and any clock misorder as versions.
- **Fix proposed:** In question 4, put the rules first. Say what clock difference the fault needs, and that under (a) the command reports `stored` each time while billing does not move. Give the later migration as five statements that freeze (a)'s order. If D1 is taken, add that only (b) can close the page race.
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds in part. True: question 4 puts the clock fault first and the rules second; it does not say that the clocks must differ by more than the time since the model's last stored price; and the later migration is five short statements. Not true: that the migration cost is overstated. The Shape says only that it 'needs a migration that numbers the stored rows', which is exact. That each refresh reports 1 stored while the read stays at 2000 is already in Decision 10's table; only question 4 leaves it out. The last sentence of the fix needs D1's correction: the swap also helps (a), and only (b) closes the race whole. Shown by: Clock run, 3 of 3: (a) stored 1, 1, 1 with getOne at 2000; (b) stored 1, 0, 0 with getOne at 2010. The five statements run on (a)'s table with a doubled row: versions 1, 2, 3, the doubled row kept. usage-shape-v6.md Decision 10 and question 4 read.
- **End:** Fix in the draft: question 4 puts the two rules first, says what difference of clocks the fault needs (more than the time since the model's last stored price), that under (a) the command reports `stored` each time while the price read does not move, and gives the later move from (a) to (b) as its five statements. The refuter's correction is kept: the Shape did not overstate that cost.

### D5 — Speculative

- **Where:** research/l4/usage-shape-v6.md:121-124; docs/knowledge/roadmap.md, 'A daily run of `make llm-prices` on a schedule'
- **What:** Among the three forms, the defect is the right one for now, but its cost to an operator is not stated and the Shape lists the printed output as unverified. A typed error costs an error type and a branch nobody asked for. A retry must first catch the defect, and it hides the race. The defect costs an unfriendly failure for a harmless race.
- **Harm:** I ran the real use case under `Command.run` and `BunRuntime.runMain` with a rival commit between list and insert. It printed a stack trace headed 'PgConnection: Query failed', with 'duplicate key value violates unique constraint "llm_prices_model_version_index"' two causes down, and nothing saying to run it again. A SqlError defect on the same path exits 1. The rerun succeeded. Today two refreshes of one changed price both succeed, so a scheduled run racing a person would raise an alarm with nothing wrong.
- **Fix proposed:** Keep the defect. State this output in Decision 11, and add to the roadmap's schedule item that a lost race exits 1 and a rerun settles it, so whoever builds the schedule chooses then.
- **Shown or claimed:** shown; Speculative
- **Refuter:** holds in part. True: the losing refresh prints a stack trace headed 'PgConnection: Query failed', names the index two causes down, says nothing about running again, and exits 1. The Shape lists this output as unverified, so stating it is an improvement. One correction: such an alarm is not wholly new. Today two refreshes of a new model already end with one refused by the unique index, as Decision 11 says; only a changed price passes twice today. Shown by: The real use case under `Command.run` and `BunRuntime.runMain` with a rival commit between list and insert: exit 1, 'effect/sql/SqlError/UniqueViolation', then 'duplicate key value violates unique constraint "llm_prices_model_version_index"'. Today's behaviour read, not run. roadmap.md:910 holds the schedule item.
- **End:** The defect stays. Fix in the draft: Decision 11 states what the operator sees (a stack trace headed by the failed query, the index named two causes down, exit 1, a rerun settles it), and the roadmap's item on a scheduled refresh says a lost race exits 1.

### D6 — Worth exploring

- **Where:** option (b) diff: `selectNewest` in llm-price.repository.ts:29; refresh-llm-price.use-case.ts:15; docs/knowledge/ai.md:148-151
- **What:** Under (b) `created_at` and `id` order nothing, yet the method, the use case's doc and ai.md still say 'newest' and 'newest row', while the model, the table, the glossary and the repository's docs say 'last version'. One fact has two words, and 'newest' is false in (b)'s own case, where the row read has the earlier `created_at`.
- **Harm:** A reader who takes 'newest' as by time sorts by `created_at` again, the fault (b) removes. No other line claims that `created_at` or the id orders prices; the column stays as the date in the history.
- **Fix proposed:** With (b), use one word throughout. `selectLatest` with 'latest version' fits both the owner's 'select only latest' and the version. Change the use case's doc and ai.md's two phrases in the same diff.
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds. Under (b) one fact has two words, 'newest' and 'last version', in the method's name, the use case's doc, a unit case's title and ai.md. RD2 is the documentation half of it. The new name is a pick for the main session or the owner; if taken, the Shape's `Assumed` line on `selectNewest` changes too. Shown by: `git grep -niE newest` in copy (b): llm-price.repository.ts:29 and :55, refresh-llm-price.use-case.ts:15 and :29, refresh-llm-price.use-case.test.ts:47, ai.md:148-151.
- **End:** Fix in option (b)'s diff, one word with RD2: the read is `selectLatest` and every text says "latest version", the owner's own word (part 277, "select only latest"); the `Assumed:` line on the read's name says so and stays his to strike. Under (a) `selectNewest` stays.

### D7 — Worth exploring

- **Where:** research/l4/usage-shape-v6.md:152-155 (Decision 12)
- **What:** The owner is offered a derivation in `packages/db` or a copy. A third form derives the order with no second module: `new SQL(relationsOrderToSQL(llmPrices, EntityOrder.newestFirst))` in the price repository. The last review rendered and type-checked that expression.
- **Harm:** Matters only under (a). `DbOrder` has one consumer: every other `orderBy` in the source is a relational query that takes `EntityOrder` bare, chat's included. The group, its type, export, test and docs lines, and the exception to rail 5, serve that one file. Without `DbOrder` the system loses only a shared place for a second core-builder read.
- **Fix proposed:** List the third form in Decision 12 with its cost: Drizzle's order renderer is called inside a repository, and a second such read would then justify the shared unit. The copy remains the weakest option, as `one-source-per-fact` (strict) asks for a derivation where one is reachable.
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds in part. True: `DbOrder` has one consumer, and deriving the order inside the repository is a third form that Decision 12 does not list. Not true: that the quoted expression type-checks. `relationsOrderToSQL` returns `SQLChunk[] | undefined`, so `new SQL(relationsOrderToSQL(…))` is refused. The form needs an answer for `undefined` in the repository, which is the branch RC7 speaks of. List it with that cost. Only under (a). Shown by: In copy (a), the expression as quoted: `tsc -b application` fails with TS2345 ('undefined' is not assignable to 'SQLChunk[]'). With `?? []` added: tsc clean, 29 of 29 integration cases pass. `git grep orderBy`: every other source read is relational.
- **End:** Fix in the draft: Decision 12 lists the third form, the order derived inside the price repository with no unit in `packages/db`, with its cost as the refuter corrects it (Drizzle's renderer answers `undefined` for an empty order, so the repository must answer that too; the quoted one-line form does not type-check).

### D8 — Speculative

- **Where:** option (b) diff, kernel/data/llm/llm-price.table.ts:30-33
- **What:** The `desc` on the unique index is habit at this size. Uniqueness does not need it, and `getOne` walks a plain (model, version) index backward in the same time.
- **Harm:** None visible. On 20,000 rows the distinct-on read took 2.4 ms through the `desc` index and 11.3 ms by sort with a plain one. At 20 rows it sorts either way. Dropping (a)'s plain index loses no reader.
- **Fix proposed:** Keep it, as `drizzle-descending-index-states-its-null-order` (form) describes it, or use `.on(table.model, table.version)` as the plainer form. If kept, one clause in Decision 9 that `desc` serves only the distinct-on read at scale.
- **Shown or claimed:** shown; Speculative
- **Refuter:** holds. `desc` is not needed for uniqueness or for `getOne`; it helps only the distinct-on read at a size this table will not reach. Keeping it is harmless and follows the form rule on descending indexes. A remark, not a defect. Shown by: explain analyze at 20,000 rows on my Postgres. Distinct-on: 2.6 ms through the `desc` index, 12.2 ms with a sort over a plain one. getOne: 0.028 ms against 0.032 ms, walking the plain index backward.
- **End:** Fix in the draft: one clause in Decision 9 that `desc` on the unique index serves the distinct-on read at a size this table will not reach, and follows the form rule on descending indexes.

### D9 — Speculative

- **Where:** option (b) as built; research/l4/usage-shape-v6.md Decisions 9 to 11
- **What:** Checks that held, no change asked. Two at once, each listing a changed Sonnet and a new Haiku: 5 of 5, one stored both rows, the other died on `llm_prices_model_version_index` with nothing stored, and the next refresh stored nothing. A list stale by two versions died and v3 stayed. By reading, no interleaving stores a version twice, skips one, or kills a refresh whose models nobody else wrote.
- **Harm:** None. Design judgement: `version` belongs in `LlmPriceChanges.diff`, which is pure, already compares with the last row, and needs no read inside a write. The two types are justified, as the page lists no version. `version` is a stored order key on rows that never change, so no reader can disagree with it. Owner's words: `distinct on` is his 'only latest, group by model', and prices are written and read through `LlmPrice`. Not asked for: `version` itself, the losing refresh's failure, and the output word `stored`; the Shape names each.
- **Fix proposed:** None.
- **Shown or claimed:** shown; Speculative
- **Refuter:** holds. The checks repeated agree: one refresh stores both prices, the other dies with nothing stored, and the next stores nothing. No version is doubled or skipped by the use case. It must be read with D1: 'nobody dies' can still leave the older price as the last version. I ran a list stale by one version, not by two. Shown by: Real use case over (b), 3 of 3 for the race and 3 of 3 for the list-to-insert gap, where the stale refresh died and 2020 stayed. (b)'s cases do turn red: sorting by `created_at` fails both read cases; an unraised version fails the race case; dropping getOne's order fails its case.
- **End:** No change.

## What the refuter added

- Both options: reading `stored` before the page is not only a fix for (b). As drawn, (a) also returns to the old price when a refresh holds an older page (rows 2000, 2010, 2000, getOne 2000, 3 of 3), and the same two-line swap ends that case under (a). Decision 11 and question 4 should not present it as something only (b) can gain.
  - **End:** Taken into D1's end: the swap is drawn under both options.
- A cost of (b) the owner is not told, larger with the swap: a refresh dies whenever a rival stores the same model's next version after its list. With the page fetch inside that window, two overlapping runs that found the same change end with one failing although nothing is wrong. As drawn, a run that lists after the rival's commit simply prints `unchanged`. The runs show the deaths; the frequency is reasoned, not measured.
  - **End:** Taken into D1's end and D5's: the cost is told to the owner in question 4.
- RC1, RC5 and D2 propose bounds that conflict if taken apart. `check (version >= 1)` with `Schema.Natural` would make the table refuse a value the model accepts, which invariant-held-by-the-database forbids. The `shaper` needs one instruction: 0 in both places, or 1 in both.
  - **End:** Taken: one instruction, the bound 1 in the model and in the table's check (RC1).
- The fifth revision's review says, under its RC2, that `tsc` accepts `new SQL(relationsOrderToSQL(llmPrices, EntityOrder.newestFirst))`. In copy (a) it is refused with TS2345. The drawn `DbOrder.encode` is not affected, since it handles `undefined`, but nobody should build D7's form from that sentence.
  - **End:** Kept here as the correction of that sentence of [usage-shape-v5-review.md](usage-shape-v5-review.md), a record that stays as written; D7's end carries it.
- If RC4's test is not added, the roadmap item on `LlmPricePageClient.read` (roadmap.md:1020 in the copy) understates the gap: it names the URL and a non-200, not the death on a page `decode` refuses, which this step moves into `read`.
  - **End:** Ended by RC4's case; the roadmap's item keeps the URL and the non-200.
- Checked and sound, so no finding: in both copies `make doc-lint` and `tsc -b application packages scripts kernel` exit 0; usage's and the two llm tables' integration cases pass (29 under (a), 30 under (b)). No reader or seed of `llm_prices` outside usage and the table's own test needs a `version`. The rule's detail for Decision 13 applies alone, leaves repositories.md at 115 lines, and passes doc-lint.
  - **End:** No change.
- Not run: `make check` whole, `make test-e2e`, the live pricing page, and the five-statement migration through drizzle-kit (run as plain SQL only).
  - **End:** No change.
- My own slip against the limits: one probe command wrote a scratch file /tmp/x outside the scratchpad and removed it at once. My container l4v6-refute-pg is stopped and removed. In the project tree I edited nothing; my last command, `git status --short` there, printed nothing.
  - **End:** The refuter's own slip, reported by it: a scratch file `/tmp/x` outside the scratchpad, removed at once. The Rules pass over the code reports the same of `/tmp/null`. Nothing of the tree was touched (`git status --short` empty here after the run).

## The tags of the `Decisions:` and `Assumed:` lines (Rules pass over the code)

- **open** — Decision 11: two refreshes at once may store one price twice: Both rules' texts ask for a guard: concurrent-rule-is-a-guard-in-the-write ("a conditional insert under a unique index") and invariant-held-by-the-database ("two writers at once"). The guard needs a column part 277 does not name, and the Intent says "No new table or column". Accepting the doubled row needs his explicit word. The Decision now says this fairly.
- **open** — Question 4, option (a): His choice. The cost is stated truly: the doubled row, the old price billed until the clock passes, and the exception to two strict rules on his word. I did not rerun (a)'s race or clock runs; the last review's refuter showed both.
- **open** — Question 4, option (b): His choice. Mostly true: in 5 of 5 of my runs one refresh stored and the other died; the race case went red 3 of 3 without the unique index; both clock cases went red 3 of 3 when sorting by created_at. Two points are overstated. "Meets both rules with no exception" is false until the column has its check (RC1), and the death it relies on has no test (RC2).
- **open** — Decision 12: the order is derived by `DbOrder.encode`, not copied: one-source-per-fact (strict) favours deriving, since the source is reachable. The reach into a second package needs his word under the lab's rail 5 (.claude/skills/lab/SKILL.md:62, "at most one module"). Both options and the copy's cost are stated truly. It falls away under (b).
- **open** — Decision 13: a detail in repository-question-is-a-where: difference-ends-in-rule-or-code: "each end that edits a rule is made on the owner's word". The code stays either way. The two ends offered are the ones that rule allows.
- **decided** — Assumed: `selectNewest` is the read of every model's newest price: Two form lines pull: name-carries-its-role (the Repository verbs) and name-and-body-say-one-thing. two-rules-pull-apart step 4 settles it, "either side where none do", and the line now names both rules and the cost. Under (b) the docs and test titles say "last version" while the method says "newest"; one word would read better.
- **decided** — Assumed: `getOne` keeps its name for a model's newest price: name-carries-its-role: "`getOne` for a read of one record whose absence fails". The line names the pull with "an order or a limit is an option of a read" and says why this order is no caller's option.
- **decided** — Assumed: several new prices are one insert each: variation-is-a-value: "A write that sets other values on each record is one call per record". The sentence added for inserts is right, and the cost (the transaction stays) is stated.
- **decided** — Assumed: the comparison is `LlmPriceChanges.diff`: verb-marks-the-kind-of-work (form) gives `diff` to what a comparison finds to store. The line admits the definition no longer matches word for word and keeps it as a Later line. Under (b) it also numbers the version, a pure value business-rule-is-pure allows there.
- **decided** — Assumed: one type, `LlmPriceFields`, is what the page lists and what an insert takes: argument-shapes-derive-from-the-model: a domain value shared by a group and an adapter sits in its model's file, derived from the insert variant. Under (b) the two shapes differ, so two types are right, and `LlmListedPrice` as an `Omit` of `LlmPriceFields` is a derivation the rule accepts.
- **decided** — Assumed: one list, printed as `stored`: Part 277, "just inserty any new/update", makes both cases one write. The printed word is his to strike.
- **decided** — Decision 9: what `llm_prices` loses and gains: The history of part 277 removes the unique index on `model`. A row never changed makes `updated_at` dead (minimal-inside-each-unit). The text now quotes his part 276 sentence that names `updatedAt`. Only column (b), `version`, waits on question 4.
- **decided** — Decision 10: under (a), the newest row is first by `created_at`, then `id`: application/CLAUDE.md: "orders share the kernel's `EntityOrder`", whose newestFirst is these two columns. The clock cost is now named. The `id` tiebreak has a case that goes red without it, 3 of 3. It applies only if he takes (a).

## Not judged

- (Rules, the code and tests) What ran: in both copies `tsc -b application packages kernel scripts`, `bun lint` on packages/db, application/supporting/usage and kernel/data/llm, and `make migration-check` were clean. Unit cases of the touched folders passed (116 in (a), 92 in (b)). Integration cases of usage and the two llm tables passed on my own postgres:18-alpine (29 in (a), 30 in (b)). The container is stopped and removed.
- (Rules, the code and tests) A slip of mine: one probe command created an empty file /tmp/null outside the scratchpad. I checked that it was empty and removed it. My copies and probe files remain under /private/tmp/claude-501/s/081770698815/scratchpad/l4v6-review-rules/.
- (Rules, the code and tests) No finding on (b)'s migration: one `init` folder, migration-check reports no change, and the snapshot holds `version` as a not-null integer and the unique index with `version` descending, nulls first. drizzle-descending-index-states-its-null-order is met.
- (Rules, the code and tests) No finding on: concurrent-rule-is-a-guard-in-the-write for (b), write-names-its-rows, implied-value-is-stored, stored-record-declared-once, effect-model-variants (`version` is insert-only), argument-shapes-derive-from-the-model, drizzle-where-is-its-filter, error-channel-holds-what-callers-settle (no caller settles the lost race, so a defect is right, as at application/core/chat/infra/data/run.repository.ts:77), test-verdict-is-determined, behaviour-proven-at-its-lowest-level, name-carries-its-role for `DbOrder`.
- (Rules, the code and tests) `relationsOrderToSQL` checked at the pin: it returns `SQLChunk[] | undefined`, undefined for an empty order. `new SQL(chunks)` is accepted by the core builder's `orderBy` (type check, unit test and integration runs).
- (Rules, the code and tests) Removed-case table, commit 3 (toggles): matched by case names in config-toggle.test.ts and the settings' tests, no mutation run. Commit 5's price rows: read against the old tests; I ran only the mutations named in the findings and tags.
- (Rules, the code and tests) The clock moved inside repository cases, though case-owns-its-environment allows it only for a delay or an expiry: chat's repository cases do the same and the last review passed it, so not raised.
- (Rules, the code and tests) scripts/llm-price/refresh-llm-price.command.ts: read, type-checked and linted, not run, as it calls the live page. What it prints when (b)'s losing refresh dies was not seen.
- (Rules, the code and tests) deploy/deploy.md, principles/deployed-names.md, principles/deliveries.md, principles/flows.md, principles/services.md, principles/imports.md and typescript/typescript.md: inconclusive. They are listed by `make review-rules`, but I did not read them whole.
- (Rules, the code and tests) usage-rule-repositories-v6.diff and usage-instructions-v6.diff: not judged beyond option (b)'s own doc lines, as they belong to another part.
- (Rules, the code and tests) The Shape's size figures, the timings of Decision 9, the (a) rows of the race and clock tables, and the guards not taken: not rerun.
- (Rules, the code and tests) Files of the main diff that v6 did not change (the limiters, calculators, settings, ConfigToggle, llm-usage files): not judged again, except where the removed-case table names them.
- (Rules, the instructions, docs and the rule detail) Item (5), usage-rule-repositories-v6.diff: judged, no finding. rule-reads-whole-alone: none, as `catalogue`, `product` and `price` are the clause's own neutral words and no project name appears. rule-is-one-trait: none; it is a case of the question the storage answers, and it sits in Applicability. line-read-two-ways-has-an-example: none; the `wrong → right` shows that the statement picks, not the code. rules-agree-where-they-meet: none, with the other clauses of repositories.md read whole; the example agrees with `the storage answers the question whole`. line-earns-its-place: none. instruction-file-within-its-limit: none, 115 lines by `wc -l`.
- (Rules, the instructions, docs and the rule detail) What the rule's text covers: `selectNewest` under (a) (newest by time) and under (b) (last version), since `current row per product, which the statement picks` names no column. It admits nothing more: it is limited to a never-updated history, to `that one reader`, and to a pick made in the statement. It does not cover `getOne`, whose fixed order the Assumed line already carries.
- (Rules, the instructions, docs and the rule detail) RD1 to RD10 of the last review: each read in the copy against its End, and all ten are applied. architecture.md:90 stays, as the End of RD3 says. RD6 is drawn in both variants; my RD3 and RD4 concern only the wording of those two bullets.
- (Rules, the instructions, docs and the rule detail) The lines the levels' commit left for L4: all four are applied and true (testing.md's race and rollback sentence, its seams row below `repository, S3 or SQS`, its doubles table line; tooling.md's `flow` row and `apps/e2e/api/` line). No line the instructions diff writes uses `e2e` for a kind of test; what is left names the run, a folder or an entry. No text of the tests' rules is in the diff.
- (Rules, the instructions, docs and the rule detail) Limits by `wc -l` in the copy: application/CLAUDE.md 113 under (a) and (b), kernel/CLAUDE.md 42, data/models.md 120, data/repositories.md 115, principles/simplicity.md 94. Interim texts of commit 1, wrapped at 100 columns: 7, 3 and 2 lines in place of 6, 3 and 3, so application/CLAUDE.md stays at exactly 120, with no line to spare.
- (Rules, the instructions, docs and the rule detail) The Markdown lint that `make doc-lint` runs exits 0 on both copies, (a) and (b), and I saw it refuse a planted bad path. This confirms the Shape's claim for the final state only.
- (Rules, the instructions, docs and the rule detail) Search for missed lines, for each option, over docs/knowledge, README.md, every CLAUDE.md and .claude/rules: no line gives a price an `updated_at` or `updatedAt`, none says a model has one row, no `DbOrder` is left under (b), and under (b) no line says outright that `created_at` orders prices, apart from my RD1 and RD2. database.md:66 (`A rule across rows is a partial unique index`) names no plain unique index, but it was already so with today's unique index on `model`, so it is not raised.
- (Rules, the instructions, docs and the rule detail) The interim texts of commits 1 to 4 against each commit's own tree: only those quoted for application/CLAUDE.md were read, as I built the final state alone. The interim texts of architecture.md and glossary.md were read, not checked against a tree.
- (Rules, the instructions, docs and the rule detail) The code and test diffs, items (1) to (4), the migration, and the tags of the Assumed lines: read only as the source of truth for the doc lines, not judged; they are not my part.
- (Rules, the instructions, docs and the rule detail) roadmap.md: the edited items and their line references into the price page client, the meter, the calculator and the global budget were checked in the copy; the rest of the file was not read.
- (Rules, the instructions, docs and the rule detail) Whether the new instruction and rule lines change what an agent does: no replay was run.
- (Rules, the instructions, docs and the rule detail) Nothing was run on Postgres; the races of Decision 11 are the Shape's runs.
- (Design) Integration tests as written (the repository's, the use case's and the table's e2e files): read, not run, because the project's e2e global setup starts the emulator's stand. The same scenarios ran through the real use case and repository on my own postgres:18-alpine with each option's migration. D3's claim that no drawn case turns red is from reading the cases.
- (Design) packages/db/__tests__/db-order.test.ts, the retitled case of llm-price-changes.test.ts and the case of two prices of one instant: read only in the diffs; not mutated.
- (Design) The table of removed cases: read, not checked case by case against the deleted files.
- (Design) usage-instructions-v6.diff and the ten doc fixes RD1 to RD10: applied cleanly and read only at the lines on prices, orders and refreshes; the rest belongs to the Rules pass.
- (Design) usage-rule-repositories-v6.diff and Decision 13: applied and read. Its text describes `selectNewest` under both options and I found no design fault, but whether it reads one way to an agent was not tested.
- (Design) The regenerated snapshot.json files: not read; only each migration.sql was applied.
- (Design) make check, make migration-check and make llm-prices against the live page: not run. The command's output on a lost race came from a stand-in command over the real use case, with the page client mocked. Exit code 1 was seen on another SqlError defect of the same path (integer out of range), not on the unique violation itself.
- (Design) Type check and unit tests of option (b) in my copy: `tsc -b application` printed no error, and 61 unit cases of usage and packages/db passed. Option (a)'s copy was not type-checked or unit-tested by me.
- (Design) Two refreshes in separate processes, and a schedule: races were run as two fibers over one pool in one process.
- (Design) Parts of the Shape unchanged since the fifth revision (rows 1 to 6, the settings, the spend checks, the meter): not reviewed again.
- (Design) My Postgres container is removed. The two copies stay under /private/tmp/claude-501/s/081770698815/scratchpad/l4v6-review-design/.
