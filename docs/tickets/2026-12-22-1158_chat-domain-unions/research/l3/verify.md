# L3: the Shape verified before it is shown

Three read-only passes over [shape.md](shape.md) and [rules.diff](rules.diff) at `c0ee1cb787`
(Opus 5.6; 676,724 tokens together). Each section is the pass's own report, then its findings.

## The docs gates over the proposed texts, in a scratch clone

Answer: the patch applies cleanly at c0ee1cb787. The docs lint fails on exactly one line, .claude/rules/principles/names.md:48, which is the text row D31 (a) proposes. The same lint passes on the unpatched commit, so the patch introduces the failure. Everything else the lint checks passes: width, missing paths, rule filters, file limits. No rule stops loading, and no file is over its limit.

Clone, left in place with the patch staged and nothing fixed: /private/tmp/claude-501/s/766244732130/scratchpad/l3-verify/tree (depth-1 file:// clone, detached at c0ee1cb787; 31 files, +534 -382).

1. Lint. I ran `bun install --frozen-lockfile --ignore-scripts` in the clone. It installed markdownlint-cli2 0.24.2, the pinned version. Then I ran the doc-lint target's own command, `bunx markdownlint-cli2 --config .misc/lint/markdownlint-cli2.mjs`. Patched: 1 problem, exit 1. Unpatched copy of the same clone: 0 problems, exit 0.

2. Rule loading. I ran `bun .misc/lint/rule-filters.mjs --paths <file>` in both trees for these files under application/core/chat:
- run.model.ts: 33 -> 35 rule files
- run.repository.ts: 35 -> 37
- ask-message.use-case.ts: 34 -> 36
- user-chat-controller.ts: 34 -> 36
- ask-message.use-case.test.ts: 36 -> 38
- chat-assistant.llm.ts (extra): 31 -> 33
Each diff is only the two additions, principles/arguments.md and principles/choices.md. Over all tracked files outside repos/, choices.md matches the same 362 files as functions.md did, and arguments.md the same 362 as flows.md did (0 lost, 0 gained). No existing rule's front matter changed.

3. Links and paths. The link-check target's lychee command, run on the clone offline in its pinned image, gives 702 links, 390 OK, 0 errors, 312 excluded. The one relative link in .claude/ and the CLAUDE.md files resolves (review-brief/SKILL.md:30). I read by eye the backticked paths in the patched files that do not resolve literally. Apart from names.md:48 they are folder names relative to a module, package names, library-relative paths (the two under repos/ exist), folders named as absent on purpose, or the generated `.alchemy/app.env`, already named in kernel/CLAUDE.md before the patch.

4. Rule ids. Four ids go: variation-by-a-closed-key-is-a-total-table, status-move-is-a-checked-transition, one-owner-per-record, module-flow-in-its-own-service. No CLAUDE.md, rule, skill or agent definition names any of them. Only one-owner-per-record is still referenced outside docs/tickets, on 6 lines (see findings). No id is defined twice. A heading check of all 113 rule links with an anchor in README.md, docs/knowledge and .claude found only those 6 broken.

5. Line counts (`wc -l`, before -> after; limit 120 for both kinds, from .claude/CLAUDE.md:96):
- .claude/CLAUDE.md 120->120; application/CLAUDE.md 104->120; application/core/chat/CLAUDE.md new, 7; kernel/CLAUDE.md 41->41
- data: models 101->111, repositories 106->109
- effect: errors 101->105, functions 120->119, layers 118->112, modules 99->107, schemas 82->87
- principles: arguments new, 55; business-rules 50->80; choices new, 58; deliveries 73->84; failures 91->91; flows 119->75; functions 108->79; imports 86->86; module-flows 51->51; modules 61->59; names 105->107; records 74->73; services 87->89; simplicity 93->95; steps 62->67; units 81->84; words 67->67; writes 75->75
- tests/effect 117->117; typescript/typescript 100->114
Two files sit exactly at 120, so any added line there fails the lint.

Unverified: `make check` and the other gates were not run. The rule examples were not compiled here. The 312 links lychee excluded were not opened. In /Users/v/lab/app-template, docs/tickets/2026-12-22-1158_chat-domain-unions/request.md showed as modified (+11 lines) during my run; I wrote nothing in that tree.

### Findings

- **blocks-the-step**, .claude/rules/principles/names.md:48 (patched); Shape row D31 (a), shape.md:1375, and B8 text, shape.md:484: The proposed Applicability item fails the docs lint. Its example `services/order-notifier.ts` is a source path in an instruction file, which the source-path rule refuses. Row D31 (a) quotes this text as built, so taking it as written makes `make doc-lint`, and so `make check`, fail.
  - Evidence: In the clone: `.claude/rules/principles/names.md:48 error source-path An instruction file names a source file: write a <placeholder> pattern or the package specifier [services/order-notifier.ts]`, exit 1. The unpatched copy gives exit 0. The rule is SOURCE_PATH in .misc/lint/markdownlint-cli2.mjs: a span with a `/` that ends in .ts, .tsx or .json and holds no placeholder.
  - Fix: Write `services/<subject>.ts`, or `order-notifier.ts` without the folder, in the rule, in row D31 and in the B8 text. Tried in a separate copy of the patched clone: the whole lint exits 0 with either.
- **changes-a-row**, README.md:175; docs/knowledge/ai.md:139; docs/knowledge/architecture.md:261 and :473; docs/knowledge/glossary.md:408; docs/knowledge/roadmap.md:1349: Six links point to records.md#one-owner-per-record, an id the patch replaces with one-repository-per-record. No gate reports them. The Shape already plans the first five (section J) and leaves the roadmap line as a record. Its line numbers for architecture.md (:260, :472) and roadmap.md (:1348) are one lower than at HEAD.
  - Evidence: `git grep -n one-owner-per-record -- ':!repos'` in the clone, without docs/tickets, prints these six lines. A script comparing each rule link's anchor with the `### ` headings prints the same six out of 113. `git grep` at 3bd280fb8e puts the roadmap line at :1348, at c0ee1cb787 at :1349.
  - Fix: Repoint the five in the docs commit of the step, as D16 and section J say; decide whether roadmap.md:1349 keeps a dead anchor. Until then the Shape's own visible check, the grep in section 7, prints the first five lines.
- **wording**, shape.md section 7, Visible check, third item: One expected result cannot happen. The Shape says `make review-rules PATHS=application/core/chat/infra/adapters/chat-assistant.llm.ts` lists application/core/chat/CLAUDE.md, but the script lists only files under .claude/rules.
  - Evidence: rule-filters.mjs sets `const folder = '.claude/rules'` and reads only that folder. Run in the clone for that file it prints 33 rule files, and `grep -c CLAUDE` on the output gives 0.
  - Fix: Drop that check, or replace it with a check that the file exists. That principles/arguments.md and principles/choices.md are listed for the file is true and can stay.
- **wording**, shape.md section 7, Unverified, the item on `make link-check` and anchors: This open point is now settled: link-check does not check anchors, so the renamed id breaks no gate, roadmap.md included. The dead anchors therefore have to be found by grep.
  - Evidence: The Makefile's lychee command (image 0.24.2 by its digest, `--offline --no-progress`, with `--network none` added) on the patched clone: `702 Total, 427 Unique, 390 OK, 0 Errors, 312 Excluded`, while README.md:175 and five other lines hold an anchor with no heading.
  - Fix: Move the item from Unverified to shown.
- **wording**, docs/knowledge/architecture.md:444-445: The use-case example still uses `CustomerStore` and `OrderStore`, the role the patch drops from the rules. The Shape's list of architecture.md edits in section J does not name these lines (they are :443-444 at 3bd280fb8e).
  - Evidence: `git grep -nE 'OrderStore|OrderAggregator|OrderMove|order-store' -- .claude '*CLAUDE.md' docs/knowledge README.md` in the clone prints only docs/knowledge/architecture.md:445. Section J (shape.md:884-891) names :236-249, :251-260, :410-422, :512-522, :324 and the two id links.
  - Fix: Add these two lines to section J's architecture.md list.

## The examples the proposed rules add, compiled

Answer: every example the patch adds type-checks as shown, except two that compile only under conditions the rules do not state: `Arr.isArrayNonEmpty(page.items)` and `Arr.map(paid, OrderFactory.ship)`. Four examples pull against another rule loaded with them. One of those is an unchanged example, the single-class `Order` in data/models.md, which the new strict rule `fields-by-status-are-a-union` forbids. No missing library name was found, and none of this blocks the step.

How it was run: probe files under /private/tmp/claude-501/s/766244732130/scratchpad/l3-verify/examples/application/, with `tsc -p` from the pinned binary (`Version 7.0.2+effect-tsgo.0.77.1`). The config extends the working tree's tsconfig.base.json by absolute path (`git diff c0ee1cb787 --stat` listed only the ticket's request.md). It resolves the installed effect 4.2.1; composite and declaration emit are off. The final run gave 4 errors, all in the findings below; the forms expected to fail are held by `@ts-expect-error`. The patch applied cleanly to a copy in /private/tmp/claude-501/s/766244732130/scratchpad/l3-verify/copy.

