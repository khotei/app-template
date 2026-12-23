# Strict checks

Flow: lab · Worktree: `/Users/v/lab/app-template/.claude/worktrees/strict-checks`

## Intent

Proposed by `init`, for the owner to rewrite: `make check` and the hook refuse more of the
mistakes agents made here, each check seen failing on a probe: a function that returns a value on
some paths only, an unused local or parameter, code after a call that never returns, a cast the
compiler cannot check, a dependency its workspace does not declare, `JSON` and `Schema.Number`
outside Effect's codecs, ambient time, ids, `fetch` and `process.env` outside tests in every
workspace, and Effect's bug-class diagnostics. The checks live in `tsconfig.base.json` and
`bunfig.toml`; the gates stay as they are; each finding is fixed where it is, and a cast that
stays carries its reason. The size picked may add to this list.

The owner, 2026-12-22: "Можешь изучить мой TypeScript config и oxlint и проверить, насколько
мощно можно выкрутить правила в них в соответствии с тем, чтобы ловить максимальное количество
багов, и, собственно, не противоречить, не конфликтовать с эффектом. Потому что это основная
библиотека, которой мы пользуемся. И посмотреть, какие есть oxlint правила дополнительные для
эффекта, чтобы тоже их выкрутить на максимум. Для того, чтобы AI-агента находил чаще баги,
меньше ошибался."

No-gos: no standalone Oxlint and no Oxlint preset of `@effect/tsgo`; no check that refuses a
form `repos/effect` or a project rule asks for (the off-idiom rows of Fit, `lazyEffect` among
them); no gate added or moved (the `Makefile`, the hook and CI stay); no fix of the classes no
check reaches (a false fact in a doc, a logic bug); no JS lint plugin unless the owner takes A2;
no lint category beyond `correctness`; no `isolatedDeclarations`, no `skipLibCheck: false`; no
rule edited but the clause on a disable's reason, and that on the owner's word.

## Context

The owner's words, 2026-12-22: "Можешь изучить мой TypeScript config и oxlint и проверить,
насколько мощно можно выкрутить правила в них в соответствии с тем, чтобы ловить максимальное
количество багов, и, собственно, не противоречить, не конфликтовать с эффектом. Потому что это
основная библиотека, которой мы пользуемся. И посмотреть, какие есть oxlint правила
дополнительные для эффекта, чтобы тоже их выкрутить на максимум. Для того, чтобы AI-агента
находил чаще баги, меньше ошибался." No roadmap entry holds the slug; the roadmap's `Later`
lines "From `bun-lint`" are its nearest record. "oxlint" is read as the project's lint,
`bun lint`. Each answer below was run by a `researcher` on a copy of `main` at `71dcb35995`
(Bun 1.5.0, `typescript` 7.0.2, `@effect/tsgo` 0.77.1, `effect` 4.2.1); its report, with every
command, table and sample, is the file named at its end, in `research/`.

**The idea: what each gate still leaves off.**

- `[A:ai]` TypeScript: six options that refuse code are off, and together give 7 findings, none
  a run-time bug: `noUnusedParameters`, `allowUnreachableCode: false` and
  `allowUnusedLabels: false` 0 each; `noUnusedLocals` 5 (one e2e file); `noImplicitReturns` 1
  (`packages/aws/queue/queue-poll.ts:162`); `noPropertyAccessFromIndexSignature` 1 (a test);
  `erasableSyntaxOnly` 7 (the parameter properties of `packages/aws/queue/queues.ts`). Cold
  `tsc -b` stays 4.0–4.5 s. Effect's own repository sets `noUnusedLocals`, `noUnusedParameters`
  and `erasableSyntaxOnly`. — `research/typescript.md`
- `[A:ai]` `bun lint` is Bun's native linter with the rules of oxlint 1.87: 1,048 rules, 131 on.
  Of those off, 120 that catch bugs have 0 findings (15 of them repeat a TypeScript error) and 21
  have findings, two of them near-bugs: `no-unsafe-type-assertion` 12 (`JSON.parse(…) as
  Renderer.State`, `apps/web/app/main.ts:17`) and `import/no-extraneous-dependencies` 1
  (`kernel/data/drizzle.config.ts`). `[lint]` takes `categories` and `plugins`; a JS plugin loads.
  Whole-tree lint goes from 1.3 s to 1.9 s and from 0.9 GB to 1.0 GB with every bug-catching rule
  on. — `research/bun-lint.md`
- `[A:ai]` Effect diagnostics: the service has 157; 99 pass `make typecheck` today, and 73 of
  those have 0 findings at `error` (`globalConsole`, `globalTimers`, `newPromise`,
  `extendsNativeError`, `missingEffectServiceDependency` among them). The three the earlier lab
  left off still count `missingConcurrencyOption` 46 (19 outside tests), `lazyEffect` 6,
  `unnecessaryEffectGen` 6, all form. Two small bug classes: `globalJson` 7 (2 outside tests) and
  `schemaNumber` 5 (1 outside tests). The ambient bans (`globalDate`, `cryptoRandomUUID`,
  `globalFetch`, `processEnv`) widened from three folders to every workspace add 0 findings
  outside tests and 36 in tests. A next-line directive that silences nothing fails `tsc -b`
  (TS377000); no option asks a directive for a reason. — `research/effect.md`
