# L24 build review

10 findings from 3 of 3 passes; second reader: 7 confirmed (1 for the owner), 3 refuted, 0 unsettled; of a kind never deferred: 0

## neverDeferred

## questionsForTheOwner
- H2 [hunt] bug bug: `prefer-nullish-coalescing` refuses a logical OR of booleans and advises a wrong rewrite bunfig.toml:27 — Input: `(message: { readonly failed?: boolean }, force: boolean) => message.failed || force`, or `a || b` with `a: boolean | null`. It is refused with "Prefer using nullish coalescing operator (`??`) … as it is a safer operator". Following the message changes the answer: with `failed: false, force: true`, `||` gives true and `??` gives false. Neither the Shape's table of false findings, nor the commit message, nor tooling.md names this form; they name only the empty-string case. The tree has no such line today. — shown — second reader: confirmed: `message.failed || force` with `failed?: boolean` passes `make typecheck` in my copy and is refused by `bun lint` with the advice to use `??` "as it is a safer operator". With failed false and force true, `||` gives true and `??` gives false, so following the advice changes the answer. The tree has no such line, and the case is named in neither the Shape's table of false findings, the message, nor tooling.md. With `ignorePrimitives = { boolean = true }` that line passes, and `o.size || 20` and `o.b || 'x'` are still refused. The cost was also seen: `o.on || true` with `on?: boolean`, always true, then passes the lint. The Shape's row the owner accepted says the rule catches a replaced `false`, so the option takes back part of what he agreed to. — fix: Put it to the owner, with the pick: bunfig.toml:27 "@typescript-eslint/prefer-nullish-coalescing" = ["error", { ignorePrimitives = { boolean = true } }]. Without his yes, keep the rule and add one sentence to tooling.md: a logical OR of booleans that may be absent is written `a === true || b`, not `??` (that form passes, seen). (small)

