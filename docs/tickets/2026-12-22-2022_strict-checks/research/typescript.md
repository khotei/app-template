# TypeScript options that refuse code: strict-checks, stage 1 research

Tree: `/Users/v/lab/app-template/.claude/worktrees/strict-checks` at `71dcb35995`.
Compiler: `"$(bunx effect-tsgo get-exe-path)" --version` → `Version 7.0.2+effect-tsgo.0.77.1`.
Option list and defaults: that binary's `--help --all`, saved at
`/private/tmp/claude-501/s/876085698372/scratchpad/tsc-help-all.txt`.
Experiments: scratch copy `/private/tmp/claude-501/s/876085698372/scratchpad/strict-checks/ts/base`
(`git archive HEAD ':!repos'`, `bun install --ignore-scripts`); script
`.../strict-checks/ts/run.sh` inserts one option after `exactOptionalPropertyTypes`, removes
`node_modules/.cache/tsc`, runs `<exe> -b --pretty false`; raw output per run in `.../strict-checks/ts/runs/`.
Baseline: 0 errors, exit 0.

## Table

"Effect" = `repos/effect/tsconfig.base.json` (Effect 4.2.1, the pin); unset there = compiler default.
Findings: total / outside tests / in tests (`__tests__`, `__e2e__`).

| Option (value tried) | Default at 7.0.2 | In `strict`? | Effect sets | Findings | Codes | Verdict |
|---|---|---|---|---|---|---|
| `noImplicitReturns: true` | false | no | unset | 1 / 1 / 0 | TS7030 | form (an unintended value returned; see A) |
| `noPropertyAccessFromIndexSignature: true` | false | no | unset | 1 / 0 / 1 | TS4111 | form |
| `noUnusedLocals: true` | false | no | **true** | 5 / 0 / 5 | TS6133 | form (dead bindings) |
| `noUnusedParameters: true` | false | no | **true** | 0 | - | no findings; probe fires TS6133 |
| `allowUnreachableCode: false` | undefined (editor suggestion only, no error) | no | unset | 0 | - | no findings; probe fires TS7027 |
| `allowUnusedLabels: false` | undefined (as above) | no | unset | 0 | - | no findings; probe fires TS7028 |
| `noUncheckedSideEffectImports: true` | **true** (already on) | no | unset | 0 (false also 0) | - | already in force |
| `forceConsistentCasingInFileNames: true` | **true** (already on) | no | unset | 0 | - | already in force |
| `isolatedModules: true` | false, but `--showConfig` shows `"isolatedModules": true` derived from `verbatimModuleSyntax` | no | unset | 0 | - | already in force |
| `strictBuiltinIteratorReturn: true` | true unless `strict` false | yes | via strict | 0 | - | already in force |
| `useUnknownInCatchVariables: true` | true unless `strict` false | yes | via strict | 0 | - | already in force |
| `erasableSyntaxOnly: true` | false | no | **true** (src); false in its `tsconfig.tests.json` | 7 / 7 / 0 | TS1294 | form / portability (parameter properties) |
| `isolatedDeclarations: true` | false | no | unset | 1626 raw; 824 own (TS9xxx): 755 / 69 | TS9013 266, TS9010 196, TS9021 191, TS9012 115, other TS90xx 56; rest is cascade (TS6305 10, TS2305 211, TS377xxx Effect diagnostics, ...) | **conflicts with Effect** (class-from-call idiom, inferred schemas and layers) |
| `skipLibCheck: false` | false (base sets true) | no | **true** | 231 / 0 in project code (all `node_modules/*.d.ts`) | TS2307 151, TS2694 27, TS2304 27, TS7016 16, ... | checks libraries, not our code; 25.7 s vs ~4 s |

Other `Type Checking` options in `--help --all`: `noImplicitAny`, `noImplicitThis`,
`strictBindCallApply`, `strictFunctionTypes`, `strictNullChecks`, `strictPropertyInitialization`
(each "`true`, unless `strict` is `false`"), `alwaysStrict` (default true), `strict` (default
**true** at 7.0.2), `deduplicatePackages`, `stableTypeOrdering` (default true, no refusal). Already on
in base: `strict`, `noFallthroughCasesInSwitch`, `noUncheckedIndexedAccess`, `noImplicitOverride`,
`exactOptionalPropertyTypes`, `verbatimModuleSyntax`. Not listed by the 7.0.2 binary (grep of
`--help --all` = 0): `noImplicitUseStrict`, `suppressImplicitAnyIndexErrors`,
`suppressExcessPropertyErrors`, `keyofStringsOnly`, `noStrictGenericChecks`,
`importsNotUsedAsValues`, `preserveValueImports`. Options that change build behaviour but refuse no
code: `noEmitOnError`, `stopBuildOnErrors`, `noErrorTruncation`. `checkJs`/`allowJs`: no JS in
any `include` (`**/*.ts`).

## Workspace overrides (question 2)

