# The review of the draft Shape of L4 (`usage`)
Rules and Design, each a `reviewer` on `opus high` in a fresh context, each followed by a second
reader (a `researcher` on `opus high`) told to refute its findings; four agents, 997,336 tokens,
about 29 minutes, 2026-12-23, on `refactor/chat-domain-unions-L4`. Kept as the agents returned it:
first each finding in one line with the second reader's verdict, then each pass's report whole,
then each verdict whole. The decisions on the findings are in `lab.md`, not here.

## Rules: 19 findings
- R1 [strict] application/supporting/usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:36 (draft, Decision 3) — The atomicity case enters at the use case, a unit between the command and the repositories. The rule excludes such an entry, and Decision 3 does not say so. — cites backend-behaviour-proven-on-the-backend: entering "at code that talks to the backend ... or at the public API, never at a unit between them" — CONFIRMED — fix note: Holds: it edits a rule, so it needs the owner's word. The rule asks for an atomicity case and gives a flow no api route reaches no allowed entry, except the script command, which reads the live pricing page. The new detail must stay in neutral words (rule-reads-whole-alone).
- R2 [strict] application/supporting/usage/infra/settings/user-llm-usage-limit.ts:23 and llm-usage-global-budget.ts:22 (draft, Decision 4, third row) — An environment with no variable now gives no limit instead of failing at start, and no test fails without the change: the env {} rows use ConfigProvider.fromUnknown({}), which already gave none. — cites behaviour-lands-with-its-failing-test — CONFIRMED — fix note: Holds, one case per setting. Smaller form: let the file's readLimit/readBudget build ConfigProvider.fromEnv({ env }), so the existing `{}` row becomes the failing case. In my probe two failure environments of the user limit (toggle on without dollars, toggle `yes`) gave the same single paths under fromEnv. Chat's user-run-limit.test.ts has the same gap, outside this step.
- R3 [strict] docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-draft.md, 'Docs and instructions', Questions 1 and 2, 'Commits' — The plan edits application/CLAUDE.md, kernel/CLAUDE.md and a rule inside the build's commits, before the owner accepts the code, and names neither the line it bends nor the pull with one-change-per-commit. — cites lab.md:25: "No edit of a rule or a `CLAUDE.md` line before the code is accepted"; difference-ends-in-rule-or-code: "each end that edits a rule is made on the owner's word" — PARTLY: True: the plan edits two CLAUDE.md files and one rule inside the build's commits, and names neither lab.md:25 nor a pull with one-change-per-commit. Not shown: that the No-go still binds L4. The code it waited for was accepted in part 230 ("the rules and docs may follow"), the main session's brief to the shaper says the No-gos bound L1 to L3, and the lab's own list for L4 names these very edits. The rule edit is not made without the owner's word: the draft asks for it as Question 2, and for the role as Question 1. — fix note: One line in the Shape naming the No-go and asking the owner is enough. The other option, a last commit after he accepts the code, leaves CLAUDE.md lines false in commits 1 to 5, against one-change-per-commit ("its tests and docs with it"); that cost should be named if it is picked.
- R4 [strict] application/supporting/usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts:32, :57; application/supporting/usage/__e2e__/infra/data/llm-price.repository.e2e.ts:52 — Errors are compared by assert.deepStrictEqual, bare or inside Result.fail; the policy test loses the assertSchemaEquals it has today. These classes put their field in the message, so a wrong value would still show today. — cites effect-test-comparators: "never `assert.deepStrictEqual` on an `Error` itself" — CONFIRMED — fix note: Holds. LlmPriceNotFoundError is a Data.TaggedError (llm-price.model.ts), so assert.instanceOf, then assert.strictEqual on model, is the rule's form for one field.
- R5 [strict] application/supporting/usage/__tests__/services/user-llm-usage-meter.test.ts:139 — The mocked getOne searches a list of prices by the where's model, so the double interprets a query. Today's test does the same; the draft rewrites these lines and keeps it. — cites double-is-the-plainest-for-its-job: "No double interprets a query" — CONFIRMED — fix note: Holds, with one condition: the case over two models (:232-253) proves today that the meter asks for the request's model. With a stub of one price, that proof must move to an assertion on the recorded where, or it is lost.
- R6 [strict] application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:45; infra/data/llm-price.repository.ts:73 (draft, Decision 5) — A refresh that changes one price writes all four. The draft notes the rule could be read against it and settles it alone. The Purpose is arguably not at stake, as the four prices are one listing. — cites update-writes-only-what-it-changes: "only the fields it changes" — CONFIRMED — fix note: Holds as a question to the owner. The other end, writing only the changed price, needs a change of LlmPrice's update variant or a pick after makeUpdate, so it is not a small edit. The proposed detail must say when fields hold one value, or it would excuse a whole-record write.
- R7 [strict] docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-draft.md, 'Docs and instructions', first bullet; application/CLAUDE.md:22, :31, :75, :102, :104-106 — Naming user alone where the lines name user and usage leaves false lines: user has no <Name>Statement, no setColumns and no setting, and the lines that speak of chat alone must gain usage. — cites line-sits-in-its-layer: "A fact states what is" — PARTLY: Holds for application/CLAUDE.md:104-106 and :75. User's data/ has no Statement, no setColumns and also no Set type, so those words become false if the line names user alone; :75 names usage alone and user has no setting, so the draft's formula gives it no true text. Lines :31 and :102 become incomplete rather than false: they speak of chat's folders and repositories, and usage would now have the same. Line :22 needs no change: "inside chat's layout" covers a module that takes that layout (:7). — fix note: Holds: the Shape should give the new text of each line. The file is at its limit of 120 lines, so the new words must fit in place.
- R8 [form] application/supporting/usage/domain/llm-price/llm-price-changes.ts:17 (draft, row 7) — The function returns what to create and what to update, which the rule names diff, and it is called build. — cites verb-marks-the-kind-of-work: "`diff(wanted, stored)` returns what to create and what to update"; application/CLAUDE.md:67 ("the value's own verb") — CONFIRMED — fix note: Holds; it keeps today's verb. The draft's reason against the old name, that diff is not among a Policy's verbs, no longer applies once the group is LlmPriceChanges. Touches the group, its test's describe and the use case.
- R9 [form] application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:63 — The use case's layer closes LlmPricePageClient.layer, where the rule keeps a client open in every construction over it and chat's use cases leave their adapter open. — cites unit-closes-over-its-own-dependencies; application/CLAUDE.md:24 — CONFIRMED — fix note: Holds and changes no behaviour: the script (scripts/llm-price/refresh-llm-price.command.ts) provides the client over FetchHttpClient. The other end, a detail in the rule, needs the owner's word. The strongest support is the rule and the neighbour; application/CLAUDE.md:24 speaks of what services import.
- R10 [form] application/supporting/usage/domain/llm-usage/llm-usage.model.ts:51 (draft, row 3) — LlmUsageFields sits in the model's file though one group alone, LlmUsagePricing, makes it. The cited neighbour, RunFields, is made by two groups. — cites argument-shapes-derive-from-the-model: in the model's file "where two or more groups make it, or a group and an adapter share it ... else in the file of the group it serves" — CONFIRMED — fix note: Holds. infra/ may import domain/, and llm-usage-pricing.ts already imports the model's file, so no cycle appears.
- R11 [form] application/supporting/usage/infra/data/llm-price.repository.ts:37; use-cases/refresh-llm-price.use-case.ts:38 — The update takes LlmTokenPrices in place of a <Model>Set, and storePrices writes the shape of the comparison's result again by hand. — cites argument-shapes-derive-from-the-model: "those an update writes `<Model>Set`"; "a domain function's result as it is typed" — PARTLY: The name holds: the rule calls the fields an update writes <Model>Set, declared in the repository's file, as ChatSet is, and the draft passes LlmTokenPrices. The second half is weaker. storePrices is an inner function of the use case, and the rule binds the methods of the units, so its hand-written parameter type is not itself the break. What the rule does ask is that a shape a domain function makes be declared in its group's file; the comparison's result has no named type there. — fix note: Holds and breaks nothing: a named result type in llm-price-changes.ts ends both the missing name and the copy in storePrices. If R6 ends in writing only the changed prices, LlmPriceSet changes with it.
- R12 [form] application/supporting/usage/domain/llm-price/llm-price-changes.ts:30 — A filter followed by a map is written as Arr.map(Arr.filter(...)). — cites effect-module-for-the-shape: "filter then map `Arr.filterMap`" — CONFIRMED — fix note: Holds, same result.
- R13 [form] application/supporting/usage/domain/llm-usage-totals/llm-usage-totals-policy.ts:19, :25, :37, :43; domain/llm-usage/llm-usage-cost.ts:9 — Five inline parameter types are wrapped in Types.Simplify, which the rule leaves to named aliases. — cites effect-module-for-the-shape: "an inline parameter type ... take none" — CONFIRMED — fix note: Holds; a type-only edit. It adds llm-usage-cost.ts to the files the build touches.
- R14 [form] application/supporting/usage/infra/adapters/llm-price-page.client.ts:100 — LlmPricePage.decode reads no service and does no work, yet returns an Effect; the draft lists it as already meeting the rules. — cites pure-code-returns-plain-values: "returns its value, not an `Effect`" — CONFIRMED — fix note: Holds and keeps the behaviour. The words "dies naming..." in decode's doc move to read, and its tests change from Effect cases to plain ones, which adds to the build's size.
- R15 [form] application/supporting/usage/__e2e__/infra/data/llm-price.repository.e2e.ts:66, :83; llm-usage.repository.e2e.ts:106, :173-175 — Rows read back from storage are compared as models by assert.deepStrictEqual, where today's e2e used assertSchemaEquals. — cites effect-test-comparators: rows a storage read returns are "encoded through the read's shape" — CONFIRMED — fix note: Holds. Chat's same places are a difference outside this step and should be one open item, not a reason to keep the draft's form.
- R16 [form] application/supporting/usage/__tests__/use-cases/refresh-llm-price.use-case.test.ts:22; __tests__/domain/llm-price/llm-price-changes.test.ts:10; __e2e__/infra/data/llm-price.repository.e2e.ts:19; __e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:12 — The same price fixtures are declared again in each file: sonnet in four, haiku in three, storedSonnet in two. — cites test-support-lives-with-its-users: "When a second file needs one of these, it moves, once, to the shared support" — CONFIRMED — fix note: Holds. One storedSonnet needs one pair of times; the changes test does not depend on them.
- R17 [form] application/supporting/usage/__tests__/services/llm-usage-global-budget-limiter.test.ts:15; llm-usage-period-calculator.test.ts:11; user-llm-usage-calculator.test.ts:30; user-llm-usage-limiter.test.ts:31; user-llm-usage-meter.test.ts:223 — Test comments still name the stores or the usage service that the draft removes. — cites comment-says-why: "A comment a change makes wrong was restating code: it goes" — CONFIRMED — fix note: The rule's sentence says such a comment "goes", so where the new words would only restate the function (the four docs on the ...Over helpers), cutting it fits the text better than rewording. The meter's note says why two fields are left out and is worth rewording.
- R18 [form (CLAUDE.md lines, no Tier)] application/supporting/usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:30; __tests__/use-cases/refresh-llm-price.use-case.test.ts:46 — The e2e file has no describe for the method, and the recorder is named recordPriceWrites, not for its entity. — cites .claude/CLAUDE.md: "`describe('<Unit>')` with a `describe('<method>')` each"; application/CLAUDE.md:118: `record<Entity>Writes(...)` — CONFIRMED — fix note: Holds; the case's title then drops its leading "refresh".
- R19 [form] application/supporting/usage/infra/data/llm-price.repository.ts:49, :65; infra/data/llm-usage.repository.ts:67 — DbQuery.orDie(db...) wraps the step, where today's code passes it as a further argument. Chat, the accepted example, wraps too, so this is one difference over both modules. — cites plumbing-sits-on-the-step-it-serves: "never a wrapper call around the step" — CONFIRMED — fix note: Holds: my type probe reported no error for .pipe(DbQuery.orDie) on insert().values(), select()...limit(1) and findFirst(), though other files of that probe failed on missing node and DOM types. Chat's seven places are outside usage's step, so fix the draft's three here and record chat's as one open item.
### Rules: tags
- [against intent] Question 1: Refresher leaves the closed list of roles — line-earns-its-place; lab.md:25: "No edit of a rule or a `CLAUDE.md` line before the code is accepted"
- [open] Question 2: cut the line on a narrower list from one-source-per-fact — difference-ends-in-rule-or-code: "each end that edits a rule is made on the owner's word"; rule-reads-whole-alone
- [decided] Assumed 2: the comparison is named LlmPriceChanges.build — verb-marks-the-kind-of-work: "`diff(wanted, stored)` returns what to create and what to update"
- [decided] Assumed 6: the use case's layer closes the page client — unit-closes-over-its-own-dependencies: a client "stays open in every construction over it"; application/CLAUDE.md:24
- [decided] Decision 5: an update writes all four token prices — update-writes-only-what-it-changes: "only the fields it changes"
- [decided] Decision 1: the refresh is a command, so it is a use case — command-runs-in-its-use-case: "One use case, named for the command"
- [decided] Decision 2: the list and the comparison leave the transaction — command-runs-in-its-use-case: a group of writes "reads no record the checks judged"; flow-commits-whole-or-writes-nothing: "the read it judges may run before the transaction opens"
- [decided] Assumed 1: several new prices are one insert each — variation-is-a-value: "A write that sets other values on each record is one call per record"
- [decided] Assumed 3: an update names its price by id — argument-shapes-derive-from-the-model: "keyed by that model's own id where it reads one record"
- [decided] Assumed 4: getFirst becomes selectOne with the order as an option — verb-marks-the-kind-of-work: data access takes the database's own verbs; repository-question-is-a-where: "an order or a limit is an option of a read"
- [decided] Assumed 5: the meter stays a role service — application/CLAUDE.md:57: "`Meter`, it records the usage of the client calls made through it"; cross-module-flow-is-one-use-case
Second reader on the tags: Three I would tag otherwise or qualify; the rest I would leave as given.
1) Question 1 (Refresher leaves the list): "open", not "against intent". The code the No-go of lab.md:25 waited for was accepted in part 230 (lab.md:1061, "the rules and docs may follow"); the brief says the No-gos "bound L1 to L3" (research/l4/usage-shaper-brief.md:21) and that application/CLAUDE.md's lines "change with it" (:29). That is the main session's reading, not the owner's word, so whether the No-go binds usage is a question for him.
2) Decision 5 (an update writes all four prices): "open", not "decided". The tag's own note says the end is the owner's, and keeping the pick needs a detail in the rule: difference-ends-in-rule-or-code, "each end that edits a rule is made on the owner's word".
3) Question 2 (cut the line of one-source-per-fact): "open" is right, but the note should add that the lab already lists this cut for L4 (lab.md:1195, "the example of `one-source-per-fact` (\"the columns a write may set\")"), so it is no idea of the draft's alone.
Assumed 4 (selectOne with the order as an option): "decided" stands, by lab.md:782 ("a read's order is an option its caller passes"). The same entry ends "a read of one orders nothing at its root" (:784); I read that as the read of one record by its key, not the first of many, but the Shape should say so.
Not judged: The pages under docs/knowledge/ the draft plans to edit (they bind no agent, and no text of the edits exists yet); whether each of the five commits is green alone, and the shaper's type check, lint, unit and e2e results (not rerun); commit messages and the PR (not written yet).
## Design: 9 findings
- D1 [wiring] /Users/v/lab/app-template/application/supporting/usage/infra/data/llm-price.repository.ts:14 — LlmPriceFields derives from an insert variant whose model is Schema.String, so LlmPriceRepository.insert accepts any string, where today's LlmPriceStore.create takes the closed LlmModel. A misspelt model compiles, is stored and is never found by the meter, and the model's comment that the write is closed becomes false. — cites application/supporting/usage/domain/llm-price/llm-price.model.ts:20-25; application/supporting/usage/services/llm-price/llm-price-store.service.ts:20-23 — CONFIRMED — fix note: Holds. With `Model.Field({ insert: LlmModel, json: Schema.String, jsonCreate: LlmModel, select: Schema.String })` the build refuses only llm-price.repository.e2e.ts lines 32, 48, 61, 62, 75 and 76, and no source file. Reads stay `Schema.String`, and no table or stored row changes. The e2e's `sonnet` and `haiku` constants need `as const`, and the 'claude-opus-4-1' row goes in through `db.insert(llmPrices)`.
- D2 [wiring] /Users/v/lab/app-template/application/supporting/usage/infra/data/llm-usage.repository.ts:28 — LlmUsagesWhere accepts { createdAt: { from }, userId: undefined }, which today's Store type refuses. At run time Drizzle throws on the undefined value, so the outcome is a defect, not a wrong total. — cites application/supporting/usage/services/llm-usage/llm-usage-store.service.ts:13-22 — CONFIRMED — fix note: Holds. With `readonly userId?: never` on the second member, the literal and the variable both give TS2375, `{ createdAt: { from } }` still compiles, and nothing else in `application` or `scripts` breaks. The strict clause of `repository-question-is-a-where` (a key or a bound required) is met with or without it.
- D3 [wiring] /Users/v/lab/app-template/application/supporting/usage/services/user-llm-usage-limiter.ts:32 — With the checks as Results, a call whose result is dropped passes tsc and lint and lets every ask past the limit; today a dropped Effect is refused by floatingEffect. It is chat's accepted form, so only the limiters' refusal cases hold it. — cites application/core/chat/domain/run-limit/run-limit-policy.ts:10 — PARTLY: True: a dropped `Result` passes tsc and lint, a dropped `Effect` is refused, and `Result` is chat's accepted form (lab.md Knowledge, part 22). False: that both limiters have a refusal case. Only the user limiter has one. The budget limiter's test has two cases (no budget; the where it sums by), today and in the draft, so dropping its check fails no unit test. — fix note: The fix as worded does not hold: "the refusal cases of both limiters' tests stay" names a case that does not exist. Row 2 has to add a refusal case to `LlmUsageGlobalBudgetLimiter`'s test (spend at the budget fails `LlmUsageGlobalBudgetReachedError`) and keep the user limiter's. Today tsc covers that gap through floatingEffect; after row 2 nothing does. I did not run the e2e suite; the same grep finds no budget refusal in it.
- D7 [wiring] /Users/v/lab/app-template/application/supporting/usage/services/user-llm-usage-meter.ts:41 — The stop reason, typed BetaStopReason | null by the kernel, is decoded by decodeUnknownEffect, so compaction and null are missing cases that compile and lose the billed row. Older than the draft and already on the roadmap. — cites kernel/llm/llm-request-usage.ts:17; docs/knowledge/roadmap.md:876 — PARTLY: True: `decodeUnknownEffect` hides from tsc that `compaction` and `null` are not in `LlmUsage.outcome`; both are refused at run time and the meter then dies with no row. Two details are off. The roadmap item names `compaction` alone, not `null`. The death on `null` is documented in the meter's comment and held by a unit test, so for `null` the missing row has been run, not only read. — fix note: The direction holds, and leaving it on the roadmap is right: `outcome` is a `pgEnum` (kernel/data/llm/llm-usage.table.ts), so a new value needs a migration, and the draft claims no such change. `Schema.decodeEffect` cannot land alone, as it does not compile until both cases are settled. `null` needs a decision of its own (a new outcome value, or the documented death kept), so the roadmap item should name it.
- D4 [form] /Users/v/lab/app-template/application/supporting/usage/domain/llm-usage/llm-usage.model.ts:50 — LlmUsageFields is made by one group, LlmUsagePricing, so the rule places it in that group's file. Chat's RunFields and MessageFields sit in their model files because two groups make each. — cites argument-shapes-derive-from-the-model — CONFIRMED — fix note: Holds; a form clause, read from its text in this pass. With the type moved to llm-usage-pricing.ts, all source compiles. Two test files also change their import, which the finding does not mention: __e2e__/infra/data/llm-usage.repository.e2e.ts:13 and __tests__/services/user-llm-usage-meter.test.ts:19. The repository importing a domain group's file is allowed (`infra/` imports its `domain/`).
- D8 [form] /Users/v/lab/app-template/application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:62 — RefreshLlmPriceUseCase.layer closes LlmPricePageClient.layer, where chat's TitleChatUseCase.layer leaves its adapter open and the rule lists a client among what stays open in every construction. The draft assumes the other side and leaves the roadmap item open. — cites unit-closes-over-its-own-dependencies — CONFIRMED — fix note: Holds in types: leaving the client open, exporting it from usage/index.ts and adding `Layer.provide(LlmPricePageClient.layer)` in the script compiles and lints clean; without the script's line scripts/main.ts fails with TS377004. The behaviour is the same. The other end, a detail added to the rule, needs the owner's word (`difference-ends-in-rule-or-code`). One of the two should be put to the owner, not left as an assumption.
- D5 [Strong] /Users/v/lab/app-template/application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:43 — The domain builds the whole next LlmPrice, then the use case picks its four prices for the write and rebuilds the model from the returned updatedAt. RunRepository.update already takes the whole next value and returns it as stored. — cites application/core/chat/infra/data/run.repository.ts:40-43; write-names-its-rows — PARTLY: The description is true: the use case picks four prices from a whole `LlmPrice`, then rebuilds the model from `updatedAt`, while `RunRepository.update` takes and returns the whole value. It is an alternative, not a breach. The draft follows chat's other neighbour, `ChatRepository.update(set, where)` answering `Pick<Chat, 'updatedAt'>`, and the owner's decision that "an update answers its `updatedAt`" (parts 99 to 107); the Run's fuller answer was settled apart, for its variant (part 115). `write-names-its-rows` allows the draft's return, and what a write returns is a form clause. — fix note: It works and shortens the use case, with two costs the finding omits. The refresh unit test's expected `set` also changes: with the double fixed, that case still failed in my run. And `set: LlmPrice` lets a caller pass a changed `model` or `createdAt` that is silently not written, so the answer must come from `.returning()`, as the Run's does, to be the record as stored. `update-writes-only-what-it-changes` is not broken, since storage gets the same columns. A choice for the main session, not a required change.
- D6 [Strong] /Users/v/lab/app-template/application/supporting/usage/infra/settings/user-llm-usage-limit.ts:8 — Both usage settings are rewritten into the body of chat's user-run-limit.ts, giving three copies that differ only in key names and a schema. — cites minimal-inside-each-unit; docs/knowledge/roadmap.md:980 — CONFIRMED — fix note: Holds, now shown in `packages/config` too, which the finding had not probed. It fits part 180 (a helper with no business rule goes to a package by its subject) and the package order. It widens the step: a chat file and `packages/config` change, with a unit test for the new group, so the Shape needs a row for it. The keys and the environments accepted stay as in the draft.
- D9 [Worth exploring] /Users/v/lab/app-template/application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:35 — storePrices writes out by hand the shape LlmPriceChanges.build returns, in place of taking the domain function's result as it is typed. — cites argument-shapes-derive-from-the-model — PARTLY: True: `storePrices` spells out `{ create, update }` by hand, the shape `LlmPriceChanges.build` returns. The cited rule does not clearly reach it: its Applicability is "the methods of those units", and `storePrices` is an unexported step inside the use case. The hand-written type is also built from the domain's own types, and tsc checks it against `build` at the one call. Chat's accepted `completeRun` writes its parameter's shape by hand in the same way. — fix note: `ReturnType<typeof LlmPriceChanges.build>` compiles and lints clean, but would be the first such use in production code. If the shape is to be named, the rule's own form is a type exported from llm-price-changes.ts, as chat's `ChatContextCut` is from chat-context-cutter.ts. Optional; no behaviour changes either way.
Not judged: The draft's tests against the rules under tests/ (read only where a finding touches them); the docs and CLAUDE.md lines; whether each of the five commits is green alone; the e2e runs and the shaper's other claims of what it ran; infra/adapters/llm-price-page.client.ts beyond its move and key, as its body does not change; user and identity, a later step.