- `[A:ai]` Lint rules written for Effect: `@effect/oxc`, the plugin of Effect's own repository,
  is unpublished and loads in `bun lint` from source with `typescript` 6 beside it; its five rules
  hold Effect's repository conventions (`no-import-from-barrel-package` 1,408 findings,
  `no-bigint-literals` 2, three with 0). The Oxlint preset of `@effect/tsgo` names the same
  diagnostics `tsc -b` already runs and needs a standalone patched Oxlint; `bun lint` answers
  `Unknown rule`. The community `oxlint-plugin-effect` 0.32.4 loads in `bun lint`: 575 findings,
  most from rules the project's own rules contradict (`noComments` 195, `noNullish` 91,
  `noTernary` 49), a few of use (`requireForceKillAfter` 3, `requireSuppressionReason` 3). Three
  more plugins were read, not run. — `research/effect.md`

**The requirement: what agents got wrong here.**

- `[A:ai]` Of 296 fix paragraphs of reviews (291 commits, 2026-11-06 to 2026-12-22, tagged by
  reading), 162 corrected a doc or record that stated a false fact and 17 a logic bug; no
  compiler option, lint rule or diagnostic refuses either. The classes a check could refuse are
  small: Effect or house form 13, width and format 15 (7 of them a commit that left `doc-lint` or
  `link-check` red, which the hook does not run), a wrong comparator 10, a type too wide 9. The
  rules-alignment audit of 465 places adds a callback passed by name 27, `Effect.forEach` with no
  `discard` 17, `assertEquals` 46. — `research/history.md`
- `[A:ai]` Planted in a copy, these passed both gates: `as unknown as`, `['1'].map(Number.parseInt)`,
  `Arr.filter(xs, isOdd)`, `Object.keys`, `Math.min`, a one-step `Effect.gen`, a ternary on one
  member of a literal union, `Effect.forEach` with no option or with `'unbounded'`, two positional
  `string` parameters. — `research/history.md`
- `[A:ai]` The tree holds no `eslint-disable`, `@ts-ignore`, `as any`, non-null `!` or
  `@effect-diagnostics`; it holds 3 `@ts-expect-error` (tests, each with a reason), 4
  `as unknown as` and 8 other casts outside tests. Nothing refuses `as unknown as`, and nothing
  asks a lint disable or an `@effect-diagnostics` directive for a reason; an `@ts-expect-error`
  is asked for one of three characters or more by `@typescript-eslint/ban-ts-comment`, on by
  default as a warning (`bun lint --print-config`, `bun lint --explain`, run by the session on a
  copy of `main`). — `research/history.md`

**The risks.**

- `[A:ai]` 22 lint rules refuse an Effect or project idiom on the tree's own lines, so a category
  turned on whole brings them in: `new-cap` 327 (`Schema.Struct(…)`),
  `unicorn/no-array-method-this-argument` 156 (`Arr.map(rows, fn)`), `typescript/no-redeclare` 37
  (a schema and its type under one name), `no-misused-spread` 32, `consistent-return` 12
  (`return yield* new XError()`), `no-extraneous-class` 65 (a group of statics). — `research/bun-lint.md`
- `[A:ai]` `isolatedDeclarations` refuses `extends Data.TaggedError(…)` and unannotated schemas:
  824 findings. `skipLibCheck: false` finds 231 errors, all inside `node_modules`, in 25.7 s. —
  `research/typescript.md`
- `[A:ai]` Five diagnostics ask for the opposite of a project rule: `noStaticLayerOnService` 72
  (`layers-are-statics-of-their-service`), `newSchemaClass` 151 and `yieldInCallArgument` 242
  (`effect-generator-form`, `application/CLAUDE.md`), `preferSchemaTaggedError` 21
  (`wire-error-is-a-schema-tagged-error`), `deterministicKeys` 46
  (`service-key-is-unique-by-its-path`). — `research/effect.md`
- `[A:ai]` The 120 rules and 73 diagnostics with 0 findings were sorted by reading each one's
  description, not by a probe that shows it failing; a type-aware rule named in `[lint.rules]`
  also runs on the two `.misc/lint/*.mjs` files (57 findings there). — `research/bun-lint.md`

**The constraints.**

- `[A:ai]` `check-change-seen-failing` asks one probe seen failing for each ban a change adds,
  changes or can affect; `difference-ends-in-rule-or-code` forbids ending a finding by a new
  lint rule, and does not forbid a change whose own goal is a check. — `research/history.md`
