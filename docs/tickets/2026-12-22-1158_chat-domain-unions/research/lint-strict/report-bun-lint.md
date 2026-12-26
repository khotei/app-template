**Answer:** four groups can go on for 21 findings in 15 files, with no measurable run time. The strongest is folder zones. I planted 16 imports your CLAUDE.md files or rules forbid; `make typecheck` exited 0 and today's `bun lint` reported none of them. One native rule refuses all 16 and finds 0 in the present code.

All counts come from a copy of dc94660669 (`git archive`, `bun install --frozen-lockfile`). Rule names, options and categories come from Bun 1.5.0's own docs in `bun-types@1.5.0/docs/lint` and from `bun lint --rules`. "Seen failing" means I planted a break and the rule refused it.

## State today

| What | State |
|---|---|
| Rules shipped | 1,048 by `bun lint --rules`; 97 on by default (40 errors, 57 warnings) |
| Plugins | eslint 218, unicorn 138, typescript 137, react 135, vitest 73, bun:test 65, jest 60, import 46, jsx-a11y 36, bun 29, oxc 27, nextjs 21, markdown 21, promise 16, node (`n/`) 12-15, json 6, react-perf 4, prettier 1 |
| Named in `bunfig.toml` | 20: 18 on, 2 off (`require-await`, `unbound-method`) |
| Type-aware | 62 exist. `typeAware = true` turns on 23, of which you switch those 2 off; 39 more must be named |
| Categories | none on. About 240 rules sit in no category, all of `bun/*` among them, so they only come on by name |
| Files | 387 of 388 tracked JS/TS files linted. The one left out is the generated `apps/web/shared/api.generated.ts` |
| Overrides | one: `sort-keys` off in `kernel/data/**/*.table.ts` |
| Time | 1.7-1.9 s and about 1 GB for the whole tree |

**No folder is missing from the gate.** `scripts/`, `runtime/`, tests, both `.misc/lint/*.mjs`, the config files and the web are all in.

**Two gaps in what is on today:**
- **Vitest rules do not see `it.effect`.** In a planted file they reported `it(...)` and passed the same break under `it.effect(...)`. By grep the tree has 404 `it.effect`/`it.live` lines against 117 plain `it` lines. So `it.effect.only` passes the lint today. Vitest's own `allowOnly: !isCI` refuses it in CI, not locally.
- **`import/no-cycle` ignores `import type`**, with no option to change it, while `dependencies-point-one-way` bans type-only cycles too. I turned type imports into value imports in a copy: 0 cycles today, and a planted one was found.

**Every category, run whole:**

| Category | Findings | Mostly |
|---|---|---|
| correctness | 101 | 94 `no-misused-spread` |
| suspicious | 169 | 68 `no-extraneous-class`, 35 `no-shadow` |
| pedantic | 1,251 | 972 `prefer-readonly-parameter-types` |
| perf | 1 | |
| style | 6,769 | |
| restriction | 1,931 | |
| nursery | 0 | |

I recommend naming rules, not switching on categories. `check-change-seen-failing` (strict) asks for a probe per ban added. `correctness` and `suspicious` together would add about 100 rules, and each Bun upgrade could add more.

## Two things to weigh first

1. **Groups 1 and 2 reopen earlier decisions:** folders held by rules and review (2026-12-15), and the GritQL plugins not ported (`bun-lint`). The new reasons are your order to tighten, the 16 imports that pass every gate I ran, and the cost: native rules, no plugin, no added time.
2. **`difference-ends-in-rule-or-code` says no difference ends in a new lint rule.** An order from you is not such an end, but the text reads against this work, so that rule may need a line. It also bars counting a unit's lines, which rules out `max-lines`, `max-lines-per-function` and `max-statements`.

## Group 1: folder zones (recommended: on, 0 findings)

`import/no-restricted-paths` is already on for the web. I added 23 zones to it: 15 seen failing, 8 not yet probed.