---

# The Rules pass: its report, whole

# Rules pass over the draft Shape of `usage` (L4)

**The draft's structure holds.** Its folders, imports, keys, layers, repositories and use case follow the strict rules. I found 19 differences: 7 strict and 12 form.

Settle these four before the owner reads the Shape:
- **R1:** the atomicity case enters at a unit its own rule excludes.
- **R3:** the plan edits instruction files before the code is accepted.
- **R6:** the update of four prices is kept against a strict line, and the draft decides that alone.
- **R7:** the plan for `application/CLAUDE.md` would leave false lines.

**How I read it.** The draft's code was read from a scratch copy: `git archive c0d2d69c85` plus `usage-draft.diff`, which applied cleanly. Paths starting `usage/` stand for `application/supporting/usage/`, at the draft's lines. I did not rerun the type check, the lint, the unit tests or the e2e tests. I ran two probes, for R2 and R4. The six library lines I checked (`Result.void`, `Effect.fromResult`, `Config.flatMap`, `Config.schema`, `Boolean.match`, `Arr.partition`) are where the draft says.

## Findings, strict

- `usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:36` (Decision 3) — R1 — `backend-behaviour-proven-on-the-backend`: the test enters "at code that talks to the backend … or at the public API, never at a unit between them" — strict — the use case is a unit between the command and the repositories. Decision 3 cites the rule for asking for the case, not for where it enters. Fix: put it to the owner as a question. I propose a detail in the rule's Applicability: a flow no public API reaches enters at the unit its process calls.
- `usage/infra/settings/user-llm-usage-limit.ts:23` and `llm-usage-global-budget.ts:22` (Decision 4, third row) — R2 — `behaviour-lands-with-its-failing-test` — strict — an environment with no variable now gives no limit, and no test fails without the change. The `env: {}` rows use `ConfigProvider.fromUnknown({})`, which already gave none — shown: a probe with `fromEnv({ env: {} })` fails with `ConfigError(SchemaError(Expected object …))` on today's code and gives `None` on the draft's; `fromUnknown({})` gives `None` on both. Fix: one case per setting over `ConfigProvider.fromEnv({ env: {} })`.
- draft, "Docs and instructions", Questions 1 and 2, "Commits" — R3 — `lab.md:25`: "No edit of a rule or a `CLAUDE.md` line before the code is accepted"; `difference-ends-in-rule-or-code`: "each end that edits a rule is made on the owner's word" — strict — the plan edits `application/CLAUDE.md`, `kernel/CLAUDE.md` and a rule inside the build's commits. It names neither this line nor its bend. `one-change-per-commit` (docs with the change) pulls the other way. L3 got the owner's word for each such edit made early (`lab.md:1041`, `lab.md:1057`). Fix: ask him to lift the line for L4, or move these edits into a last commit made after he accepts the code.
- `usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts:32`, `:57`; `usage/__e2e__/infra/data/llm-price.repository.e2e.ts:52` — R4 — `effect-test-comparators`: "never `assert.deepStrictEqual` on an `Error` itself" — strict — the policy test used `assertSchemaEquals` before and loses it — shown: a chai 6.3.0 probe passes two tagged errors whose fields differ and whose messages are equal, bare and inside `Result.fail`. These three classes put their field in the message, so today a wrong value would still show. Fix: `assertSchemaEquals(<Error>, Result.merge(checked), …)` as `application/core/chat/__tests__/domain/run-limit/run-limit-policy.test.ts` does; for `LlmPriceNotFoundError`, `assert.instanceOf`, then its `model`.
- `usage/__tests__/services/user-llm-usage-meter.test.ts:139` — R5 — `double-is-the-plainest-for-its-job`: "No double interprets a query" — strict — the mocked `getOne` searches a list by the where's `model`. Today's test does the same; the draft rewrites the lines and keeps it. Fix: a stub that answers the case's one price, and a recorder of the where in the case about each model's price.
- `usage/use-cases/refresh-llm-price.use-case.ts:45`, `usage/infra/data/llm-price.repository.ts:73` (Decision 5) — R6 — `update-writes-only-what-it-changes`: "only the fields it changes" — strict — a refresh that changes one price writes all four. The draft says the rule "could be read against it" and keeps the write. The Purpose is arguably not at stake: the four prices are one listing, and a partial write could mix two versions of the page. Fix: put it to the owner. I propose a detail in the rule: fields that together hold one value are written together.
- draft, "Docs and instructions", first bullet — R7 — `line-sits-in-its-layer`: "A fact states what is" — strict — "name `user` alone where they name `user` and `usage`" leaves false lines in `application/CLAUDE.md`:
  - `:104-106`: `<Name>Statement` and `setColumns` would describe `user`, which has neither (shown: `git grep "Statement"` finds them in usage alone).
  - `:75`: the settings line would name `user`, which has no setting.
  - `:22`, `:31` and `:102` speak of chat alone and must gain usage.

  Fix: the Shape gives the new text of each line. The `Statement` clause goes, and `:75` says a per-stage setting sits in its module's `infra/settings/`.

