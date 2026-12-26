# L24, the check of its Shape

One read-only workflow over `c0aa794b74`: a `shaper` drafted the Shape (`opus high`) from the research of
part 476, a Rules reviewer (`opus medium`) and a Design reviewer (`opus high`) read it, each applying its
diff in a copy and planting breaks, and the `shaper` revised it. Four agents, 781,117 tokens. Its answer:
15 findings from 2 of 2 checkers; the second draft: written; taken 15, declined 1; questions for the owner: 3. The second draft is the step's Shape in `lab.md`; its diff is
[bugfinders-v2.diff](bugfinders-v2.diff), one diff a commit under `commits/`.

## The findings

- F1 [rules] behaviour-only-as-asked (strict); behaviour-lands-with-its-failing-test (strict) runtime/templates/aurora-database.template.ts:18 (code change 5, Decision 8, commit L24.8) — Schema.Number to Schema.Finite changes what the code does: a port of NaN decodes today and fails later with 'Invalid URL', and after the change fails in the decode with 'Expected a finite number', which no longer names the cluster port. No test holds it. The brief leaves a rule off for a place where it forces more than a behaviour-free change, and Decision 8 states the change without asking. — shown — fix: Keep Schema.Number under `// @effect-diagnostics-next-line schemaNumber:off -- <why>`, or put the change to the owner as a second question. — for the owner

- F2 [rules] difference-ends-in-rule-or-code (strict) .claude/rules/principles/steps.md:23 (Decision 1, commit L24.7) — yieldInCallArgument refuses `f(order, yield* load)`, which flow-reads-in-run-order's Applicability allows ('A value read by one call ... may be computed inside it'). Decision 1 keeps the difference with no detail in the rule and no item of open work. Seen: `add(2, yield* load)` gives TS377171. — shown — fix: Ask the owner for a detail in the rule, for example 'a step yielded as an argument itself is named first; one inside an object handed over may stay', or record the difference as an item of Later naming the rule and the gate. — for the owner

- F3 [rules] module-publishes-a-small-surface (form clause) application/supporting/usage/domain/index.ts:10 (code change 8, question 1, commit L24.9) — The entry gains LlmUsagePeriod and LlmUsageTotals for one reader, a test of the api. The clause the draft cites speaks of a type a published method takes; here only the constructor of UserLlmUsage takes them. — shown — fix: Say in question 1 that a yes to the brand also publishes the two names on a stretched clause, or offer one fixture in @app-template/application/usage/testing that the api's test imports. — for the owner

- F4 [rules] comment-says-why (form) apps/rest-api/usage/usage-api.model.ts:13 (missing from the rows of L24.9) — The doc says the period and the totals are structs of their fields 'as a Schema.Class has no json and the model entry exports neither'. L24.9 makes the entry export both, so the comment turns false, and the draft does not name the file. — shown — fix: In L24.9 cut the clause: '..., as a `Schema.Class` has no `json`.' Add the file to the commit's list.

- F5 [rules] library-facts-from-the-pinned-version (strict) docs/knowledge/architecture.md:640 (Boundary guards, commit L24.5) — The new row says no-extraneous-dependencies catches a value import of a package the importer's package.json does not list. Bun's page says it skips packages that are not installed: `import { sql } from 'drizzle-orm'` in apps/api is not reported by the rule and is refused by tsc with TS2307. — shown — fix: Reword: a value import of one of the root's devDependencies the importer does not declare (any other undeclared package is TS2307), and of a workspace's own devDependency outside the tests and a tool's config.

- F6 [rules] library-facts-from-the-pinned-version (strict) bugfinders-shape.md, table row oxc/missing-throw, and the message of L24.3 — The draft says the rule finds 'an error built and dropped'. Bun's page says only Error itself is checked: a dropped `new AgeError()` (Data.TaggedError) and a dropped `new TypeError('x')` both pass the lint. — shown — fix: Say 'a plain `new Error(...)` built and dropped' in the row and in the commit's message, and add that the codebase's own error classes pass.

- F7 [rules] claim-only-what-was-seen (strict) Makefile:169 and docs/knowledge/roadmap.md:1170 (Decision 3, commit L24.3) — Decision 3 and the Makefile's comment read as if every fix that changes what the code does is left out of make fmt. The new no-import-type-side-effects is still fixed by it: `import { type A }` became `import type { A }` in a run of the new recipe, and by the research's run (report-formatter.md, group C, not repeated) Vite loads the module for the first form and not for the second. The roadmap item on consistent-type-imports still says 'Claimed, not run', which that research ended. — shown — fix: Keep the fix, say so in Decision 3 and in the message of L24.3, and replace the roadmap item in that commit with one naming both rules: they drop a module's load under Vite, not under Bun; a module loaded for its side effect is a bare `import 'x'`.