COMPILES, by rule example:
- choices.md / E1-E3: the ternary (wrong form) and the table `{ draft: fee, sent: fee, paid: 0 }[status]`; a fourth status fails at the table. Also `as const satisfies Record<Stage, Row>`, a union's `match` with an arm per variant (a missing arm fails), `Option.match`, the early return, `??`, `Order.isAnyOf`.
- business-rules.md / E4, E5, E10: `ship(PaidOrder): ShippedOrder` refuses a draft; `cancel(open: DraftOrder | SentOrder): CancelledOrder`; `new DraftOrder({ ..., trackingNumber: Option.some(x) })` is refused; `{ note: Option.some(text) }`.
- steps.md: `orders.update(OrderFactory.ship(order), where)`.
- arguments.md, names.md / E11: both `Pick` forms (the wrong one compiles, as it should), `getMany({ status: ['paid'], customerId })`, `listLines({ orderId })`.
- typescript.md / E13: `insert<F extends OrderFields>(fields: F): Effect<F & Pick<Order, 'id'>>`, also over a true union of fields; the generic `getOne`, where the wide answer fails on `trackingNumber`; `MoneySchemas.Cents`; the `OrderLabel` diff.
- layers.md / E14, the meter wrap: compiles whole, and `layerMetered` is assignable to `Layer<PaymentGateway>` with a gateway that has no dependency of its own. Run once, it printed `calls: ["charge", "refund"]`. In units.md's diff, the removed line `{ ...inner, charge }` compiles; a wrap missing `refund` does not.
- modules.md, functions.md, errors.md: `$match`, `Match.valueTags`, `discriminatorsExhaustive`, `Match.when` + `exhaustive` (a missing or misspelled literal fails), `Result.match`, `Effect.flatMap` into `Effect.fromResult`, `yield* Effect.fromResult(...)`, `Effect.fromOption`, both `Effect.fn('OrderRepository.delete')` and `Effect.fn('PaymentGateway.charge')` forms, `Effect.fn.Return`, `Effect.interruptible` inside an uninterruptible `Effect.fn`.
- schemas.md: `Schema.String.check(...)` with `isPattern` and `isTrimmed`, reused by two fields; `.pick([...])`; `Schema.brand`; the typed list.
- tests/effect.md: `Layer.mock(OrderRepository, {})` and with a non-generic `getOne`; `Schema.Array(Order)` and `Schema.Option(Order)` over the union.
- E15 and E16: only `toCents` and `Option.some(x)` were compiled. `OrderFactory.fail(order, cause)` was not, nor was E14's `layerWithQuota` (a wrong form).
- E6: the pure check was compiled. E7, E8, E9 and E12 are judged by review and have no form of their own to compile.

