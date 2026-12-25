**Answer.** The compiler is already close to its strict limit. Four changes are worth making: one lint rule that closes a real import hole, `noImplicitReturns` (1 place), a check of `.env.example` (it misses `APP_MODE` today), and type-checking `vitest.config.ts`, which no project covers. `noPropertyAccessFromIndexSignature` (1 place) is a cheap extra. The other flags repeat lint, fight the Effect class form, or only judge other people's `.d.ts` files.

Everything ran in my own copy of dc94660669, `/private/tmp/claude-501/s/964436684703/scratchpad/lint-strict/compiler`, with scripts and raw outputs in `/private/tmp/claude-501/s/964436684703/scratchpad/lint-strict/compiler-out`. The worktree was only read.

## State today

- **Compiler:** TypeScript `7.0.2+effect-tsgo.0.77.1`. The flag list is from its own `--help --all`, checked against the package's `schema.json`; the 10 names only the schema has are old ones such as `charset` and `out`.
- **Baseline:** a forced `tsc -b` over all 11 projects gives 0 errors, in 5.1 s and 4.2 s. An error in one project does not hide the next: I planted one in `packages`, `application` and `scripts`, and all three were reported.
- **Set in `tsconfig.base.json`:** `strict`, `noFallthroughCasesInSwitch`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, `skipLibCheck`. No workspace weakens any of them; `apps/web` only adds `DOM` to `lib`.
- **On without being written:** `isolatedModules` (`--showConfig` shows it as true). By the compiler's own defaults: `noUncheckedSideEffectImports`, `forceConsistentCasingInFileNames`, `useUnknownInCatchVariables`, `strictBuiltinIteratorReturn`, `strictPropertyInitialization` and the rest of the `strict` family. Writing them out changes nothing.

**Run time.** Other agents loaded the machine (load average 25 to 84), so times are noisy. Five interleaved pairs of runs, base against eight extra options together, ranged 7.2–16.4 s against 5.4–13.6 s: no visible cost. In the quiet early runs, each single flag took 4.2–4.6 s.

## Group 1. Turn on: each closes a gap I saw open

| Candidate | Refuses | Findings today | Fix | Recommendation |
|---|---|---|---|---|
| `import/no-extraneous-dependencies` (bun lint, off by default) with `devDependencies` limited to test globs | source importing a package its workspace does not declare, or declares for tests only | 1: `kernel/data/drizzle.config.ts:1` | by hand: a lint override for that file, as `drizzle-kit` is a root dependency on purpose (`Makefile`, comment above `migration`) | on with the code brought to it |
| `noImplicitReturns` | a function that returns a value on one path and falls off the end on another | 1: `packages/aws/queue/queue-poll.ts:162` | by hand, 3 lines | on with the code brought to it |
| `.env.example` against the declared settings (a unit test, no new tool) | a setting declared in code and missing from the file | 1: `APP_MODE`, `kernel/config/config-stage.ts:31` | by hand, one commented line | on with the code brought to it |
| `vitest.config.ts` in a type-checked project | a type error in the test configuration | 0 | none | on as it is |

- **The import hole is real.** I planted `import { vi } from 'vitest'` and `import { it } from '@effect/vitest'` in `application/zz.ts`. `make typecheck`'s compiler exited 0 and `bun lint` exited 0. With the rule on, both lines were refused. The isolated linker misses them because the root's devDependencies are visible to every workspace, and a workspace's own devDependencies are visible to its source.
  - Leave `includeInternal` off: it reported the `#…` aliases and our own workspaces, at least 14 places.
  - `includeTypes` adds one place, `runtime/__tests__/testing/e2e/e2e.test-setup.ts:1`.
  - Lint took 2.9–5.2 s without the rule and 3.7–4.7 s with it, under load.
- **`noImplicitReturns` does not fight the chat's early return.** `if (Option.isNone(limit)) return` followed by more steps passes (`application/core/chat/services/run-limiter.ts:31`), and so does `return yield* <failure>`. It refused `if (n > 1) return 'big'` with nothing after it, inside an Effect generator too. Neither gate reports that today. The lint twin, `@typescript-eslint/consistent-return`, is worse: it also refuses the early-return form at `scripts/scripts-confirm.ts:36` and `:39`.

```diff
// packages/aws/queue/queue-poll.ts, inside `receive`
- if (Arr.isReadonlyArrayEmpty(Messages)) return yield* inFlight.release(1)
+ if (Arr.isReadonlyArrayEmpty(Messages)) {
+   yield* inFlight.release(1)
+   return
+ }
```

With this fix and the `PATH` fix from group 2, the forced typecheck passed with six flags on (`noImplicitReturns`, `noPropertyAccessFromIndexSignature` and the four from group 3). Lint was clean, and the `packages/aws` unit tests passed (27).

- **`.env.example`.** The project's CLAUDE.md says it lists every variable the code reads and that nothing checks it. `AppEnv` and `AlchemyStage` declare 15 names, and `APP_MODE` is missing.
  - The roadmap (`docs/knowledge/roadmap.md:1119`) postponed this check until every setting is declared. The new reason: the declared part can be compared now, and it already finds a miss.
  - Such a test does not see seven settings read outside those schemas (`LOG_LEVEL` and the six limit and budget keys); all seven are listed today. A text search over the code covers more but is fragile: mine missed `APP_MODE` and the three `…_ENABLED` keys.
  - By hand I also found `WORKER_QUEUE` (`runtime/apps/workers.app.ts:38`) and `INSPECT_PORT` (`apps/api/package.json:14`) unlisted. The stack and `make` set those two.