- `[A:ai]` Decisions of the `bun-lint` lab this change meets: no standalone Oxlint (the owner,
  2026-12-22: "ok lets leave as it is. bun lint format typecheck"); its No-gos "no `eslint`",
  "no linter config outside `bunfig.toml`", "no guard for a part's subpath or an Effect idiom";
  folders held by rules and review (2026-12-15); `require-await`, `unbound-method` and
  `no-misused-spread` off, each for an Effect reason. — `research/history.md`
- `[A:ai]` The hook runs `bun lint --staged`, `bun fmt --staged --check` and `make typecheck`;
  `make lint` takes 1.3 s warm, `make typecheck` 4.4 s cold and 0.7 s warm. Lines that name a
  lint rule or a diagnostic and must stay true: `.claude/CLAUDE.md` (the checks that refuse
  code), `comment-says-why`, `overloads-are-call-signatures`, `read-key-order-is-stated`,
  `docs/knowledge/tooling.md`. — `research/history.md`

**Open, for the owner.**

- Whether a check may refuse a form the rules hold by review today (a callback passed by name, a
  global in place of an Effect module): the `bun-lint` lab's No-go "no guard for … an Effect
  idiom" says no.
- Whether a JS plugin for Effect is worth its cost: a dependency, a lint about three times
  slower in the one run measured (3.5 s), most of its rules turned off. → settled 2026-12-23,
  Knowledge: with the plugin.

## Fit

`init`'s sketch, by the `shaper`, revised by the audit's findings; each probe it names is in
`research/shape.md` under its `P<n>`. Kinds: **on-0** on at 0 findings; **on-fix** on after the
fixes named; **off-idiom** refuses a form a rule, a `CLAUDE.md` or `repos/effect` asks for, or
misfires on the project's form; **off-dup** a probe shows another gate refuses every shape it
refuses.

**Already there:** the gates need no change: `make lint` and `make typecheck` (`Makefile:158-167`),
the hook (`.husky/pre-commit:1-3`) and CI (`.github/workflows/ci.yml:24-32`) run whatever the two
config files refuse. TypeScript 7.0.2 holds by default `noUncheckedSideEffectImports`,
`forceConsistentCasingInFileNames`, `isolatedModules`, `strictBuiltinIteratorReturn` and
`useUnknownInCatchVariables`. The lint refuses today (P3) a statement after `return`, `throw` or
an endless loop, an unused label, an unused type parameter, a disable with no rule name, and an
unused disable of a rule that is on; it passes an unused parameter before a used one and an unused
`private` field. `tsc` refuses an `@effect-diagnostics-next-line` that silences nothing (TS377000).

**Decisions:**

- The sizes of Options, below.
- No rule is departed from: a check turned on with findings (A3, A5, A7, A9) fixes each place in
  the commit that turns it on, the end `difference-ends-in-rule-or-code` calls a change of the
  code; a check at 0 findings meets no place that breaks it.
- A rule clause to add, on the owner's word alone, the home of F2: `comment-says-why`'s
  Requirement gains "A directive that silences a check names the one check it silences and, after
  it, why the code keeps what the check refuses: `// eslint-disable-next-line no-console` →
  `// eslint-disable-next-line no-console -- the command prints to its terminal`." Declined, it
  is a `Later` item and A5's disables wait.
- A line of instructions cut, on the owner's word alone: `application/CLAUDE.md:26-28`, which
  names the ambient bans' scope, goes under A8, as each ban's message names the Effect service to
  use; `.claude/CLAUDE.md` holds 120 lines, its limit, so the line cannot move there.
- First of its kind: **F1** a class field assigned in its constructor, under A4 (b) alone
  (`packages/aws/queue/queues.ts`; searched `constructor(`: that file's three parameter-property
  constructors; precedent `repos/effect/packages/effect/src/Brand.ts:110-131`); **F2** a lint
  disable in code (searched `eslint-disable`: 0).
- No data-model row, no case of a kind never deferred, no row that returns to an earlier
  decision: the Oxlint preset of `@effect/tsgo` stays out.
- `Assumed:` lines the audit tags `open` or `against intent`: A9, A6, A5, A2, A3, A1, A7; `decided`:
  2 (A4, A8), and A10 and A11 are new since the audit, untagged.

**Cut 1, across the layers.**

- TypeScript options, `tsconfig.base.json:22-28` (neighbour `:25`): **on-fix**
  `noImplicitReturns`, 1 (`packages/aws/queue/queue-poll.ts:177`), which passes
  `return yield* new XError()`. [A3] **on-fix** `noUnusedLocals`, 5
  (`application/core/chat/__e2e__/data/run.repository.e2e.ts:74,91,110,130,153`); **on-0**
  `noUnusedParameters` and `allowUnreachableCode: false`, which refuses a statement after a call
  that returns `never` (after `process.exit()`), a shape `no-unreachable` passes (P4);
  **off-dup** `allowUnusedLabels: false`. Off, no bug class [A4]: `erasableSyntaxOnly` 7,
  `noPropertyAccessFromIndexSignature` 1. **off-idiom** `isolatedDeclarations` 824. Off:
  `skipLibCheck: false`.