LIBRARY LINES at the pin (/Users/v/lab/app-template/repos/effect/packages/effect/src; both package.json files say 4.2.1. `diff -rq` lists differing files between vendored and installed sources; the two I opened, Data.ts and Match.ts, showed doc comments in the part I read. The probes compiled against the installed copy):
- Match.ts: value 447, valueTags 481, when 676, discriminatorsExhaustive 1135, not 1523, orElse 2201, orElseAbsurd 2254, result 2297, option 2347, exhaustive 2386.
- Effect.ts: fromResult 1964, fromOption 2006, flatMap 2164, filterOrFail 5658, interruptible 7954, uninterruptible 8027, fn.Return 400, fnUntraced 15189, fn 15318.
- Layer.ts: effect 1063, provide 1487, mock 2378. Data.ts: `$match` 406, taggedEnum 641. Option.ts: match 418. Result.ts: match 889. Context.ts: `of` 105.
- Array.ts: isArrayNonEmpty 905, isReadonlyArrayNonEmpty 932, map 3721.
- Schema.ts: String 3121, the `.check` method 212, Literals 5091, `.pick` 5055, brand 5370, toTaggedUnion 6502 (isAnyOf 6441, matchOrElse 6449), isTrimmed 6909, isPattern 6947, Option 16041.
- schema/VariantSchema.ts: FieldOnly 449, FieldExcept 454, Class 495, Union 701. schema/Model.ts: Sensitive 314, UuidV7Insert 939.
The Shape's own line numbers for A2 match these.

Lint: I also ran the project's `bun lint` over the probes; what it reports on the rule texts' own literals is the last finding.

Unverified: whether other unchanged examples break the new rules, beyond those I read beside the changed ones; `make doc-lint` was not run.

### Findings

- **changes-a-row**, data/models.md, `effect-model-variants`, the closing `ts` block (`shipment:` at .claude/rules/data/models.md:96 at c0ee1cb787, :106 in the patched copy); left unchanged by the patch. Touches D2 (B3) and D22 (B4).: The rule's only code example shows the form the new strict rule forbids. `Order` is one `Model.Class` with a `status` and an optional `shipment` commented "an order is placed before it ships": a field one status fills and another leaves empty. `fields-by-status-are-a-union` and this rule's own new Requirement ask for a `Model.Union` of one class per status there. The other rules now treat `Order` as that union (`Order.match`, `Order.isAnyOf`).
  - Evidence: Patched copy: data/models.md:100-110 against its new Requirement ("where its fields differ by status, a `Model.Union` of one `Model.Class` per status") and principles/business-rules.md, `fields-by-status-are-a-union` ("never one record whose fields are each optional and whose status says which are filled"). Both files load on `application/*/*/domain/**`. The block compiles (statics.ts), but `Order.match` on it is refused by tsc. The Shape has no edit for it: `grep shipment` in shape.md finds only E3.
  - Fix: Replace the block with a union by status (a shared column object, one class per status, `Model.Union` tagged), or make the optional field one that does not depend on status. Name the edit in D2 or D22.
- **changes-a-row**, typescript/typescript.md, `static-calls-static-by-class-name`, Purpose (B14, row D7): `Arr.map(paid, OrderFactory.ship)`: The new example breaks `callback-is-a-lambda`, which loads on the same files: a callback "is never a function passed by the name it is declared under elsewhere". The sentence goes on to say "any static may be held as a value", so it reads as permission. It also stops compiling once `ship` takes a second argument, as E10 writes it (`OrderFactory.ship(order, now)`), because `Arr.map` passes the index there. The replaced example (`{ ship: OrderMove.ship }` in a table) was no callback.
  - Evidence: Rule: effect/functions.md, `callback-is-a-lambda`, Requirement. tsc: with E4's one-argument `ship` it compiles; with E10's, factory.ts(35,47) TS2345 "Types of parameters 'now' and 'i' are incompatible. Type 'number' is not assignable to type 'Date'". Proposed at shape.md:575.
  - Fix: Use a held value that is no callback, e.g. "held as a value (`const { ship } = OrderFactory`)". Run with a static method that reads `this`, that form fails at the call as the Purpose says: `TypeError: undefined is not an object (evaluating 'this.suffix')` (held.ts).
