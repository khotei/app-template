# The review of L4’s eleventh draft (`usage-shape-v11.md`)

The whole result of the workflow `review-l4-shape-v11`, run on 2026-12-24 over the draft at `1477e821b7`: four agents (`reviewer` for Rules and for Design, and a second reader for each), all `opus high`, 956,070 tokens, 149 tool calls, about 12 minutes. Home and temp paths are replaced by placeholders. What the main session decided on each finding is in `lab.md`, L4’s Notes.

## Summary

20 findings from 2 of 2 reviewers; second readers gave 20 verdicts (19 confirmed, 1 refuted, 0 unsettled)

## The findings, one line each, with the second reader’s verdict

- R1 [rules] rule concurrent-rule-is-a-guard-in-the-write; update-takes-the-record-just-read (L11's rules diff) (strict) application/supporting/usage/services/facade/llm-price-refresher.service.ts:52 — Each updated price is written under the read times of ALL updated prices, not its own. If a rival's change of Sonnet is stamped in the same millisecond as Haiku's stored updatedAt and commits after the read, the refresh stores over the rival and answers success. Very low likelihood. Decision 2 does not name this cost, and docs/knowledge/database.md:291 states the opposite. — shown — second reader: confirmed: The behaviour is real, but close to unreachable. The rival must stamp Sonnet in the same millisecond as Haiku's stored time, yet commit after the refresh read, and `make llm-prices` is the table's only writer. L11's `write-names-its-rows` allows 'one condition for all' on a list, so the shared where is an allowed form; its unstated cost and the false docs sentence are the defect. The proposed fix holds: with `Effect.forEach(update, (price) => prices.update(price, { updatedAt: [price.updatedAt] }))` the same probe died and kept the rival's 2020. The 3 integration cases of the refresher, my 4 probe cases, usage's 60 unit cases and `tsc -b` stayed green. It leaves the list overload of `update` with no production caller, which part 354 accepts. — fix: updated: Effect.forEach(update, (price) => prices.update(price, { updatedAt: [price.updatedAt] })), the list overload staying on the repository; or, if the owner keeps the shared where, state this cost in Decision 2 and correct the docs sentence.
- R2 [rules] rule backend-behaviour-proven-on-the-backend (strict) application/supporting/usage/__e2e__/services/facade/llm-price-refresher.service.e2e.ts:88 — The rule asks a race to be shown by rival requests sent at once, with an outcome that holds whichever wins. The only race case places a rival update in sequence inside the page read, and no case has two refreshes that both create a price, which the unique index decides. The Shape ran both as a probe but lands no case. — n/a — second reader: confirmed: The case is missing, but the proposed fix does not hold as worded. A page that raises one price and adds one model stays green with the update's where removed, because the unique index alone kills the loser. The race needs a case where two refreshes at once only raise a stored price; that one is red without the where. A second one that only creates a price would show the index. The placed case stays, as it alone goes red when the two reads are swapped (`wrong-bodies.txt`, E9). — fix: Add one case with two refreshes at once over a page that raises one price and adds one model: one stored, one died, one row a model at the listed prices. Keep the placed case, which alone goes red when the two reads are swapped.
- R3 [rules] rule rule-reads-whole-alone; line-read-two-ways-has-an-example (strict) .claude/rules/data/repositories.md:92 — The Applicability line this draft adds is a legitimate exception, neither a duplicate nor one that swallows the rule. But its example update(prices, { updatedAt: [read.updatedAt] }) uses this project's word and hands a list under one time, which the refresh does not do. Its reason 'any change since moved that time' holds only for a record's own time where every writer renews it; R1's probe shows it false for a list under several times. — n/a — second reader: confirmed: The exception itself is sound for one record under its own update time, where every writer renews that time. The example shows another shape, in this project's word. The proposed text holds, but it covers only a record under its own time. If the owner keeps the shared where of R1, the refresh would fall outside the corrected line, so R1 and R3 should be settled together. — fix: "A copy written under its own update time as read, where every writer renews that time, may be older than a call to the outside: a change since has moved the time, so the write stops (`orders.update(order, { updatedAt: [order.updatedAt] })`)."
- R4 [rules] rule .claude/CLAUDE.md:112 (':recycle: refactor (no behaviour change)'); gitmoji-and-type (form) docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-v11.md:223 — Commits 2 and 4 are typed ':recycle: refactor', yet the Shape's own list of what an operator sees lands in them: a process with no variable set now starts (commit 2), and a refresh that loses a race now dies where it wrote over the rival (commit 4). — n/a — second reader: confirmed: Commits 2 and 4 each change what an operator sees, so `refactor` is the wrong type. L11.4 did use `refactor` with one stated behaviour change, but it is a single counter-example, while L3.17 is the exact precedent for commit 2. The fix holds: `:bug: fix` for both, with commit 4's message naming that a refresh losing a race now dies. This is a form point. — fix: Type both ':bug: fix', and have commit 4's message name the operator's change as commit 2's is planned to.
- R5 [rules] rule one-change-per-commit (strict) docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-v11.md:228 — Commit 3 deletes LlmUsageStore but its docs land with commit 4, so commit 3 is not whole: ai.md:138, architecture.md:232 and :343, glossary.md:190 and :223 and roadmap.md:916 name a class that is gone. — shown — second reader: confirmed: Commit 3 is not whole as planned, and stating the cost does not lift a strict clause. Moving the lines works, but the proposed list is short: ai.md:136 also names `LlmUsagePricing.build`, which commit 3 renames. The same holds for roadmap lines made false earlier: :1049 ('`LlmPricePageClient.read` has no test of its own') by commit 1, and :980 (the toggle's three copies) by commit 2. Each belongs in the commit that ends it. Landing rows 6 to 13 as one commit also satisfies the rule for `LlmUsageStore`. — fix: Move those lines into commit 3, leaving the sentences on both repositories to commit 4, or land rows 6 to 13 as one commit.
- R6 [rules] rule removed-case-leaves-its-claim-proven (strict) docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-v11.md:228 — The rule asks the change's message to name the case that now holds each removed case's behaviour; the plan names them only in general. No claim was found lost. — n/a — second reader: confirmed: This is a gap in the plan, not yet a break, since the rule binds a message that is not written. The fix holds in substance: the messages of commits 2, 3 and 4 each list the removed cases and the case that now holds each, as L11.4's 'Cases removed' does. I found no such table in `v11-runs/`, so the build has to write it. Commit 1 edits cases too and should be checked the same way. — fix: Put the report's table (removed case, what it held, the case that holds it now) into the messages of commits 2, 3 and 4.
- R7 [rules] rule argument-shapes-derive-from-the-model (L11's text: 'What a repository's insert takes is <Model>Insert') (form) application/supporting/usage/data/llm-usage.repository.ts:56 — Usage's two inserts take the bare model with no <Model>Insert type (llm-price.repository.ts:24 too), where all three neighbours follow the clause: chat.repository.ts:16, message.repository.ts:19, run.repository.ts:14. The Shape tags this open; the line settles it. — n/a — second reader: confirmed: The clause names the type an insert takes, makes no exception for a model with no relation, and all three neighbours follow it, so the point is settled rather than `open`. It is form only: for these two models the alias equals the model, so behaviour is the same. The proposed fix holds as built, and the docs sentence calling an `LlmUsage` and an `LlmPrice` 'whole' then goes. — fix: Export LlmUsageInsert = InsertOf<typeof LlmUsage> and LlmPriceInsert = InsertOf<typeof LlmPrice> and use them, and drop the docs sentence that explains the exception; or add a detail to the rule for a model that holds no relation.
- R8 [rules] rule application/CLAUDE.md:67 ('<Model>Policy (ensure…, is…, build… of what they compare)'); act-that-refuses-is-one-static (business-rules.md:51) (form) application/supporting/usage/domain/llm-price/llm-price-policy.ts:21 — diff is no check, and with this step it also makes a whole LlmPrice (:30), while a policy holds checks and a factory makes a model's values. The Shape tags the place open; these lines settle it. — n/a — second reader: confirmed: The lines settle that a policy is not the place for `diff`, so the Shape's `open` tag is wrong on that half. They do not fully settle the new home. L11's text allows a `<Model><Value>` group only the verb `build`, so `LlmPriceChanges.diff` rests on the verb list of `verb-marks-the-kind-of-work`, which names `diff(wanted, stored)`, and also needs a word in `application/CLAUDE.md`. Moving it, or admitting `diff` on that line, both work. It is a form point on a name the tree already has. — fix: LlmPriceChanges.diff in a file of its own, the option the Shape names, or one word in application/CLAUDE.md:67 that admits usage's diff.
- R9 [rules] rule rule-tested-once-at-its-lowest-unit (form) application/supporting/usage/__tests__/services/facade/user-llm-usage-calculator/user-llm-usage-limit.test.ts:14 — The 'false' row in each of the three settings' tests (also llm-usage-global-budget.test.ts:14 and chat's user-run-limit.test.ts:9) repeats ConfigToggle's own case; the 'true' row already shows both keys and the schema. The draft's wrong-bodies.txt, 'E2 the toggle is ignored', shows one wrong body of ConfigToggle turning the usage settings' rows red beside its own. — n/a — second reader: refuted: The 'false' row is not a repeat. It is the only case that shows this setting is switched by its toggle at all, which is what the outer unit adds; `ConfigToggle`'s own cases cannot see a caller that skips it. The 'true' row does not prove the toggle is read. Dropping the 'false' row would lose the claim that a toggle set to off means no limit, so the rows should stay. I ran the user's limit only; the budget's and the Run limit's tests have the same shape. — fix: Keep the 'true' row alone in each, as one it.effect.
- R10 [rules] rule fixture-is-a-default-and-its-variants; test-support-lives-with-its-users (form) application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts:91 — noTotals is declared again, value for value, though the same diff adds it to application/supporting/usage/__tests__/testing/llm-usage.test-fixture.ts:34. — n/a — second reader: confirmed: It is a plain duplicate of a shared fixture. The fix holds: I deleted the local constant and imported `noTotals` from `#testing/usage/llm-usage.test-fixture`. `tsc -b` printed nothing, `bun lint` found no problems and usage's 24 integration cases passed. The `LlmUsageTotals` import stays, as other cases of the file use it. — fix: Import it from #testing/usage/llm-usage.test-fixture, as the price's integration file imports its fixtures.
- R11 [rules] rule effect-generator-form (form) application/supporting/usage/__e2e__/services/facade/llm-price-refresher.service.e2e.ts:47 — The service is read by a combinator over it, Effect.map(LlmPriceRepository, …), which the clause excludes; it is the only such read a git grep over *.ts finds, so no neighbour takes its side. — n/a — second reader: confirmed: The line breaks the form clause and no neighbour takes its side. The fix holds: I wrote it as `Effect.gen(function* () { const prices = yield* LlmPriceRepository; return { read: () => meanwhile(prices).pipe(Effect.as(listed)) } })`. `tsc -b` and `bun lint` were clean, and the refresher's cases passed among usage's 24 on Postgres. — fix: Effect.gen(function* () { const prices = yield* LlmPriceRepository; return { read: … } })
- R12 [rules] rule application/CLAUDE.md:115 ("a repository's record<Entity>Writes(…)") (none (a CLAUDE.md line)) application/supporting/usage/__tests__/services/facade/llm-price-refresher.service.test.ts:21 — recordPriceWrites drops the model's name, where chat's recordChatWrites, recordMessageWrites and recordRunWrites keep it whole. — n/a — second reader: confirmed: The model is `LlmPrice`, so the line gives `recordLlmPriceWrites`. The rename holds: built in the copy, `tsc -b` and `bun lint` were clean and usage's 60 unit cases passed. It is a naming point with no effect on behaviour. — fix: Rename it recordLlmPriceWrites.
- D1 [design] behaviour Strong application/supporting/usage/services/facade/llm-price-refresher.service.ts:52 — One IN list of every read time guards every price, so a rival's write to one price passes when its new updated_at equals ANOTHER listed price's read time. Input: Haiku read at 12-01, Sonnet at 12-02, both to be updated; a rival writes Haiku at exactly 12-02 while the page is read. Outcome: the refresh succeeds and overwrites the rival's 777 with 110. Rare: it needs the same millisecond. usage-rules-v11.diff:11-12 ('any change since moved that time, so the write stops') is false for a list of several times. — shown — second reader: confirmed: One IN list guards each price by every listed price's read time, so a rival's write passes when its updated_at equals another listed price's read time. In practice it is almost unreachable: a rival writing after the read stamps a later time, so it takes the same millisecond or a clock that runs behind. The fix holds, `Effect.forEach(update, (price) => prices.update(price, { updatedAt: [price.updatedAt] }))`, which also drops the `Arr` import. It costs one repository span a price instead of one for the list. Parts 354 and 387 do not forbid it: the overload stays and the where is the caller's. It also makes the sentence of usage-rules-v11.diff:11-12, whose own example is one time for the list, true for the refresh. — fix: Effect.forEach(update, (price) => prices.update(price, { updatedAt: [price.updatedAt] })): same statements, exact guard. Run: typecheck, lint, usage's unit cases and 40 integration cases pass, and the same rival makes it die.
- D2 [design] intent docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-v11.md:14 — Part 394 keeps the behaviour, and 'What a user or an operator can see' leaves out one change: a price row written by hand with now() (microseconds) is no longer healed by a refresh. Input: such a row, then two refreshes. Outcome: both die with NoSuchElementError naming no model and the old price stays, where HEAD's code stores the listed price on the first refresh. Decision 2 names the cost but not that today's code heals the row. — shown — second reader: confirmed: A price row whose updated_at holds microseconds is healed by today's refresh and is never updated again under the draft, each refresh dying with an error that names no model. The code follows parts 331, 333 and 350, so only the statement is missing. It needs a row written by hand, as `make llm-prices` writes milliseconds. The fix holds: a fourth item in that section, in commit 4's message and in the PR's body. The fix of D1 does not cure it. — fix: Add it as a fourth item of that section, in commit 4's message and in the PR's body.
- D3 [design] wiring application/supporting/usage/services/facade/user-llm-usage-limiter.service.ts:32 — A check that answers a Result and is dropped compiles and lets every user past the limit; the same holds in llm-usage-global-budget-limiter.service.ts:34. At HEAD the same slip (a dropped yield*) is refused by tsc. Decision 6 states no cost. — shown — second reader: confirmed: A dropped Result compiles and lets every user past the limit, where the same slip on an Effect is refused by tsc today. The form itself is decided: `pure-code-returns-plain-values` asks for a Result, and chat's run limiter has the same form. So the end is to name the cost in Decision 6, with the one unit case per limiter that holds it. Both cases are already in the draft. — fix: Name this cost in Decision 6, with the two unit cases that hold it. No change within the decided form was found that makes tsc refuse it.
- D4 [design] design Strong application/supporting/usage/domain/llm-price/llm-price.model.ts:21 — The comments at :21-24 and :31, in a file the diff leaves alone, go stale: they say the closed LlmModel is the price's 'at the write' and that LlmModelPrice is a price 'as its import holds it and writes it', while after the draft insert and update take an LlmPrice whose model is any text (Decision 8). — n/a — second reader: confirmed: Both comments go stale with commit 4: the closed LlmModel now binds the listed price (what the page gives and the diff compares), not what is written. The fix holds: say in both places that LlmModel closes the listed price. The like comment in llm-usage.model.ts:31, 'the billed request's, at the write', stays true. — fix: In commit 4, reword them: LlmModel closes the listed price (LlmModelPrice), not the write.
- D5 [design] rule argument-shapes-derive-from-the-model (form) application/supporting/usage/data/llm-price.repository.ts:24 — insert takes the model itself with no <Model>Insert type, here and in llm-usage.repository.ts:56. L11's rules diff (domain-acts-rules-v5.diff:164-165) names it: 'What a repository's insert takes is <Model>Insert'. All three neighbours have it (at HEAD chat.repository.ts:16, message.repository.ts:19, run.repository.ts:12), so the draft's 'open' Assumed line is settled by a written line. — n/a — second reader: confirmed: The new text names the type whether or not the model has a relation, and no two neighbours agree against it, so a written line settles the Assumed line tagged `open`; it is `decided` for the alias. It is a form break only, since for these two models the alias holds the same fields as the model and behaviour does not change. The fix holds as proposed: `LlmPriceInsert` and `LlmUsageInsert`, each declared in its repository's file and used by the insert signatures. — fix: export type LlmPriceInsert = InsertOf<typeof LlmPrice> and export type LlmUsageInsert = InsertOf<typeof LlmUsage>, used by the insert signatures.
- D6 [design] design Worth exploring packages/config/config-toggle.ts:3 — The toggle's default is built through a schema constant (Schema.withDecodingDefault(Effect.succeed(false))) where the library has Config.withDefault (repos/effect/packages/effect/src/Config.ts:502). — shown — second reader: confirmed: The library's own default does the same work, so the `Toggle` schema constant and the `Effect` import can go. The fix holds: `Config.schema(Schema.Boolean, toggle).pipe(Config.withDefault(false), Config.flatMap(…))`. It is a plainer body inside one new unit, with no behaviour at stake. — fix: Config.schema(Schema.Boolean, toggle).pipe(Config.withDefault(false), Config.flatMap(…)), dropping the Toggle constant and the Effect import.
- D7 [design] design Worth exploring application/supporting/usage/data/llm-price.repository.ts:68 — The dispatch of update over one record or a list (updateGiven and three overload signatures, about 19 lines) now stands in three repositories: chat.repository.ts:101, run.repository.ts:82 and here. L6 takes the same form next. The draft's D4 line in Later names only the insert's half. — shown — second reader: confirmed: The dispatch of `update` over one record or a list is written three times, and one helper serves chat and price with every test green. I did not try Run: its update answers the variant of its argument, which this helper's type does not give. The helper is about as long as one copy, so it pays only as a shared unit. That is a new unit, so it goes to the owner beside the open `insertWith` question, as the finding says; the draft should only add it to that Later line, not build it. — fix: Put it to the owner together with the open insertWith question (minimal-inside-each-unit). The helper serves chat and price; Run's update answers the variant of its argument and keeps its own.
- D8 [design] intent docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-v11.md:194 — The list of what an operator can see omits the traces: the spans LlmPriceStore.*, LlmUsageStore.*, LlmUsageRepository.selectOne and LlmPriceRepository.selectOne/selectMany go, and select/getOne appear. docs/knowledge/observability.md:9 names spans as <Service>.<method>. The cited draft line is approximate: the section 'What a user or an operator can see'. — claimed — second reader: confirmed: The names and the number of spans in a trace of usage change, and the section does not say so. No page of docs/knowledge needs an edit for it beyond the docs diff, as observability.md gives the pattern and not the names. The fix holds: one line in that section and in the PR's body. It is a statement only, with no behaviour of the app at stake. — fix: One line in that section and in the PR's body.

## How each verdict was reached

- **R1: confirmed.** Ran my own probe over the draft at HEAD 1477e821b7 in a temp copy, on my own Postgres 18 container (removed after). The rival's `prices.update(sonnet)` ran inside the page read, with the TestClock set to Haiku's stored `updatedAt`. Output: 'both change, rival stamped at haiku time STORED over the rival [{"i":110,"m":"claude-haiku-5-5"},{"i":2010,"m":"claude-sonnet-5-5"}]'. Control: 'sonnet alone died [{"i":100,...},{"i":2020,...}]'. The docs diff's sentence 'any other write moves a row's `updated_at` out of it' is false for that input. Decision 2 lists two other costs and not this one.
- **R2: confirmed.** `backend.md:37` (strict) asks for 'a race: rival requests sent at once, asserting an outcome that holds whichever wins, red once the guard is removed'. The refresher's integration file has three cases. Its only rival is `prices.update(rivalSonnet)`, run in sequence inside `read` (:88 to :110). The two-refresh run exists only as `v11-runs/two-refreshes-probe.txt`. I built the proposed case and an update-only one on my Postgres: both green over the draft. With the where removed, only 'update only: of two at once one stores and one dies' (got 2 successes) and the existing placed case went red.
- **R3: confirmed.** Read the added text in `usage-rules-v11.diff`: 'A copy written under its update time as read may be older than a call to the outside: any change since moved that time, so the write stops (`update(prices, { updatedAt: [read.updatedAt] })`)'. `rule-reads-whole-alone` (strict) wants no domain word of this project and a neutral domain such as `Order`; the rest of the block uses `{ ...order, note }`. The example hands a list, `prices`, under one record's time. R1's run shows a list under several times being stored over a rival's change.
- **R4: confirmed.** `.claude/CLAUDE.md:112`: '`:recycle:` refactor (no behaviour change)'. The Shape types commits 2 and 4 `:recycle: refactor` (:223, :225), while :214 lists what an operator sees change. Ran the two settings with no variable set: at HEAD 'no variable at all: limit Failure, budget Failure', in the draft 'limit Success, budget Success'. For commit 4, HEAD's update carries no time in its where, and my run with the where removed let both of two refreshes store. History agrees: L3.17 (82197d7d52, 'Name the Run limit's wrong key alone at start'), L2.68 and L11.5 are all `:bug: fix`.
- **R5: confirmed.** `git grep -nE 'LlmUsageStore|LlmPriceStore' HEAD -- docs/knowledge` gives LlmUsageStore at ai.md:138, architecture.md:232 and :343, glossary.md:190 and :223, and roadmap.md:916. Row 6, in commit 3, deletes `services/llm-usage/`. The Shape admits it at :228: 'between commits 3 and 4 they still name `LlmUsageStore`'. `one-change-per-commit` asks for a unit with 'its tests and docs with it', and whole is a strict clause. No part of the owner's bends it.
- **R6: confirmed.** `levels.md:49` to :58 (strict): each removed behaviour has another case that turns red, 'and the change's message names it'. The Shape's :228 says only that the claims are 'held by the repositories' integration cases and by `ConfigToggle`'s', and its commits table asks a special message of commit 2 alone, about the operator. The ninth revision's plan did ask it ('Its message names the toggle's removed cases and where they are proven', lab.md:1525), and L11.4's message carries such a list. I read the list of cases the diff removes against the new ones and found no lost claim.
- **R7: confirmed.** L11's text of `argument-shapes-derive-from-the-model`: 'What a repository's insert takes is `<Model>Insert`, the model less the relations a read alone fills'; its Tier puts the type names under form. Neighbours: chat.repository.ts:16, message.repository.ts:19 and run.repository.ts:12 (the finding says :14) each export an `InsertOf<typeof …>`. The draft's two inserts take `LlmUsage` and `LlmPrice` bare. I built the 'after' with both aliases: `tsc -b` printed nothing, 60 unit and 24 integration cases passed, and `bun lint` said 'No problems in 54 files'.
- **R8: confirmed.** `application/CLAUDE.md:67`, whose words L11's diff keeps: '`<Model>Policy` (`ensure…`, `is…`, `build…` of what they compare)'. L11's `act-that-refuses-is-one-static`: 'A policy is the checks of an act or of a model; a factory makes a model's values'. `LlmPricePolicy.diff` checks nothing, and at :30 it now makes `new LlmPrice({ ...row, ...price })`. `git grep` over `*policy.ts` shows every other policy of the modules holding only `ensure…`, `is…` or `build…`, plus one constant. An earlier review of this step raised it and the draft was then fixed to `LlmPriceChanges.diff` (lab.md:1657).
- **R9: refuted.** Ran it in the copy. I replaced `ConfigToggle.build('USER_SPEND_LIMIT_ENABLED', …)` in `user-llm-usage-limit.ts` with `Config.map(Config.schema(LlmUsageLimitFromUsd, 'USER_SPEND_LIMIT_USD'), (v) => Option.some(v))`, a limit that ignores its toggle. With both rows: '1 failed | 1 passed', red on 'gives none of the dollars set while off'. With the 'true' row alone: '1 passed', and usage, apps, packages/config, runtime and scripts together: '254 passed'. `tsc -b` was clean too.
- **R10: confirmed.** In the copy, `__e2e__/data/llm-usage.repository.e2e.ts` declares `const noTotals = new LlmUsageTotals({…})` with six zeros, and `__tests__/testing/llm-usage.test-fixture.ts`, changed by the same diff, exports the same value under the same name. The refresher's integration file already imports from `#testing/usage/…`. `test-support-lives-with-its-users`: 'When a second file needs one of these, it moves, once, to the shared support nearest both files' (form).
- **R11: confirmed.** `functions.md:71`: 'A service is read by `yield*` at the top of the generator that uses it … never by `use`, `useSync` or a combinator over the service' (form). The draft's line :47 is `Effect.map(LlmPriceRepository, (prices) => ({ … }))`. A `git grep -nP` over `*.ts` and `*.tsx` for a combinator, a `.pipe` or a `.use` on a capitalised service returned that one line alone.
- **R12: confirmed.** `application/CLAUDE.md:117` to :118 (not :115): 'a repository's `record<Entity>Writes(…)`'. The draft declares `function recordPriceWrites(stored: ReadonlyArray<LlmPrice>)` at line 21 of the refresher's unit test, a recorder standing in for `LlmPriceRepository`. The other repository recorders keep the model's name whole: `recordChatWrites`, `recordMessageWrites` and `recordRunWrites` in `chat-repository.test-fake.ts:52`, :129 and :143.
- **D1: confirmed.** Ran the draft in my own copy of 1477e821b7 with a Postgres 18 of my own and the real LlmPriceRefresher and LlmPriceRepository. Haiku was read at 12-01 and Sonnet at 12-02; a rival set Haiku to 777 while the page was read. Command: `bun --bun vitest run --config vitest.pg.config.ts <probe>`. Output: 'rival at sonnet time stored haiku 110, sonnet 2010'; 'rival at another time [+1 ms] died haiku 777, sonnet 2000'; 'rival at sonnet time, only haiku changed died haiku 777'. With the proposed fix all three rivals die. The fixed copy passed 44 of 44 integration cases (the draft's 40 plus my 4) and 60 usage unit cases. The type check named no error in the draft's files, only `process.env` in my probe file.
- **D2: confirmed.** Ran both trees on my own Postgres with a Haiku row at input price 1 and updated_at '2026-12-01 10:00:00.123456+00'. Draft: 'micro refresh 1 died Cause([Die(NoSuchElementError)]) i:1' and 'micro refresh 2 died … i:1'. HEAD: 'HEAD micro refresh stored [{"i":100}]'. The section 'What a user or an operator can see' lists three items and not this one; Decision 2 says such a row's 'refresh dies each run' and does not say that today's code stores the listed price.
- **D3: confirmed.** In my copy I replaced `yield* Effect.fromResult(check)` by the bare check in both limiters. `make typecheck` exited 0 and `bun lint` printed 'No problems in 369 files'. The usage unit suite gave '2 failed | 58 passed': 'of a user who spent their limit in their period fails, renewing at the period's end' and 'of a spend at the budget fails, renewing at the term's end'. At HEAD, with the `yield*` dropped in user-llm-usage-limiter.service.ts:32, the type check printed 'error TS377001: This Effect value is neither yielded nor used in an assignment. effect(floatingEffect)'. I ran the HEAD side for the user limiter only.
- **D4: confirmed.** Read the file as the diff leaves it; usage-shape-v11.diff holds no hunk for llm-price.model.ts (grep count 0). Lines 22-23: 'the closed `LlmModel` is the price's, at the write'. Line 31: 'a price as its import holds it and writes it'. After the draft, llm-price.repository.ts:24-43 inserts and updates `LlmPrice`, whose `model` is `Schema.String`. `git grep LlmModelPrice` outside tests finds only the page client (:15, :103, :131), the policy (:4, :22) and the declaration. At HEAD `LlmPriceStore.create` and `update` took `LlmModelPrice`, so the comments were true there.
- **D5: confirmed.** Quoted domain-acts-rules-v5.diff:164-165: 'What a repository's insert takes is `<Model>Insert`, the model less the relations a read alone fills'. The rule's Tier: 'form: the derivation, the type names, the declaring file'. Neighbours that follow it: chat.repository.ts:16, message.repository.ts:19 and run.repository.ts:12, each an `InsertOf`. The draft's llm-price.repository.ts:24-27 and llm-usage.repository.ts:56-59 take the model itself. I built the after with `InsertOf` aliases in both files: type check exit 0, lint 'No problems in 369 files'. With those aliases still in place, 266 application unit cases and 54 integration cases passed.
- **D6: confirmed.** Built the after in my copy and ran `ConfigToggle.build` over 12 environments through both `ConfigProvider.fromUnknown` and `fromEnv`. The outputs were identical but for the text of one error on a toggle that is an object or an array ('Expected "true" | "false" | undefined' against without 'undefined'), which no process environment can hold. Type check exit 0, lint clean, 297 unit cases passed. `Config.withDefault` stands in repos/effect/packages/effect/src/Config.ts near :502, and kernel/config/config.ts:7 already uses it for LOG_LEVEL.
- **D7: confirmed.** `git grep updateGiven` finds chat.repository.ts:101 and :118, run.repository.ts:82 and :99, llm-price.repository.ts:68 and :85. The draft's D4 line in Later names only the body of `insert`. I built a helper `eachOrOne(span, updateOne)` in the price and the chat repositories: type check exit 0, lint 'No problems in 369 files', 266 application unit cases, and 54 integration cases on my own Postgres (usage's and the kernel's 40 plus chat.repository.e2e.ts).
- **D8: confirmed.** Compared the names in `Effect.fn('…')` under application/supporting/usage in the two trees by `git grep` and `diff`. Gone: LlmPriceStore.create, getOne, list, update; LlmUsageStore.create, getFirst, sum; LlmPriceRepository.selectOne, selectMany; LlmUsageRepository.selectOne. New: LlmPriceRepository.getOne, select; LlmUsageRepository.select. docs/knowledge/observability.md:9-10 tells an operator that a trace shows 'the services' `Effect.fn('<Service>.<method>')` spans'. The draft's section 'What a user or an operator can see' names no span.

## The tags of the `Assumed:` lines (the Rules reviewer)

- open: Line 5: must a read of usages state a limit? Picked: yes, in the type. — .claude/rules/data/repositories.md:35 'an order or a limit is an option of a read and never changes its return type' does not say whether the type requires it. Needs the owner's taste. The line's 'Other option: optional, as chat's select has it' is wrong: chat's SelectOptionsOf holds orderBy alone (kernel/data/relations.ts:41-43).
- decided: Line 6: where does the comparison of prices live? Picked: LlmPricePolicy.diff. — application/CLAUDE.md:67 '`<Model>Policy` (`ensure…`, `is…`, `build…` of what they compare)'; .claude/rules/principles/business-rules.md:51 (L11's text) 'a policy is the checks of an act or of a model; a factory makes a model's values'. The pick is against it: R8. The Shape tags it open.
- decided: Line 7: do usage's inserts take InsertOf? Picked: no, the model itself. — .claude/rules/principles/arguments.md:31 (L11's text) 'What a repository's insert takes is `<Model>Insert`, the model less the relations a read alone fills'. The pick is against it: R7. The Shape tags it open.
- decided: Line 1: what stops a rival's price? Picked: the caller's where over the times read. — concurrent-rule-is-a-guard-in-the-write; lab.md parts 331, 333, 387. The pick follows; one where of all the times for a list is finding R1.
- decided: Line 2: does the command need an integration test of its own? Picked: no. — behaviour-proven-at-its-lowest-level ('integration: what the backend decides for one statement or for several together'); rule-tested-once-at-its-lowest-unit. The parts the Shape cites (333, 350) do not speak of a test.
- decided: Line 3: who generates the id? Picked: the caller, right before the write. — repository-question-is-a-where (L11's text) 'made by its caller, its id and times included'; effect-model-variants (L11's text) 'run by a write or by the one function the project's instructions name'.
- decided: Line 4: the form of a read. Picked: select and getOne. — name-carries-its-role, the Repository row (L11's text): '`getOne` for a read of one record whose absence fails'; lab.md part 354.
- decided: Line 8: a copy read before the page and written after it. Picked: yes, under its update time. — two-rules-pull-apart step 1 (the owner's explicit instruction): lab.md part 287, answer 3, kept by part 333 ('the list before the page (answer 3)'), over update-takes-the-record-just-read, .claude/rules/data/repositories.md:89-90 'after any call to the outside'. The Shape names the line it bends and its cost, so no finding. The Shape tags it open.

## Not judged, as each pass says

- rules not judged: `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-docs-v11-over-3edd060c15.diff` beyond the lines R1, R5 and R7 cite, as it is outside this pass's file list; `pull-requests.md`, as there is no PR yet.
- design not judged: the docs diffs (`usage-docs-v11-over-3edd060c15.diff`, `usage-docs-v11.diff`), searched for a few names but not read; the rules diff as rules text (the Rules pass), except the sentence in D1; the page parse of `llm-price-page.client.ts` beyond its change to `Result`; the drafted unit test files not opened (`llm-price-page.client.test.ts`, `llm-usage-pricing.test.ts`, `llm-usage-totals-policy.test.ts`, the limiters', settings' and calculator's), run but not read; the split into commits, not rebuilt one by one.

## Report: rules

### Rules pass (R) on the eleventh draft of L4, `usage`

**Result:** 12 findings, 6 on a strict clause and 6 on a form clause. No finding asks for a redesign. The two to settle before the build are R1 (the guard accepts another price's time) and R4 (two commits typed `refactor` change what an operator sees).

**What I ran**
- I judged the code as `usage-shape-v11.diff` leaves it. I used a copy of `1477e821b7` in the scratchpad, with the docs diff, L11's `domain-acts-rules-v5.diff` and `usage-rules-v11.diff` applied over it in that order. All four applied cleanly.
- In that copy, `bun --bun vitest run --project unit application/supporting/usage packages/config kernel/data application/core/chat/__tests__/infra/settings` gave 22 files and 103 passed.
- Usage's integration cases passed on a Postgres 18 container of my own. `make doc-lint` with both rules diffs applied exited 0.
- The container and the copy are removed. The tree is untouched.

Paths are relative to the worktree `<the worktree>`. Line numbers are those of the file as the diff leaves it, except lines of the draft `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-v11.md`, called "Shape" below.

### Findings, strict

- **R1** `application/supporting/usage/services/facade/llm-price-refresher.service.ts:52-54` — `concurrent-rule-is-a-guard-in-the-write` (strict: conditioned on what the record held "as its caller read it") and L11's `update-takes-the-record-just-read` ("states that column as read as its condition").
  - **Break:** each price is written under the times of all the updated prices, not under its own.
  - **Input:** Haiku is read at time T and Sonnet at an older time. A rival's change of Sonnet, stamped T, commits while the page is read. Both prices differ on the page.
  - **Wrong outcome:** the refresh stores over the rival and answers success.
  - **Shown** by a probe on Postgres (output in the finding's `command`). With Sonnet alone in the update list, the same rival is caught and the refresh dies.
  - **Likelihood:** very low. It needs two writes stamped in the same millisecond, one committed before the read and one after. Decision 2 of the Shape names two costs of the shared where and not this one. The new sentence at `docs/knowledge/database.md:291` ("any other write moves a row's `updated_at` out of it") is false for the same reason.
  - **Fix:** `updated: Effect.forEach(update, (price) => prices.update(price, { updatedAt: [price.updatedAt] }))`. The list overload of part 354 stays on the repository. Part 354 does not say this caller must use it, and `variation-is-a-value` calls a write of other values on each record "one call per record". If the owner keeps the shared where, state this cost in Decision 2 and correct the docs sentence.

- **R2** `application/supporting/usage/__e2e__/services/facade/llm-price-refresher.service.e2e.ts:88` — `backend-behaviour-proven-on-the-backend` (strict, `.claude/rules/tests/backend.md:37`: "a race: rival requests sent at once, asserting an outcome that holds whichever wins").
  - **Break:** the only race case is a rival update placed in sequence inside the page read, so one order alone is tried. No case has two refreshes that both create a price, which `llm_prices_model_index` decides.
  - The Shape already ran both as a probe (`v11-runs/two-refreshes-probe.txt`), but it lands no case.
  - **Fix:** add one case with two refreshes at once, over a page that raises one price and adds one model. Assert that one stored, one died, and each model has one row at the listed price. Keep the placed case, as it alone goes red when the reads are swapped (`wrong-bodies.txt`, "E9 the page is read before the stored prices").

- **R3** `.claude/rules/data/repositories.md:92-94` (as `usage-rules-v11.diff` leaves it) — `rule-reads-whole-alone` and `line-read-two-ways-has-an-example` (both strict).
  - **Is the line a second statement of a requirement?** No. The Requirement says the record is read "after any call to the outside", and this line takes the one case where it need not be. An Applicability is the right field.
  - **Does it swallow the rule?** No. The Purpose, that no rival's change is undone, still holds under the condition.
  - **What fails, first:** the example `update(prices, { updatedAt: [read.updatedAt] })` uses this project's word `prices`. It also hands a list under one time, which would refuse every price read at another time and is not what the refresh does.
  - **What fails, second:** "any change since moved that time" is true only where every writer renews the time and the condition names that record's own time. R1's probe shows it false for a list under several times. `write-names-its-rows` (`:65`) puts a list "under one condition for all", so the two lines meet exactly there.
  - **Fix:** "A copy written under its own update time as read, where every writer renews that time, may be older than a call to the outside: a change since has moved the time, so the write stops (`orders.update(order, { updatedAt: [order.updatedAt] })`)."

- **R4** Shape:223 and Shape:225 — `.claude/CLAUDE.md:112` ("`:recycle:` refactor (no behaviour change)"), which `gitmoji-and-type` asks for (form). `behaviour-only-as-asked` has the message state what is added.
  - **Break:** the Shape's own "What a user or an operator can see" (Shape:214) lists changes that land in these two commits. Commit 2 lets a process start with no variable set, where it failed. Commit 4 makes a refresh that loses a race die, where it wrote over the rival. Both are typed `:recycle: refactor`.
  - **Fix:** type both `:bug: fix`, and have commit 4's message name the operator's change as commit 2's is planned to.
  - I list this among the strict ones because a reader of `git log` acts on "no behaviour change". The clause itself is form.

- **R5** Shape:228 — `one-change-per-commit` (strict: "whole and green", "its tests and docs with it").
  - **Break:** commit 3 deletes `LlmUsageStore`, but its docs land with commit 4. After commit 3, `docs/knowledge/ai.md:138`, `architecture.md:232` and `:343`, `glossary.md:190` and `:223`, and `roadmap.md:916` name a class that is gone. The Shape states this cost and names no rule for it.
  - **Fix:** move those lines into commit 3 and leave the sentences on both repositories to commit 4, or land rows 6 to 13 as one commit.

- **R6** Shape:228 — `removed-case-leaves-its-claim-proven` (strict: "the change's message names it").
  - **Break:** the plan names the holders only in general ("the repositories' integration cases and `ConfigToggle`'s").
  - I found no lost claim. The table below can go into the messages.

### Findings, form

- **R7** `application/supporting/usage/data/llm-usage.repository.ts:56-59` and `application/supporting/usage/data/llm-price.repository.ts:24-27` — `argument-shapes-derive-from-the-model` (form, `.claude/rules/principles/arguments.md:31` with L11's text: "What a repository's insert takes is `<Model>Insert`").
  - **Break:** usage's inserts take the bare model. All three neighbours follow the clause: `chat.repository.ts:16`, `message.repository.ts:19`, `run.repository.ts:14`.
  - **Fix:** `export type LlmUsageInsert = InsertOf<typeof LlmUsage>`, `export type LlmPriceInsert = InsertOf<typeof LlmPrice>`, and the sentence at `docs/knowledge/database.md` that explains the exception goes. The other end is a detail in the rule for a model that holds no relation.

- **R8** `application/supporting/usage/domain/llm-price/llm-price-policy.ts:21-36` — `application/CLAUDE.md:67` ("`<Model>Policy` (`ensure…`, `is…`, `build…` of what they compare)") and L11's `act-that-refuses-is-one-static` (form, `.claude/rules/principles/business-rules.md:51`: "a policy is the checks of an act or of a model; a factory makes a model's values").
  - **Break:** `diff` is no check. With this step it also makes a whole `LlmPrice` (`:30`), which it did not before.
  - **Fix:** `LlmPriceChanges.diff` in a file of its own, the option the Shape names, or one word in `application/CLAUDE.md:67` that admits usage's `diff`.

- **R9** `application/supporting/usage/__tests__/services/facade/user-llm-usage-calculator/user-llm-usage-limit.test.ts:14`, `application/supporting/usage/__tests__/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget.test.ts:14`, `application/core/chat/__tests__/infra/settings/user-run-limit.test.ts:9` — `rule-tested-once-at-its-lowest-unit` (form).
  - **Break:** the `false` row in each repeats `ConfigToggle`'s own case. A setting adds only its two keys and its schema, and the `true` row shows all three, since a misspelt toggle key gives none. The draft's own `wrong-bodies.txt`, "E2 the toggle is ignored", shows one wrong body of `ConfigToggle` turning the usage settings' `false` rows red beside its own.
  - **Fix:** keep the `true` row alone, as one `it.effect`.

- **R10** `application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts:91-98` — `fixture-is-a-default-and-its-variants` and `test-support-lives-with-its-users` (form).
  - **Break:** `noTotals` is declared again, value for value, though this same diff adds it to `application/supporting/usage/__tests__/testing/llm-usage.test-fixture.ts:34`.
  - **Fix:** import it from `#testing/usage/llm-usage.test-fixture`, as the price's integration file imports its fixtures.

- **R11** `application/supporting/usage/__e2e__/services/facade/llm-price-refresher.service.e2e.ts:47` — `effect-generator-form` (form: a service is never read by "a combinator over the service").
  - **Break:** `Effect.map(LlmPriceRepository, (prices) => …)`. It is the only such read a `git grep` over `*.ts` finds, so no neighbour takes its side.
  - **Fix:** `Effect.gen(function* () { const prices = yield* LlmPriceRepository; return { read: … } })`.

- **R12** `application/supporting/usage/__tests__/services/facade/llm-price-refresher.service.test.ts:21` — `application/CLAUDE.md:115` ("a repository's `record<Entity>Writes(…)`"), no Tier.
  - **Break:** `recordPriceWrites` drops the model's name, where chat's `recordChatWrites`, `recordMessageWrites` and `recordRunWrites` keep it whole.
  - **Fix:** `recordLlmPriceWrites`.

### Where each removed claim lives now (for R6)

| Removed case | What it held | The case that holds it now |
|---|---|---|
| `LlmPriceStore.create`, the list | a UUIDv7 id at the clock's time | refresher unit, "creates the price of a model with none…" |
| the same | one statement for the list | price integration, "of a list with a model that has a price dies and stores none of it" |
| `LlmPriceStore.create`, no price | nothing inserted | price integration, "of an empty list stores nothing and returns none" |
| `LlmPriceStore.update` | the four prices and a renewed `updatedAt`, returned | price integration, "writes the four prices and a moved updatedAt on its own row…" |
| `LlmPriceStore.list` | every price, decoded | price integration, "is every price, that of a model the app no longer calls too" |
| price integration, update of a model with no row | dies, writes nothing | "of a price changed at another time than its where names dies and leaves it" |
| `LlmUsageStore.create` | id and time generated, the row stored | meter unit, "of the client's request writes $name…"; usage integration, "of $name stores it whole and returns it" |
| `LlmUsageStore.sum` | the totals, the where's times as dates | usage integration, "totals $name"; `Where.encode`, "turns a DateTime into its Date…" |
| `LlmUsageStore.getFirst` | the first in creation order, or none | usage integration, "of one in creation order returns $name"; period calculator unit, for the options it hands |
| the same | a usage of a model no longer called is read | usage integration, "a usage of a model the app no longer calls" |
| refresher unit, a model the page no longer lists | left as stored | `LlmPricePolicy.diff`, "leaves a stored model the list lacks" |
| `LlmPricePolicy.diff`, one new and one changed | both in one diff | refresher unit, "creates the price of a model with none, updates one that differs…" |
| the three settings: unset, off with an unreadable value, on without its value, a toggle neither true nor false | each outcome and the key it names | `ConfigToggle.build`'s cases |

Nothing is reported lost.

### The points the brief asked to look at hardest

- **The refresh's guard:** R1, R2 and R3.
- **The list update:** within L11's `write-opens-no-transaction` ("an update of a list one a record, and opens no transaction") and `write-names-its-rows` ("under one condition for all"). The refresher opens the transaction. None.
- **Row 10, `kernel/data/data-where.ts:42-69`:** none. A `DateTime` becoming its `Date` is already this unit's purpose, alone and in a range, so the list is more of the same purpose (`unit-keeps-one-purpose`). No business rule enters the kernel, and a case covers it (`kernel/data/__tests__/data-where.test.ts:58`).
- **`ConfigToggle`:** none. It is a composed unit for the callers that need it (`wrap-or-compose-by-who-needs-it`). Its body is the form `effect-module-for-the-shape` names for a toggled setting. It replaces three copies (`one-source-per-fact`) and knows no app (`packages/CLAUDE.md`). That the rule's clause still tells an agent to write the form inline is already a line of `lab.md`'s `## Later`.
- **The refresher's integration file:** it is at the right level by `behaviour-proven-at-its-lowest-level` (a rollback and a guarded write at the service, over Postgres). Its rollback case makes the backend refuse one write, as `backend-behaviour-proven-on-the-backend` asks. The race is R2.

### The draft's rules diff, by the checks of `rules-check`

- **`.claude/rules/data/repositories.md`:** H1 no duplicate, G2 passes, P2 and X1 fail (R3), Z1 115 lines.
- **`application/CLAUDE.md`:** L2, L3, H1, H3 and E1 pass. Each edited line is a fact of a folder this file covers, and none restates a rule. The cut words `<Name>Statement` and `setColumns` name nothing in `application`, `kernel` or `packages` (`git grep`). Z1 118 lines, two under the limit. The line on `<Model>Policy` is not edited and disagrees with the code (R8).
- **`kernel/CLAUDE.md`:** none. 42 lines.

### The rule files, each read whole

- **`always/`:** `always.md` none; `rules-for-rules.md` none.
- **`data/`:** `models.md` none; `repositories.md` R1 and R3; `tables.md` none, no table changes.
- **`deploy/deploy.md`:** none. The settings are the owner's, and the dollars are still read as the layer is built.
- **`effect/`:** `errors.md` none; `functions.md` R11; `layers.md` none; `modules.md` none; `schemas.md` none. `updateGiven` holding the span of `update` departs from `effect-function-form`, but `chat.repository.ts` and `run.repository.ts` agree on it, so no finding.
- **`principles/`:**
  - `arguments.md` R7; `business-rules.md` R8; `writes.md` R1.
  - None: `choices.md`, `comments.md`, `deliveries.md`, `deployed-names.md`, `failures.md`, `flows.md`, `functions.md`, `imports.md`, `module-edges.md`, `module-flows.md`, `modules.md`, `names.md`, `records.md`, `services.md`, `simplicity.md`, `steps.md`, `units.md`, `words.md`.
- **`tests/`:** `backend.md` R2; `cases.md` R9 and R10; `doubles.md` R10; `effect.md` none; `levels.md` R6; `source.md` none; `verdicts.md` none.
- **`typescript/typescript.md`:** none. The generic of usage's inserts carries no variant, but chat's three repositories take the same form.
- **`workflow/`:** `agents.md` none; `commit-scope.md` R5; `commits.md` R4; `pull-requests.md` inconclusive, as there is no PR to read.
- **`CLAUDE.md` files:** `.claude/CLAUDE.md` R4; `application/CLAUDE.md` R8 and R12; `application/core/chat/CLAUDE.md` none; `kernel/CLAUDE.md` none; `packages/CLAUDE.md` none.
- **Also read for the rules diff:** `rules-for-rules/layers-and-form.md` R3, `rules-for-rules/set-and-loading.md` none.

### The eight `Assumed:` lines

**No `pull` and no `against intent`.**

**`open`**
- Line 5, must a read of usages state a limit. `.claude/rules/data/repositories.md:35` says only that "an order or a limit is an option of a read", and no line says whether the type must require it. It needs the owner's taste. One correction to the line itself: its "Other option: optional, as chat's `select` has it" is wrong. Chat's `select` takes `SelectOptionsOf`, which holds `orderBy` alone (`kernel/data/relations.ts:41-43`), so chat has no limit to compare with.

**`decided`, the pick against the line that settles it**
- Line 6, where the comparison of prices lives: `application/CLAUDE.md:67`. Tagged `open` in the Shape. R8.
- Line 7, whether the inserts take `InsertOf`: `.claude/rules/principles/arguments.md:31` in L11's text. Tagged `open` in the Shape. R7.

**`decided`, the pick follows**
- Line 1, what stops a rival's price: `concurrent-rule-is-a-guard-in-the-write`, and parts 331, 333 and 387. How the where is filled for a list is R1.
- Line 2, no integration test of the command: `behaviour-proven-at-its-lowest-level` and `rule-tested-once-at-its-lowest-unit`. The parts the Shape cites, 333 and 350, do not speak of a test.
- Line 3, who generates the id: `repository-question-is-a-where` ("made by its caller, its id and times included") and `effect-model-variants` ("the one function the project's instructions name"), both in L11's text.
- Line 4, the form of a read: the `Repository` row of `name-carries-its-role`, and part 354.
- Line 8, a copy read before the page: tagged `open` in the Shape, but settled. The Requirement of `update-takes-the-record-just-read` asks for a read "after any call to the outside". The owner's answer 3 of part 287, kept by part 333, puts the stored prices first. `two-rules-pull-apart`, step 1, takes his instruction. The Shape names the line it bends and its cost, so there is no finding.

Not judged: `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-docs-v11-over-3edd060c15.diff` beyond the lines R1, R5 and R7 cite, as it is outside this pass's file list; `pull-requests.md`, as there is no PR yet.

## Report: design

Design pass (label D) on L4's eleventh draft. Nothing blocks the build. One finding (D1) should change the drawn code before it is built; the rest are small.

Every code `path:line` is a line of the file as the diff leaves it, unless marked as the draft's or as HEAD's.

I applied the draft in my own copy of `1477e821b7` and ran:
- `make typecheck`: exit 0. `bun lint`: "No problems in 369 files".
- 300 unit tests over usage, chat, `packages/config` and `kernel/data`: all pass.
- 40 of 40 integration cases of usage and `kernel/data/__e2e__/llm`, on a `postgres:18-alpine` I started. This confirms the shaper's count.

The container and both copies are removed. The copies sat at `<a temp dir>` and `.../old`. I made them with `mkdir -p` and did not first check that those names were free in the shared scratchpad.

### Findings

- D1 `application/supporting/usage/services/facade/llm-price-refresher.service.ts:52-54` — bug: one `IN` list for every price lets a rival's write to one price pass on another price's time. — Haiku was read at 12-01 and Sonnet at 12-02, both to be updated; a rival writes Haiku with `updated_at` equal to Sonnet's 12-02 time while the page is read → the refresh succeeds and the rival's 777 becomes 110. — shown — fix: candidate 1.
  - Two control runs die as they should: the rival one millisecond later, and only Haiku in the update.
  - It is rare. The rival's clock must give exactly the other row's millisecond, through two writers in one millisecond or a clock stepped back.
  - The rules draft states the opposite as a fact: `usage-rules-v11.diff:11-12` says "any change since moved that time, so the write stops". That holds for a list of one time, not of several.
- D2 draft `usage-shape-v11.md`, "What a user or an operator can see" — part 394, the code keeps its behaviour: a price row written by hand is no longer healed by a refresh, and the section leaves this out. — a row inserted with `now()`, then two refreshes → both die with `NoSuchElementError`, naming no model, and the old price stays. HEAD's code stores the listed price on the first refresh. — shown — fix: add it as a fourth item there, in commit 4's message and in the PR. Decision 2 names the cost, but not that today's code heals such a row.
- D3 `application/supporting/usage/services/facade/user-llm-usage-limiter.service.ts:32` and `.../llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service.ts:34` — wiring: a check answered as a `Result` and then dropped now compiles, and lets every user past the limit. — replace `yield* Effect.fromResult(check)` with `check` → typecheck and lint pass. At HEAD the same slip (a dropped `yield*`) is refused with `TS377001 floatingEffect`. — shown — fix: name this cost in Decision 6, which states none.
  - One unit case per limiter turns red, so the tests hold it.
  - I found no change within the decided form that makes tsc refuse it.
  - A forgotten where on `prices.update(update)` also compiles; Decision 2 already says so, and a unit case caught it in my run.
- D4 `application/supporting/usage/domain/llm-price/llm-price.model.ts:21-24` and `:31` (not in the diff) — the comments go stale. They say "the closed `LlmModel` is the price's, at the write" and "a price as its import holds it and writes it". After the draft, `insert` and `update` take an `LlmPrice`, whose `model` is any text (Decision 8). — n/a — fix: in commit 4, say that `LlmModel` closes the listed price (`LlmModelPrice`), not the write.
- D5 `application/supporting/usage/data/llm-price.repository.ts:24-27` and `llm-usage.repository.ts:56-59` — `argument-shapes-derive-from-the-model` as L11's rules diff leaves it (`domain-acts-rules-v5.diff:164-165`: "What a repository's insert takes is `<Model>Insert`") — form (the type names) — fix: `export type LlmPriceInsert = InsertOf<typeof LlmPrice>`, and the same for `LlmUsage`.
  - All three neighbours have the alias, at HEAD: `chat.repository.ts:16`, `message.repository.ts:19`, `run.repository.ts:12`.
  - So the draft's third `open` Assumed line is settled by a written line.
- D8 draft, the same section as D2 — traces change too: the spans `LlmPriceStore.*`, `LlmUsageStore.*`, `LlmUsageRepository.selectOne` and `LlmPriceRepository.selectOne`/`selectMany` go, and `select`/`getOne` appear. `docs/knowledge/observability.md:9` tells operators that spans are named `<Service>.<method>`. — claimed, from the `Effect.fn` names; no trace was read — fix: one line in that section.

### What you asked me to look at hardest

**The refresh's where, row by row**

| Case | Outcome | Seen by |
|---|---|---|
| A rival updates a listed price between read and write | no row matches, dies, rolls back | run |
| The rival's time equals another listed price's read time | passes wrongly (D1) | run |
| A rival changes a price this refresh leaves alone | not noticed; the rival's price stays | reading |
| A rival creates the same model | the unique index refuses it, dies | the shaper's run |
| Two refreshes at once | one stores, one dies; both write in `llmModels` order, so no deadlock by order | the shaper's run; the order by reading |
| A row with microseconds | never matches (D2) | run |

- **Transaction:** `Effect.all` runs the insert, then the updates, in one transaction, and a case shows the rollback. Nothing is half written.
- **`LlmPricePolicy.diff` answering stored models:** sound. The spread keeps the row's id and its time as read, which the where needs.
- **Id and time of a usage:** generated after both reads, in the same order as HEAD's store. No change.
- **The meter's fallback:** the same code as HEAD, catching only `LlmPriceNotFoundError`.
- **`select` with a required `limit`:** its one production caller passes 1. No objection.
- **`Where.encode`:** no other caller's where changes meaning. I listed all 12 production calls; the only other lists are a Run's statuses, which are text.
- **`ConfigToggle.build` and the three visible changes:** I ran 12 environments through HEAD's and the draft's user limit.
  - Item 2 is exact: only a wholly empty environment changes from failing to none.
  - Item 3 is right: the failure names one key.
  - Item 1 rests on parts 331, 333 and 350. Items 2 and 3 are what one shared reader (part 274, answer 5) gives.

### Library constructs built by hand

Only the toggle's default (candidate 2): `Config.withDefault`, `repos/effect/packages/effect/src/Config.ts:502`.

### The three claims

**1. Each unit follows its neighbour.** Yes, with these divergences:
- Rows 6 and 11: no `<Model>Insert` alias (D5).
- Row 6: `limit` is required where chat's `select` takes none. The reason is given (Assumed).
- Row 11, `getOne`: follows `run.repository.ts:113` (a core select), not the cited `chat.repository.ts:136`. Reason: `llm_prices` is not in `kernel/data/relations.ts:17`.
- Row 11, `update`: a missed row dies, as a Run's does, where a chat's fails typed. Settled by part 350.
- Row 8: the cited ask was changed by `L11.5`, which mints again after the limits. The meter already mints after its reads, so it follows the newer form.
- The cited line numbers are those of `b045bb4956`. At HEAD some no longer exist: `message.repository.ts` ends at line 135, and row 6 cites `:137`.

**2. No existing unit has a new unit's purpose.** Searched in the copy with the draft applied, tests left out:
- `git grep -n 'ConfigToggle\|Config.flatMap'` → the three settings and `packages/config` only.
- `git grep -n 'createLlmUsage\|class LlmUsage[A-Z][a-zA-Z]* {'` → `LlmUsagePricing.createLlmUsage` (`llm-usage-pricing.ts:40`) and its one caller (the meter, `:79`); the other groups are `LlmUsageCost`, `LlmUsageTotalsPolicy`, `LlmUsagePeriodState`, `LlmUsageGlobalBudgetTermState` and the kernel's `LlmUsageMeter`. None makes a usage.
- `git grep -n 'updateGiven'` → chat `:101`, Run `:82`, price `:68`: the same dispatch three times (candidate 3).

**3. Names of module services.** The draft adds and renames none (rows 1 to 13). The repositories' methods `insert`, `update`, `select`, `getOne` and `sum` are verbs of the `Repository` row in `name-carries-its-role`, as L11's rules diff leaves it.

### Changes to the shape

### 1. Guard each price by its own time — Strong
`application/supporting/usage/services/facade/llm-price-refresher.service.ts:52`

```ts
// before
updated: prices.update(update, {
  updatedAt: Arr.map(update, ({ updatedAt }) => updatedAt),
}),
// after
updated: Effect.forEach(update, (price) =>
  prices.update(price, { updatedAt: [price.updatedAt] }),
),
```

- It ends D1 and makes the rule draft's sentence true. The repository, its where and the SQL stay as drawn, still one statement a price.
- I ran it: typecheck and lint pass, usage's unit cases and the 40 integration cases pass, and D1's rival makes it die.
- Cost: one span a price instead of one, and the list overload has no production caller.
- Decision 2 calls the list settled by part 354. That part asks that the repository offer the overload "whoever calls it", not that this caller use it.
- Keep the time inside a list: the draft's own `Later` says a bare `DateTime` becomes no condition in a relational filter.

### 2. The toggle's default by `Config.withDefault` — Worth exploring
`packages/config/config-toggle.ts:3`, `:15`

```ts
// before
const Toggle = Schema.Boolean.pipe(Schema.withDecodingDefault(Effect.succeed(false)))
Config.schema(Toggle, toggle).pipe(Config.flatMap(…))
// after
Config.schema(Schema.Boolean, toggle).pipe(Config.withDefault(false), Config.flatMap(…))
```

- One constant and two imported ideas fewer. Eight environments gave identical results, an empty string and a wrong word included; typecheck, lint and tests pass.
- `Config.Boolean` is not the same: it accepts more words than `true` and `false`.

### 3. One dispatch for "one or a list" in `update` — Worth exploring
`application/supporting/usage/data/llm-price.repository.ts:68-86`

```ts
// before, in chat's, Run's and price's repository: updateGiven and three overload signatures
// after
const update = eachOrOne('LlmPriceRepository.update', updateOne)
```

- About 19 lines a repository. I built the helper inside the price repository: typecheck, lint, unit and integration cases pass.
- It serves chat and price. Run's `update` answers the variant of its argument, which this helper's type cannot express, so Run keeps its own.
- The next step pays: L6 (`user`) takes this form.
- It is a merge, so it goes to the owner (`minimal-inside-each-unit`), beside the open `insertWith` question. The draft's D4 line in `Later` names only the insert's half.

No fourth or fifth candidate is worth its cost.

Not judged: the docs diffs (`usage-docs-v11-over-3edd060c15.diff`, `usage-docs-v11.diff`), searched for a few names but not read; the rules diff as rules text (the Rules pass), except the sentence in D1; the page parse of `llm-price-page.client.ts` beyond its change to `Result`; the drafted unit test files not opened (`llm-price-page.client.test.ts`, `llm-usage-pricing.test.ts`, `llm-usage-totals-policy.test.ts`, the limiters', settings' and calculator's), run but not read; the split into commits, not rebuilt one by one.