- Effect diagnostics, the map at `tsconfig.base.json:42-62` (neighbour `:61`) and its overrides
  `:64-84`: **on-0** [A6] of the 69 at 0 findings (the 73, less four left out; listed by group in
  `research/shape.md`): group (a), bug classes, 7 (`globalTimers`, `newPromise`,
  `abortControllerInEffect`, …); group (b), a form a rule or `.claude/CLAUDE.md` asks for, 16
  (`effectDoNotation`, `optionMatchToFromOption`, `preferEffectRecord`, …); group (c), a form no
  rule and no bug asks for, 46 (`flatMapToMap`, `syncToSucceed`, `unnecessaryArrowBlock`, …), not
  picked. **on-fix** outside tests [A7]: `globalJson` 2 (`kernel/llm/llm.client.ts:91`,
  `apps/web/app/main.ts:17`), `schemaNumber` 1
  (`runtime/templates/aurora-database.template.ts:19`). **on-0** [A8] the ambient bans on every
  workspace's non-test files, `application/` tests staying banned. [A9], each apart:
  `missingConcurrencyOption` 46, `unnecessaryEffectGen` 6. [A11], off: `preferEffectArray` 13,
  `preferEffectString` 48, `schemaClassMissingBrand` 24. **off-idiom**: `lazyEffect` 6 (it asks a
  zero-argument service member to be an `Effect` value, where `effect-function-form` asks
  `Effect.fn`, as `llm-price-store.service.ts:74` is written), `noStaticLayerOnService`,
  `newSchemaClass`, `yieldInCallArgument`, `preferSchemaTaggedError`, `deterministicKeys`,
  `strictEffectProvide`; `unstableApiUsage` and `experimentalApiUsage` stay suggestions.
- Lint, `bunfig.toml`: **on-0** [A1] `[lint.categories] correctness = "error"` with
  `@typescript-eslint/no-misused-spread` off (32 findings) beside `unbound-method`'s `off`
  (`:24-25`): 193 rules on against 131, 74 new in a `.ts` file, no other finding (P7); 17 of the
  74 repeat a `tsc` error; its 13 `vitest/*` rules refuse a plain `it` and pass an `it.effect`
  case. **on-0** [A10] named in `[lint.rules]` (neighbour `:52`): the 59 bug-catching rules of
  `research/bun-lint.md` › 1 outside `correctness`, less six **off-dup**
  (`strict-boolean-expressions`, `import/no-deprecated`, `bun/no-env-at-module-scope`, `no-undef`,
  `import/export`, `import/named`); with them no finding beyond A5's and none in
  `.misc/lint/*.mjs` (P8), so the first sketch's override for those files is dropped. **on-fix**
  [A5] `@typescript-eslint/no-unsafe-type-assertion`, 12 lines (P6): `queues.ts:108,185,194,227,297`,
  `packages/config/config-fields.ts:43,49,62`, `packages/db/db-filter.ts:35`,
  `packages/schema/schema-row-codec.ts:86`, `apps/web/app/main.ts:17`,
  `runtime/__tests__/common/app-env.test.ts:42`; the one rule that refuses `as unknown as`.
  **on-fix** `import/no-extraneous-dependencies`, 1 (`kernel/data/drizzle.config.ts:1`;
  `drizzle-kit` joins `kernel/package.json`). [A9] `unicorn/no-array-callback-reference`, 1
  (`runtime/app.stack.ts:68`); it sees member calls alone, so `Arr.map(xs, fn)` passes.
  **off-idiom**: the 22 of `research/bun-lint.md` › 3, `class-methods-use-this`, and
  `vitest/expect-expect` with options that reach `it.effect` (12 cases whose verdict is their
  effect succeeding, P5). Plugins [A2]: ~~none~~ `oxlint-plugin-effect`, the owner's word of
  2026-12-23, its rules as `research/plugin.md` lists them.
- Instruction lines and docs: the comment at `tsconfig.base.json:30-38`, a reason above each new
  `off` in `bunfig.toml` (neighbour `:21-22`), `docs/knowledge/tooling.md:18-26` and `:580-608`;
  of the roadmap's `Later` › From `bun-lint`, the line "Effect diagnostics left off" ends with
  A9 and the `lazyEffect` row, and the line on `@effect-diagnostics-next-line` stays open.
- Probes (`check-change-seen-failing`), one a ban, one probe file a tool, deleted before the
  commit. Each ban added: 114 of the 120 lint rules have a "Reported" example and each diagnostic
  a "Preview" (P1, P2); a rule's options are read first, the probe is written in the project's
  form where the project writes the rule's subject in it, a rule blind to the Effect form stays on
  where it refuses the plain form, and a rule goes off only where its options reach the Effect
  form and misfire there. Each existing ban a change can affect: for A8, each of the 8 ambient
  bans refused in a non-test file of a newly covered workspace and in an `application/` test, and
  passed in another workspace's test; `anyUnknownInErrorContext` refused outside tests and passed
  in one; for `kernel/package.json`, an import of a package `kernel` does not declare, still
  refused.