- **changes-a-row**, effect/modules.md, `effect-module-for-the-shape`, effect operations (A2, row D1): `(page) => Arr.isArrayNonEmpty(page.items)`: The example does not compile for the case it illustrates, a decoded outside answer. `Schema.Array` decodes to a readonly array and `isArrayNonEmpty` takes only a mutable one. It compiles only if `items` is typed `Array<string>`.
  - Evidence: tsc over a page decoded by `Schema.Struct({ items: Schema.Array(Schema.String) })`: extra.ts(10,55) TS4104 "The type 'readonly string[]' is 'readonly' and cannot be assigned to the mutable type 'string[]'". The same line with `Arr.isReadonlyArrayNonEmpty` compiles. Library: Array.ts:905 (`self: Array<A>`), :932 (`self: ReadonlyArray<A>`). `git grep` over application, apps, kernel, packages, runtime and scripts at c0ee1cb787: 7 uses of `isReadonlyArrayNonEmpty`, none of `isArrayNonEmpty`.
  - Fix: `(page) => Arr.isReadonlyArrayNonEmpty(page.items)`
- **wording**, effect/layers.md, `wrap-provides-the-same-tag`, the meter example (K1, row D19): `meter.count('charge')`, `meter.count('refund')`: The example compiles and runs, but its verb breaks `verb-marks-the-kind-of-work`. There `count` is a read that returns a total, and "a verb below never names another kind of work". Here `count` records a call, which is a write.
  - Evidence: Patched principles/names.md, `verb-marks-the-kind-of-work`: "`count` and `sum` read totals". Example: patched effect/layers.md:99 and :103, proposed at shape.md:981 and :985. Both files load on the same paths. That rule's Tier is form.
  - Fix: `yield* meter.record('charge')` and `yield* meter.record('refund')`
- **changes-a-row**, principles/names.md, `verb-marks-the-kind-of-work` (B12, row D7): `getMany({ status: ['paid'], customerId })`, against the role table (B8, row D7): The patch drops the `Store` row, the only role whose verbs held `getMany`, and the `Repository` row gives `selectMany` for a read of many. The edited example therefore teaches a method name that no role in the table has, beside a table that names it otherwise. units.md's unchanged `orders.getMany(...)` example has the same mismatch.
  - Evidence: rules.diff, names.md hunk: the `Store` row with `getMany` is removed; the `Repository` row lists `selectOne`, `selectMany`, ..., `getOne`. Patched principles/units.md:81 and :83 use `orders.getMany`. `git grep getMany c0ee1cb787 -- application apps kernel` counts 0 lines; chat's repositories declare `selectMany` (chat.repository.ts:47).
  - Fix: Write the example with `selectMany` (and in units.md:81, :83), or add `getMany` to the `Repository` row's verbs.
- **wording**, shape.md section 6, E13 (row D6, F6; also bears on D9): `getOne<S>(...): Effect<Extract<Order, { status: S }>>`: E13 compiles and narrows as claimed, but a double that answers one variant does not type-check against the `Extract<...>` form. The code's own form, `(typeof Order.cases)[S]['Type']`, accepts the same double. E13 is not copied into a rule, so no rule text is wrong; an implementer who copies E13 would break the `Layer.mock(OrderRepository, { getOne: (where) => ... })` form that functions.md shows.
  - Evidence: tsc: repository.ts(65,70) TS2322 "Type 'PaidOrder' is not assignable to type 'Extract<ShippedOrder, { status: S; }>'" for `Layer.mock(VariantRepository, { getOne: () => Effect.succeed(paid) })`. The same mock over `(typeof Order.cases)[S]['Type']` compiles (mock-form.ts). The code uses that form in run.repository.ts:68 and message.repository.ts:87.
  - Fix: In E13, write the answer as `Effect<(typeof Order.cases)[S]['Type']>`.
- **wording**, typescript/typescript.md, `operations-grouped-by-meaning`, the unchanged diff: `build = (order: OrderFields)`: `OrderFields` keeps two senses across the set. arguments.md now defines `<Model>Fields` as the fields a repository's insert takes; here it is the pick of an order's fields that a label reads. The Shape removed this double sense from K4's example (section 9, rules-for-rules F15 and decisions F14) but left this one.
  - Evidence: Patched typescript/typescript.md:44-45, against patched principles/arguments.md, Names item ("The fields a repository's insert takes are `<Model>Fields`") and :44. `rules-agree-where-they-meet` asks that "a word keeps one sense across the set". Both forms compile.
  - Fix: `(order: Pick<Order, 'id' | 'status'>) => ...` in both lines of the diff.