## confirmed
- I1 [intent] message claim-only-what-was-seen runtime/templates/aurora-database.template.ts:18 (message of 728174a8d7, L24.8, its "Unverified" paragraph) — strict. The message says "A directive that silences nothing any more is not reported, as the Shape's author saw." That is false at the pinned @effect/tsgo 0.77.1. With ClusterPort changed to Schema.Finite and the directive kept, `make typecheck` prints `aurora-database.template.ts(18,4): warning TS377000: @effect-diagnostics directive has no effect.` and exits 2. A stale directive planted in packages/schema fails the same way. A reader of the message would believe stale directives pile up unseen and may add a check for them. The Shape's Decision 11 (lab.md:10433-10434, "the diagnostic one does not (both seen)") holds the same false fact. — shown — second reader: confirmed: The message's sentence "A directive that silences nothing any more is not reported" is false at the pinned @effect/tsgo. In my copy I changed ClusterPort to Schema.Finite and kept the directive, with no other break in the tree. `make typecheck` printed `runtime/templates/aurora-database.template.ts(18,4): warning TS377000: @effect-diagnostics directive has no effect.` and exited 2. A stale directive planted in packages/schema got the same warning. The Shape's Decision 11 ("the diagnostic one does not (both seen)") holds the same false fact. claim-only-what-was-seen is strict, and its Applicability covers a false fact in a commit already shown for review. — fix: Leave 728174a8d7 as it is, since it is already under review. Put one sentence in the next text the trunk keeps, the message of the fix commit and the PR's description: "An @effect-diagnostics directive that silences nothing fails `make typecheck` (TS377000); L24.8's message says otherwise." Add a note under Decision 11 in lab.md. (small)
- I2 [intent] doc Intent: each sentence the range writes is true at a1dbef0161 docs/knowledge/tooling.md:35 — "it reads the comments of the code `bun lint` reads, not the `Makefile`'s nor a configuration's" is false for a configuration written in TypeScript. A `// TODO probe` planted at the top of apps/web/vite.config.ts is refused by bun/no-restricted-text. The range's own disable in kernel/data/drizzle.config.ts is in such a file too. What is not read is the TOML and JSON configuration (bunfig.toml, tsconfig.base.json). — shown — second reader: confirmed: `// TODO probe` as line 1 of apps/web/vite.config.ts is refused in my copy: `vite.config.ts:1:4: open work goes to the Later list … [Error/bun/no-restricted-text]`. The same comment in bunfig.toml and in tsconfig.base.json passes (`bun lint` exit 0). So "nor a configuration's" is false for a configuration written in TypeScript and true for TOML and JSON. — fix: docs/knowledge/tooling.md:35-36: replace "not the `Makefile`'s nor a configuration's" with "not the `Makefile`'s nor a TOML or JSON file's". (small)
- R1 [rules] strict difference-ends-in-rule-or-code: "Until its end is made, the difference is an item of the open work the project's instructions name, naming each rule and each place" scripts/__tests__/worktree/create-worktree.command.test.ts:30 — The new clause of flow-reads-in-run-order excepts an assertion alone, and the gate is off in tests for that stated reason, but 9 of the 278 places in test code are not inside an assertion: queues.test.ts:193, message.model.test.ts:58, reply-to-message.use-case.test.ts:206 and :256, register-user.use-case.e2e.ts:22 and :23, create-worktree.command.test.ts:30, remove-worktree.command.test.ts:57 and :331. No commit message or Later line records them. Most already broke the rule's older subject clause. — shown — second reader: confirmed: I set yieldInCallArgument to error for the tests in my copy: 278 findings, and a classifier of my own over the enclosing calls leaves the same 9 outside an assertion. They are queues.test.ts:193, message.model.test.ts:58, reply-to-message.use-case.test.ts:206 and :256, register-user.use-case.e2e.ts:22 and :23, create-worktree.command.test.ts:30, remove-worktree.command.test.ts:57 and :331. The rule's `paths:` cover these files and its clause excepts an assertion alone. The clause is form and the range leaves this code untouched, so no line there must change now. But difference-ends-in-rule-or-code (strict) counts even a form clause that neighbours outvote as a difference, and asks for an item of open work until it ends. No commit message and no Later line names these places. The accepted reason for the gate being off in tests, an assertion's argument, does not cover them. — fix: Add one Later line in lab.md naming flow-reads-in-run-order and the nine places, to be ended by naming each step first. The gate stays off in tests. (small)
- H1 [hunt] bug bug: the pattern named for "a directive that silences a check says why after ` -- `" bunfig.toml:37 — The pattern reads only `eslint-disable`, `oxlint-disable` and `@effect-diagnostics`, but `bun lint` also obeys an inline config comment. Input: a file that opens with `/* eslint no-new: 0 */` and holds the statement `new A()`. Outcome: `bun lint` reports nothing for that file, so the rule is off for the whole file, with no reason given and no finding. This is wider than the one-line disable the pattern refuses, and docs/knowledge/tooling.md:33-34 says a comment without a reason is refused. No file of the tree uses the form today. — shown — second reader: confirmed: In my copy a file that opens with `/* eslint no-new: 0 */` and holds `new A()` gives no finding at all under the committed pattern, so the rule is off for the whole file with no reason given. `/* eslint no-new: "off" */` and `/* eslint "no-new": 0 */` do the same. `/* oxlint no-new: 0 */` and the line comment `// eslint no-new: 0` are not obeyed. tooling.md:33-35 says a silencing comment without a reason is refused, which is false for this form. The finding's proposed pattern still misses a quoted key: `/* eslint "no-new": 0 */` passed under it. — fix: bunfig.toml:37, first pattern: '((eslint|oxlint)-disable|@effect-diagnostics|\beslint\s+[^\s:]+\s*:)(?!.*\s--\s+\S)'. Seen in my copy: it refuses the bare, double-quoted and single-quoted keys. It passes the same comment with ` -- it starts by itself` and the prose `// the eslint rule no-new: it is on`. `bun lint` on the clean tree exits 0. (small)
- H3 [hunt] strict flow-reads-in-run-order ("an assertion apart"), with difference-ends-in-rule-or-code tsconfig.base.json:82 — The new clause exempts an assertion wherever it is written; the gate exempts only `**/__tests__/**`, `**/__e2e__/**` and `apps/e2e/**`. `packages/testing/` is the shared test support, already imports the test library (`packages/testing/schema.test-util.ts`), and sits in none of the three. Input: `assert.strictEqual(yield* Effect.succeed(1), 1)` in a `packages/testing/*.test-util.ts` file. Outcome: TS377171, on code the rule allows. That is the kind of difference L24.7 added the clause to close. No file there holds such a line today. — shown — second reader: confirmed: `assert.strictEqual(yield* Effect.succeed(1), 1)` in a planted packages/testing/zz.test-util.ts gives TS377171 in my copy, while the same line in packages/schema/__tests__/ passes. flow-reads-in-run-order excepts an assertion wherever it is written, and packages/testing is test support that already imports `assert` (schema.test-util.ts:1). So the gate refuses what the rule allows there. No file of the folder holds such a line today and the way round is one named step, so the worth is low. — fix: tsconfig.base.json, the override that turns yieldInCallArgument off: add "packages/testing/**/*.ts" to its `include`, then run `bun fmt`, as the longer line needs a reflow. Seen in my copy: the planted assertion then passes and `make typecheck` exits 0. (small)
- H4 [hunt] doc bug: a false count in the doc docs/knowledge/tooling.md:37 — The text says `no-unnecessary-condition` "refuses two sound checks": a `let` that only a callback sets, and a property read again after a call. Two more sound checks are refused, because the types promise a value that may be absent at run time: feature detection of a browser global (`window.crypto?.randomUUID`, which a page on plain http lacks) and a guard on JSON cast to a type (`value.user?.name` after `JSON.parse(text) as { user: { name: string } }`). The step's own reason for the sentence is that an agent that trusts the message deletes a needed check; a reader who finds only two cases named does so here. — shown — second reader: confirmed: The doc counts "two sound checks". In my copy `bun lint` also refuses `window.crypto?.randomUUID?.()` in apps/web (both chains) and `value.user?.name` after `JSON.parse(text) as { user: { name: string } }`. TypeScript's own lib.dom.d.ts says randomUUID is "Available only in secure contexts", so the first check is sound though the type says otherwise. A cast of parsed JSON is a form the tree has: apps/web/app/main.ts:17. The count is false. The sentence exists so that an agent does not delete a needed check, which is why the gap matters. — fix: docs/knowledge/tooling.md:36-38: drop the count and name the class. "`no-unnecessary-condition` trusts the types and so refuses a sound check wherever a value can be other than its type says, each kept by such a comment: a `let` that only a callback sets, a property read again after a call that may change it (`signal.aborted`), a browser API a page may lack, JSON cast to a type." (small)