**Cut 2, through `packages/aws/queue`** (P9).

- `queue-poll.ts:177`: `noImplicitReturns`; `return yield* inFlight.release(1)` returns a number
  `Effect.forever` drops, and the fix releases, then returns nothing, as `:155` does.
- `queues.ts:108,185,194,227,297`: `no-unsafe-type-assertion`; each cast sits under a
  `WORKAROUND(no issue)` paragraph, and under A5 gets an F2 disable.
- `queue-poll.ts:50`, `message-queue.ts:118` and 3 in tests: `missingConcurrencyOption` (A9);
  each states `{ concurrency: 1 }`, the run it already has.
- `queues.ts:116-118, 210-212, 290`: `erasableSyntaxOnly`, only under A4 (b), by F1.
- The on-0 checks change no line of this part; its tests are `it.effect` cases.

**`Assumed:` lines**, under the audit's tags.

Open:

- `[N:ai] Assumed:` **A9**, the owner's first question: three checks of form that have findings,
  each taken apart. Pick: on, each. `missingConcurrencyOption`, 46 fixes: without it an
  `Effect.forEach` runs in sequence where nobody chose it. `unnecessaryEffectGen`, 6 fixes, all
  in tests: without it a one-step generator passes. `unicorn/no-array-callback-reference`, 1 fix:
  without it a callback passed by name reads an extra argument unseen, the strict clause of
  `callback-is-a-lambda`. Against the pick: the `bun-lint` lab left the first two off as "each a
  choice of form to make before it is turned on", and its No-go "no guard for … an Effect idiom".
- `[N:ai] Assumed:` **A2** a lint plugin for Effect: (a) none; (b) `oxlint-plugin-effect` for
  `requireForceKillAfter` 3, `noUnboundedConcurrency` 2 and `requireSuppressionReason` 3, at the
  cost of a dependency, a lint about three times slower in one run and most of its rules off; (c)
  `@effect/oxc` from `repos/` with `typescript` 6 beside it. Pick ~~(a)~~ (b), the owner's
  word of 2026-12-23; the cost as measured since: about 0.5 s a run with 39 rules on, 3.54 s with
  all 73 (`research/plugin.md` › Cost).
- `[N:ai] Assumed:` **A3** a mistake both `tsc` and the lint can refuse: (a) the lint alone; (b)
  the TS option too. Pick (b) for `noUnusedParameters`, `noUnusedLocals` and
  `allowUnreachableCode: false`, each refusing a shape the lint passes (P3, P4); (a) for
  `allowUnusedLabels`.