## Findings, form

- `usage/domain/llm-price/llm-price-changes.ts:17` (row 7) — R8 — `verb-marks-the-kind-of-work`: "`diff(wanted, stored)` returns what to create and what to update" — form — the unit does exactly that and is named `build`. `application/CLAUDE.md:67` lets a `<Model><Value>` group take "the value's own verb". Fix: `LlmPriceChanges.diff`.
- `usage/use-cases/refresh-llm-price.use-case.ts:63` — R9 — `unit-closes-over-its-own-dependencies`: "a client … stays open in every construction over it"; `application/CLAUDE.md:24` admits an adapter only where "a process provides one" — form — `layer` closes `LlmPricePageClient.layer`, where chat's `title-chat.use-case.ts:70` leaves its adapter open. Fix: leave it open, export the client from `index.ts`, and let the script provide it. Or the owner adds the detail that roadmap `:1100` describes.
- `usage/domain/llm-usage/llm-usage.model.ts:51` (row 3) — R10 — `argument-shapes-derive-from-the-model`: a shape sits in its model's file "where two or more groups make it, or a group and an adapter share it … else in the file of the group it serves" — form — `LlmUsagePricing` alone makes `LlmUsageFields`. The cited neighbour, `RunFields`, is made by two groups. Fix: declare it in `llm-usage-pricing.ts`; the repository imports it from there.
- `usage/infra/data/llm-price.repository.ts:37`; `usage/use-cases/refresh-llm-price.use-case.ts:38` — R11 — the same rule: the fields an update writes are `<Model>Set`, and a step takes "a domain function's result as it is typed" — form — `update` takes `LlmTokenPrices`, and `storePrices` writes the shape of the comparison's result again by hand. Fix: `LlmPriceSet`, a pick of `LlmPrice` declared in the repository's file, and a named result type in `llm-price-changes.ts`.
- `usage/domain/llm-price/llm-price-changes.ts:30` — R12 — `effect-module-for-the-shape`: "filter then map `Arr.filterMap`" — form — the code is `Arr.map(Arr.filter(…))`. Fix: one `Arr.filterMap` whose callback answers a `Result` (`repos/effect/packages/effect/src/Array.ts:3941`).
- `usage/domain/llm-usage-totals/llm-usage-totals-policy.ts:19`, `:25`, `:37`, `:43`; `usage/domain/llm-usage/llm-usage-cost.ts:9` — R13 — `effect-module-for-the-shape`: "an inline parameter type … take none" of `Types.Simplify` — form — five inline parameter types are wrapped. My grep of chat's `Types.Simplify<Pick` showed none on an inline parameter. Fix: the bare `Pick`.
- `usage/infra/adapters/llm-price-page.client.ts:100` — R14 — `pure-code-returns-plain-values`: "returns its value, not an `Effect`" — form — `LlmPricePage.decode` reads no service and does no work, yet returns an `Effect`. The draft lists it under "Already there". Fix: `decode` answers a `Result`; `read` raises it with `Effect.fromResult` and `Effect.orDie`; its tests become synchronous.
- `usage/__e2e__/infra/data/llm-price.repository.e2e.ts:66`, `:83`; `usage/__e2e__/infra/data/llm-usage.repository.e2e.ts:106`, `:173-175` — R15 — `effect-test-comparators`: rows a storage read returns are compared encoded through the read's shape — form — these compare models by `assert.deepStrictEqual`, where today's e2e used `assertSchemaEquals`. Fix: `assertSchemaEquals(Schema.Array(LlmPrice), …)` and `assertSchemaEquals(Schema.Option(LlmUsage), …)`.
- `usage/__tests__/use-cases/refresh-llm-price.use-case.test.ts:22`, `usage/__tests__/domain/llm-price/llm-price-changes.test.ts:10`, `usage/__e2e__/infra/data/llm-price.repository.e2e.ts:19`, `usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:12` — R16 — `test-support-lives-with-its-users`: "When a second file needs one of these, it moves, once, to the shared support" — form — `sonnet` is declared in four files, `haiku` in three and `storedSonnet` in two. Fix: one `usage/__tests__/testing/llm-price.test-fixture.ts`.
- `usage/__tests__/services/llm-usage-global-budget-limiter.test.ts:15`, `llm-usage-period-calculator.test.ts:11`, `user-llm-usage-calculator.test.ts:30`, `user-llm-usage-limiter.test.ts:31`, `user-llm-usage-meter.test.ts:223` — R17 — `comment-says-why`: "A comment a change makes wrong … goes" — form — they still name the stores or "the usage service" the draft removes. Fix: reword each over the repository.
- `usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:30`; `usage/__tests__/use-cases/refresh-llm-price.use-case.test.ts:46` — R18 — `.claude/CLAUDE.md`: "`describe('<Unit>')` with a `describe('<method>')` each"; `application/CLAUDE.md:118`: `record<Entity>Writes(…)` — no Tier — the e2e file has no `describe('refresh')`, and the recorder is `recordPriceWrites`. Fix: add the block; rename to `recordLlmPriceWrites`.
- `usage/infra/data/llm-price.repository.ts:49`, `:65`; `usage/infra/data/llm-usage.repository.ts:67` — R19 — `plumbing-sits-on-the-step-it-serves`: "never a wrapper call around the step" — form — `DbQuery.orDie(db.insert(…))` wraps the step, where today's code passes `DbQuery.orDie` as a further argument. Chat, the accepted example, wraps too (`chat.repository.ts:72`, `:81`; `run.repository.ts:67`, `:77`, `:92`), so this is one difference over both modules. Fix: `.pipe(DbQuery.orDie)` in both, or one `Later` item for both.

## Rules read, by file

"None" means no break by the draft or by the code it leaves in `usage`.

| File | Findings |
|---|---|
| `always/always.md` | `two-rules-pull-apart`: see R3. `library-facts-from-the-pinned-version`: none on the six lines checked. `claim-only-what-was-seen`: none; the draft marks what it did not verify |
| `always/rules-for-rules.md` | `difference-ends-in-rule-or-code`: R3, R6. Others none |
| `rules-for-rules/layers-and-form.md` | `line-sits-in-its-layer`: R7. `line-read-two-ways-has-an-example`: see R9 on `application/CLAUDE.md:24`. Others none |
| `rules-for-rules/set-and-loading.md` | none. `application/CLAUDE.md` is at 120 of 120 lines, and the planned edits shorten it |
| `principles/arguments.md` | R10, R11. The strict clauses (record key, bound, user) hold |
| `principles/business-rules.md` | none |
| `principles/choices.md` | none |
| `principles/comments.md` | R17 |
| `principles/deliveries.md` | none; the module sends no message |
| `principles/failures.md` | none |
| `principles/flows.md` | none |
| `principles/functions.md` | none |
| `principles/imports.md` | none. `entry-import-measures-the-reload`: inconclusive, needs a run; the draft adds no import to a process's entry |
| `principles/module-edges.md`, `module-flows.md`, `modules.md` | none |
| `principles/names.md` | `verb-marks-the-kind-of-work`: R8. `name-carries-its-role`: none |
| `principles/records.md` | none; Decisions 1 and 2 follow `command-runs-in-its-use-case` |
| `principles/services.md` | `unit-closes-over-its-own-dependencies`: R9. Others none |
| `principles/simplicity.md` | none. Removing the Stores folds units; the owner's parts 39 and 64 to 67 already cover it |
| `principles/steps.md` | `plumbing-sits-on-the-step-it-serves`: R19. Others none |
| `principles/units.md`, `words.md` | none |
| `principles/writes.md` | none |
| `data/models.md`, `data/tables.md` | none |
| `data/repositories.md` | `update-writes-only-what-it-changes`: R6. Others none |
| `effect/errors.md`, `functions.md`, `layers.md`, `schemas.md` | none |
| `effect/modules.md` | R12, R13, R14 |
| `tests/backend.md` | R1 |
| `tests/cases.md` | none beyond R16, whose copies also break `fixture-is-a-default-and-its-variants` |
| `tests/doubles.md` | R5, R16 |
| `tests/effect.md` | R4, R15 |
| `tests/source.md` | R2 |
| `tests/verdicts.md` | none |
| `typescript/typescript.md` | none |
| `deploy/deploy.md` | none; both settings are the owner's, not the stack's |
| `workflow/commit-scope.md` | inconclusive: whether each of the five commits is green alone needs a run |
| `workflow/commits.md`, `pull-requests.md` | inconclusive: no message or PR exists yet |
| `workflow/agents.md` | none in the draft |
| `workflow/toolkit.md` | none; the replays question is owed once the instruction edits land |
| `.claude/CLAUDE.md` | R18 |
| `application/CLAUDE.md` | R7, R9, R18 |
| `kernel/CLAUDE.md` | none; the planned edit of `:27` is right |
| `scripts/CLAUDE.md` | none |

## Assumed lines, by tag

**against intent**
- **Question 1**, `Refresher` leaves the list of roles. The use case itself is settled (Decision 1), and a role no unit holds binds nothing (`line-earns-its-place`). But the edit lands in the build, against `lab.md:25`: "No edit of a rule or a `CLAUDE.md` line before the code is accepted." See R3.

**open**
- **Question 2**, the cut in `one-source-per-fact`. It needs the owner's word. The draft's reason, that no code keeps such a list any more, is about this project, while a rule is written for any project (`rule-reads-whole-alone`). For the cut: his parts 103 and 104 turned `setColumns` down. The cut also falls under R3. `data/models.md` names "the columns a write may set" in `stored-record-declared-once` and is read with it.

**pull**
- None.

**decided, against the pick**
- **Assumed 2**, `LlmPriceChanges.build`: `verb-marks-the-kind-of-work` names `diff`. See R8.
- **Assumed 6**, the use case closes the page client: `unit-closes-over-its-own-dependencies` keeps a client open. See R9.
- **Decision 5**, all four prices written: `update-writes-only-what-it-changes`, by its letter. See R6.