| Zones | Holds |
|---|---|
| `domain/`, `infra/`, `services/`, `use-cases/` import only what is below them; `drizzle-orm` only in `infra/data/` | `dependencies-point-one-way` (strict), `application/CLAUDE.md` |
| generic imports no supporting or core module; supporting imports no core | `depend-toward-stability` (strict) |
| outside a module, only its entry files | `module-publishes-a-small-surface` (strict) |
| `kernel/`, `packages/`, `apps/api` and `apps/rest-api` order | their `CLAUDE.md` files |
| production imports no test support | `test-support-stays-in-tests` (strict) |

```ts
// application/core/chat/domain/chat/x.ts   passes every gate I ran today
import { DatabaseClient } from '@app-template/kernel/data'
import { UserId } from '#user/domain/user/user.util'
```

Cost: about 25 config lines. A moved folder leaves its zone without a warning, and a new module needs its own line.

## Group 2: your written forms as selectors (recommended: on, 6 findings)

One `no-restricted-syntax` list, plus three small rules. None of it refuses the chat's production code.

| Refuses | Rule it holds | Findings |
|---|---|---|
| `it.effect.only`, `.skip` and the like | the gap above | 0 |
| `this` in a static method or generator | `static-calls-static-by-class-name` (strict) | 0 |
| an intersection of function types | `overloads-are-call-signatures` (strict) | 0 |
| `{ note: undefined }` | `absence-spelled-by-its-kind` (strict) | 0 |
| `JSON.stringify` inside a log call | `effect-module-for-the-shape` (strict) | 0 |
| `enum` | `invariant-lives-in-the-schema` (strict) | 0 |
| `switch`, `Match.orElse`, `matchOrElse` | `choice-over-a-closed-set-is-total` (strict) | 1: `kernel/data/data-where.ts:68`, over open data, so a reasoned disable |
| a ternary on `_tag`, `status`, `kind`, `stage` | the same | 3, all test code: `chat-assistant.llm.test.ts:31`, `llm.client.test.ts:45`, `anthropic.test-fake.ts:55` |
| `throw`, `try`, `extends Error` | `error-channel-holds-what-callers-settle` | 2: `apps/web/app/main.ts:11`, `.misc/lint/markdownlint-cli2.mjs:28` |
| `Effect.Do`; `Effect.all` over a mapped list | `effect-generator-form`, `effect-module-for-the-shape` (form) | 0 |
| `== undefined`, `== void 0` | closes the first open item of "From bun-lint" | 0 |
| `Math.min/max`, `Object.keys/entries/values/fromEntries` (`no-restricted-properties`) | `effect-module-for-the-shape` (form) | 0 |
| a disable or `@effect-diagnostics` comment with no `-- reason`; `WORKAROUND` without its reference; `TODO`, `FIXME` (`bun/no-restricted-text`) | `read-key-order-is-stated`, `comment-says-why`; closes the third open item | 0 |
| `AnthropicClient` or `Brand` imported by name (`no-restricted-imports`) | the roadmap's unmetered-client item; `invariant-lives-in-the-schema` | 3 for `AnthropicClient`: its home `kernel/llm/llm.client.ts:1` and 2 tests |

Cost: a folder override replaces the whole list, so exceptions should be inline disables with a reason. One disable silences every selector on its line. No automatic fix.

## Group 3: casts and bug finders (recommended: on, 15 findings)

