# L26 build review

Intent and Rules (`opus medium`), Hunt (`opus high`), a second reader (`opus medium`); 395,276 tokens.

L26: 8 findings; 7 confirmed or corrected, 1 refuted, 0 without a verdict; 0 more raised by the second reader.

## confirmed

- R1 [intent] bunfig.toml:145 at e44513591d; message of e44513591d, second Decision (The owner's part 489 (the stricter side: a skip by option is refused) and red-test-questions-the-code-first ("a skip"), strict; not a deviation from the Shape, whose selector has the same gap): The option selector takes `callee.object.name='it'` only, so `it.concurrent('a', { skip: true }, …)` is refused while `describe.concurrent('a', { skip: true }, …)` and `describe.sequential('a', { only: true }, …)` pass. The commit's list of forms that still pass does not name this one, so its cost was not decided knowingly. The tree writes none today. — shown: Ran in a nested copy at .claude/worktrees/wt: a test file with `describe.concurrent('a', { skip: true }, …)` over a failing case gives `bun lint`: No problems, and vitest: 1 passed | 1 skipped. `describe.sequential` with `{ only: true }` was also seen passing the lint. With the fix, the `describe.concurrent` file gives one finding and the clean tree still gives 'No problems in 385 files'. — verdict: corrected: In my nested copy (.claude/worktrees/wt), at the head's bunfig.toml, `describe.concurrent('DC', { skip: true }, …)` over a failing case got no lint finding, and vitest showed it as skipped. `it.concurrent('CONC', { skip: true }, …)` was refused at s.test.ts:25. `describe.concurrent('DCO', { only: true }, …)` beside a failing case also passed the lint, and vitest gave `1 passed | 1 skipped`. The commit's list of forms that still pass does not name this one. The `describe.sequential` half is false as a hole: at the pinned vitest 5.1.0 that member does not exist. `make typecheck` gives TS2339 `Property 'sequential' does not exist on type 'SuiteAPI'`, and vitest gives `describe.sequential is not a function`. — fix: In the last selector (bunfig.toml:145) write `[callee.object.name=/^(describe|it)$/]` for `[callee.object.name='it']`, in the one edit given under H5. Drop `describe.sequential` from the reason. (small)

- R2 [doc] docs/knowledge/tooling.md:44-45 at e44513591d (The brief's item 4: every sentence the range wrote is true at the head (the Shape's Decision 8 names the ban with no clause)): "`no-restricted-syntax` holds forms the rules ban … each message naming what to write" is false for the entry on skipped cases. Its message, "a case is never left out of the run, by its own skip or by another's `only`", names nothing to write, and its `only` half rests on no rule, as the messages of L26.2 and L26.4 say themselves. — shown: Read tooling.md:44-45 against bunfig.toml:142-146 at the head; the message was also seen printed on planted `it.skip`, `it.effect.only` and `{ only: true }`. — verdict: confirmed: tooling.md:44-45 at e44513591d says `no-restricted-syntax` "holds forms the rules ban … each message naming what to write". The skip entry's message at the head is "a case is never left out of the run, by its own skip or by another's `only`", which names nothing to write. L26.2's message says of `only`: "no clause, the owner's order", and Decision 8 of the Shape says the same. So both halves of the sentence are false for this one entry. Documentation only: no behaviour is wrong. — fix: In tooling.md: "`no-restricted-syntax` holds forms the rules ban, and a case left out of the run by `skip` or `only`, an entry a form, … each message saying what to write or why the form is refused". (small)