**decided, as picked**
- **Decision 1**, the refresh is a use case: `command-runs-in-its-use-case`, "One use case, named for the command".
- **Decision 2**, the list and the comparison leave the transaction: the same rule, a group of writes "reads no record the checks judged"; `flow-commits-whole-or-writes-nothing`, "the read it judges may run before the transaction opens".
- **Assumed 1**, one insert per price: `variation-is-a-value`, "A write that sets other values on each record is one call per record".
- **Assumed 3**, an update by `id`: `argument-shapes-derive-from-the-model`, "keyed by that model's own id where it reads one record".
- **Assumed 4**, `selectOne` with the order as an option: `verb-marks-the-kind-of-work`, the database's own verbs for data access; `repository-question-is-a-where`, "an order or a limit is an option of a read".
- **Assumed 5**, the meter stays a role: `application/CLAUDE.md:57`, "`Meter`, it records the usage of the client calls made through it"; `cross-module-flow-is-one-use-case` counts the usage of a paid call as no such flow.

Not judged: the pages under `docs/knowledge/` the draft plans to edit (they bind no agent, and no text of the edits exists yet); whether each of the five commits is green alone, and the shaper's type check, lint, unit and e2e results (not rerun); commit messages and the PR (not written yet).

## The Rules pass: its findings as it structured them

- **R1** [strict] `application/supporting/usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:36 (draft, Decision 3)`
  - Claim: The atomicity case enters at the use case, a unit between the command and the repositories. The rule excludes such an entry, and Decision 3 does not say so.
  - Cites: backend-behaviour-proven-on-the-backend: entering "at code that talks to the backend ... or at the public API, never at a unit between them"
  - Evidence: read
  - Fix: Put it to the owner as a question; proposed detail in the rule's Applicability: a flow no public API reaches enters at the unit its process calls.
- **R2** [strict] `application/supporting/usage/infra/settings/user-llm-usage-limit.ts:23 and llm-usage-global-budget.ts:22 (draft, Decision 4, third row)`
  - Claim: An environment with no variable now gives no limit instead of failing at start, and no test fails without the change: the env {} rows use ConfigProvider.fromUnknown({}), which already gave none.
  - Cites: behaviour-lands-with-its-failing-test
  - Evidence: shown: a bun probe of UserLlmUsageLimit.layerFromConfig: fromEnv({ env: {} }) fails with ConfigError(SchemaError(Expected object ...)) on today's code and gives None on the draft's; fromUnknown({}) gives None on both
  - Fix: Add one case per setting over ConfigProvider.fromEnv({ env: {} }).
- **R3** [strict] `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-draft.md, 'Docs and instructions', Questions 1 and 2, 'Commits'`
  - Claim: The plan edits application/CLAUDE.md, kernel/CLAUDE.md and a rule inside the build's commits, before the owner accepts the code, and names neither the line it bends nor the pull with one-change-per-commit.
  - Cites: lab.md:25: "No edit of a rule or a `CLAUDE.md` line before the code is accepted"; difference-ends-in-rule-or-code: "each end that edits a rule is made on the owner's word"
  - Evidence: read
  - Fix: Ask the owner to lift the line for L4, or move these edits to a last commit made after he accepts the code.
- **R4** [strict] `application/supporting/usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts:32, :57; application/supporting/usage/__e2e__/infra/data/llm-price.repository.e2e.ts:52`
  - Claim: Errors are compared by assert.deepStrictEqual, bare or inside Result.fail; the policy test loses the assertSchemaEquals it has today. These classes put their field in the message, so a wrong value would still show today.
  - Cites: effect-test-comparators: "never `assert.deepStrictEqual` on an `Error` itself"
  - Evidence: shown: a chai 6.3.0 probe passes two tagged errors with different fields and equal messages, bare and inside Result.fail
  - Fix: assertSchemaEquals(<Error>, Result.merge(checked), ...) as chat's run-limit-policy.test.ts does; for LlmPriceNotFoundError, assert.instanceOf, then its model.
- **R5** [strict] `application/supporting/usage/__tests__/services/user-llm-usage-meter.test.ts:139`
  - Claim: The mocked getOne searches a list of prices by the where's model, so the double interprets a query. Today's test does the same; the draft rewrites these lines and keeps it.
  - Cites: double-is-the-plainest-for-its-job: "No double interprets a query"
  - Evidence: read
  - Fix: A stub that answers the case's one price, and a recorder of the where in the case about each model's price.
- **R6** [strict] `application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:45; infra/data/llm-price.repository.ts:73 (draft, Decision 5)`
  - Claim: A refresh that changes one price writes all four. The draft notes the rule could be read against it and settles it alone. The Purpose is arguably not at stake, as the four prices are one listing.
  - Cites: update-writes-only-what-it-changes: "only the fields it changes"
  - Evidence: read
  - Fix: Put it to the owner; proposed detail in the rule: fields that together hold one value are written together.
- **R7** [strict] `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-draft.md, 'Docs and instructions', first bullet; application/CLAUDE.md:22, :31, :75, :102, :104-106`
  - Claim: Naming user alone where the lines name user and usage leaves false lines: user has no <Name>Statement, no setColumns and no setting, and the lines that speak of chat alone must gain usage.
  - Cites: line-sits-in-its-layer: "A fact states what is"
  - Evidence: shown: git grep for Statement over application/ code finds it in usage alone
  - Fix: Give the new text of each line in the Shape: the Statement clause goes, and :75 says a per-stage setting sits in its module's infra/settings/.
- **R8** [form] `application/supporting/usage/domain/llm-price/llm-price-changes.ts:17 (draft, row 7)`
  - Claim: The function returns what to create and what to update, which the rule names diff, and it is called build.
  - Cites: verb-marks-the-kind-of-work: "`diff(wanted, stored)` returns what to create and what to update"; application/CLAUDE.md:67 ("the value's own verb")
  - Evidence: read
  - Fix: LlmPriceChanges.diff.
- **R9** [form] `application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:63`
  - Claim: The use case's layer closes LlmPricePageClient.layer, where the rule keeps a client open in every construction over it and chat's use cases leave their adapter open.
  - Cites: unit-closes-over-its-own-dependencies; application/CLAUDE.md:24
  - Evidence: read
  - Fix: Leave the client open, export it from index.ts and let the script provide it; or the owner adds the detail roadmap :1100 describes.
- **R10** [form] `application/supporting/usage/domain/llm-usage/llm-usage.model.ts:51 (draft, row 3)`
  - Claim: LlmUsageFields sits in the model's file though one group alone, LlmUsagePricing, makes it. The cited neighbour, RunFields, is made by two groups.
  - Cites: argument-shapes-derive-from-the-model: in the model's file "where two or more groups make it, or a group and an adapter share it ... else in the file of the group it serves"
  - Evidence: read
  - Fix: Declare it in llm-usage-pricing.ts; the repository imports it from there.
- **R11** [form] `application/supporting/usage/infra/data/llm-price.repository.ts:37; use-cases/refresh-llm-price.use-case.ts:38`
  - Claim: The update takes LlmTokenPrices in place of a <Model>Set, and storePrices writes the shape of the comparison's result again by hand.
  - Cites: argument-shapes-derive-from-the-model: "those an update writes `<Model>Set`"; "a domain function's result as it is typed"
  - Evidence: read
  - Fix: LlmPriceSet, a pick of LlmPrice in the repository's file, and a named result type in llm-price-changes.ts.
- **R12** [form] `application/supporting/usage/domain/llm-price/llm-price-changes.ts:30`
  - Claim: A filter followed by a map is written as Arr.map(Arr.filter(...)).
  - Cites: effect-module-for-the-shape: "filter then map `Arr.filterMap`"
  - Evidence: read
  - Fix: One Arr.filterMap whose callback answers a Result (repos/effect/packages/effect/src/Array.ts:3941).
- **R13** [form] `application/supporting/usage/domain/llm-usage-totals/llm-usage-totals-policy.ts:19, :25, :37, :43; domain/llm-usage/llm-usage-cost.ts:9`
  - Claim: Five inline parameter types are wrapped in Types.Simplify, which the rule leaves to named aliases.
  - Cites: effect-module-for-the-shape: "an inline parameter type ... take none"
  - Evidence: read
  - Fix: Write the bare Pick.
- **R14** [form] `application/supporting/usage/infra/adapters/llm-price-page.client.ts:100`
  - Claim: LlmPricePage.decode reads no service and does no work, yet returns an Effect; the draft lists it as already meeting the rules.
  - Cites: pure-code-returns-plain-values: "returns its value, not an `Effect`"
  - Evidence: read
  - Fix: decode answers a Result; read raises it with Effect.fromResult and Effect.orDie; its tests become synchronous.
- **R15** [form] `application/supporting/usage/__e2e__/infra/data/llm-price.repository.e2e.ts:66, :83; llm-usage.repository.e2e.ts:106, :173-175`
  - Claim: Rows read back from storage are compared as models by assert.deepStrictEqual, where today's e2e used assertSchemaEquals.
  - Cites: effect-test-comparators: rows a storage read returns are "encoded through the read's shape"
  - Evidence: read
  - Fix: assertSchemaEquals over Schema.Array(LlmPrice) and Schema.Option(LlmUsage).
- **R16** [form] `application/supporting/usage/__tests__/use-cases/refresh-llm-price.use-case.test.ts:22; __tests__/domain/llm-price/llm-price-changes.test.ts:10; __e2e__/infra/data/llm-price.repository.e2e.ts:19; __e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:12`
  - Claim: The same price fixtures are declared again in each file: sonnet in four, haiku in three, storedSonnet in two.
  - Cites: test-support-lives-with-its-users: "When a second file needs one of these, it moves, once, to the shared support"
  - Evidence: read
  - Fix: One application/supporting/usage/__tests__/testing/llm-price.test-fixture.ts.
- **R17** [form] `application/supporting/usage/__tests__/services/llm-usage-global-budget-limiter.test.ts:15; llm-usage-period-calculator.test.ts:11; user-llm-usage-calculator.test.ts:30; user-llm-usage-limiter.test.ts:31; user-llm-usage-meter.test.ts:223`
  - Claim: Test comments still name the stores or the usage service that the draft removes.
  - Cites: comment-says-why: "A comment a change makes wrong was restating code: it goes"
  - Evidence: read
  - Fix: Reword each over the repository.
- **R18** [form (CLAUDE.md lines, no Tier)] `application/supporting/usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:30; __tests__/use-cases/refresh-llm-price.use-case.test.ts:46`
  - Claim: The e2e file has no describe for the method, and the recorder is named recordPriceWrites, not for its entity.
  - Cites: .claude/CLAUDE.md: "`describe('<Unit>')` with a `describe('<method>')` each"; application/CLAUDE.md:118: `record<Entity>Writes(...)`
  - Evidence: read
  - Fix: Add describe('refresh') and rename the recorder recordLlmPriceWrites.
- **R19** [form] `application/supporting/usage/infra/data/llm-price.repository.ts:49, :65; infra/data/llm-usage.repository.ts:67`
  - Claim: DbQuery.orDie(db...) wraps the step, where today's code passes it as a further argument. Chat, the accepted example, wraps too, so this is one difference over both modules.
  - Cites: plumbing-sits-on-the-step-it-serves: "never a wrapper call around the step"
  - Evidence: read: chat.repository.ts:72, :81; run.repository.ts:67, :77, :92
  - Fix: .pipe(DbQuery.orDie) in both modules, or one Later item for both.

## The Rules pass: its tags

- [against intent] Question 1: Refresher leaves the closed list of roles
  - Cites: line-earns-its-place; lab.md:25: "No edit of a rule or a `CLAUDE.md` line before the code is accepted"
  - Note: The use case itself is settled by Decision 1, and a role no unit holds binds nothing. The edit lands inside the build, before the code is accepted, and the draft does not name that line. See R3.
- [open] Question 2: cut the line on a narrower list from one-source-per-fact
  - Cites: difference-ends-in-rule-or-code: "each end that edits a rule is made on the owner's word"; rule-reads-whole-alone
  - Note: Needs the owner's word. The draft's reason is about this project's code, while a rule is written for any project. His parts 103 and 104 against setColumns speak for the cut. stored-record-declared-once also names "the columns a write may set". The cut also falls under R3.
- [decided] Assumed 2: the comparison is named LlmPriceChanges.build
  - Cites: verb-marks-the-kind-of-work: "`diff(wanted, stored)` returns what to create and what to update"
  - Note: Against the pick: the verb is diff. See R8.
- [decided] Assumed 6: the use case's layer closes the page client
  - Cites: unit-closes-over-its-own-dependencies: a client "stays open in every construction over it"; application/CLAUDE.md:24
  - Note: Against the pick, form. See R9.
- [decided] Decision 5: an update writes all four token prices
  - Cites: update-writes-only-what-it-changes: "only the fields it changes"
  - Note: Against the pick by the rule's letter; its Purpose is arguably not at stake, so the end is the owner's. See R6.