- F8 [rules] one-change-per-commit (strict) packages/aws/queue/queue-poll.ts:177 (code change 1, commit L24.6) — The change exists for noImplicitReturns, which L24.7 turns on, but sits in L24.6 'Name each step a call acts on', where it names no step, so a reader must open L24.7 to learn why it was made. — shown — fix: Move the queue-poll.ts change to L24.7, beside the option that asks for it.

- D1 [design] false green bunfig.toml: oxc/missing-throw — bunfig.toml:80 (draft): oxc/missing-throw sees only `new Error(...)`. A dropped tagged error (`if (held < 0) new LateError({ id })`) or `new TypeError()` passes it, today's lint and the typecheck. The tree writes no `new Error(` and no `throw`, so the rule finds nothing in this idiom. `no-new` refuses all three forms and has 0 findings on the tree. — shown — fix: Replace it with "no-new" = "error" and drop oxc/missing-throw from FMT_LEAVES; `no-new` made no change under --fix-suggestions. It is outside the group the owner picked, so ask him. — for the owner

- D2 [design] silent failure Makefile: FMT_LEAVES — Makefile:169-173 (draft) and docs/knowledge/tooling.md:27 read as if the list held every rule whose suggestion changes behaviour. The suggestion of no-non-null-assertion, already on, rewrites `x!.length` to `x?.length`. With a return type of `number | undefined` it typechecks, so a crash becomes a silent undefined. It predates the draft. — shown — fix: Add @typescript-eslint/no-non-null-assertion to FMT_LEAVES.

- D3 [design] rule: difference-ends-in-rule-or-code (strict) tsconfig.base.json: yieldInCallArgument (Decision 1) — tsconfig.base.json:71 (draft): the gate refuses `orders.update(yield* load, where)` and `Option.some(yield* load)`, which flow-reads-in-run-order allows. Decision 1 keeps both texts as they are, which is none of the three ends the rule names and no open item. — shown — fix: Put to the owner one clause in the Applicability of flow-reads-in-run-order: "but a `yield*` that is itself an argument of a call is named first". Both of the rule's own examples pass the gate. Otherwise leave the diagnostic off. — for the owner

- D4 [design] false red bunfig.toml: no-unnecessary-condition — bunfig.toml:23 (draft): with default options the rule refuses `while (true) { … break }`, which the default-on no-constant-condition allows, so two rules disagree on one line. — shown — fix: Set { allowConstantLoopConditions = "only-allowed-literals" }; the probe passes and the tree stays at 0 findings.

- D5 [design] false red not named docs/knowledge/tooling.md: no-unnecessary-condition — docs/knowledge/tooling.md:33 (draft) names only the `let` a callback sets. The rule also refuses a property read again after a call: `if (signal.aborted) return 1; await work(); if (signal.aborted) return 2`, or a private field after a callback. An agent that trusts the message deletes a needed check. The tree has no such place today. — shown — fix: Add to that sentence: "or a property read again after a call that may change it".

- D6 [design] false green, overstated doc schemaClassMissingBrand (Decision 7, question 1) — docs/knowledge/tooling.md:658 (draft): the brand holds only parameters typed as the whole class. `LlmUsageTotalsPolicy.ensureBelowLimit(totals, { limit, period: term })` still compiles, as llm-usage-totals-policy.ts:28 takes `Pick<LlmUsagePeriod, 'endsAt'>`. The hole on the Later list, UserLlmUsageState.build, is closed. — shown — fix: Say in the bullet and in L24.9's message that a Pick of the class's fields still takes the other class. My pick on question 1 stays (a).

- D7 [design] inaccurate doc docs/knowledge/tooling.md: schemaNumber — docs/knowledge/tooling.md:655 (draft) says Schema.Number passes "with a check that refuses them". `Schema.Number.check(Schema.isBetween({ minimum: 1, maximum: 2 }))` refuses NaN and Infinity at run time and is still reported (TS377098). — shown — fix: Write "or with `isInt` or `isFinite`".

## Taken

- F1: ClusterPort keeps Schema.Number under `// @effect-diagnostics-next-line schemaNumber:off -- the decode refuses an absent port alone`, so no behaviour changes and no question is needed. Seen passing the lint and the typecheck.

- F2: confirmed (TS377171 on `Option.some(yield* load)`). One clause for flow-reads-in-run-order is drawn in L24.7 and put to the owner as question 2, with its old and new text.