- `[N:ai] Assumed:` **A1** how lint rules turn on: (a) the `correctness` category with
  `no-misused-spread` off, and names for the bug rules outside it; (b) every rule by name. Pick
  (a). At a Bun bump a removed or renamed name fails loudly in both forms (`Unknown rule`, exit 2;
  TS377134 for a diagnostic); a rule the bump adds to `correctness` turns on in the bump's commit,
  and a named list never gains one (the Design reviewer's run).
- `[N:ai] Assumed:` **A7** `globalJson` and `schemaNumber`: (a) outside tests, 3 fixes; (b)
  everywhere, 12 more; (c) off. Pick (a).

Against intent:

- `[N:ai] Assumed:` **A6** the diagnostics at 0 findings: (a) groups (a) and (b), 23; (b) group
  (a) alone, 7; (c) all 69. Pick (a). The audit reads group (b) as a guard for an Effect idiom,
  which the `bun-lint` No-go forbids; the owner's "ok" of 2026-12-22 to 15 such diagnostics
  (`docs/tickets/2026-12-19-1057_bun-lint/lab.md:633`) came after that No-go.
- `[N:ai] Assumed:` **A5** `no-unsafe-type-assertion` on: the pick follows the intent, its fix
  has no home rule until the clause in `Decisions:` is taken. Each cast kept gets an F2 disable,
  `apps/web/app/main.ts:17` a decode in place of its cast, each other is read before it is kept.

Decided:

- `[N:ai] Assumed:` **A4** `erasableSyntaxOnly` and `noPropertyAccessFromIndexSignature` off:
  neither catches a bug (the owner, 2026-12-22: "disable what is not helpfull").
- `[N:ai] Assumed:` **A8** the ambient bans widened: 0 findings outside tests.

New since the audit, untagged:

- `[N:ai] Assumed:` **A10** the 59 named rules: (a) on, 0 edits; (b) later. Pick (a).
- `[N:ai] Assumed:` **A11** `preferEffectArray`, `preferEffectString`, `schemaClassMissingBrand`:
  (a) off; (b) on, 85 edits. Pick (a): a form `effect-module-for-the-shape` leaves to review, or
  one no rule asks for.

## Options

From the audit's Design report and the `shaper`. "Edits" are places of code changed; the probe
counts are estimates. Diagnostic group (a) starts in minimal: it costs no edit, and each of its
seven refuses a fault a run shows (a timer or a `new Promise` that escapes interruption and the
test clock, an unseeded random, a log line the logger never sees).

**Minimal, the bug classes:** A3 (b), A5, A7 (a), A8, the `correctness` category, group (a),
`drizzle-kit` in `kernel/package.json`. 22 code edits (1 + 5 + 12 + 3 + 1), about 107 probes.
Trade-off: every form check waits; a Bun bump can turn a new `correctness` rule on. Risk: agents
learn to write the disable, which the clause on its reason answers. Leaves to `Later`: A9, A10,
A11, groups (b) and (c), A2.

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | `tsc` refuses an implicit return, an unused local or parameter and code after a call that never returns · visible: `make check` green, each probe in the step's report | minimal | build | todo |
| L2 | The lint refuses its `correctness` category, an unchecked cast (each one kept carries its reason) and an undeclared dependency · visible: `make check` | minimal | build | todo |
| L3 | Effect's bug-class diagnostics, `JSON` and `Schema.Number` outside tests, ambient globals in every workspace · visible: `make check` | minimal | build | todo |
| L<last> | Later: the items of the open list the owner picks | hard | build | todo |

**Medium:** minimal, plus A10, group (b) and A9. 75 code edits (22 + 46 + 6 + 1), about 185
probes. Trade-off: group (b) and A9 are checks over forms review holds today, and need the
owner's reading of the No-go. Risk: a `{ concurrency: 1 }` written by hand where a parallel run
was meant. Leaves to `Later`: group (c), A11, A2. Its Map: L1 to L3 as above, then:

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L4 | The 59 named bug rules and diagnostic group (b) are on, 0 edits · visible: `make check` | minimal | build | todo |
| L5 | An `Effect.forEach` or `Effect.all` with no concurrency option, a one-step generator and a callback passed by name are refused, 53 edits · visible: `make check` | minimal | build | todo |

**Full:** medium, plus group (c), A11 and A4 (b). 168 code edits (75 + 85 + 8), about 236 probes;
`lazyEffect` stays off in every size. Trade-off: 46 diagnostics that rewrite combinators no rule
names. Risk: checks that enforce forms no rule states; `schemaClassMissingBrand` puts a brand on
24 classes. Leaves to `Later`: A2. Its Map: L1 to L5, then:

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L6 | Group (c), `preferEffectArray`, `preferEffectString`, `schemaClassMissingBrand` and `erasableSyntaxOnly` are on, 93 edits · visible: `make check` | minimal | build | todo |

Each step stays under about 400 changed lines, L5 and L6 being one-line edits for the most part,
and each step that changes a check carries its probes.

## Map

The full size and the plugin, on the owner's words of 2026-12-23. No step is opened: the owner runs them in a
separate session, and each opens as `step` does, its Shape shown before its code.

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | `tsc` refuses an implicit return, an unused local or parameter and code after a call that never returns · visible: `make check` green, each probe in the step's report | minimal | build | todo |
| L2 | The lint refuses its `correctness` category, an unchecked cast (each one kept carries its reason, each put to the owner with its diff) and an undeclared dependency · visible: `make check` | minimal | build | todo |
| L3 | Effect's bug-class diagnostics, `JSON` and `Schema.Number` outside tests, ambient globals in every workspace · visible: `make check` | minimal | build | todo |
| L4 | The 59 named bug rules and diagnostic group (b) are on, 0 edits · visible: `make check` | minimal | build | todo |
| L5 | An `Effect.forEach` or `Effect.all` with no concurrency option, a one-step generator and a callback passed by name are refused, 53 edits · visible: `make check` | minimal | build | todo |
| L6 | Group (c), `preferEffectArray`, `preferEffectString`, `schemaClassMissingBrand`, `erasableSyntaxOnly` and `noPropertyAccessFromIndexSignature` are on, 93 edits · visible: `make check` | minimal | build | todo |
| L7 | `bun lint` loads `oxlint-plugin-effect` 0.32.4, a root devDependency of the `tools` catalog, and refuses its 25 rules at 0 findings; `vitest/no-restricted-vi-methods` refuses `vi.fn` and `vi.mock`; 0 edits · visible: `make check` green, `bun lint --doctor` lists the plugin's rules, each rule's probe in the step's report | minimal | build | todo |
| L8 | The plugin's 10 rules with findings are on, and `asyncFunction` and `nodeBuiltinImport` of `@effect/tsgo` in place of the plugin's two; about 21 places in 14 files · visible: `make check` | minimal | build | todo |
| L9 | Later: the items of the open list the owner picks | hard | build | todo |

## Knowledge

- `[D]` 2026-12-23, the size: full. The owner, shown the three sizes: "1. Размер. full", and
  "Changes should be max size utils quality is remain good." It takes A4 (b), A6 (c) and A11 (b)
  over Fit's picks; `lazyEffect` and the other off-idiom rows stay off, as in every size. Read by
  the session, not said by the owner: "max size" means every check that can go on without
  refusing a form Effect or a project rule asks for, so a step's `shaper` leans to on where no
  such form is refused.
- `[N:ai]` 2026-12-23, the full size holds group (b), A9 and group (c), checks over forms review
  holds today. The `bun-lint` lab's No-go "no guard for … an Effect idiom" refused such checks,
  and Context's open question on it got no answer of its own. Read by the session, not said by
  the owner: the pick of full, shown with the Medium size's trade-off line that names that
  No-go, lifts it for the checks the Map names.
- `[D]` 2026-12-23, the twelve casts `no-unsafe-type-assertion` reports (A5) are settled in the
  step that turns the rule on, each put to the owner with its diff. The owner: "ok lets fix in
  dureing implementation, just ask me and show diffs." Shown before that answer: two of the twelve
  cast a `JSON.parse` result (`apps/web/app/main.ts:17`,
  `runtime/__tests__/common/app-env.test.ts:42`), ten restate a type `tsc` cannot compute for an
  open generic.
- `[D]` 2026-12-23, "others ok", on the questions as they were asked. "Добавляю?": the clause on
  a directive's reason joins `comment-says-why`, in the step that writes the first disable (L2).
  "Убираю?": `application/CLAUDE.md:26-28` is cut in the step that widens the ambient bans (L3).
  ~~"Оставляю без плагина?": no JS lint plugin for Effect (A2 (a)).~~ → 2026-12-23 below. On how
  the steps run: each step's Shape is shown before its code, and nothing is asked inside a step
  but the casts above and, by the `[D]` below, a plugin rule that opposes a project rule.
- `[D]` 2026-12-23, the lab is stored and run later. The owner: "But for now store it as roand
  map and ticket. merge into main. I'll run it in separate." The ticket and its roadmap entry
  land on `main` by a PR before any step; the steps then land by a later PR of the lab's branch.
- `[A:ai]` 2026-12-23, to the owner's "oxlint-plugin-effect we should install oxling and could
  not use raw bun?": no Oxlint is needed. On a copy of `main` with no `oxlint` package in
  `node_modules`, `[lint] plugins = [{ name = "effect", specifier =
  "<path>/oxlint-plugin-effect/dist/plugin.js" }]` loaded the plugin at 0.32.4 and
  `bun lint --rule 'effect/noTryCatch: error'` refused a `try` inside `Effect.gen`; its one
  dependency is `@oxlint/plugins`, a library for plugin authors. Not run: the plugin named by its
  package in place of a path. The owner: "OK".
- `[D]` 2026-12-23, with the plugin (A2 (b)). The owner, told that "others ok" had taken "no JS
  plugin" in the answer that asks for the largest size: "with plugin"; asked "do you mean effect
  js plugin? or waht", and answered that it is `oxlint-plugin-effect`, a community package that
  `bun lint` loads by `[lint] plugins`, the owner went on to its rules, below. The Map gains L7
  and L8; `research/plugin.md` holds each of its 73 rules with its verdict, probe and review.
- `[D]` 2026-12-23, a plugin rule that opposes a project rule is not turned off unseen. The
  owner: "about conflic with project rules show me when will implement, maybe we do something
  wrong and need fix it." In the step that brings the plugin, each such rule is put to the owner
  with the project rule's text beside it, and ends as `difference-ends-in-rule-or-code` says: the
  plugin's rule off, or the project's rule changed. Seven today: `noComments`, `noNullish`,
  `noTernary`, `noPositionalLogArguments`, `noTestGlobals`, `noUnknownParameters`,
  `noKnownValueWidening`.
- `[A:ai]` 2026-12-23, to the owner's "how effect rules could conflic with effect?": the plugin
  is no part of Effect, and some of its rules hold its author's style (`noComments` refuses every
  comment, `noTernary` a ternary, `noNullish` a `null`). No run has shown a rule of it refusing a
  form Effect's own code asks for; the seven above oppose rules of the project, not Effect.