- H1 [bug] bunfig.toml:13 (with the disables at kernel/llm/llm.client.ts:1, kernel/llm/__tests__/llm.client.test.ts:1, application/supporting/usage/__tests__/services/user-llm-usage-meter.test.ts:1) (bug; L26.3's Decision that an exception is a comment at its line): `make fmt` deletes the new disable, with its reason, when a type is added to the import below it. Input: in llm.client.ts, `import { AnthropicClient, Generated } from '@effect/ai-anthropic'` with Generated used only as a type. Before the fix, lint reports only that `type` is missing. The consistent-type-imports fix then splits the import and puts `import type { Generated }` first. The comment now silences nothing, so --fix removes it, and the client's one home is refused with 'take the client from LlmClient.layerClientFromConfig', advice that makes no sense there. The failure is loud (lint exits 1), but the reason text is lost from the file. — shown: In my copy I made that edit in llm.client.ts and ran `make fmt`. The diff was `-// eslint-disable-next-line no-restricted-imports -- the client's one home` / `+import type { Generated } from '@effect/ai-anthropic'`. `bun lint -f unix` then gave `kernel/llm/llm.client.ts:2:10: 'AnthropicClient' import from '@effect/ai-anthropic' is restricted. …`. Dropping `type` from `type Generated` in user-llm-usage-meter.test.ts gave the same result. — verdict: confirmed: In my copy I made the import `{ AnthropicClient, Generated }`, with Generated used only as a type, in kernel/llm/llm.client.ts and in user-llm-usage-meter.test.ts. Lint first reported only consistent-type-imports. `make fmt` then left `import type { Generated } …` / `import { AnthropicClient } …` in both files, with the disable comment and its reason gone. `bun lint` then refused line 2 of each: "'AnthropicClient' import … is restricted. take the client from LlmClient.layerClientFromConfig". The failure is loud. With `fixStyle = "inline-type-imports"` the same edit became `import { AnthropicClient, type Generated }`, the comment stayed, and neither file had a finding. An import used only for types is still rewritten to `import type { Effect }` under that option, so tooling.md's sentence on it stays true. The clean tree gave `No problems in 385 files`. — fix: bunfig.toml:13: `["error", { disallowTypeAnnotations = false, fixStyle = "inline-type-imports" }]`. (small)

- H2 [bug] bunfig.toml:145 (bug (false refusal); red-test-questions-the-code-first is about skipped tests, and tests/effect.md names `it.prop` as the form for a synchronous function): The selector for a skip given as an option also matches the inputs of a property test, because `it.prop` takes its arbitraries as an object argument. `it.prop('a page', { skip: Schema.Int, take: Schema.Int }, ({ skip, take }) => { … })` skips nothing, yet it is refused with 'a case is never left out of the run'. The same object in `it.effect.prop` passes. The tree already uses `it.prop` in chat-context-cutter.test.ts:184 and worktree-setup.test.ts:40, neither with such a key. The Shape and the commit messages do not list this case. — shown: `bun lint -f unix` on the plant gave `packages/schema/__tests__/zz/s.test.ts:4:21: a case is never left out of the run, by its own skip or by another's `only` [Error/no-restricted-syntax]`. `vitest run --reporter verbose` on the same file shows `✓ a page`, so the case runs. — verdict: confirmed: `it.prop('PROP page', { skip: Schema.Int, take: Schema.Int }, …)` was refused at s.test.ts:7:24 by the skip entry's message, while vitest showed `✓ PROP page`. tests/effect.md:35 names `it.prop` as a form for a synchronous function, and the tree uses it at chat-context-cutter.test.ts:184 and worktree-setup.test.ts:40, neither refused today. Neither the Shape nor the commit messages name the case. With `[callee.property.name!='prop']` added, the plant passed and `it.effect(…, { skip })`, `it.concurrent(…, { skip })` and `it(…, { skip })` were still refused. — fix: Add `[callee.property.name!='prop']` to the `callee.object.name` branch, in the one edit given under H5. The cost is that a skip option on `it.prop` itself then passes, as it already does on `it.effect.prop`. (small)

- H3 [bug] bunfig.toml:130 (bug (miss); effect-module-for-the-shape (form): never `Effect.all` over the list mapped to effects): The usual data-last Effect form of the break passes: `Effect.all(pipe(ids, Arr.map((id) => Effect.succeed(id))), { concurrency: 1 })`. The list is mapped inside the argument, which L26.2's message says is refused. Decision 9 lists only 'a list mapped elsewhere'. `make typecheck` is silent on it as well. `pipe(ids, Arr.map(…), Effect.all)`, `Effect.all([...ids.map(…)])`, `Effect.all(Array.from(ids, f))` and `ids.map(…) satisfies …` also pass the lint. — shown: In packages/schema/zz/tuple.ts the pipe form at line 10 got no finding, while `Effect.all(Arr.map(ids, …), …)` at line 12 gave `12:14: write Effect.forEach over the list`. `make typecheck` reported only line 8 of that file. The other forms are plants E_all_dotpipe, E_all_spread, E_all_from and E_all_as, all passing. — verdict: confirmed: `Effect.all(pipe(ids, Arr.map((id) => Effect.succeed(id))), { concurrency: 1 })` got no lint finding and `make typecheck` was silent on it, while `Effect.all(Arr.map(ids, …), …)` was refused. `pipe(ids, Arr.map(…), Effect.all)` and `Effect.all([...ids.map(…)])` also passed the lint. L26.2's message says a list "mapped in its argument" is refused, and Decision 9 lists only a list mapped elsewhere, so this was not decided. It is small: the clause is form, the tree holds no `Effect.all(pipe(…` on one line, and tooling.md already says a form reached another way passes, "among others". The proposed selector refused the plant, and the clean tree gave no finding. — fix: Add the second selector to bunfig.toml:130: `CallExpression[callee.object.name='Effect'][callee.property.name='all'] > CallExpression.arguments:first-child[callee.name='pipe'] > CallExpression:last-child[callee.object.name='Arr'][callee.property.name='map']`. If the shorter list is preferred (part 491), name the pipe form in the fix commit's message as left to review. (small)

- H4 [bug] bunfig.toml:130 (bug (false refusal); the ground of Decision 6, which lets `Effect.all(Record.map(…))` pass because `Effect.forEach` cannot write it): `Effect.all(Tuple.map(Tuple.make(1, 'a'), s), { concurrency: 1 })` is refused with 'write Effect.forEach over the list', but forEach cannot keep the tuple's type. The exclusion names Record and Struct and leaves out Tuple, whose `map` keeps each position's type. The tree does not use `Tuple.map` today. — shown: Lint gave `packages/schema/zz/tuple.ts:7:62: write Effect.forEach over the list`, while tsc accepts that line as `Effect<[number, string]>`. The advised `Effect.forEach(Tuple.make(1, 'a'), …)` on line 8 fails with TS2375: `Type 'Effect<["a" | 1, ...("a" | 1)[]], never, never>' is not assignable to type 'Effect<[number, string], never, never>'`. — verdict: confirmed: With a mapper that typechecks (a `Struct.lambda`), `Effect.all(Tuple.map(Tuple.make(1, 'a'), s), { concurrency: 1 })` compiles as `Effect<[number, string]>` (`make typecheck` clean) and is refused at tuple.ts:9 with "write Effect.forEach over the list". The advised `Effect.forEach(Tuple.make(1, 'a'), s, …)` fails with TS2375, as its result is `Effect<["a" | 1, ...("a" | 1)[]]>`. That is the ground on which Decision 6 excludes Record. With Tuple excluded the plant passed and the `Arr.map` line was still refused. A `git grep` for `Tuple\.map` over the tree's TypeScript found none, so this is a cheap correction, not a live fault. — fix: bunfig.toml:130: `[callee.object.name!=/^(Record|Struct|Tuple)$/]`. (small)

- H5 [bug] bunfig.toml:143-145 (intent, part 489 (the stricter side: every drawn form of a skipped case is refused)): More forms that leave a case out pass, beyond those L26.4's body lists. They are: `effect.skip(…)`, `live.skip(…)` and `live.only(…)` with `effect` and `live` imported from `@effect/vitest`; `test('c', { skip: true }, …)`; the option on `it.each(…)(…)`, `describe.each(…)(…)` and `describe.concurrent(…)`; `{ todo: true }`; `{ skip: true } as const`; options held in a constant; and `it.effect['skip']`. A quoted `'skip'` key also passes, but `make fmt` unquotes it and it is then refused. The tree uses none of these. — shown: In s.test.ts `bun lint` reported only lines 4 and 7. The unit run of the same file showed `↓ a`, `↓ b`, `↓ c`, `□ d`, `↓ e > f` and `↓ g`, with exit 0 and `2 passed | 5 skipped | 1 todo`. `live.only` is plant E_t_live_import, which passed the lint; I did not run it under vitest. — verdict: corrected: These forms passed the lint and vitest showed each case as skipped or todo: `effect.skip` and `live.skip` imported from @effect/vitest, `test(…, { skip: true }, …)`, the option on `it.each(…)(…)`, `{ todo: true }`, `{ skip: true } as const`, options held in a constant, `it.effect['skip']`, and a quoted `'skip'` key. `live.only` beside a failing case passed the lint and gave `1 passed | 1 skipped`. But a remainder was left knowingly: L26.4's body lists `test.skip`, `it.concurrent.skip`, `describe.concurrent.skip`, `it.todo`, `context.skip()` and the option on `it.effect.each` and `it.effect.prop` as left to review, says the tree writes none, and changed its subject for that reason. The tree imports none of `effect`, `live` or `test` from @effect/vitest. What is worth taking is the names in the two patterns already there. The proposed widening leaves `live.only` and `effect.only` passing, which the finding does not say. — fix: One edit for R1, H2 and H5 in bunfig.toml:144-145: `MemberExpression[object.name=/^(describe|effect|it|live|test)$/][property.name='skip'], CallExpression:is([callee.name=/^(describe|effect|it|live|test)$/], [callee.object.name=/^(describe|it)$/][callee.property.name!='prop']) > ObjectExpression > Property[key.name=/^(only|skip)$/]`. Run in my copy together with the H1, H3 and H4 fixes, it refused `effect.skip`, `live.skip`, `test.skip`, `test(…, { skip })` and `describe.concurrent(…, { skip | only })`, and the clean tree gave `No problems in 385 files`. Leave the rest to review, and name in the commit message those not listed yet (the option on `it.each`, `{ todo: true }`, options held in a constant or cast, a bracketed member, `live.only`). (small)

## refutedOrCorrected

- H6 [message] bunfig.toml:145-146 (Decision 4 of the Shape (`skipIf` and `runIf` stay allowed, as no clause bans them)): A conditional skip gets two answers depending on its spelling. `it.effect.skipIf(cond)(…)` passes, but `it.effect('cond', …, { skip: process.platform === 'linux' })` is refused, and so is the harmless `{ skip: false }`. The message says a case is 'never left out' and does not name the allowed form. An author is therefore pushed to a disable comment, although `skipIf` needs none. The commit does not name this asymmetry. — shown: `packages/schema/__tests__/zz/s.test.ts:7:40: a case is never left out of the run, by its own skip or by another's `only``. Plant A_t_skipcond has both spellings in one file and only the option line is reported. Plant A_t_skipfalse is reported at 3:37. — verdict: refuted: The behaviour is as described: `it.effect.skipIf(true)` passed, while `{ skip: process.platform === 'darwin' }` and `{ skip: false }` were refused at s.test.ts:23 and :24. It is not a defect of the range. Decision 4 lets `skipIf` and `runIf` pass knowingly. Question 2 (a) of the Shape and L26.4's first Decision state the cost of the option selector: "a skip that is right takes a disable with its reason". The owner took the stricter side in part 489. A selector refuses the key and does not judge its value. No rule asks the message to name `skipIf`, and a message that does would point an author at the one spelling that needs no reason. — fix: None. (small)

## missed

## unverified

- intent-rules not judged: Rule files that make review-rules lists and I did not open, so inconclusive: deploy/deploy, effect/functions, effect/layers, all of principles/ but failures and the comment-says-why block of comments, tests/backend, cases, doubles, effect, levels, verdicts, the rest of tests/checks, and ui/screens. The range adds no code to these files' subjects beyond five comments.

- intent-rules not judged: Each commit green alone (not run): lint, format, typecheck and unit tests were run at the head only.

- intent-rules not judged: make doc-lint and make link-check (inconclusive): both stopped in my copy, link-check because it holds no .git and doc-lint for a cause I did not trace.

- intent-rules not judged: make check and the e2e run: barred by the brief; the implementer's report stands unverified.

- intent-rules not judged: docs/knowledge/roadmap.md line citations into kernel/llm/llm.client.ts (:79-80, :84, :98-106), llm.client.test.ts (:103,117,154) and user-llm-usage-meter.test.ts (:209-254): this range moves those files down one line, as the implementer reported; for example the createMessage call cited at :84 now sits at :85. Not raised as a finding, since the deviation is already named.

- intent-rules not judged: The relative-path selectors, eqeqeq, sort-keys, it.only and the web zone: not planted again by me; their text is unchanged in the diff.

- hunt not judged: `make check` as a whole and the e2e run: barred by the brief, not run.

- hunt not judged: docs/knowledge/architecture.md and roadmap.md: read only in the diff and compared with my import plants; their other lines and the line numbers they cite were not checked.

- hunt not judged: A `require()` of the client: not planted.

- hunt not judged: The linter in CI's runner: not run.

## clean

- intent-rules: Intent, entries: compared by diff, every selector, property and path entry of bunfig.toml at the head is textually the one drawn in L26.2, L26.3 and L26.4 (question 2); the only drawn line absent is the L26.2 skip entry that L26.4 replaces. Nothing of L26.5 and nothing else is in the range's bunfig.toml diff.

- intent-rules: Intent, worktrees (part 494): in a copy nested under .claude/worktrees/wt the clean tree gives 'No problems in 385 files', and the entries refuse there, in application/, apps/web and kernel/llm.

- intent-rules: Intent, the five exception comments: at the places the Shape names, each with a true reason. main.ts throws before its Effect.runFork; markdownlint-cli2.mjs imports no Effect; llm.client.ts builds the client; both tests ask the client in context that LlmClient builds. An unused disable was seen reported.

- intent-rules: Effect.all over a mapped list: effect-module-for-the-shape (form), effect operations clause; plain case refused for `ids.map`. The `pipe(ids, Arr.map(…), Effect.all)` form passes, a list mapped elsewhere, which Decision 9 leaves to review. No wider than the clause.

- intent-rules: JSON.stringify in a log: effect-module-for-the-shape (strict half); plain case refused; no wider.

- intent-rules: throw: error-channel-holds-what-callers-settle (strict for a settled failure, form for a defect); plain case refused; the wider cases are in Decisions 7 and 11.

- intent-rules: try with catch: effect-module-for-the-shape (form), 'success or failure as data Result'; refused, `try … finally` passes; the wider case is in Decision 7.

- intent-rules: extends …Error: wire-error-is-a-schema-tagged-error (strict); `extends TypeError` refused, and a subclass of an own `BaseError` too, which the clause's text also refuses.

- intent-rules: enum: invariant-lives-in-the-schema (strict for the closed set); refused.

- intent-rules: this in a static: static-calls-static-by-class-name (strict half); refused in a static method and a static getter; an instance `this` of an object literal, a static field's initializer and a static arrow pass; the base-class case is in Decision 7.

- intent-rules: Overload intersection: overloads-are-call-signatures (strict); two function types refused, one signature beside a label passes.

- intent-rules: Skipped or focused case: red-test-questions-the-code-first for `skip`; `only` has no clause and Decision 8 names it; the forms L26.4 lists as refused were seen refused and `it.effect.skipIf`, `it.effect.fails`, `{ concurrent: false }` seen passing (gap: R1).

- intent-rules: Math.min and Math.max: effect-module-for-the-shape (form), which names `Num.min, not Math.min`; both refused.

- intent-rules: The Anthropic client: no clause, and Decision 8 names it; refused by `import`, `import *`, `export *`, both package paths and `Generated.make`; `AnthropicLanguageModel` with a type import of `Generated` passes; a renamed `Generated` passes, as the message and the roadmap say.

- intent-rules: Commit messages against commit-format, subject-line, scope-of-the-subject, decision-paragraph, refs-paragraph, round-id-opens-the-subject, gitmoji-and-type: none. Subjects are 34, 39 and 36 characters past the prefix and round id, bodies are wrapped at 72 characters, `:rotating_light:` goes with chore, Refs stands before the trailer.

- intent-rules: one-change-per-commit: none by reading; each commit holds its config, its exceptions and its docs, and gives a reading order.

- intent-rules: claim-only-what-was-seen: 582 unit tests passed at the head (run); fmt check and typecheck pass at the head (run); the No-go of the bun-lint lab exists (its lab.md:34); 'the tree holds neither' import() nor renamed Generated (git grep, none). The 21 against 22 count is known and corrected.

- intent-rules: difference-ends-in-rule-or-code: its Applicability at the head reads 'a gate the owner orders as a change of its own is no such end'. Each message rests on that ground by naming the owner's parts (476, 479, 489); none cites the rule by id, and none has to.

- intent-rules: comment-says-why: none on the five disables and the two notes in bunfig.toml; each says why. Decision 10 held: no overrides entry was added.

- intent-rules: check-change-seen-failing: none; the messages name a probe per ban and the neighbouring bans probed again.

- intent-rules: always.md, rules-for-rules.md, pull-requests.md, agents.md: none on this range (no rule, CLAUDE.md, PR or agent brief is in it).

- intent-rules: architecture.md, the new row: true at the head by the planted forms.

- intent-rules: roadmap.md, the rewritten item: true at the head.

- intent-rules: tooling.md, the sentences on names not being resolved and on an overrides entry: consistent with the one existing override, `sort-keys` for the tables, which touches none of these rules.

- intent-rules: No CLAUDE.md or rule line that names these rules turns false: searched by git grep for no-restricted, eslint-disable, AnthropicClient and ai-anthropic.

- hunt: Clean tree at e44513591d in my copy: `bun lint` and `bun lint --all` exit 0 (385 files), `bun fmt --check` exits 0 (420 files), and the unit project passes, 582 tests in 95 files.

- hunt: Paths: 111 planted files gave the same lint result in the plain copy and in the copy under .claude/worktrees/wt/. The only override (sort-keys off for kernel/data tables) also works there: a planted zz.table.ts passes and zz.ts beside it is refused.

- hunt: `this` in a static: an object literal's method and getter, a nested class's instance method, field and arrow field, a static block and a static field's initializer all pass. An arrow, `async`, a generator and `const self = this` inside a static method are refused.

- hunt: `this` in a static, misses: a class inside two nested `function`s passes, which is close to the 'three classes deep' miss of Decision 9. Arrows do not count, and the tree has no such place.

- hunt: `this` in a static, wider than needed: a static getter and an `accessor` field of a class built inside a static are refused. Naming the class works for the getter, and the tree has neither, so I raise no finding.

- hunt: throw, try, enum, extends Error: `try`/`finally` alone, `Data.Error`, `Schema.TaggedError<…>()(…)` and an `as const` object pass; `const enum` and `declare enum` are refused. `extends globalThis.Error`, `extends DOMException` and an aliased base pass, as text-only matching implies.

- hunt: Overloads: a signature with a label, two object types, and a constructor type beside a function type pass; a generic function type beside another is refused. Aliases and interfaces pass, as Decision 9 lists.

- hunt: Logs: `JSON.stringify` outside the log call's arguments passes, including `Effect.logInfo(…).pipe(Effect.as(JSON.stringify(x)))`. `Effect.annotateLogs`, `Effect.ignore({ message })` and `pipe(JSON.stringify(x), Effect.logInfo)` pass too; the first is listed in the Shape, and the others follow from matching text only.

- hunt: Math: `Math['max']` and `const { max } = Math` are refused, `Math.ceil` and `Math.abs` pass, and `globalThis.Math.max` and `const M = Math` pass as text-only matching implies. `Num.min`, `Num.max`, `Arr.min` and `Arr.max` exist at the pin.

- hunt: Anthropic client: a renamed import, `import *`, `import type`, `export *`, `export * as` and `const { make } = Generated` are refused. `AnthropicLanguageModel`, `AnthropicError`, `AnthropicTool` and `type Generated` pass. `import()`, `import('…')` types and a renamed `Generated` pass; the roadmap names the `import()` and the renamed `Generated`.

- hunt: Interplay: after `make fmt` on the planted files, no refused plant became accepted, except `test.only` and `it.concurrent.only`, whose `only` the fixer removes. A node: import added in llm.client.test.ts kept the disable attached to its import.

- hunt: A disable that silences nothing is reported and fails the lint: 'Unused eslint-disable directive', exit 1 through maxWarnings = 0. An `eqeqeq` disable survives `make fmt`, although that run turns the rule off.

- hunt: The names I looked up in the messages exist at the pin: Effect.try, Result.try, Result.fail, Effect.die, Schema.TaggedError, Data.TaggedError, Schema.Literals, the Formatter module, and LlmClient.layerClientFromConfig in kernel/llm/llm.client.ts.

## slips

- intent-rules: My first two git calls failed on a shell quoting mistake and were rerun through a small script in my scratch folder. I planted files and edited bunfig.toml once, only in my own copy under the scratch folder. Nothing in the repository or a worktree was changed.

- hunt: I ran `git init` and made local commits inside my own copy under the scratch folder, to diff what `make fmt` changes; nothing in the repository or any worktree was touched. One of my shell lines (`$=() {}`) was a typo with no effect on files. I ran the unit project whole once.

- second: R1 presents `describe.sequential(…, { only: true })` as a live hole, but the member does not exist at the pinned vitest 5.1.0 (TS2339, and a TypeError at run), so only its lint result was real. H5's proposed widening does not cover `live.only`, which the finding lists among its forms. My first H4 plant, a plain generic arrow given to `Tuple.map`, failed the typecheck: the mapper must be a `Struct.lambda`, and the finding holds with one.

I did not re-derive H1's count of 71 inline-type lines; my own, wider pattern gave 106 matches. Also probed with no new defect: `export *` and `import *` of @effect/ai-anthropic, `const { make } = Generated`, `Generated['make']` and `it.skip.each` are all refused.

Not run: the whole unit project, `make check` and the e2e run. All plants and config edits were made only in my copy, /private/tmp/claude-501/s/964436684703/scratchpad/l26-review/second.

Not judged: the prose of architecture.md and roadmap.md, beyond reading their diffs and the roadmap's `path:line` citations of the files that gained a comment (a deviation the implementer already named).