| Rule | Findings | What to do |
|---|---|---|
| `@typescript-eslint/no-unsafe-type-assertion` | 11 | Caught both `raw as UserId` and `x as string` over `undefined`, which two strict clauses ban. 3 are `JSON.parse` casts a schema decode could replace; 8 are generic plumbing in `packages/`, each needing a reasoned disable |
| `@typescript-eslint/no-deprecated` | 1 | `apps/web/__tests__/vite.config.test.ts:111`. Useful with beta and rc libraries |
| `no-console`, `no-nested-ternary`, `@typescript-eslint/require-array-sort-compare` | 1 each | all in `.misc/lint/*.mjs` |
| `no-unnecessary-condition`, `prefer-nullish-coalescing`, `prefer-optional-chain`, `no-unnecessary-type-conversion`, `no-unnecessary-template-expression` (all `@typescript-eslint/`) | 0 | on as they are |
| `unicorn/no-array-callback-reference`, `oxc/missing-throw`, `oxc/const-comparisons`, `bun/no-negative-repeat-count`, `bun/no-env-at-module-scope`, `n/no-process-exit`, `no-param-reassign` with `props` | 0 | on as they are |

`no-array-callback-reference` holds the strict half of `callback-is-a-lambda` for `xs.map(parseInt)` only. It passed `Arr.map(xs, parseInt)`.

## Group 4: one form, already followed (recommended: on, 0 findings)

| Rule | Holds |
|---|---|
| `@typescript-eslint/array-type`, `generic` | `ReadonlyArray<T>` everywhere; the default option would refuse 295 places |
| `unicorn/filename-case` | kebab-case files, `name-carries-its-role` |
| `unicorn/prefer-node-protocol` | `node:` imports |
| `vitest/no-hooks`, `afterEach` allowed | `case-reads-whole` |
| `vitest/consistent-test-it`, `fn = "it"` | one word for a case |
| `vitest/no-identical-title`, `no-conditional-in-test`, `expect-expect` | plain `it` cases only |

`expect-expect` needs `assertSchemaEquals` in its list, or it wrongly reports 7 tests.

## Group 5: your taste, no strong case

- **`consistent-type-definitions` = `interface`:** 7 `type` aliases against 45 interfaces. `--fix` broke `make typecheck` at `packages/config/config-fields.ts`, because index-signature types must stay `type`. So 5 are mechanical and 2 are not.
- **`naming-convention`** for constants: 4 findings, all UPPER_CASE names in `.misc/lint/markdownlint-cli2.mjs`.
- **`n/no-process-env`:** 1 finding, in a test. The Effect service already bans it in `application/`.

## Group 6: leave off

| Rule | Findings | Why |
|---|---|---|
| `no-misused-spread` | 94 | refuses `new Chat({ ...chat, … })`, the chat's own form; decided in `bun-lint`, nothing new |
| `no-extraneous-class` | 68 | refuses your groups of statics: `chat-context-builder.ts:7` |
| `no-shadow` | 35; 19 with `ignoreOnInitialization` | `absence-spelled-by-its-kind` prescribes `UndefinedOr.map(note, (note) => …)`; also refuses `chat-context-cutter.ts:98` |
| `no-redeclare` | 31 | refuses a schema and its type sharing a name: `chat.model.ts:21` |
| `unicorn/throw-new-error` | 10 | misreads `extends Schema.TaggedError<…>()`: `chat.model.ts:23` |
| `strict-void-return` | 3 | misreads `BunRuntime.runMain` |
| `max-params` at 2 | 14 | your rule allows more where the types differ, which the lint cannot see |
| `import/no-namespace` | 27 | almost all Alchemy and Drizzle imports |
| `prefer-readonly-parameter-types`, `one-var`, `func-names`, `new-cap`, `no-magic-numbers`, `explicit-function-return-type` | 313-1,593 each | noise |
| `import/no-unused-modules` | cannot run | its dead-export check needs an ESLint 8 config and does nothing under `bunfig.toml` |

## Cost of groups 1-4 together

| | Findings | Time, 3 runs | Memory |
|---|---|---|---|
| today | 0 | 1.67-1.94 s | about 1.0 GB |
| groups 1-4 | 21 in 15 files | 1.78-1.93 s | about 1.0 GB |

`bunfig.toml` grows from 98 to 187 lines. The `AnthropicClient` and `Brand` bans are not in this combined run.