- `[N:ai]` 2026-12-23, what the redraw's reviews changed in the `shaper`'s draft, each by a
  second agent's run: `noNestedEffectGen` and `noSilentCatchAll` repeat diagnostics the Map has
  on; `asyncFunction` and `nodeBuiltinImport` of `@effect/tsgo` refuse what the plugin's
  `noAsyncFunction` and `noNodeBuiltinImport` refuse, with no third-party code;
  `vitest/no-restricted-vi-methods` of `bun lint` sees the `vi` of `@effect/vitest`, which the
  plugin's `noModuleMocks` does not. `requireSuppressionReason` refuses every directive with no
  ` -- ` reason, an `@effect-diagnostics` one too, so each directive L1 to L6 write carries one.

## Later

- ~~The plugin under "max size": the owner's "others ok" took "no JS lint plugin" in the
  answer that asks for the largest size that keeps quality, given after the answer that
  `oxlint-plugin-effect` runs in `bun lint` with no Oxlint. Whether its three bug rules
  (`requireForceKillAfter`, `noUnboundedConcurrency`, `requireSuppressionReason`) are wanted is
  asked once, with L2's Shape — A2, L2 — open~~ dropped: the owner's "with plugin", 2026-12-23
- Six rules of the plugin wait for the owner, each put with L7's or L8's Shape and its cost
  (`research/plugin.md`, the rows `open`): `noFixedWaitInTests` (on with one directive at
  `chat-replier.service.test.ts:140`, or off); `noUnknownReturns` and `noUnsafeDictionaryType`
  (on with the rows of two tables typed in full, or off); `noInlineProvide` outside tests (4
  places); `maxCognitiveComplexity` and `maxHalsteadDifficulty` (0 findings). Also the
  `.misc/**` override against 8 edits of the repository's own scripts (A15) — L7, L8 — open