- F3: solved without publishing a name. The api's test builds the values by `UserLlmUsage.fields.period.make` and `.fields.totals.make`, which `usage-api.model.ts:17` already reads. Typecheck and both cases green; the entry gains nothing.

- F4: the comment in `usage-api.model.ts:13` stays true, because the entry again exports neither class, so the file needs no edit.

- F5: confirmed (`drizzle-orm` in apps/api gives only TS2307). The architecture row and the rules table are reworded.

- F6: confirmed by the rule's own page and a probe. The row and the message of L24.3 say that `oxc/missing-throw` sees a plain `new Error(…)` alone; the pick is now `no-new`.

- F7: run again on Vite 8.3.4 and Bun 1.5.0, confirmed. The fix stays and Decision 3, tooling.md and the message of L24.3 say so. The roadmap item is removed, not replaced, since the question is answered and no work is left.

- F8: the queue-poll.ts change moved to L24.7, beside noImplicitReturns.

- D1: confirmed. `no-new` refuses all three forms with 0 findings on the tree. Drawn as the pick, `oxc/missing-throw` out of FMT_LEAVES, and put to the owner as question 3.

- D2: confirmed (`names!.length` became `names?.length` and typechecked). no-non-null-assertion is in FMT_LEAVES from L24.2. I also ran the fixer on the documented bad examples of all 121 active rules and reworded the comment to say which fixes are left out and why.

- D3: the same as F2; question 2, with leaving the diagnostic off as option (b).

- D4: `allowConstantLoopConditions = "only-allowed-literals"`; the probe passes and the tree stays at 0.

- D5: confirmed; tooling.md and the table of false findings name the property read again after a call (`signal.aborted`).

- D6: confirmed; tooling.md, question 1, the message of L24.9 and For Later say that a `Pick` of the class still takes the other one.

- D7: confirmed; tooling.md says `isInt` or `isFinite`, and that `isBetween` is still refused though it takes neither NaN nor Infinity.

## Declined or taken otherwise

- None declined whole. Three were taken by another fix than the one proposed: F3 (neither publishing the names nor a new fixture; the values come from the published model's own fields), F4 (no edit needed once F3 is solved so), F7 (the roadmap item is removed and the fact moves to tooling.md, not replaced by an item naming both rules).

## Unverified

- - `make check` whole, the e2e run, `make migration` and `make migration-check` were not run: that `drizzle.config.ts` still loads rests on its one new line being a comment.
  - `Queues.layerSendFromBinding` (`queues.ts:369`): shown by the type checker, by no test and no deploy.
  - Carried over from the first draft, not run again: the ten empty receives of `QueuePoll`, the transpiled JavaScript of the six classes, the decodes of `ClusterPort`, the tests seen failing with a step taken out, `anyUnknownInErrorContext` still refused.
  - That every fix `make fmt` still applies keeps the code's meaning: seen on the examples the linter's own pages give, not on every form a rule can meet.
  - That Alchemy's bundle or CI's runner behaves as this machine does; the times were taken under a load of 8 to 11.
  - That the reason beside `optimizeDeps` is the whole of Vite's: read in its `@deprecated` text alone.
  - The diff is drawn with the pick of all three questions; the variants for a "no" are described, not built.
  - Two slips against the limit on where files are written: in each draft one loop wrote a lint log outside the scratch folder (`/tmp/claude-lint` in the first, `/tmp/null-unused` in this one). Both are removed. This one's birth time and content showed it was my own before I removed it; the first was not looked at before its removal.

- rules not judged: make check as a whole, the e2e run, make migration and migration-check (barred by the brief), so that kernel/data/drizzle.config.ts still loads rests on its one new line being a comment; Queues.layerSendFromBinding and ClusterPort on a real deploy; the draft's timings, its byte-for-byte comparison of the six classes and its empty-receive scratch case, not repeated; the unit tests at each commit but the last; deploy.md, a few lines of which were lost in my reading; pull-requests.md, as no PR exists; report-compiler.md and report-effect-diagnostics.md, not opened; research.md, seen only in its opening; the closed lab's lab.md, read only in the lines a search returned; application/core/chat/CLAUDE.md, not opened, as no row touches it.

- design not judged: The eight commits one by one (only the whole diff was run); Queues.layerSendFromBinding and ClusterPort on a deploy, which no unit test runs; make check, the e2e run and make migration, barred by the brief; make doc-lint, which printed nothing and whose exit code I did not read; the wording of docs/knowledge/architecture.md and roadmap.md; suggestions of rules already on beyond the 29 lines I planted.