- [decided] Decision 1: the refresh is a command, so it is a use case
  - Cites: command-runs-in-its-use-case: "One use case, named for the command"
  - Note: As picked.
- [decided] Decision 2: the list and the comparison leave the transaction
  - Cites: command-runs-in-its-use-case: a group of writes "reads no record the checks judged"; flow-commits-whole-or-writes-nothing: "the read it judges may run before the transaction opens"
  - Note: As picked. That a rival refresh does no new harm is reasoned by the shaper, not raced.
- [decided] Assumed 1: several new prices are one insert each
  - Cites: variation-is-a-value: "A write that sets other values on each record is one call per record"
  - Note: As picked.
- [decided] Assumed 3: an update names its price by id
  - Cites: argument-shapes-derive-from-the-model: "keyed by that model's own id where it reads one record"
  - Note: As picked.
- [decided] Assumed 4: getFirst becomes selectOne with the order as an option
  - Cites: verb-marks-the-kind-of-work: data access takes the database's own verbs; repository-question-is-a-where: "an order or a limit is an option of a read"
  - Note: As picked.
- [decided] Assumed 5: the meter stays a role service
  - Cites: application/CLAUDE.md:57: "`Meter`, it records the usage of the client calls made through it"; cross-module-flow-is-one-use-case
  - Note: As picked.

Not judged: The pages under docs/knowledge/ the draft plans to edit (they bind no agent, and no text of the edits exists yet); whether each of the five commits is green alone, and the shaper's type check, lint, unit and e2e results (not rerun); commit messages and the PR (not written yet).

## The Rules pass: the second reader's verdicts, whole

- **R1**: confirmed
  - What is true: The new e2e provides RefreshLlmPriceUseCase.layerNoDeps over the real repository and transaction and calls refresh(). The use case sits between the command that runs it and the repository. The rule allows two entries, code that talks to the backend or the public API, and refuses a unit between them. Decision 3 cites the rule only as asking for the case, and says only why chat's api seam cannot serve; it does not say that the rule's own text refuses the entry it picks.
  - Evidence: draft copy __e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:21-40; .claude/rules/tests/backend.md:29-31; usage-shape-draft.md:44; .claude/rules/tests/cases.md (a journey is "through the public API over the whole assembled application"). The Applicability about "the unit that runs transactions" covers DbTransaction itself (packages/db/__e2e__/db-transaction.e2e.ts), not a flow over it. No [D] line found in lab.md settles it.
  - On the fix: Holds: it edits a rule, so it needs the owner's word. The rule asks for an atomicity case and gives a flow no api route reaches no allowed entry, except the script command, which reads the live pricing page. The new detail must stay in neutral words (rule-reads-whole-alone).
- **R2**: confirmed
  - What is true: Under ConfigProvider.fromEnv with no variable, today's two settings fail and the draft's two give None. Every env {} row in the tests uses fromUnknown, which gives None on both, so no test shows this change. Row 4's other change (the error's paths) does have rows that fail without it, so the gap is this one behaviour.
  - Evidence: My probe with bun, both settings: old fromEnv {} -> ConfigError(SchemaError(Expected object ...)); new fromEnv {} -> None; old and new fromUnknown {} -> None. Draft tests user-llm-usage-limit.test.ts:9-21 and llm-usage-global-budget.test.ts:9-20. lab.md:1072 [N:ai] let the same change be built for chat's setting; it is no owner decision about a test.
  - On the fix: Holds, one case per setting. Smaller form: let the file's readLimit/readBudget build ConfigProvider.fromEnv({ env }), so the existing `{}` row becomes the failing case. In my probe two failure environments of the user limit (toggle on without dollars, toggle `yes`) gave the same single paths under fromEnv. Chat's user-run-limit.test.ts has the same gap, outside this step.
- **R3**: partly
  - What is true: True: the plan edits two CLAUDE.md files and one rule inside the build's commits, and names neither lab.md:25 nor a pull with one-change-per-commit. Not shown: that the No-go still binds L4. The code it waited for was accepted in part 230 ("the rules and docs may follow"), the main session's brief to the shaper says the No-gos bound L1 to L3, and the lab's own list for L4 names these very edits. The rule edit is not made without the owner's word: the draft asks for it as Question 2, and for the role as Question 1.
  - Evidence: lab.md:25, :643 (part 8), :1061 (part 230), :1195 (the words on setColumns in application/CLAUDE.md and the example of one-source-per-fact listed as L4's way out); research/l4/usage-shaper-brief.md:21 ("its No-gos bound L1 to L3") and :29 (application/CLAUDE.md's lines "change with it"); request.md part 8; usage-shape-draft.md:199-201, :251-252, :262. The brief is the main session's reading, not the owner's word, so whether he wants the same order for usage is open.
  - On the fix: One line in the Shape naming the No-go and asking the owner is enough. The other option, a last commit after he accepts the code, leaves CLAUDE.md lines false in commits 1 to 5, against one-change-per-commit ("its tests and docs with it"); that cost should be named if it is picked.
- **R4**: confirmed
  - What is true: The two policy failures are compared by assert.deepStrictEqual on Result.fail(new Error...), and LlmPriceNotFoundError bare. The bare one breaks the strict clause to the letter; the wrapped ones reach the same comparison of an Error by name and message. Today's policy test uses assertSchemaEquals. As the finding says, a wrong value would still fail today, because each class puts its field in its message.
  - Evidence: Draft llm-usage-totals-policy.test.ts:32-35, :57-60; llm-price.repository.e2e.ts:52; .claude/rules/tests/effect.md, effect-test-comparators. My vitest 5.1.0 probe: Schema.TaggedError and Data.TaggedError with different fields and one message compare equal, the first also inside Result.fail; LlmUsageLimitReachedError with two renewsAt values fails as it should. Neighbour: run-limit-policy.test.ts uses assertSchemaEquals over Result.merge.
  - On the fix: Holds. LlmPriceNotFoundError is a Data.TaggedError (llm-price.model.ts), so assert.instanceOf, then assert.strictEqual on model, is the rule's form for one field.
- **R5**: confirmed
  - What is true: The mocked getOne takes the where's model and searches the list of prices for it, failing not found otherwise: the double answers a query. The strict clause says no double interprets a query. Today's test does the same through selectOne; this pass reads the clause from its text.
  - Evidence: Draft user-llm-usage-meter.test.ts:138-144; today's user-llm-usage-meter.service.test.ts, the LlmPriceRepository mock in userLlmUsageMeterOver; .claude/rules/tests/doubles.md, double-is-the-plainest-for-its-job (strict: "no double interprets a query"). Chat's recorder of a read answers one fixed value and keeps the where (chat-repository.test-fake.ts, recordChatReads).
  - On the fix: Holds, with one condition: the case over two models (:232-253) proves today that the meter asks for the request's model. With a stub of one price, that proof must move to an assertion on the recorded where, or it is lost.
- **R6**: confirmed
  - What is true: storePrices hands the update all four token prices even when one differs, and the where holds the id alone with no guard, so the Applicability for whole-record writes does not cover it. By the letter this is more than "only the fields it changes". The draft names the rule in Decision 5 but asks no question and names none of the three ends a difference must take. Behaviour is the same as today. The harm is arguable: the four come from one listing.
  - Evidence: Draft refresh-llm-price.use-case.ts:43-47; llm-price.repository.ts:73-79; .claude/rules/data/repositories.md, update-writes-only-what-it-changes (strict); usage-shape-draft.md:54; today's llm-price-store.service.ts update picks the same four. My type probe: makeUpdate(LlmPrice)({ id, inputNanousd }) does not compile, and at run time it dies with "Missing key at cacheReadNanousd", as the draft says.
  - On the fix: Holds as a question to the owner. The other end, writing only the changed price, needs a change of LlmPrice's update variant or a pick after makeUpdate, so it is not a small edit. The proposed detail must say when fields hold one value, or it would excuse a whole-record write.
- **R7**: partly
  - What is true: Holds for application/CLAUDE.md:104-106 and :75. User's data/ has no Statement, no setColumns and also no Set type, so those words become false if the line names user alone; :75 names usage alone and user has no setting, so the draft's formula gives it no true text. Lines :31 and :102 become incomplete rather than false: they speak of chat's folders and repositories, and usage would now have the same. Line :22 needs no change: "inside chat's layout" covers a module that takes that layout (:7).
  - Evidence: application/CLAUDE.md:7, :22, :31, :75, :102, :104-106; usage-shape-draft.md:200; application/generic/user/data/user.entity.ts (UserEntity, UserEntityCredential, UserEntityWhere only); git grep Statement over application, kernel and packages code: only usage's llm-price.entity.ts and llm-price.repository.ts; git grep layerFromConfig in application/generic: none.
  - On the fix: Holds: the Shape should give the new text of each line. The file is at its limit of 120 lines, so the new words must fit in place.
- **R8**: confirmed
  - What is true: The function takes the listed and the stored prices and returns { create, update }. The rule gives that work the verb diff, and says a listed verb never names another kind of work; build is for deriving one domain value. application/CLAUDE.md:67 allows a <Model><Value> group the value's own verb, so LlmPriceChanges.diff fits both lines.
  - Evidence: Draft domain/llm-price/llm-price-changes.ts:17-35; .claude/rules/principles/names.md, verb-marks-the-kind-of-work (form); application/CLAUDE.md:65-67; today's name is LlmPricePolicy.diff.
  - On the fix: Holds; it keeps today's verb. The draft's reason against the old name, that diff is not among a Policy's verbs, no longer applies once the group is LlmPriceChanges. Touches the group, its test's describe and the use case.
- **R9**: confirmed
  - What is true: The use case's closed layer provides LlmPricePageClient.layer, while the rule keeps a client open in every construction over it. Chat's two use cases that call the language model leave ChatAssistant open, and the workers' layer provides it. The draft states this itself in its last Assumed line and picks to keep today's form. Form tier.
  - Evidence: Draft refresh-llm-price.use-case.ts:62-64; .claude/rules/principles/services.md, unit-closes-over-its-own-dependencies (form: "which construction provides what"); reply-to-message.use-case.ts:171-183, title-chat.use-case.ts:69-72, apps/workers/workers.layer.ts:42; chat/index.ts exports ChatAssistant; docs/knowledge/roadmap.md:1100 holds the question open.
  - On the fix: Holds and changes no behaviour: the script (scripts/llm-price/refresh-llm-price.command.ts) provides the client over FetchHttpClient. The other end, a detail in the rule, needs the owner's word. The strongest support is the rule and the neighbour; application/CLAUDE.md:24 speaks of what services import.
- **R10**: confirmed
  - What is true: LlmUsageFields is made by one group, LlmUsagePricing, and taken by the repository, which sits in infra/data and is no adapter in this project's folders. The rule then puts the type in the file of the group it serves, and other readers import it from there. RunFields, the neighbour the draft cites, is built by RunFactory and ChatRetry, and MessageFields also by two groups.
  - Evidence: Draft llm-usage.model.ts:50-53, llm-usage-pricing.ts:37, llm-usage.repository.ts:17; .claude/rules/principles/arguments.md, argument-shapes-derive-from-the-model (form: "the declaring file"); run-factory.ts:35, chat-retry.ts:29, chat-ask.ts:44, message-reply.ts:13.
  - On the fix: Holds. infra/ may import domain/, and llm-usage-pricing.ts already imports the model's file, so no cycle appears.
- **R11**: partly
  - What is true: The name holds: the rule calls the fields an update writes <Model>Set, declared in the repository's file, as ChatSet is, and the draft passes LlmTokenPrices. The second half is weaker. storePrices is an inner function of the use case, and the rule binds the methods of the units, so its hand-written parameter type is not itself the break. What the rule does ask is that a shape a domain function makes be declared in its group's file; the comparison's result has no named type there.
  - Evidence: Draft llm-price.repository.ts:36-39, refresh-llm-price.use-case.ts:35-41, llm-price-changes.ts:17-20 (inferred return); .claude/rules/principles/arguments.md (Names; Applicability: "the methods of those units", "A shape a domain function makes or takes is a domain value"); chat.repository.ts:26 ChatSet.
  - On the fix: Holds and breaks nothing: a named result type in llm-price-changes.ts ends both the missing name and the copy in storePrices. If R6 ends in writing only the changed prices, LlmPriceSet changes with it.
- **R12**: confirmed
  - What is true: update is built by Arr.map over Arr.filter, and the rule names Arr.filterMap for a filter followed by a map. Form tier.
  - Evidence: Draft llm-price-changes.ts:30-33; .claude/rules/effect/modules.md, effect-module-for-the-shape ("filter then map Arr.filterMap"); repos/effect/packages/effect/src/Array.ts:3941 (the callback returns a Result). A bun probe of Arr.filterMap with Result.failVoid and Result.succeed kept only the second of two items, as intended.
  - On the fix: Holds, same result.