- The plugin's code runs unsandboxed in the pre-commit hook and in CI; it has one maintainer and
  49 releases in seven months, and no bot bumps dependencies here, so each bump is read by hand
  as 0.32.4 was (`research/plugin.md` › Supply chain). It runs on the project's `effect`, so an
  Effect bump can break `bun lint` — `package.json`, L7 — open
- Not run: the 21 edits of L8; `bun add` in the real repository with its five workspaces and
  lockfile; whether `bun lint` honours `eslint-disable-next-line effect/<rule> -- <reason>`;
  `spyOn` and `doMock` in the list of `vitest/no-restricted-vi-methods`; the plugins
  `@enfect/oxlint` and `@opsydyn/oxlint-effect`, read and never run — L7, L8 — open
- Rule clauses the plugin's rules would also refuse, added to the line below on such clauses:
  `callback-is-a-lambda` (`noPointFreeLog`); `effect-module-for-the-shape` (`noArrayFilterMap`,
  `noReduceAccumulatorCopy`, `noRuntimeTypeof`, `noLocaleCompare`, `preferMatchTagsExhaustive`);
  `effect-function-form` (`requireNamedEffectFn`); `effect-generator-form`
  (`noSequentialEffectAll`); `case-owns-its-environment` (`noRepoTempDirectory`,
  `noSharedTestHome`); `effect-test-is-an-effect` (`noEffectRunInTests`,
  `noPromiseChainsInTests`) — L7, L8 — open
- ~~A lint disable names its rule and why, if the owner declines the clause of `Decisions:`; today
  `read-key-order-is-stated` asks it for `sort-keys` alone — `.claude/rules/principles/comments.md`,
  L2 — open~~ dropped: the owner took the clause, 2026-12-23
- An F2 disable's reason names the `WORKAROUND` paragraph above its cast instead of repeating it
  (the audit's Design pass, speculative) — `packages/aws/queue/queues.ts:103,179,188,224,294`, L2
  — open
- Rule clauses a new check would also refuse; no cut is proposed, each stays as written until the
  owner asks: `effect-module-for-the-shape` (never `JSON.stringify` for a log's text: `globalJson`;
  `Struct.keys`, not `Object.keys`: `preferEffectRecord`; `Effect.forEach`, never `Effect.all`
  over a mapped list: `allOfMapToForEach`, `forLoopPushToForEach`; `Effect.fromOption`,
  `catchTag`, `catchReason`: `optionMatchToFromOption`, `catchIfTagToCatchTag`,
  `catchAllTagDispatchToCatchTag`, `catchConditionalRefailToCatchIf`, `catchTagToCatchReason`);
  `effect-generator-form` (never `Effect.Do`, a failure raised as `return yield* new …`:
  `effectDoNotation`, `unnecessaryFailYieldableError`); `effect-function-form` (an arrow whose
  body is `Effect.gen`: `effectFnOpportunity`); `callback-is-a-lambda`
  (`unicorn/no-array-callback-reference`, member calls alone); `invariant-lives-in-the-schema`
  (`schemaUnionOfLiterals`, `instanceOfSchema`); `absence-spelled-by-its-kind`
  (`no-unsafe-type-assertion`); `log-recover-annotate-apart` (`catchRefailToTapError`); the
  `.claude/CLAUDE.md` line on Effect's forms (`serviceNotAsClass`, `extendsNativeError`) — A5, A6,
  A7, A9 — open
- The `no-unsafe-type-assertion` count: the `shaper`'s run gives 12 lines with one finding each
  (P6), the Design reviewer's 10 lines with `apps/web/app/main.ts:17` twice; not reconciled — L2
  — open
- Not shown by a run: whether an override of `@effect/tsgo` exempts other workspaces' tests while
  `application/` tests stay banned (A8); whether the 17 `correctness` rules that repeat a `tsc`
  error report a mistake twice; `missingEffectServiceDependency` may refuse nothing under Effect
  4 — L2, L3 — open