- **wording**, Literals in choices.md (`{ draft: fee, sent: fee, paid: 0 }[status]`), names.md (`{ status: ['paid'], customerId }`) and arguments.md (`Pick<OrderLine, 'orderId' | 'customerId'>`, `Pick<Order, 'id' | 'customerId'>`): These compile, but the project's lint refuses them if they are copied as written: keys and union members are out of order. No rule's text is broken, and existing examples (the models.md block) are unsorted too, so this is optional polish.
  - Evidence: `bun lint` with c0ee1cb787's bunfig.toml over lint-probe.ts: `sort-keys` "'paid' should be before 'sent'" and "'customerId' should be before 'status'"; `@typescript-eslint/sort-type-constituents` on both `Pick`s.
  - Fix: `{ draft: fee, paid: 0, sent: fee }[status]`; `{ customerId, status: ['paid'] }`; `'customerId' | 'orderId'`; `'customerId' | 'id'`.

## The owner's table, row by row, at c0ee1cb787

**He must give 5 answers: 3 table rows (D9, D15, D19) and 2 questions (Q1, which now holds D30, and Q2).** The Shape asks 21 open rows, 4 "forced" rows and 2 questions. Of the 21 open rows, 3 stay, D30 joins Q1, D27 leaves as answered, and 16 become "wording to check".

How this was checked: I read the Shape's sections 2, 4 and 5 and rules.diff whole, and the code, lab.md and request.md at c0ee1cb787 (`git show`, `git grep`). `git apply --check` passes. I ran no gate and compiled nothing. Whatever I did not see run is marked unverified in the findings.

### The table, for the owner

**D9: Whether reading one Run keeps a typed filter by status that nobody uses.** Today `RunRepository.getOne` can narrow its answer to the statuses its caller names, and no caller names any.
- options: (a) remove it. Cost: one file and its e2e test change; it drops a flexible typed read of the kind you asked for in parts 97 and 109.
- (b) keep it, as the twin of the message read, which does use its filter. Cost: a helper type, a check and one marked workaround that no code needs today; the project's line on dead code asks for their removal, so keeping them needs your word.
- recommended: b, because parts 97 and 109 ask for flexible, typed repositories. The case for (a) is the simpler code.

**D15: Whether a retry still opens a database transaction around its single insert.**
- options: (a) drop it. Cost: one new line in the rule on transactions, and the retry's comment and its "in one transaction" test are rewritten.
- (b) keep it. Cost: a needless BEGIN and COMMIT on every retry.
- recommended: a, because one statement already commits whole or not at all.

**D19: How far your "limits are a line of the use case" reaches.** The rule today says a quota is always a separate layer around a service; your ask and retry now check it inside.
- options: (a) everywhere: any check that decides whether an operation may run is written inside it, and a layer around a service only adds things such as metering or retries. Cost: it goes further than parts 170, 177 and 178, which spoke of the ask and the retry; it reverses, for every module, the clause that followed your choice of one limits layer on 2026-12-16; a new command with a forgotten limit still compiles.
- (b) use cases only; a service's quota stays a layer. Cost: two ways to write one kind of check.
- recommended: a, because no layer that refuses is left in the code, so the rule would describe the one form in use.

**Q1 (with D30): What becomes of `RunStart.decide`, which both checks the Run and builds what happens next.**
- options: (a) split it like the ask and the retry: `RunPolicy.ensureActive` checks, a new `RunFactory.buildStartOutcome` builds; `withRun` stays where it is, in the form `withRun(run, work)`; "decide" joins the words no function may be named by. Cost: `run-start.ts` goes, its test moves, the README tile and the architecture page that name it change; it reverses your "ok" and "YES" to that name and form in parts 50 and 133.
- (b) keep one function, renamed `buildOutcome`; "decide" is still banned. Cost: a second form of act in the rules.
- (c) leave it, and the rules define "decide" as a verb. Cost: the chat's acts keep two forms.
- recommended: a, because in parts 146 and 152 you found `MessageAsk.decide` hard to understand and asked that a name "should reflect action".

**Q2: May the code pass run as one build with one review?** One agent makes all the chat changes from this plan and commits each unit as it turns green (about 4 commits by my count, not 9 rounds). One review and one round of fixes follow, and you read the result. Only after you say "the code is good" do the rules and docs land, the same way: one agent, one review.
- Your yes also lets the agent build whole, without first showing you a skeleton, which today's lab skill asks for when a step adds a function. It counts one build's commits as one round.
- options: (a) yes. Cost: you first see the code when it is all built.
- (b) a stop after each group of changes. Cost: more waiting.
- recommended: a, because parts 195 and 196 ask for the largest change that keeps the quality, and parts 8, 38 and 41 keep your stop before the rules.

### Wording to check (already decided; "ok" to all, or a number to object)