- **R13**: confirmed
  - What is true: Five inline parameter types wrap a Pick in Types.Simplify. The rule asks for the wrap on a named alias and says an inline parameter type takes none. Today's code has the same five; the draft rewrites the policy's four and lists LlmUsageCost as already meeting the rules. I found no inline use in the chat module.
  - Evidence: Draft llm-usage-totals-policy.ts:19, :25, :37, :43; llm-usage-cost.ts:9; .claude/rules/effect/modules.md, effect-module-for-the-shape (Requirement, types; Applicability on Types.Simplify); git grep of Types.Simplify over application/core/chat shows aliases and mapped members only.
  - On the fix: Holds; a type-only edit. It adds llm-usage-cost.ts to the files the build touches.
- **R14**: confirmed
  - What is true: decode takes the page's text, reads no service and performs no effect, yet is an Effect.fnUntraced ending in Effect.orDie. The rule asks for a plain value, and for a check that refuses, a Result its caller raises. No outside API fixes its type. The draft lists it under "Already there". Form tier.
  - Evidence: Draft llm-price-page.client.ts:77-88, :100-116, :132-137; .claude/rules/effect/modules.md, pure-code-returns-plain-values (form); usage-shape-draft.md:25, :35. My probe of the shape Result.all over Arr.map, then Effect.fromResult and Effect.orDie: success gives the list, a refusal dies with the first refusal's text, the same kind of defect as today's Die("no row of ...").
  - On the fix: Holds and keeps the behaviour. The words "dies naming..." in decode's doc move to read, and its tests change from Effect cases to plain ones, which adds to the build's size.
- **R15**: confirmed
  - What is true: The four places compare models read back from Postgres by assert.deepStrictEqual, where the rule asks for both sides encoded through the read's shape. Today's e2e files use assertSchemaEquals for their rows. Which comparator a value takes is a form clause. Chat's accepted e2e files do both.
  - Evidence: Draft llm-price.repository.e2e.ts:66, :83-86; llm-usage.repository.e2e.ts:102-106, :173-175; .claude/rules/tests/effect.md, effect-test-comparators; today's __e2e__/data/llm-price.repository.e2e.ts and llm-usage.repository.e2e.ts; chat's run.repository.e2e.ts:169, :204 and chat.repository.e2e.ts:325 use deepStrictEqual on reads.
  - On the fix: Holds. Chat's same places are a difference outside this step and should be one open item, not a reason to keep the draft's form.
- **R16**: confirmed
  - What is true: sonnet is declared in four files and haiku in three, with the same values; refusedHaiku in the use case's e2e is a variant. storedSonnet is in two files with the same id and prices but different times (2026-12-01 against epoch), so it is a near copy, not the same fixture. The rule moves a fixture to shared support once a second file needs it.
  - Evidence: Draft refresh-llm-price.use-case.test.ts:22, :25, :29-34; llm-price-changes.test.ts:10, :13, :15-20; llm-price.repository.e2e.ts:19, :21; refresh-llm-price.use-case.e2e.ts:12; .claude/rules/tests/doubles.md, test-support-lives-with-its-users (form). The module already has __tests__/testing/llm-usage.test-fixture.ts.
  - On the fix: Holds. One storedSonnet needs one pair of times; the changes test does not depend on them.
- **R17**: confirmed
  - What is true: All five comments name units the draft removes: "the store", "the usages' store", "usages' services" (twice; the period calculator they also name stays) and "the usage service's" for the id and time the repository now mints.
  - Evidence: Draft llm-usage-global-budget-limiter.test.ts:15; llm-usage-period-calculator.test.ts:11; user-llm-usage-calculator.test.ts:30; user-llm-usage-limiter.test.ts:31; user-llm-usage-meter.test.ts:223; .claude/rules/principles/comments.md, comment-says-why (form).
  - On the fix: The rule's sentence says such a comment "goes", so where the new words would only restate the function (the four docs on the ...Over helpers), cutting it fits the text better than rewording. The meter's note says why two fields are left out and is worth rewording.
- **R18**: confirmed
  - What is true: The e2e file has describe('RefreshLlmPriceUseCase') with the case directly in it, while the draft's other use case test and chat's e2e files have a describe per method. The recorder of LlmPriceRepository's writes is recordPriceWrites, where the line gives record<Entity>Writes and the entity is LlmPrice.
  - Evidence: Draft refresh-llm-price.use-case.e2e.ts:30-31; refresh-llm-price.use-case.test.ts:46, :75-76; .claude/CLAUDE.md, Code (a test file's parts); application/CLAUDE.md:117-118; chat.repository.e2e.ts:42-43; chat's recordRunWrites and recordMessageWrites.
  - On the fix: Holds; the case's title then drops its leading "refresh".
- **R19**: confirmed
  - What is true: The three places wrap the query in DbQuery.orDie(...), which re-types a failure as a defect; the rule refuses a wrapper call around the step. Today's usage repositories pass it as a further argument of Effect.fn, and the draft's own update pipes it. Chat wraps in the five places cited and also at message.repository.ts:109 and :126. No owner decision on this form was found; part 230 accepted chat's code as a whole.
  - Evidence: Draft llm-price.repository.ts:49, :65, :81-84; llm-usage.repository.ts:67; .claude/rules/principles/steps.md, plumbing-sits-on-the-step-it-serves (form); packages/db/db-query.ts (orDie); git grep "DbQuery.orDie(" over application: seven hits, all in chat.
  - On the fix: Holds: my type probe reported no error for .pipe(DbQuery.orDie) on insert().values(), select()...limit(1) and findFirst(), though other files of that probe failed on missing node and DOM types. Chat's seven places are outside usage's step, so fix the draft's three here and record chat's as one open item.

On the tags: Three I would tag otherwise or qualify; the rest I would leave as given.
1) Question 1 (Refresher leaves the list): "open", not "against intent". The code the No-go of lab.md:25 waited for was accepted in part 230 (lab.md:1061, "the rules and docs may follow"); the brief says the No-gos "bound L1 to L3" (research/l4/usage-shaper-brief.md:21) and that application/CLAUDE.md's lines "change with it" (:29). That is the main session's reading, not the owner's word, so whether the No-go binds usage is a question for him.
2) Decision 5 (an update writes all four prices): "open", not "decided". The tag's own note says the end is the owner's, and keeping the pick needs a detail in the rule: difference-ends-in-rule-or-code, "each end that edits a rule is made on the owner's word".
3) Question 2 (cut the line of one-source-per-fact): "open" is right, but the note should add that the lab already lists this cut for L4 (lab.md:1195, "the example of `one-source-per-fact` (\"the columns a write may set\")"), so it is no idea of the draft's alone.
Assumed 4 (selectOne with the order as an option): "decided" stands, by lab.md:782 ("a read's order is an option its caller passes"). The same entry ends "a read of one orders nothing at its root" (:784); I read that as the read of one record by its key, not the first of many, but the Shape should say so.

---

# The Design pass: its report, whole

# Design pass: draft Shape of L4 (`usage`)

The Shape holds. I found no wrong total, lost row or lost check in the end state. Before the owner settles it I recommend five edits: D1, D2, D4, D5 and D6. The rest are smaller or already on the roadmap.

Paths under `usage/` mean `/Users/v/lab/app-template/application/supporting/usage/`, at the line of the file **as the draft makes it** (`usage-draft.diff`). Other paths are under `/Users/v/lab/app-template/`.

I ran the probes in my own clone of the shaper's copy, since removed. `tsc` there is `effect-tsgo -b application`, which reported nothing on the draft as it stands. No e2e, no container and no `make check` were run. The tree is unchanged.

## 1. Wiring that still compiles

- `usage/infra/data/llm-price.repository.ts:14-16,31` — **D1.** `insert` takes any `model: string`.
  - Today `LlmPriceStore.create` takes `LlmModelPrice`, whose `model` is the closed `LlmModel` (`usage/services/llm-price/llm-price-store.service.ts:20-23`).
  - The draft derives `LlmPriceFields` from an insert variant whose `model` is `Schema.String`. A misspelt model therefore compiles, is stored, and is never found by the meter, which then bills at the code's default price.
  - The model's comment, "the closed `LlmModel` is the price's, at the write" (`usage/domain/llm-price/llm-price.model.ts:20-25`), becomes false.
  - What makes tsc refuse it: declare the closed set on the insert variant.
  ```ts
  // before
  model: Schema.String.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  // after: a read stays open, a write is closed
  model: Model.Field({ insert: LlmModel, json: Schema.String, jsonCreate: LlmModel, select: Schema.String }),
  ```
  - Shown: with this edit no source file needs a change. tsc refuses only the draft's e2e (`llm-price.repository.e2e.ts:32,48,61,62,75,76`). Line 61 inserts `'claude-opus-4-1'`; that row should be put in through `db.insert(llmPrices)`, as a row left by an older version. The others lack `as const`.

- `usage/infra/data/llm-usage.repository.ts:28-29` — **D2.** `LlmUsagesWhere` accepts `{ createdAt: { from }, userId: undefined }`.
  - Its second member does not name `userId`, so a caller holding `UserId | undefined` compiles.
  - The result is a defect, not a wrong total: Drizzle throws `Unexpected 'undefined' in filter value` (shown by rendering the filter).
  - Today's `LlmUsageWhere` in the Store refuses the same literal with TS2375 (shown), so the draft loses a check.
  ```ts
  // after
  export type LlmUsagesWhere =
    | LlmUsageWhere
    | {
        readonly createdAt: SetRequired<WhereRange<LlmUsage['createdAt']>, 'from'>
        readonly userId?: never
      }
  ```
  - Shown: with `userId?: never`, tsc refuses both the literal and a variable, and nothing else in `application` breaks.

- `usage/services/user-llm-usage-limiter.ts:32`, `usage/services/llm-usage-global-budget-limiter.ts:32` — **D3.** Row 2 trades away a type check.
  - Today a check whose result is dropped is a bare `Effect`, which tsc refuses (`floatingEffect`, shown).
  - As a `Result`, a bare `LlmUsageTotalsPolicy.ensureBelow(…)` passes tsc and `bun lint` (both shown), and every ask passes the limit.
  - This is chat's accepted form, so I propose no change of shape. Only the limiters' refusal cases hold it now. The user limiter's case does fail when the result is dropped (shown); the budget limiter's was not probed. The row should say those two cases must stay.

- `usage/services/user-llm-usage-meter.ts:41` — **D7.** The stop reason is decoded with `decodeUnknownEffect`, though the kernel types it `BetaStopReason | null` (`kernel/llm/llm-request-usage.ts:17`).
  - `compaction` and `null` are therefore missing cases that compile, and the billed row is lost.
  - `Schema.decodeEffect` makes tsc refuse it: TS2345, `'BetaStopReason | null' is not assignable` (shown).
  - The fix needs a new outcome value and so a migration. It is already on the roadmap (`docs/knowledge/roadmap.md:876`). I agree with the draft that it stays there.

## 2. Library constructs built by hand

None to change. `Arr.partition`, `Config.flatMap`, `Config.schema`, `Effect.fromResult` and `Result.void` are used as the pinned source declares them; I opened each cited line in `repos/effect/packages/effect/src/`.

The hand-written `Omit<…['insert']['~type.make.in'], …>` is close to `Model`'s own `jsonCreate` variant, which the Store uses today. The draft follows chat's accepted form, so I do not raise it.

## 3. The three claims

### (a) Each unit follows its neighbour

| Row | Divergence from the neighbour | Reason |
|---|---|---|
| 1 | none | |
| 2 | takes `Pick<LlmUsageTotals, 'costNanousd'>`, not a number | the totals are a model; sound |
| 3 | **D4**, below | none holds |
| 4 | none: the same body as `user-run-limit.ts` | it is a copy, see D6 |
| 5 | `selectOne` with an `Option`, its order required, where chat has `getOne` | absence is an answer here, and one row out of many needs its order; sound |
| 6 | core builder in `getOne`; the set is `LlmTokenPrices`, not a `<Model>Set` | `relations` holds no `llmPrices`, and `run.repository.ts:52` does the same; see D5 for the set |
| 7 | none | |
| 8 | **D8**, below; no `Effect.uninterruptible` | nothing is sent after the commit, so the second is sound |
| 9-11 | none | |

- `usage/domain/llm-usage/llm-usage.model.ts:50-53` — **D4**, `argument-shapes-derive-from-the-model`, form.
  - The rule puts a shape a domain function makes in the model's file only "where two or more groups make it, or a group and an adapter share it", else "in the file of the group it serves".
  - Chat's `RunFields` has two makers (`run-factory.ts:35`, `chat-retry.ts:29`), and so has `MessageFields` (`chat-ask.ts:41`, `message-reply.ts:10`).
  - `LlmUsageFields` has one, `LlmUsagePricing.build`. Its home is `usage/domain/llm-usage/llm-usage-pricing.ts`, and the repository imports it from there. Row 3 then leaves the model untouched.