- **`vitest.config.ts`** is the only tracked `.ts` file outside `repos/` that no project includes. Checked alone with the base flags, it has 0 errors. I did not try its final place in the `tsc -b` setup.

## Group 2. Your choice: small gain, small cost

| Candidate | Refuses | Findings | Recommendation |
|---|---|---|---|
| `noPropertyAccessFromIndexSignature` | `env.PATH` where the type only says "any string key"; asks for `env['PATH']` | 1: `apps/web/__tests__/vite.config.test.ts:70` | on with the code brought to it; it makes an undeclared key visible |
| `types: []` for `apps/web` | `Bun.file(…)` in code that runs in the browser | 0 in the source, 4 in one test (`apps/web/__tests__/vite.config.test.ts:24`, `:25`, `:36`) | on in that folder only, if you accept a second tsconfig for its tests |
| `erasableSyntaxOnly` | `enum`, `namespace`, `constructor(readonly x: T)` | 7, all in `packages/aws/queue/queues.ts` (`:117`, `:201`, `:288`) | leave off |

- **`types: []`:** `Bun.file('x')` planted in `apps/web` passes the typecheck today and is refused with the option. In `application` the option does nothing, because a dependency brings Bun's types back. `apps/rest-api` could take it with 0 findings.
- **`erasableSyntaxOnly`:** Effect's own repository has it on. Our tree has no `enum` or `namespace`, so today it would only make two or three constructors longer.

## Group 3. Leave off

| Candidate | Findings | Why |
|---|---|---|
| `noUnusedLocals`, `noUnusedParameters` | 0 | lint's `no-unused-vars` and `no-unused-private-class-members` already report these; on my planted file the compiler added only an unused TypeScript `private` field |
| `allowUnreachableCode: false`, `allowUnusedLabels: false` | 0 | lint's `no-unreachable` and `no-unused-labels` caught both planted cases |
| `isolatedDeclarations` | 883 in 11 workspaces | refuses the chat's own form: `extends Context.Service…` (`application/core/chat/controllers/user-chat-controller.ts:41`), `static readonly layer = …` (`:173`), schema constants (`application/core/chat/domain/chat-context/chat-context.model.ts:9`) |
| `skipLibCheck: false` | 231, none in our code | errors inside `@alchemy.run/aws` (125), `@alchemy.run/sql` (32), `effect` (27), `drizzle-orm` (27) and others; the run took 45 s |
| `checkJs` for `.misc/lint/*.mjs` | 30 | mostly missing parameter types in two repo scripts, not the template's code |
| `allowSyntheticDefaultImports: false`, `esModuleInterop: false` | cannot be set | TypeScript 7 rejects the values (TS5108) |

## Group 4. The project's structure

**Workspace dependency without a `references` entry: leave off.** A 25-line script (0.03 s) finds 0 differences both ways across 11 workspaces, so a check is easy. I found no harm to prevent, though. With the references of `apps/rest-api`, `application`, `kernel` or `apps/web` emptied, the forced typecheck still passed. With `rest-api`'s emptied, a break planted in `application` was still reported. `docs/knowledge/tooling.md:534` says the same.

**Unused files, exports and dependencies.** The project has no tool for this: no `knip`, `depcheck` or `ts-prune` in the lockfile or tracked files. Bun's own `import/no-unused-modules` reports 0 only because it is inert here: its help says `unusedExports` needs an ESLint 8 config file and searches `.js` files unless told otherwise. A rule does ask for this, `principles/simplicity.md` ("dead code removed"), and only review holds it.

I measured with an approximate script that matches names, not types:

- 21 exported names used only in their own file, for example `application/core/chat/domain/run/run-pickup.ts:15`, `kernel/data/chat/run.table.ts:43`, `packages/aws/queue/message-queue.ts:28`.
- 18 more only re-exported by an index file, mostly types a public signature names.
- 1 used nowhere, `prerender` in `apps/web/server/main.ts:22`, probably read by the web framework.
- **Six declared dependencies look removable.** With all six unlinked, the forced typecheck and all 598 unit tests passed; e2e was not run:
  - `@effect-aws/client-sqs` in `application`, `apps/api` and `apps/e2e`
  - `@effect/sql-pg` in `apps/e2e`
  - `@effect/vitest` in `apps/workers`
  - `@app-template/application` in `runtime`
- Not safe to call unused: `pg`, `@alchemy.run/sql` and `@alchemy.run/frontend-frameworks` in `runtime`. Nothing imports them, but `pg` and `frontend-frameworks` are peer dependencies of `@alchemy.run/aws`.

| Option | Gain | Cost |
|---|---|---|
| Remove the six dependencies once, no tool | the finding is used now | nothing stops the next one |
| Add `knip` as a gate | would cover files, exports and dependencies | a new dependency, its own config, and exceptions for index files, Alchemy entries and peer dependencies; its behaviour here is unverified |
| Leave to review | nothing to maintain | the 21 and the six got past review |

I recommend the first option, and `knip` only as a separate trial.

## Before you decide

The rule `difference-ends-in-rule-or-code` says a difference never ends in a new lint rule or check script. Your order to tighten the gates overrides it for this change (`two-rules-pull-apart`, step 1), but the commit has to name that line and what it costs.

## Not run or unverified

- No e2e, app start or deploy, so the six removals and the `queue-poll.ts` fix are shown only by typecheck and unit tests.
- `knip` was not installed or run.
- `apps/web` with a second tsconfig, `vitest.config.ts` inside `tsc -b`, and the lint override for `drizzle.config.ts` were not built.
- Exact run-time costs, because of the load.