- **D1** (parts 114, 128, 157, 158): a choice over a fixed set of cases names every case; a plain `if` stays where one side only leaves.
- **D2** (parts 46, 64, 132, 134, 165, 177, 183 to 187): one repository per record, one use case per command, status changes typed, no events from the domain. One phrase needs a fix: see "delete a chat" in the findings.
- **D3** (parts 22, 156, 157): a check that refuses returns a `Result`.
- **D4** (parts 143, 161): the read a check judges may run before the transaction.
- **D5** (parts 64, 99 to 107, 115): repositories take and return models.
- **D6** (parts 24, 99, 101, 127): the controller stays the one way in and forwards a command to its use case; filters are named by the record they read.
- **D7** (parts 132, 152): the role names, the verbs and the examples follow the new code.
- **D8** (part 8 and the rules on instruction files): the CLAUDE.md files, the glossary and the docs say what the code does now.
- **D12** (parts 132, 148; one requirement has one home): a rule two fields share is one named schema.
- **D14** (parts 131, 133): the use case reads in its main function and passes prepared values down.
- **D16** (`one-home-per-requirement`): docs for people name folders and patterns, not classes a rename makes false. Object here if the README tiles should keep real class names.
- **D20** (parts 170, 177, 178, 192): the limits' check may be cut short, as it runs before the first write.
- **D21** (parts 169, 177): each use case may write its own recovery of a refused send.
- **D22** (parts 46, 172, 177, 178): a model with statuses is one class per status over one shared list of fields, never `extend` or a class factory.
- **D23** (parts 183 to 187): `SchemaField.Never` stays inside its group.
- **D24** and **D32** (part 180; `line-sits-in-its-layer`): a shared helper with no business rule is a `<subject>.util.ts` beside its callers, or a package if every module may use it; the line sits in `application/CLAUDE.md`.
- **D26** (parts 171, 174): an answer only the adapter reads is no domain model.
- **D29** (parts 177 to 179, 197 to 200): `withRun` checks and starts its Run itself; the rule says so.
- **D31** (part 22): files in `services/` and `controllers/` have no suffix.

Left out: D27 (409 before 429, answered by part 177 and built in L2.68); D10, D11, D13, D17, D18, D25 and D28 were already closed. PR title type (part 201) and what L4 takes (parts 193, 194) touch no open row.

### Findings

- **blocks-the-step**, docs/tickets/2026-12-22-1158_chat-domain-unions/research/l3/shape.md:1269-1306 (section 4) and :1395 (Q2), against .claude/skills/lab/SKILL.md:35-38 and :41-46: Laid out as 9 code rounds and 6 rule and doc commits, the step is 15 rounds that change files outside the ticket folder, before any review fix. The lab skill in force stops a build step before its 13th such round and sends it back to its Shape. Rail 4 also asks for a skeleton round first, because round 2 adds a new signature (`RunFactory.buildStartOutcome`), unless the owner lets the step run unattended. The Shape names neither. The text that counts one build's commits as one round exists only in the modes proposal, which he has not answered.
  - Evidence: SKILL.md:35-38: 'before a build step's 13th round that changes a file outside the ticket's folder ... go back to the Shape'. SKILL.md:41-44: a step that adds 'a signature new to an existing file ... lands its form first as a skeleton round ... one the owner lets run unattended, runs whole'. Count: 9 rows in the section 4 table plus '6 commits of rules, instruction files and docs' (Shape section 1). research/lab-modes/proposal.md:376 adds 'one build's commits as one'; lab.md's resume note says his three answers on the modes are open.
  - Fix: Restate section 4 as one build with one review. Suggested commits, a proposal to be settled by the implementer: the `RunStart` split with the limit check as a `Result` (rounds 1, 2); the repositories' filters and field types (4, 5, 8, and 3 if D9 a); the total matches (6, 9); the retry without its transaction (7). Ask Q2 so that his yes covers running whole and counting the build as one round.
- **changes-a-row**, research/l3/shape.md:1378 (Q1) and :1374 (D30): Q1's recommendation deletes `RunStart.decide`. D30 says this reverses part 50 only, and Q1 names no part. It also reverses part 133, where the owner answered 'YES' to `RunStart.decide` over that Run, with the active check in `RunPolicy.ensureActive`. The evidence for the change, parts 146 and 152, is not cited either.
  - Evidence: request.md Part 133: '`RunStart.decide` over that Run with the active check in `RunPolicy.ensureActive`' ... 'YES'. Part 146, on `MessageAsk.decide`: 'It is bad and it hard to understand from namings what it does and why'. Part 152: 'So it should reflect action'. The code is as Q1 says: run-start.ts:31-44, run-policy.ts:8.
  - Fix: Name parts 50 and 133 as reversed, and parts 146 and 152 as the reason. Merge D30 into Q1: `git grep -nw decide` finds the word as a function name only at run-start.ts:31, its caller and its test, so the two are one choice.
- **changes-a-row**, research/l3/shape.md:1290 (round 2) and :1378 (Q1): Q1's cost leaves out the places for people that name `RunStart`. They become false when the code pass lands, before the docs commits.
  - Evidence: `git grep RunStart HEAD`: .misc/readme/build.py:458, .misc/readme/module-design.svg:62, docs/knowledge/architecture.md:324, docs/knowledge/roadmap.md:678-679. `make doc-lint` would not catch them: missing-path skips roadmap.md (.misc/lint/markdownlint-cli2.mjs, `if (fileOf(params) === ROADMAP) return`), and architecture.md writes `domain/run/run-start.ts` without its top-level folder. That reading of the lint is from its code, not a run.
  - Fix: Add these places to Q1's cost, and change the README tile and architecture.md:324 in the same commit as the split.
- **changes-a-row**, research/l3/shape.md:1395 (Q2): Q2 says 'The other way, a review per round, is L2's'. That is false: L2's reviews were already batched. What cost time was a round for each word of the owner.
  - Evidence: research/lab-modes/proposal.md:83-86: 'Reviews were batched already ... at least 8 code reviews over 60 code rounds'. lab.md's 'Reviewed to' lines (1981, 2029, 2236, 2301, 2414) cover several rounds each.
  - Fix: Drop the comparison. Q2 becomes a yes or no on one build with one review, as in the summary. Parts 195 and 196 ask for it, and parts 8, 38 and 41 keep his stop before the rules.