All 11 workspace `tsconfig.json` set only `rootDir`, `outDir`, `include`, `references`; none turns
an option off. One widens: `apps/web/tsconfig.json` sets `"lib": ["ESNext", "DOM"]`. None adds
`types`; base `"types": ["bun"]` applies to every workspace, `apps/web` included, whose one program
holds both browser code (`app/`, `features/`) and server code (`server/`), so browser files see Bun
and Node globals without a type error (fact of config; no finding measured).

## Samples

A. `noImplicitReturns` - `packages/aws/queue/queue-poll.ts:162` TS7030 "Not all code paths return a
value." The generator at 162 ends without return, and line 177 is
`if (Arr.isReadonlyArrayEmpty(Messages)) return yield* inFlight.release(1)`; `release` is
`Effect.Effect<number>` (`repos/effect/packages/effect/src/Semaphore.ts:179`), so `receive` yields
`number | undefined`, discarded by `Effect.forever(receive)` (line 187). No runtime harm; the return
of a value was unintended. Effect idiom check (probe in the copy): `if (n < 0) return yield* new E()`
(a failure, type `never`) and `return yield* Effect.log(...)` (void) give **no** error; only an early
`return yield*` of a non-void value followed by a fall-through does (`Effect.succeed(1)` → TS7030).
Effect's documented early-exit `return yield* new SomeError(...)` (`repos/effect/LLMS.md:78,93`)
therefore does not conflict. The tree has 81 `return yield*` lines outside `repos/`; 1 fires.

B. `noPropertyAccessFromIndexSignature` - `apps/web/__tests__/vite.config.test.ts:72` TS4111
"Property 'PATH' comes from an index signature, so it must be accessed with ['PATH']." on
`process.env.PATH ?? ''`. Form: `noUncheckedIndexedAccess` already types it `string | undefined`, and
the code handles that. No `Record`/`Schema` struct read fires (Schema structs have named keys).

C. `noUnusedLocals` - `application/core/chat/__e2e__/data/run.repository.e2e.ts:74,91,110,130,153`
TS6133 "'_db' is declared but its value is never read." on `const _db = yield* DatabaseClient`.
A leading `_` does not exempt a local. Form (dead binding; `yield* DatabaseClient` unbound would do the
same). Not an Effect idiom conflict: Effect's own code compiles with `noUnusedLocals` and
`noUnusedParameters` true.

D. `erasableSyntaxOnly` - `packages/aws/queue/queues.ts:116-118, 210-212` (`constructor(readonly
queue: K, ...)`, parameter properties) and `:290` (`private constructor(readonly classes: Q)`), TS1294
"This syntax is not allowed when 'erasableSyntaxOnly' is enabled." Form / portability: Bun runs
them; Node's type stripping would not. Effect's `src` lives under it.

E. `isolatedDeclarations` - Effect idioms refused:
- `packages/aws/queue/queue-error.ts:3` TS9021 "Extends clause can't contain an expression":
  `export class QueueError extends Data.TaggedError('QueueError')<{ ... }> {}`; also
  `packages/aws/s3/s3.client.ts:153` (`extends Context.Service<...>()(...)`) - 191 such lines.
- `packages/aws/queue/sqs-event.ts:4` TS9010 "Variable must have an explicit type annotation":
  `export const SqsEvent = Schema.Struct({...})`.
- `packages/aws/queue/message-queue.ts:85` TS9013 "Expression type can't be inferred":
  `Object.assign(Context.Service<Self, ...>()(...), ...)`.
  Declaration emit fails, so downstream projects get TS6305 and ~800 cascade errors; exit 1.

F. `skipLibCheck: false` - all 231 in `node_modules/.bun/...`: e.g. 27 x
`effect@4.2.1/.../dist/rpc/RpcServer.d.ts` TS2694 "Namespace 'globalThis' has no exported member
'Transferable'" (no DOM lib), `@alchemy.run/aws/lib/Assets.d.ts` TS2307 for
`../../../submodules/distilled/...` modules missing from the package, `mysql2/promise`, `react`.

## Wall time (cold: `node_modules/.cache/tsc` removed before each run)

| Config | Runs (s) |
|---|---|
| baseline | 4.53, 4.14, 3.98, 3.98, 3.94, 3.92, 4.62 (`/usr/bin/time -p`: real 4.62, user 16.53) |
| + `noImplicitReturns`, `noUnusedLocals`, `noUnusedParameters`, `allowUnreachableCode: false`, `allowUnusedLabels: false`, `noPropertyAccessFromIndexSignature` | 4.46, 4.01, 4.17 (7 errors = 1 + 5 + 1, additive) |
| the above + `erasableSyntaxOnly` | 3.93 (14 errors) |
| `skipLibCheck: false` alone | 25.70 |

Single-option runs took 3.4-7.5 s; the spread is noise of one machine (darwin arm64), not a
per-option cost.

## Unverified

- `isolatedDeclarations` own-code count (824) is from a run where downstream projects lacked
  declarations; the TS9xxx count there may differ from a run where every project emits.
- Whether `allowUnreachableCode`/`allowUnusedLabels` "undefined" shows as an editor suggestion was not
  observed in an editor; only that `tsc -b` reports nothing with the default (probe_base: 0 errors).
- Timings are from one machine with other sessions possibly running.