## refutedOrCorrected
- I3 [intent] doc Intent: each sentence the range writes is true at a1dbef0161 docs/knowledge/tooling.md:667 — "`brandedSchemaClasses` leaves out the tagged classes and errors, which their `_tag` tells apart" gives a reason that does not hold for all it leaves out. The option's default is Class, TaggedClass, Error, TaggedError and Opaque, so ["Class"] also drops the untagged Schema.Error and Schema.Opaque, which have no `_tag`. Two untagged Schema.Error classes of the same fields, one returned as the other, pass `make typecheck` with no finding. The tree has no such class today, so only the sentence is wrong, not the gate as drawn. — shown — second reader: refuted: The behaviour is real: two untagged Schema.Error classes and two Schema.Opaque classes of the same fields, each returned as the other, pass `make typecheck` in my copy (exit 0). The doc does not say otherwise. The same bullet opens in bold with "`schemaClassMissingBrand` is an error on `Schema.Class` alone", which already says every other kind is left out. The sentence quoted gives the reason for the tagged classes and errors only, and that reason is true of them. The comment in tsconfig.base.json reads the same way. The scope ["Class"] is the Shape's Decision 7, already accepted. The tree has no Schema.Opaque and no Schema.Error outside repos/ and docs/tickets/ (git grep, none). — fix: None needed. (small)
- I4 [intent] doc Intent: is a sentence elsewhere now false because of the range README.md:149 (its figure: .misc/readme/build.py:428-433, .misc/readme/architecture.svg) — The figure's list "What refuses a wrong import" and its alt text, "the four guards, three of bun lint and the isolated linker with tsc -b", lack the guard L24.5 adds to the Boundary guards table of architecture.md: bun lint's import/no-extraneous-dependencies. The table now has four bun lint rows and the README shows three. The Shape's list of docs does not name the README, so this is a gap of the Shape and not a deviation of the build. L23's Shape changes the same figure along with the guard it names (lab.md:10253). — claimed — second reader: refuted: The figure never was the full list of guards, so the new guard does not make it false. At 50334ca748 the Boundary guards table already held a fifth guard the figure leaves out, the `composite` project references. The alt text describes what the picture shows, four boxes, and that is still so; it says they "refuse some wrong imports". The SVG's own description speaks of "some imports that point the wrong way", the direction between rings. A devDependency imported in source is not a matter of direction. L23 edits the figure because it changes a guard the figure names, which L24.5 does not. — fix: None needed. If the row is wanted anyway it is small, not big: one row in `rows` of .misc/readme/build.py built in my copy with no layout error and the same viewBox. The alt text would then say five guards, four of bun lint. (small)
- R2 [rules] doc No rule line: a doc for people that states a fact incompletely docs/knowledge/tooling.md:668 — The bullet says brandedSchemaClasses leaves out the tagged classes and errors, which their _tag tells apart. The option at ["Class"] also leaves out Schema.Opaque and the untagged Schema.Error, which have no _tag: two such classes of the same fields stand for each other and nothing refuses it. The tree holds neither kind today. — shown — second reader: refuted: This is the same finding as I3. My run shows the same behaviour: the Schema.Opaque and Schema.Error swaps pass `make typecheck`. The bullet's opening, "an error on `Schema.Class` alone", already states the whole scope, and the sentence about `_tag` is true of the tagged kinds it names. The finding cites no rule line, and the tree holds neither kind. — fix: None needed. (small)