- **changes-a-row**, research/l3/shape.md:1363 (D19) and :1003 (K1): D19 says option a1 'reverses the owner's principle of 2026-11-19 for every module'. That overstates it. The principle (new behaviour wraps or composes a unit, which is edited only for a fix or its own purpose) stays in both rules. What a1 reverses is the later clause that a quota is never a unit's own purpose, which followed his choice of one limits layer on 2026-12-16.
  - Evidence: decisions.md at 8172aa869c: 'the owner's principle (2026-11-19): wrap or compose, and change a unit only for a fix or an extension of its first intention'. The quota clause entered with bc545f88ad, 2026-12-17 (`git log -S"never the unit's own purpose" -- .claude`). docs/tickets/2026-12-16-1949_rules-cleanup/research/check-disputes-r1.md section 2.1: 'The owner chose the wrap for all three checks'. docs/tickets/2026-12-13-1450_spend-limits/lab.md:249-252: 'layerWithLimits and in one include all limits' (2026-12-16). The row's code claims hold: `git grep 'static readonly layerWith'` over the code finds none, and run-limiter.ts:37-39 calls usage's limiters as lines.
  - Fix: Write: 'reverses, for every module, the clause that a quota is always a layer, which followed your choice of 2026-12-16; parts 170, 177 and 178 changed it for the ask and the retry only'. The same correction applies to lab.md:2848.
- **changes-a-row**, research/l3/shape.md:1353 (D9) and :783: D9's 'Forced' cell is empty, and the Shape says 'no rule decides it'. A rule line does lean on it: `minimal-inside-each-unit` calls a type or code that no production path reads dead code, which goes without a proposal (form tier). That points to option A, while the row recommends B without naming the pull. Part 109 is also quoted wider than it was said: it answered the insert's generic.
  - Evidence: .claude/rules/principles/simplicity.md:24-26 and :37-38. No caller passes a status: user-chat-controller.ts:152, and run.repository.e2e.ts through `keyOf` (:143, `{ chatId, id, userId }`). lab.md's Later item on `getOne<S>` names `minimal-inside-each-unit` itself, and says a review refuted 'dead code' and kept it as a design line. Part 109: 'We should use it where we could for things like this'. Part 97: 'Only include flexible abilities to interact with database'.
  - Fix: Keep the row as a true choice and state the pull in option B's cost. If he picks B, record why the code is kept, so the next review does not raise it again.
- **changes-a-row**, research/l3/shape.md:1350 (D6) and :1293 (round 5): No row of the table names round 5, so its code change is hidden from him. It re-keys the ask's and the context reader's filters from `chatId` to the chat's own `id`, and it follows from D6's text (F3). D6's cost lists round 8 alone.
  - Evidence: Section 5 names rounds 1, 2, 3, 4, 6, 7, 8 and 9, never 5. Places at HEAD: ask-message.use-case.ts:23 and :74, user-chat-controller.ts:159, chat-context-reader.ts:12 and :35-39, reply-to-message.use-case.ts:101.
  - Fix: Add to D6's cost: 'four source files and their tests, two filters keyed by the chat's id'. Parts 127 and 128 already ask for a filter keyed by the record it reads.
- **changes-a-row**, research/l3/shape.md:1346 (D2), block B6 at :412-439, block F4 at :730; rules.diff `command-runs-in-its-use-case`: The new rule defines a plain act as 'one write of one record with no rule' and makes every other write of an aggregate a step of a use case (strict). Deleting a chat removes the chat with its messages and Runs, and it lives in the controller. The text therefore reads two ways on accepted code, while the Shape says the code fits.
  - Evidence: user-chat-controller.ts:119-127 `deleteChat` calls `chats.delete`. chat.repository.ts:51-55: 'Removes the chat `where` names with its messages and Runs, in one statement'. kernel/data/chat/run.table.ts:75,81,87 and message.table.ts:40: `onDelete('cascade')`.
  - Fix: Define a plain act as one statement with no rule, for example '(a rename, a delete that takes the record's children with it)', in B6, and match it in F4.
- **changes-a-row**, research/l3/shape.md:1375 (D31) and rules.diff, application/CLAUDE.md layout bullet: D31 says its new line ends the difference for 'chat's four files'. The line lets a folder's suffix be the one the instructions give. The proposed application/CLAUDE.md gives 'no suffix' to `services/` only, so `controllers/user-chat-controller.ts` stays a break.
  - Evidence: rules.diff: '`controllers/`, `services/` (a file `<name>.ts`, no suffix, its folder naming the kind)'. `git ls-files application/core/chat/controllers application/core/chat/services`: 1 controller file and 3 service files.
  - Fix: Write '`controllers/` and `services/` (a file `<name>.ts`, no suffix, the folder naming the kind)'. The row itself is forced: part 22 dropped the suffix, and `difference-ends-in-rule-or-code` asks for an end.