- `usage/use-cases/refresh-llm-price.use-case.ts:62-64` — **D8**, `unit-closes-over-its-own-dependencies`, form.
  - `layer` closes `LlmPricePageClient.layer`, where chat's use case leaves its adapter open (`application/core/chat/use-cases/title-chat.use-case.ts:70-72` does not provide `ChatAssistant`).
  - The rule lists "a client" among what "stays open in every construction". The draft assumes the other side and points to the roadmap (`:1100`).
  - This step rewrites both files involved, so it is the cheap moment to end that item. Option (b) costs an export in `usage/index.ts` and one line in the script. If the owner keeps (a), the rule needs the detail the roadmap item names.

### (b) No existing unit has a new unit's purpose

```
$ git grep -nw RefreshLlmPriceUseCase -- '*.ts' ':!repos'   → nothing
$ git grep -nw LlmPriceChanges        -- '*.ts' ':!repos'   → nothing
$ git grep -nw LlmUsageFields         -- '*.ts' ':!repos'   → nothing
$ git grep -nw LlmPriceFields         -- '*.ts' ':!repos'   → nothing
$ git grep -nw LlmPriceUpdateWhere    -- '*.ts' ':!repos'   → nothing
$ git grep -nw LlmUsagesWhere         -- '*.ts' ':!repos'   → nothing
$ git grep -nw LlmPriceWhere          -- '*.ts' ':!repos'   → llm-price-store.service.ts:15,29,51 (the Store, which goes)
$ git grep -nw LlmUsageWhere          -- '*.ts' ':!repos'   → llm-usage-store.service.ts:13,29,32,49,54 (the Store, which goes)
$ git grep -nE "readonly (refresh|sync)\w*:" -- '*.ts' ':!repos' → llm-price-refresher.service.ts:25 (goes)
$ git grep -nE "class \w+(Changes|Diff|Delta)\b" -- '*.ts' ':!repos' → nothing
$ git grep -nE "layerFromConfig" -- '*.ts' ':!repos' | grep static
    → user-run-limit.ts:16, llm-usage-global-budget.ts:28, user-llm-usage-limit.ts:32, apps/queues/queues.ts:50
```

Two overlaps:
- `LlmPriceFields` has the purpose of `LlmModelPrice` (`usage/domain/llm-price/llm-price.model.ts:31-34`), but with an open `model`. D1 makes the two agree.
- The three toggle settings are one definition over different keys: D6.

### (c) Names of new or renamed module services

- `RefreshLlmPriceUseCase` is the only one. It fits the use-case form of `name-carries-its-role`, "`<Verb><Object>UseCase`, its one method that verb" (`refresh`).
- The moved services keep names from the project's rows `Calculator`, `Limiter` and `Meter`, and the repositories the table's row `Repository`.
- Nothing else in the module holds the role `Refresher`, so it can leave the list.

## 4. Candidates

### D5. `LlmPriceRepository.update` takes the next price and returns it stored — Strong

`usage/use-cases/refresh-llm-price.use-case.ts:43-47`, `usage/infra/data/llm-price.repository.ts:36-39,73-86`

`LlmPriceChanges.build` already makes the whole next `LlmPrice`. The use case then takes it apart for the write and rebuilds it afterwards. `RunRepository.update` (`application/core/chat/infra/data/run.repository.ts:40-43`) solves the same case: the domain makes the next value, and the repository writes its updatable columns and returns it.

```ts
// before
const updated = yield* Effect.forEach(update, (price) =>
  prices
    .update(Struct.pick(price, Struct.keys(LlmTokenPrices.fields)), { id: price.id })
    .pipe(Effect.map(({ updatedAt }) => new LlmPrice({ ...price, updatedAt }))),
)
```
```ts
// after
const updated = yield* Effect.forEach(update, (price) => prices.update(price, { id: price.id }))

// repository
readonly update: (set: LlmPrice, where: LlmPriceUpdateWhere) => Effect.Effect<LlmPrice>
const made = yield* SchemaRowCodec.makeUpdate(LlmPrice)(set)
// … the same statement …
return new LlmPrice({ ...set, ...made.set })
```

- The columns written do not change. `makeUpdate` over a whole `LlmPrice` keeps only `id`, the four prices and `updatedAt` (shown), so `update-writes-only-what-it-changes` stands as it does in the draft.
- All source compiles (shown). Two e2e calls and one double need the new shape.
- Trade-off: a caller must hold a whole price to change one. The refresh is the only caller, and it does.

### D6. One reader of a setting behind a toggle — Strong

`usage/infra/settings/user-llm-usage-limit.ts:8-10,23-36`, `usage/infra/settings/llm-usage-global-budget.ts:8-10,22-35`

The draft rewrites both files into the body of `application/core/chat/infra/settings/user-run-limit.ts:5,16-29`. That makes three copies that differ only in two key names and a schema. The roadmap already lists them (`:980`). `minimal-inside-each-unit` says "Copies of one definition that differ only in a value hold no purpose of their own: merging them into one unit over that value needs no proposal".

```ts
// before, in each file
const UserLlmUsageLimitEnabled = Schema.Boolean.pipe(Schema.withDecodingDefault(Effect.succeed(false)))
Config.schema(UserLlmUsageLimitEnabled, 'USER_SPEND_LIMIT_ENABLED').pipe(
  Config.flatMap((isEnabled) => Bool.match(isEnabled, { onFalse: …, onTrue: … })),
)
```
```ts
// after: a group in packages/config; the owner's form (part 230) lives in it once
export class ConfigToggle {
  /** `setting`, read only while the key `toggle` is `true`; none while it is `false` or unset. */
  static readonly whileOn = <A>(toggle: string, setting: Config.Config<A>) =>
    Config.schema(Toggle, toggle).pipe(
      Config.flatMap((isOn) =>
        Bool.match(isOn, {
          onFalse: () => Config.succeed(Option.none<A>()),
          onTrue: () => Config.map(setting, (value) => Option.some(value)),
        }),
      ),
    )
}

// each setting
static readonly layerFromConfig = Layer.effect(
  this,
  ConfigToggle.whileOn('USER_SPEND_LIMIT_ENABLED', Config.schema(LlmUsageLimitFromUsd, 'USER_SPEND_LIMIT_USD')),
)
```

- Shown: with both usage settings on it, tsc is clean and the draft's 10 settings cases pass unedited, error paths included. I probed it as a file inside `infra/settings/`, not in `packages/config`.
- The three setting classes stay; only the reading is shared.
- Trade-off: chat's file changes by a few lines, which this step otherwise leaves alone. Without it, the roadmap item shrinks instead of ending.

### D9. The writes take the comparison's result as it is typed — Worth exploring

`usage/use-cases/refresh-llm-price.use-case.ts:35-41`

`storePrices` writes out by hand the shape `LlmPriceChanges.build` returns, so a third kind of change (a removal, say) would be dropped there with no type error. `argument-shapes-derive-from-the-model` takes "a domain function's result as it is typed".

```ts
// before
function* ({ create, update }: {
  readonly create: ReadonlyArray<LlmModelPrice>
  readonly update: ReadonlyArray<LlmPrice>
}) { … }
// after
function* ({ create, update }: ReturnType<typeof LlmPriceChanges.build>) { … }
```

This shortens the unit, but a new key still has to be read by hand. Not run.

I propose no fold and no merge of units with a purpose of their own. `ensureBelow` and `ensureBelowBudget` look alike, but each raises its own published error, so they stay two.

Not judged: the draft's tests against the rules under `tests/` (read only where a finding touches them); the docs and `CLAUDE.md` lines; whether each of the five commits is green alone; the e2e runs and the shaper's other claims of what it ran; `usage/infra/adapters/llm-price-page.client.ts` beyond its move and key, as its body does not change; `user` and `identity`, a later step.

## The Design pass: its findings as it structured them

- **D1** [wiring] `/Users/v/lab/app-template/application/supporting/usage/infra/data/llm-price.repository.ts:14`
  - Claim: LlmPriceFields derives from an insert variant whose model is Schema.String, so LlmPriceRepository.insert accepts any string, where today's LlmPriceStore.create takes the closed LlmModel. A misspelt model compiles, is stored and is never found by the meter, and the model's comment that the write is closed becomes false.
  - Cites: application/supporting/usage/domain/llm-price/llm-price.model.ts:20-25; application/supporting/usage/services/llm-price/llm-price-store.service.ts:20-23
  - Evidence: shown: effect-tsgo -b application in a scratch clone; the draft's e2e inserts model 'claude-opus-4-1' and compiles; with the fix only llm-price.repository.e2e.ts lines 32,48,61,62,75,76 are refused, no source file
  - Fix: Declare model as Model.Field({ insert: LlmModel, json: Schema.String, jsonCreate: LlmModel, select: Schema.String }); the e2e puts a model the app no longer calls in through db.insert(llmPrices).
- **D2** [wiring] `/Users/v/lab/app-template/application/supporting/usage/infra/data/llm-usage.repository.ts:28`
  - Claim: LlmUsagesWhere accepts { createdAt: { from }, userId: undefined }, which today's Store type refuses. At run time Drizzle throws on the undefined value, so the outcome is a defect, not a wrong total.
  - Cites: application/supporting/usage/services/llm-usage/llm-usage-store.service.ts:13-22
  - Evidence: shown: tsc accepts the literal on the draft and reports TS2375 on today's type; rendering the filter throws "Unexpected 'undefined' in filter value"
  - Fix: Add readonly userId?: never to the second member; tsc then refuses the literal and a variable, and nothing else in application breaks.
- **D3** [wiring] `/Users/v/lab/app-template/application/supporting/usage/services/user-llm-usage-limiter.ts:32`
  - Claim: With the checks as Results, a call whose result is dropped passes tsc and lint and lets every ask past the limit; today a dropped Effect is refused by floatingEffect. It is chat's accepted form, so only the limiters' refusal cases hold it.
  - Cites: application/core/chat/domain/run-limit/run-limit-policy.ts:10
  - Evidence: shown: tsc and bun lint clean on a bare ensureBelow call, the user limiter's refusal case fails; a bare Effect gives TS377001 floatingEffect; the budget limiter's case was not probed
  - Fix: No change of shape; row 2 states that the refusal cases of both limiters' tests stay.
- **D7** [wiring] `/Users/v/lab/app-template/application/supporting/usage/services/user-llm-usage-meter.ts:41`
  - Claim: The stop reason, typed BetaStopReason | null by the kernel, is decoded by decodeUnknownEffect, so compaction and null are missing cases that compile and lose the billed row. Older than the draft and already on the roadmap.
  - Cites: kernel/llm/llm-request-usage.ts:17; docs/knowledge/roadmap.md:876
  - Evidence: shown: with Schema.decodeEffect tsc reports TS2345, 'BetaStopReason | null' is not assignable; the lost row itself was read, not run
  - Fix: Schema.decodeEffect with the missing outcomes added; it needs a migration, so it stays on the roadmap as the draft recommends.
- **D4** [form] `/Users/v/lab/app-template/application/supporting/usage/domain/llm-usage/llm-usage.model.ts:50`
  - Claim: LlmUsageFields is made by one group, LlmUsagePricing, so the rule places it in that group's file. Chat's RunFields and MessageFields sit in their model files because two groups make each.
  - Cites: argument-shapes-derive-from-the-model
  - Evidence: shown: git grep -n "RunFields\|MessageFields" lists makers run-factory.ts:35 and chat-retry.ts:29, chat-ask.ts:41 and message-reply.ts:10
  - Fix: Declare and export LlmUsageFields in domain/llm-usage/llm-usage-pricing.ts; the repository imports it from there and row 3 leaves the model untouched.
- **D8** [form] `/Users/v/lab/app-template/application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:62`
  - Claim: RefreshLlmPriceUseCase.layer closes LlmPricePageClient.layer, where chat's TitleChatUseCase.layer leaves its adapter open and the rule lists a client among what stays open in every construction. The draft assumes the other side and leaves the roadmap item open.
  - Cites: unit-closes-over-its-own-dependencies
  - Evidence: read: application/core/chat/use-cases/title-chat.use-case.ts:70-72; docs/knowledge/roadmap.md:1100
  - Fix: Leave the client open, export it from usage/index.ts and provide it in scripts/llm-price/refresh-llm-price.command.ts; or the owner keeps it closed and the rule gains the detail the roadmap item names.
- **D5** [Strong] `/Users/v/lab/app-template/application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:43`
  - Claim: The domain builds the whole next LlmPrice, then the use case picks its four prices for the write and rebuilds the model from the returned updatedAt. RunRepository.update already takes the whole next value and returns it as stored.
  - Cites: application/core/chat/infra/data/run.repository.ts:40-43; write-names-its-rows
  - Evidence: shown: all source compiles with the new form; makeUpdate(LlmPrice) over a whole price keeps only id, the four prices and updatedAt
  - Fix: update: (set: LlmPrice, where: LlmPriceUpdateWhere) => Effect<LlmPrice>; the use case calls prices.update(price, { id: price.id }). Two e2e calls and one double change.