## unverified
- intent not judged: The e2e run and any deploy; Queues.layerSendFromBinding at run time; what Vite and Bun load for each import form; the scratch case of ten empty receives; the cases said to fail with a step taken out (L24.6); the transpiled JavaScript of the six models; the decodes of NaN and Infinity; the older bans that share these files, except eqeqeq, no-non-null-assertion and a few met in my probes. Rule files: of those make review-rules lists I read whole only always.md, rules-for-rules.md, steps.md, comments.md, schemas.md, commits.md, commit-scope.md, pull-requests.md and agents.md, plus the single rules behaviour-only-as-asked and check-change-seen-failing; set-and-loading.md and layers-and-form.md were not read. shape-check.md and lint-strict/research.md were not read through.
- rules not judged: make check and every e2e case (not allowed here); Queues.layerSendFromBinding at run time; the parts away from the changed lines of queues.ts, worktree.service.ts, stage.service.ts, worktree.model.ts, schema-row-codec.test.ts, vite.config.test.ts, bunfig.toml, the Makefile and the three docs, not read whole; whether each planted break passed at the base commit (the messages' claim, not rerun); no-import-type-side-effects, oxlint-disable and FIXME, not planted by me; the bun lint --explain pages past their 70th line; the exit codes of make doc-lint, make migration-check and make api-client-check, which printed no error; Vite's and Bun's loading of import { type A }; pull-requests.md, agents.md and toolkit.md, which bind no part of this diff.
- hunt not judged: Queues.layerSendFromBinding at run time and a deploy of the Aurora template (neither may run here); the e2e suites, make check, make migration-check, make sh-lint, make link-check, and make doc-lint's exit code; the bound rules read whole, the rules for rules on the new clause, and the commit messages line by line (the Rules pass) - only steps.md's first rules and parts of modules.md were read; plants in a .tsx or .mjs file and in runtime/; false reds not planted: a reduce that fills its accumulator, a server class started by its constructor, a re-read of signal.aborted, and a deprecated API that a pinned library still asks for beyond the tree's one case.

## second reader

Of the ten findings, seven are confirmed (I1, I2, R1, H1, H2, H3, H4) and three are refuted (I3, I4, R2). None is a security hole, a loss of data or an irreversible contract, and none shows a bug in application code. Every fix is small.

**What each confirmed finding needs**
- **I1:** the message of L24.8 states a false fact. A stale `@effect-diagnostics` directive fails `make typecheck` with TS377000, exit 2. Correct it in the fix commit's message and the PR's description, and note it under Decision 11 in lab.md.
- **I2 and H4:** two sentences of docs/knowledge/tooling.md, at lines 35 to 38, are false. One commit can fix both.
- **H1:** `/* eslint <rule>: 0 */` turns a rule off for a whole file and the directive pattern misses it. The pattern proposed in the finding still lets a quoted key through; the one in my verdict covers it and leaves the tree clean.
- **H3:** one glob for `packages/testing`. It is right by the rule's text but of low worth, as no file there needs it today.
- **R1:** one Later line naming nine places in tests. My own count agrees: 278 findings, 9 outside an assertion.
- **H2:** the only one for the owner. `prefer-nullish-coalescing` refuses a logical OR of booleans that may be absent, and its advice changes the answer. The option that stops this also lets `o.on || true` through, and the Shape's row he accepted says the rule catches a replaced `false`.

**Why three are refuted**
- **I3 and R2** are one finding. The runs are right, but the bullet already opens with "an error on `Schema.Class` alone", and its reason is true of the tagged kinds it names.
- **I4:** the README's figure left out a guard before this range too (the `composite` project references), and it speaks of imports that point the wrong way between rings.

**How it was checked:** every probe ran in my own copy, /private/tmp/claude-501/s/964436684703/scratchpad/l24-review/second-reader/app, an archive of a1dbef0161 with its own install. The plants there are removed. Nothing was edited or started in the step's tree.

**Not checked**
- That `randomUUID` is really absent on a plain http page: read in TypeScript's `lib.dom.d.ts`, not run in a browser.
- `make check` as a whole and the e2e run, which the limits forbid.
- `make doc-lint` and `make link-check` over the proposed doc wordings.

Not judged: anything in the range beyond these ten findings, as the task was to verify them and not to review again.

## report: intent

Intent pass (I), 50334ca748..a1dbef0161, held to the Shape of L24.

**Result.** The build is the drawn one. Four findings: one false fact in a commit message, and three small doc sentences. No finding against code or configuration.

**Built against drawn**
- The whole range against `bugfinders-v2.diff`: `diff` differs only in the length of the hashes on the `index` lines. Each of the eight commits has the same added and removed lines as its `commits/L24.N.diff`. So nothing is built that the Shape does not draw, and nothing drawn is missing.
- The thirteen checks have the name, options and severity the Shape gives. In my own copy at a1dbef0161, `make lint` and `make typecheck` exit 0.
- Twelve checks each refused a planted break:
  - Lint: no-unnecessary-condition (`while (true)` passes), prefer-nullish-coalescing, no-param-reassign, no-new, const-comparisons, no-import-type-side-effects, no-deprecated, and no-extraneous-dependencies.
  - no-extraneous-dependencies caught `import`, `export … from` and `import()` of the root's vitest, and an import of the workspace's own `@effect/vitest`. `import type` passes, as drawn.
  - Compiler and diagnostics: TS7030 (a generator and an annotated `string | undefined` too), TS377171, TS377098 (`isBetween` refused, `isInt` passes), TS377141 with TS2322.
- The thirteenth, bun/no-restricted-text, also refused each planted form: a directive with no reason, a bad `WORKAROUND`, a `TODO` and a `FIXME`. Both good `WORKAROUND` forms passed.
- yieldInCallArgument is off where drawn. With that override set to error, the compiler gives 278 findings, none outside `__tests__`, `__e2e__` and `apps/e2e`, as L24.7 says.
- `make fmt` on planted `==`, `!.`, `||`, `?.` and `typeof x == '…'` left all five lines, and rewrote `import { type A }` to `import type { A }`. On the clean tree it changes no file.
- The code places are changed as drawn and no others. No statement, guard or check is deleted. The slot's release in queue-poll.ts stays, on its own line. The three roadmap items removed are done by the range.
- Also run in the copy: api-client-check, migration-check, doc-lint, link-check and test-unit (96 files, 594 cases), exit 0 each.

**Docs**
- The sentences the range writes in tooling.md, architecture.md and roadmap.md are true at a1dbef0161, except those in I2 and I3.
- Elsewhere in docs/knowledge, the CLAUDE.md files and .claude/rules, I found no sentence the range makes false. I searched for make fmt, eqeqeq, diagnosticSeverity, the new rules' names, Schema.Number and Schema.Class. The README's figure is I4.

**Clause of L24.7**
- It is the drawn text, and the file has 68 lines. I met no contradiction with the other rule text I read, and a search of the rules found no other example that hands a `yield*` straight to a call.

**Commit messages**
- Every subject is within 50 characters past its prefix, and every gitmoji and type pair is in the root CLAUDE.md's list. `Refs:` and a reading order are present in all eight.
- The Decisions the Shape lists are named. L24.7 quotes the clause and the owner's "11-12 ok"; L24.9 quotes his yes. Both match part 482 of request.md.
- Facts carry the run that showed them, but for I1.
- Not raised as a finding: L24.3, L24.5, L24.8 and L24.9 say "a file of older breaks gives the same list" without naming most of the bans in it. L24.7 names its own.

**Findings**
- I1 `runtime/templates/aurora-database.template.ts:18` (message of 728174a8d7): the message says a diagnostic directive that silences nothing is not reported. It is, and `make typecheck` fails on it. Shown.
- I2 `docs/knowledge/tooling.md:35-36`: the text says a configuration's comments are not read. Those of `apps/web/vite.config.ts` are. Shown.
- I3 `docs/knowledge/tooling.md:667-668`: untagged `Schema.Error` classes are left out too, and no `_tag` tells them apart. Shown.
- I4 `README.md:149` and `.misc/readme/build.py:428-433`: the figure of what refuses a wrong import lacks the guard L24.5 adds. Read, not run.

**Rule files, by finding**
- claim-only-what-was-seen (always.md): I1.
- one-home-per-requirement, tier-sets-how-a-rule-is-read, difference-ends-in-rule-or-code (rules-for-rules.md): none.
- two-rules-pull-apart, library-facts-from-the-pinned-version (always.md): none; I read the options I checked from Bun 1.5.0's `--explain` and the schema.json of the installed @effect/tsgo.
- steps.md, comments.md, schemas.md, commits.md, commit-scope.md: none.
- behaviour-only-as-asked (simplicity.md) and check-change-seen-failing (checks.md): none. I read those two rules, not the rest of their files.
- The other files `make review-rules` lists: inconclusive, as I did not read them whole. That includes set-and-loading.md and layers-and-form.md, which hold rule-is-one-trait, rule-reads-whole-alone, rules-agree-where-they-meet and line-earns-its-place.

**A slip of mine.** One loop sent its output to `/tmp/null` (a typo for `/dev/null`), outside my folder. I looked at it (260 bytes, the output of my own unit run) and removed it. My copy stays at /private/tmp/claude-501/s/964436684703/scratchpad/l24-review/intent/copy, with no change against its commit.

Not judged: the e2e run and any deploy; `Queues.layerSendFromBinding` at run time; what Vite and Bun load for each import form; the scratch case of ten empty receives; the cases said to fail with a step taken out (L24.6); the transpiled JavaScript of the six models; the decodes of NaN and Infinity; the older bans that share these files, except eqeqeq, no-non-null-assertion and a few met in my probes; the rule files named above as not read whole; shape-check.md and lint-strict/research.md, which I did not read through.

## report: rules

Rules pass (R) on 50334ca748..a1dbef0161: 2 findings, both small. Neither is a defect in shipped code. I worked in my own copy, /private/tmp/claude-501/s/964436684703/scratchpad/l24-review/rules-R (left in place; its planted files are removed). The added and removed lines of each of the eight commits equal the drawn L24.2 to L24.9 diffs (sorted +/- lines compared).

## Findings

- `scripts/__tests__/worktree/create-worktree.command.test.ts:30` and eight more places — `difference-ends-in-rule-or-code`: "Until its end is made, the difference is an item of the open work ... naming each rule and each place" — strict.
  - The new clause of `flow-reads-in-run-order` excepts an assertion alone. The gate is off for all test code, and L24.7's message, the comment in `tsconfig.base.json` and `tooling.md` give assertions as the reason.
  - With that override set to `error` in my copy, `make typecheck` reports 278 TS377171. 269 sit inside an `assert…` call; 9 do not:
    - `packages/aws/queue/__tests__/queues.test.ts:193`
    - `application/core/chat/__tests__/domain/message/message.model.test.ts:58`
    - `application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:206` and `:256`
    - `application/generic/user/__e2e__/use-cases/register-user.use-case.e2e.ts:22` and `:23`
    - `scripts/__tests__/worktree/create-worktree.command.test.ts:30`
    - `scripts/__tests__/worktree/remove-worktree.command.test.ts:57` and `:331`
  - Example: `yield* fs.realPath(yield* fs.makeTempDirectoryScoped())`. Most of the nine already broke the older "call's subject" clause. The new clause also takes the two whose `yield*` is not the subject (`queues.test.ts:193`, `message.model.test.ts:58`).
  - Turning the gate off in tests is decided and I do not reopen it. What is missing is a record of the nine.
  - Fix: a `Later` line naming the nine, or name each step first in those nine lines. No rule edit.
- `docs/knowledge/tooling.md:668` — `claim-only-what-was-seen` does not list a doc among its texts, so I report this as a doc inaccuracy, not a rule break.
  - The text says `brandedSchemaClasses` "leaves out the tagged classes and errors, which their `_tag` tells apart". The option at `["Class"]` also leaves out `Schema.Opaque` and the untagged `Schema.Error`, which have no `_tag`.
  - Planted: two `Schema.Opaque` classes, and two `Schema.Error` classes, of the same fields, each returned as the other. `make typecheck` reported nothing. The tree holds neither kind today (`git grep`).
  - Fix: add to the bullet that `Schema.Opaque` and an untagged `Schema.Error` are left out too, and that neither is in the tree. The comment in `tsconfig.base.json` speaks only of tagged ones and stays true.

## The new clause in steps.md

- **Conflicts:** none found. I searched every tracked `.md` outside `repos/` and `docs/tickets/` for a `yield*` inside a call's parentheses on one line. The only rule that writes one as an argument is the clause's own example, `Option.some(yield* findOrder)`. The other hits are `(yield* OrderRepository)` in prose, `const orders = yield* …`, and the two forms `tooling.md` explains.
- **Rules it meets:** `step-used-once-stays-in-its-flow` ("`Option.some(x)` … is written at each call"), `effect-generator-form` and `case-reads-whole` ("A call written inside an assertion") all agree with it.
- **Gate against rule:** the diagnostic also refuses a `yield*` handed to `new` (planted `new Date(yield* …)`). It passes one in an object's field, an array, a binary expression or a template.
- **Form:** neutral domain, no project symbol; the file is 68 lines.
- **Observed, not raised, as the owner read this wording:** the example follows "an assertion apart" directly, while the sentence's earlier bracketed example shows what is allowed. A quick reader could take `Option.some(yield* findOrder)` for the exception. Moving it before "an assertion apart" would settle it whenever the file is next edited.

## The rules, by file of the range

- **bunfig.toml, tsconfig.base.json, Makefile:** `comment-says-why` none (each comment gives a reason or a rejected alternative); `check-change-seen-failing` none; `library-facts-from-the-pinned-version` none.
- **queues.ts, stage.service.ts, worktree.service.ts:** `flow-reads-in-run-order`, `effect-generator-form`, `one-concept-one-form`: none. `const worktrees = yield* list` matches `worktree.service.ts`'s other read.
- **queue-poll.ts:** none. The early return follows the file's own neighbour (`if (Arr.isReadonlyArrayEmpty(done)) return`).
- **The six models:** `effect-model-variants` ("a record no table holds is a `Schema.Class`") and `invariant-lives-in-the-schema`: none. The header is the form in Effect's `SCHEMA.md`, Branded Classes. The chat's models are `Model.Class`, a different kind, so they are no neighbour for the brand. No rule example or doc still shows a `Schema.Class` without one.
- **The three disables:** each covers one line and its reason is true.
  - drizzle.config.ts: `drizzle-kit` is a root devDependency and `make migration` runs it.
  - vite.config.test.ts: Vite's `@deprecated` text says the optimisation "runs automatically"; the case starts no server.
  - aurora-database.template.ts: the workaround's doc above says the decode is there for an absent port.
- **The two tests:** `fixture-is-a-default-and-its-variants` none (built through the model's own constructor); `red-test-questions-the-code-first` none (expected values unchanged).
- **Commit messages:** `commit-format`, `subject-line`, `gitmoji-and-type`, `round-id-opens-the-subject`, `refs-paragraph`, `one-change-per-commit`, `decision-paragraph`: none. Longest subject is 42 characters past the prefix and round id.
- **Rules for rules (three files):** none beyond finding 1.
- **data/\*, deploy, typescript, the other effect/\*, principles/\* and tests/\*:** none; the range touches no Subject of theirs beyond those named above.
- **workflow/pull-requests.md, workflow/agents.md, workflow/toolkit.md:** inconclusive; they bind a PR, a spawn and a landing, not this diff.

## The checks seen failing

Each commit's message names a planted break per check that passed at an earlier commit (50334ca748, or 728174a8d7 for the brand) and is refused after; L24.7 to L24.9 also name the older bans over the same files. I planted my own at a1dbef0161, for refusal only; I did not rerun the base commit.

- **Lint, all refused by the rule the message names:** `|| 20`, `.substr`, `age > 65 && age < 18`, `=== undefined` on a string, a parameter's property, a dropped `new TypeError`, `vitest` and `@effect/vitest` in source, a bare `eslint-disable`, a bare `@effect-diagnostics`, `WORKAROUND:`, `TODO`. A two-reference `WORKAROUND(a/b#1, c/d#2):` passes.
- **Compiler:** TS7030, TS377171, TS377098 (on `isBetween`; `isInt` passes) and TS377141 on an unbranded `Schema.Class`; `TaggedClass` passes.
- **Not planted by me:** `no-import-type-side-effects`, `oxlint-disable`, `FIXME`.
- **Also confirmed:** a bare early `return` passes `noImplicitReturns`, as `tooling.md` says; an unused disable makes `bun lint` exit 1, as L24.4 says; `make fmt` left the planted `||` and `=== undefined`.

## Library facts

I read all nine lint rules by `bun lint --explain` on Bun 1.5.0, cut to the first 70 lines each. Every option written exists, `only-allowed-literals` and `props` included. For the three diagnostics I read `schema.json` and `docs/rules/` of `@effect/tsgo` 0.77.1: names, codes and defaults (`suggestion`, `off`, `suggestion`) match the docs. The plugin is named `@effect/language-service`; no package of that name is linked at the root, and `@effect/tsgo` is what serves it. `noImplicitReturns` I judged by running TypeScript's checker, not by its documentation.

## Gates run in the copy

- `make lint`: no problems. `make test-unit`: 594 passed. `make link-check`: 0 errors.
- `make doc-lint`, `make migration-check` and `make api-client-check` printed no error, but I piped their output and did not record their exit codes.

Not judged: `make check` and every e2e case (not allowed here); `Queues.layerSendFromBinding` at run time; the parts of `queues.ts`, `worktree.service.ts`, `stage.service.ts`, `worktree.model.ts`, `schema-row-codec.test.ts`, `vite.config.test.ts`, `bunfig.toml`, the `Makefile` and the three docs that lie away from the changed lines, which I did not read whole; whether each planted break passed at the base commit (the messages' claim); the lines of each `--explain` page past the 70th; Vite's and Bun's loading of `import { type A }`.

## report: hunt

HUNT PASS (H), 50334ca748..a1dbef0161. I read the tree with git only. Every plant ran in my own copies under /private/tmp/claude-501/s/964436684703/scratchpad/l24-review/hunt/ (`after`, `before`, `plant`).

Result: no behaviour bug in the changed code. Four findings, all small: one ban has a silent whole-file bypass, one refuses sound code with advice that gives a wrong answer, one gate refuses what the new rule clause allows, and one doc sentence undercounts.

## 1. Behaviour of the changed places
- **queue-poll.ts:177.**
  - `receive` ends with no value on an empty batch. Its one reader is `Effect.forever`, which drops the value.
  - The slot is freed on the empty path by `release(1)` and on the full path by `Effect.ensuring`, as before.
  - An interruption between the receive and the release ends the whole `poll`, whose semaphore is local. That was already so.
  - My scratch case (not committed): forty empty receives, then a message, with ten slots. It passes before and after (12 of 12 each). With the release line taken out it times out, so the range made nothing worse.
- **queues.ts:369, stage.service.ts:90, worktree.service.ts:213.** The same effects run in the same order, each once. The callee was a plain identifier, so naming the step moves nothing. The unit files of stage, worktree, aws/queue, schema and api/usage pass: 19 files, 169 cases. For `queues.ts:369` this is by reading alone.
- **The six branded classes.** Bun's transpiler gives the same JavaScript for each file before and after, and for aurora-database.template.ts. So construct, decode, encode, equality, Hash, JSON, annotations and identifier cannot differ. `make api-client-check` passes. `effect-tsgo -b --force` reports nothing across the monorepo, so no spread or structural copy stopped compiling.
- **Four `Schema.Finite`.** Both cases use finite numbers and still claim what their titles say. Green.

## 2. False red: sound code planted in source, tests, scripts/, packages/ and apps/web
**Passes:**
- a switch with a `never` default; `Match.exhaustive`
- a guard on `names[0]`, `rows['x']?.n`, regex groups and an optional JSON field
- `while (true)`; range chains; `hour >= 22 || hour < 6`
- a `ResizeObserver` held in a const
- `import { type X, value }`
- `return yield* Effect.fail(…)` or a bare `return` before a plain end
- a `yield*` in an object literal or a template; an assertion on a `yield*` in `__tests__`
- `Schema.Int`, `Natural` and `Finite`
- a TODO-free comment; a WORKAROUND marker with one reference or several split by ", "

**Refused, not named by the step:**
- `message.failed || force` where `failed` is an optional boolean (finding 2)
- an assertion on a `yield*` in `packages/testing/` (finding 3)
- feature detection, `window.crypto?.randomUUID` (finding 4)
- a guard on JSON cast to a type that says the field is always there
- `if (kind === 'a') …; if (kind === 'b') …; throw`; the project's rules ask for `Match` there, so this costs little
- `node.textContent = …` and `url.search = …` on a parameter
- a WORKAROUND whose references are split by "," without a space, or wrapped onto a second comment line; the message shows only the one-reference form
- a `Schema.Class` with no brand, and `Schema.Number`, in a test's own model (the second is the step's stated choice)

**Refused, already named by the step:** a closure flag, `searchParams.get('q') || 'all'`, and `isBetween` over `Schema.Number`. I did not plant the accumulator of a `reduce`, a server class started by its constructor, or a re-read of `signal.aborted`.

## 3. False green: what each ban still passes
- **no-restricted-text:** `/* eslint <rule>: 0 */` turns a rule off for a whole file with no reason (finding 1). `// prettier-ignore`, `Todo:`, `XXX` and `HACK` also pass.
- **no-new:** `x && new A()`, `void new A()`, `new A().n`, `new Error('x').toString()`.
- **no-param-reassign:** an alias, `Object.assign`, `.push`, `Reflect.set`, `for (const user of users) user.a = 2`, a destructuring target. It catches computed, nested, `delete` and destructured-parameter writes.
- **prefer-nullish-coalescing:** `n || 20` where the type is a plain `number`, by its own page. It catches `||=`, the ternary, the `if` and `?.`.
- **const-comparisons:** a limit held in a const (`age > 65 && age < max`), `!(age <= 65) && age < 18`, nested `if`s, `(o.age ?? 0) > 65 && …`.
- **no-unnecessary-condition:** `typeof name === 'string'` on a string, a destructuring default that never applies.
- **no-deprecated:** only `Reflect.get`. Computed, optional, destructured and const-key members are all caught.
- **no-extraneous-dependencies:** `import type`, `import(variable)`, `import.meta.resolve`. It catches a bare import, `export *`, `export … from`, `import()` and `require`.
- **noImplicitReturns:** a function typed `void | number`, or one that only returns `undefined`.
- **yieldInCallArgument:** `(yield* x) + 1`, `[yield* x]`, a spread, `as`, `satisfies`, a ternary, `(yield* x).n`. This matches the clause's "itself an argument". It catches a parenthesised one and `new Set(yield* …)`.
- **schemaNumber:** none found. An alias, a computed member, a destructure, `NumberFromString` and a union member are all caught.
- **schemaClassMissingBrand:** `Schema['Class']`, a class over a const base, a brand of `{ readonly x?: 1 }`, `Base.extend<Sub>('Sub')`. It catches an import alias.

**make fmt.** I ran it over about 60 planted lines and diffed the files. It left every line of the four `FMT_LEAVES` rules and kept their disable comments. It also changed nothing for a floating promise, `delete arr[i]`, an unused variable or a needless `await`.
- Fixes that change a result: `n === NaN` to `Number.isNaN(n)`, `typeof a === undefined` to `'undefined'`, an added `{ cause: error }`, `it.only` to `it`. Each is the only sane fix.
- No other fix changed what the code does, `/* empty */` aside (already decided).

## 4. The whole, on the clean copy
`bun lint`: 0 problems in 386 files. `bun fmt --check`: 422 files formatted. `make typecheck` and `make api-client-check`: clean. `make test-unit`: 594 passed in 96 files.

Time, three runs each, alternating, on 10 cores:

| | before, wall | after, wall | before, user CPU | after, user CPU |
|---|---|---|---|---|
| `bun lint` | 2.28 / 3.60 / 3.38 s | 4.95 / 6.43 / 3.52 s | 4.30 / 4.37 / 4.21 s | 4.50 / 4.53 / 4.37 s |
| typecheck, `-b --force` | 6.76 / 6.94 / 7.15 s | 10.02 / 11.03 / 10.61 s | 16.74 / 16.99 / 16.67 s | 17.06 / 16.69 / 17.28 s |

The one-minute load was 12.9 to 27.4, so the wall times do not compare the two commits. User CPU grew by about 4% for the lint and about 1% for the typecheck. The typecheck ran through the compiler `make typecheck` calls, with `--force` added.

## A slip of mine
One command carried a stray `cp … /tmp/null`, which wrote a 430-byte copy of my own plant outside my directory, against the brief's limit. I checked it (created that same minute, my content, nothing overwritten) and removed that one file by name. My copies remain in the scratchpad.

Not judged: Queues.layerSendFromBinding at run time and a deploy of the Aurora template (neither may run here); the e2e suites, make check, make migration-check, make sh-lint, make link-check and make doc-lint's exit code; the bound rules read whole, the rules for rules on the new clause and the commit messages line by line (the Rules pass) - I read only steps.md's first rules and parts of modules.md; a.tsx or .mjs plant; plants in runtime/; a deprecated API that a pinned library still asks for, beyond the tree's one case.