- **changes-a-row**, research/l3/shape.md:1345-1349, 1351, 1352 (D1 to D5, D7, D8): These rows offer no option but 'take'. Each writes down what he already decided, so they are wording to check, not choices.
  - Evidence: D1: parts 114, 128, 157, 158. D2: parts 46, 64, 132, 134, 165, 177, 183-187. D3: parts 22 ([D] 'a refusal is a `Result`'), 156, 157. D4: part 143 for the ask as well as part 161 for the retry; the row cites 161 alone. D5: parts 64, 99-107, 115. D7: parts 132, 152. D8: part 8 and the instruction-file rules. Facts that hold at HEAD: 16 example lines in 7 rule files; 9 checks as `Effect.fnUntraced` outside chat (usage 2, scripts 7).
  - Fix: Move the seven rows to the 'wording to check' list, each with its parts.
- **changes-a-row**, research/l3/shape.md:1356 (D12), :1360 (D16), :1365 (D21), :1366 (D22), :1368 (D24), :1376 (D32), :1373 (D29), :1350 (D6): These rows are shown as open, but a rule or an earlier decision settles each. Their second options undo a decision or break a strict rule.
  - Evidence: D12: `one-home-per-requirement` refuses the second home that option (b) makes; `one-source-per-fact` is already strict. D16: `one-home-per-requirement` covers 'a doc written for people' and cuts 'an instance a rename would make false'; the Shape's block H says the rule 'already asks' it, yet the row's Forced cell is empty. D21: parts 169, 177. D22: [D] part 46, 'Other modules' unions take the same form, a rule line of L3', and parts 172, 177, 178. D24: part 180, option A. D32: `line-sits-in-its-layer`. D29: parts 177-179 and 197-200; its option (b) returns to the form of parts 131 and 133, which the later parts replaced. D6: part 24, which option (b) undoes.
  - Fix: Move them to 'wording to check'. In D16's line, tell him he may object if the README tiles should keep real class names, as lab.md's Later calls that his choice.
- **changes-a-row**, research/l3/shape.md:1371 (D27): Already answered: a busy chat answers 409 before a limit's 429. The recommended option changes nothing, so there is nothing for him to decide.
  - Evidence: Part 177, answer 5 'ok', to question 5 ('a busy chat answers 409 before a limit's 429'). lab.md strikes the Later item 'The order of an ask's refusals', 'Closed by `L2.68`'. Code: ask-message.use-case.ts:75 before :76, retry-message.use-case.ts:58 before :59.
  - Fix: Mark the row answered and take it out of the table.
- **wording**, research/l3/shape.md:1356 (D12) and block B11 at :520-541: The clause D12 rewrites keeps asking a brand for a value 'a port or a use case takes'. The message's text is such a value and has no brand: the ask takes `text: string`. He postponed it, but the row does not say this known break remains.
  - Evidence: ask-message.use-case.ts:35-37 `text: string`. Part 148, question 2: the branded message text put off, 'OK'. lab.md Later: 'A message's text as a branded schema ... the next lab's'.
  - Fix: Add to D12's line: 'a message's text stays without its own type until after the lab, as you decided in part 148'.
- **wording**, research/l3/shape.md:1345 (D1), round 9: D1 describes round 9 as 'an arm per shape'. The setting has two shapes and the proposed match has three arms, because the 'off' shape is `false` or unset. The row does not say that one line becomes a match of about four arms' length.
  - Evidence: user-run-limit.ts:9-15 (a union of two structs) and :26 (one ternary). Section 4, row 9: arms for `true`, `false` and `undefined`. That it compiles is the Shape's claim (its P7), not rerun here.
  - Fix: Write 'a match with three arms: on, off, unset'. The recommendation does not change.
- **wording**, research/l3/shape.md:1359 (D15) and :1295 (round 7): D15's line number is of the older commit, and its cost leaves out the retry's comment. The use case's comment says 'from the transaction on, the retry runs to its end', and one test asserts 'in one transaction'. Both become false if the transaction goes.
  - Evidence: At HEAD the transaction is at retry-message.use-case.ts:60 (the row's :56 is of 3bd280fb8e), its comment at :51-55, and the test at retry-message.use-case.test.ts:82-115 (`DbTransaction.layerTestAround(count)`).
  - Fix: Add both to the cost of (a). Likewise D29's `:70-92` is `:71-93` at HEAD.
- **wording**, research/l3/shape.md:1360 (D16) and block H at :796-801: 'About 26 lines in 5 docs' cannot be reproduced, because the search pattern is not given. A close pattern gives 31.
  - Evidence: `git grep -cE 'UseCase|UserChatController|RunLimiter|ChatContext|RunStart|RunFactory|ChatAsk\b|ChatRetry' HEAD -- docs/knowledge`: ai 4, architecture 9, aws 1, database 10, glossary 7 (31 lines), and roadmap 18, which is left as a record.
  - Fix: Say 'about 30 lines in 5 docs, and the README tiles', or give the pattern.
- **wording**, research/l3/shape.md:1590-1593 (Unverified, link check): One 'unverified' item is already answered in the repository: `make link-check` does not check anchors, so the renamed rule heading linked from roadmap.md will not fail it.
  - Evidence: docs/knowledge/roadmap.md, entry of 2026-11-22: '`make link-check` passes a relative link whose `#anchor` names no heading: lychee runs without `--include-fragments`', shown there by a probe link. Not rerun here.
  - Fix: Cite that entry and drop the item from Unverified. The gates over the proposed rule texts and the compile of their examples stay unverified.