- **D6** [Strong] `/Users/v/lab/app-template/application/supporting/usage/infra/settings/user-llm-usage-limit.ts:8`
  - Claim: Both usage settings are rewritten into the body of chat's user-run-limit.ts, giving three copies that differ only in key names and a schema.
  - Cites: minimal-inside-each-unit; docs/knowledge/roadmap.md:980
  - Evidence: shown: with one ConfigToggle.whileOn(toggle, setting) for both usage settings, tsc is clean and the draft's 10 settings cases pass unedited; probed inside infra/settings/, not in packages/config
  - Fix: One group ConfigToggle in packages/config holding the Config.flatMap with Boolean.match; each setting's layerFromConfig calls it, chat's included, which ends the roadmap item.
- **D9** [Worth exploring] `/Users/v/lab/app-template/application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:35`
  - Claim: storePrices writes out by hand the shape LlmPriceChanges.build returns, in place of taking the domain function's result as it is typed.
  - Cites: argument-shapes-derive-from-the-model
  - Evidence: read
  - Fix: Type the parameter ReturnType<typeof LlmPriceChanges.build>.

Not judged: The draft's tests against the rules under tests/ (read only where a finding touches them); the docs and CLAUDE.md lines; whether each of the five commits is green alone; the e2e runs and the shaper's other claims of what it ran; infra/adapters/llm-price-page.client.ts beyond its move and key, as its body does not change; user and identity, a later step.

## The Design pass: the second reader's verdicts, whole

- **D1**: confirmed
  - What is true: The draft's insert takes `model: string`, where today's `LlmPriceStore.create` takes `ReadonlyArray<LlmModelPrice>` with the closed `LlmModel`. The model's comment ("the closed `LlmModel` is the price's, at the write") is no longer held by the write's type. No wrong row is possible today: the only production caller, `RefreshLlmPriceUseCase.storePrices`, passes `LlmModelPrice` values.
  - Evidence: Read: draft infra/data/llm-price.repository.ts:14-16,31; application/supporting/usage/services/llm-price/llm-price-store.service.ts:20-23; domain/llm-price/llm-price.model.ts:20-25,32-34. Probe in my own clone of the draft (/private/tmp/claude-501/s/081770698815/scratchpad/verify-design/w): `prices.insert({ …, model: 'claude-hiaku-5-5' })` gives no error under `effect-tsgo -b application scripts`.
  - On the fix: Holds. With `Model.Field({ insert: LlmModel, json: Schema.String, jsonCreate: LlmModel, select: Schema.String })` the build refuses only llm-price.repository.e2e.ts lines 32, 48, 61, 62, 75 and 76, and no source file. Reads stay `Schema.String`, and no table or stored row changes. The e2e's `sonnet` and `haiku` constants need `as const`, and the 'claude-opus-4-1' row goes in through `db.insert(llmPrices)`.
- **D2**: confirmed
  - What is true: The draft's union accepts `{ createdAt: { from }, userId: undefined }`, both as a literal and through a variable. Today's type refuses the literal under `exactOptionalPropertyTypes`. At run time Drizzle throws, so no wrong total is returned. No caller in the draft writes such a where.
  - Evidence: Read: draft infra/data/llm-usage.repository.ts:28-29; services/llm-usage/llm-usage-store.service.ts:13-22. Probe: the draft compiles the literal, the variable and `usages.sum({ …, userId: undefined })`. A copy of today's type gives `TS2375 … 'exactOptionalPropertyTypes: true'` on the literal. Rendering through `Where.encode` and `DbFilter.encode` throws `Error: Unexpected 'undefined' in filter value. Use 'EmptyFilter' …`; without the key it gives `"llm_usages"."created_at" >= $1`.
  - On the fix: Holds. With `readonly userId?: never` on the second member, the literal and the variable both give TS2375, `{ createdAt: { from } }` still compiles, and nothing else in `application` or `scripts` breaks. The strict clause of `repository-question-is-a-where` (a key or a bound required) is met with or without it.
- **D3**: partly
  - What is true: True: a dropped `Result` passes tsc and lint, a dropped `Effect` is refused, and `Result` is chat's accepted form (lab.md Knowledge, part 22). False: that both limiters have a refusal case. Only the user limiter has one. The budget limiter's test has two cases (no budget; the where it sums by), today and in the draft, so dropping its check fails no unit test.
  - Evidence: Probe: I dropped both `Effect.fromResult` calls in my clone. tsc was clean, `bun lint` said "No problems in 5 files", and `vitest run --project unit application` gave 1 failed, 261 passed; the one failure was the case 'of a user who spent their limit in their period fails…' in user-llm-usage-limiter.test.ts. A bare `Effect.fail('x')` gives TS377001 floatingEffect. Today's budget limiter test has cases at :32 and :40 only. `git grep GlobalBudgetReached` over tests finds only chat's run-limiter.test.ts, which uses a double of the limiter, and the policy's own test.
  - On the fix: The fix as worded does not hold: "the refusal cases of both limiters' tests stay" names a case that does not exist. Row 2 has to add a refusal case to `LlmUsageGlobalBudgetLimiter`'s test (spend at the budget fails `LlmUsageGlobalBudgetReachedError`) and keep the user limiter's. Today tsc covers that gap through floatingEffect; after row 2 nothing does. I did not run the e2e suite; the same grep finds no budget refusal in it.
- **D7**: partly
  - What is true: True: `decodeUnknownEffect` hides from tsc that `compaction` and `null` are not in `LlmUsage.outcome`; both are refused at run time and the meter then dies with no row. Two details are off. The roadmap item names `compaction` alone, not `null`. The death on `null` is documented in the meter's comment and held by a unit test, so for `null` the missing row has been run, not only read.
  - Evidence: Read: kernel/llm/llm-request-usage.ts:17; docs/knowledge/roadmap.md, the `compaction` item at about :876; draft services/user-llm-usage-meter.ts:16-21,41; repos/effect/packages/ai/anthropic/src/Generated.ts:14507-14516 (`compaction` listed). Test 'of an answer with no stop reason dies naming its model, writing nothing' (today user-llm-usage-meter.service.test.ts:304, kept in the draft). Probe: `Schema.decodeEffect` gives TS2345 `'BetaStopReason | null' is not assignable…`; with null removed, TS2345 on `"compaction"`. Decoding 'compaction' and null both give Failure.
  - On the fix: The direction holds, and leaving it on the roadmap is right: `outcome` is a `pgEnum` (kernel/data/llm/llm-usage.table.ts), so a new value needs a migration, and the draft claims no such change. `Schema.decodeEffect` cannot land alone, as it does not compile until both cases are settled. `null` needs a decision of its own (a new outcome value, or the documented death kept), so the roadmap item should name it.
- **D4**: confirmed
  - What is true: `argument-shapes-derive-from-the-model` puts a shape a domain function makes in the model's file only where two or more groups make it, or a group and an adapter share it; otherwise it goes in the file of the group. One group, `LlmUsagePricing`, makes `LlmUsageFields`. The repository that takes it is no adapter in this project's vocabulary, so the exception does not apply. Chat's `RunFields` and `MessageFields` each have two makers, so row 3's neighbour (run.model.ts:128) is not the same case.
  - Evidence: Rule: .claude/rules/principles/arguments.md, third Applicability item. 'Adapter' is defined in .claude/rules/principles/names.md:40 and docs/knowledge/glossary.md:485. `git grep RunFields|MessageFields`: makers are run-factory.ts:35 and chat-retry.ts:29, chat-ask.ts:41 and message-reply.ts:10. The draft has one maker, domain/llm-usage/llm-usage-pricing.ts:37.
  - On the fix: Holds; a form clause, read from its text in this pass. With the type moved to llm-usage-pricing.ts, all source compiles. Two test files also change their import, which the finding does not mention: __e2e__/infra/data/llm-usage.repository.e2e.ts:13 and __tests__/services/user-llm-usage-meter.test.ts:19. The repository importing a domain group's file is allowed (`infra/` imports its `domain/`).
- **D8**: confirmed
  - What is true: The rule lists "a client" among what "stays open in every construction over it", and the draft's `RefreshLlmPriceUseCase.layer` closes `LlmPricePageClient.layer`. The draft says so itself under Assumed and rewords the roadmap item instead of ending it. The chat precedent is weaker than stated: `ChatAssistant.layer` takes the models as an argument the process picks, so `TitleChatUseCase` could not close it, while `LlmPricePageClient.layer` takes none.
  - Evidence: Rule: .claude/rules/principles/services.md, `unit-closes-over-its-own-dependencies`, first Applicability item; Tier form for which construction provides what. Draft use-cases/refresh-llm-price.use-case.ts:61-64. Chat: title-chat.use-case.ts:70-72; chat-assistant.llm.ts:193 `layer = (models: ChatAssistantModels) =>`; apps/workers/workers.layer.ts provides it. Roadmap item at about :1100 names the same two ends. I found no owner decision on it in lab.md.
  - On the fix: Holds in types: leaving the client open, exporting it from usage/index.ts and adding `Layer.provide(LlmPricePageClient.layer)` in the script compiles and lints clean; without the script's line scripts/main.ts fails with TS377004. The behaviour is the same. The other end, a detail added to the rule, needs the owner's word (`difference-ends-in-rule-or-code`). One of the two should be put to the owner, not left as an assumption.
- **D5**: partly
  - What is true: The description is true: the use case picks four prices from a whole `LlmPrice`, then rebuilds the model from `updatedAt`, while `RunRepository.update` takes and returns the whole value. It is an alternative, not a breach. The draft follows chat's other neighbour, `ChatRepository.update(set, where)` answering `Pick<Chat, 'updatedAt'>`, and the owner's decision that "an update answers its `updatedAt`" (parts 99 to 107); the Run's fuller answer was settled apart, for its variant (part 115). `write-names-its-rows` allows the draft's return, and what a write returns is a form clause.
  - Evidence: Draft use-cases/refresh-llm-price.use-case.ts:43-47 and llm-price.repository.ts:36-39; run.repository.ts:40-43,86-103; chat.repository.ts:43,90-103; lab.md Knowledge, parts 99-107 and 115. Probe: `makeUpdate(LlmPrice)(price)` over a whole price gives row keys id, the four prices and updatedAt. With the new form all source compiles; tsc refuses only llm-price.repository.e2e.ts:80 and :96 and the double at refresh-llm-price.use-case.test.ts:55.
  - On the fix: It works and shortens the use case, with two costs the finding omits. The refresh unit test's expected `set` also changes: with the double fixed, that case still failed in my run. And `set: LlmPrice` lets a caller pass a changed `model` or `createdAt` that is silently not written, so the answer must come from `.returning()`, as the Run's does, to be the record as stored. `update-writes-only-what-it-changes` is not broken, since storage gets the same columns. A choice for the main session, not a required change.
- **D6**: confirmed
  - What is true: The draft writes chat's `Config.flatMap` with `Boolean.match` body into both usage settings, so three files hold one definition that differs only in the two keys and the value's schema. `minimal-inside-each-unit` says such copies merge without a proposal, and the roadmap already lists the three copies. The owner's parts 230 and 231 settled the form of the read, not that it be written three times.
  - Evidence: Draft infra/settings/user-llm-usage-limit.ts:8-37 and llm-usage-global-budget.ts:8-36 against application/core/chat/infra/settings/user-run-limit.ts:5-30; roadmap item at about :980; rule in .claude/rules/principles/simplicity.md, second Applicability item. Probe: I put `ConfigToggle.whileOn(toggle, setting)` in packages/config/config-toggle.ts, exported it, and used it in all three settings: tsc clean over application, scripts, apps/api and packages; `bun lint` clean; 287 unit tests of application and packages/config pass, the 10 usage settings cases unedited.
  - On the fix: Holds, now shown in `packages/config` too, which the finding had not probed. It fits part 180 (a helper with no business rule goes to a package by its subject) and the package order. It widens the step: a chat file and `packages/config` change, with a unit test for the new group, so the Shape needs a row for it. The keys and the environments accepted stay as in the draft.
- **D9**: partly
  - What is true: True: `storePrices` spells out `{ create, update }` by hand, the shape `LlmPriceChanges.build` returns. The cited rule does not clearly reach it: its Applicability is "the methods of those units", and `storePrices` is an unexported step inside the use case. The hand-written type is also built from the domain's own types, and tsc checks it against `build` at the one call. Chat's accepted `completeRun` writes its parameter's shape by hand in the same way.
  - Evidence: Draft use-cases/refresh-llm-price.use-case.ts:35-49; rule in .claude/rules/principles/arguments.md (Subject, first Requirement item, Applicability); reply-to-message.use-case.ts, `completeRun`'s `{ answered, context }` parameter. `git grep 'ReturnType<typeof'` over application, kernel, packages and apps finds it only in test files.
  - On the fix: `ReturnType<typeof LlmPriceChanges.build>` compiles and lints clean, but would be the first such use in production code. If the shape is to be named, the rule's own form is a type exported from llm-price-changes.ts, as chat's `ChatContextCut` is from chat-context-cutter.ts. Optional; no behaviour changes either way.

On the tags: none
