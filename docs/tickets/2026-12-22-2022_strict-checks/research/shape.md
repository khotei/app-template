# The shaper's probes and the diagnostics of A6 by group (strict-checks, init)

Returned by the `shaper` with the revised Fit, 2026-12-22; `P<n>` is how Fit cites a probe.

## Probes

Every probe ran in `/private/tmp/claude-501/s/876085698372/scratchpad/strict-checks/shape/copy`. The copy was made by `git -C <tree> archive HEAD ':!repos' | tar -x` at `71dcb35995`, then `bun install --frozen-lockfile --ignore-scripts` ("296 packages installed"). It held no `.env` and no `.alchemy`, and it is removed. Each config was `main`'s unless a probe says otherwise, and each probe file was deleted after its run.

**P1, lint examples.** The 120 rule names come from the table in `research/bun-lint.md` › 1.

```
$ while read -r r; do bun lint --explain "$r" </dev/null 2>&1 | grep -q '^Reported:' && n=$((n+1)) || miss="$miss $r"; done < rules120.txt
with a Reported example: 114 of 120
without: import/no-deprecated import/no-unused-modules eslint/no-with vitest/no-conditional-expect eslint/no-unreachable-loop eslint/no-implicit-globals
```

(An earlier pass that used `echo "$out" | grep` counted 113: zsh's `echo` cut `no-octal-escape`'s text at its `\0`.)

**P2, diagnostic examples.** The 73 names come from `research/effect.md` › "Zero findings when raised to `error` (73)".

```
73 diagnostics; 73 with a ## Preview section in node_modules/@effect/tsgo/docs/rules/<kebab-name>.md
```

**P3, what the lint refuses today.** `packages/schema/zz-unused.ts`:

```ts
export const pick = (a: number, b: number) => b
export class Holder {
  private readonly unused = 1
}
export const id = <T>(x: number) => x
export const labelled = (xs: ReadonlyArray<number>) => {
  outer: for (const x of xs) {
    if (x > 1) break
  }
  return xs
}
// eslint-disable-next-line
export const noRuleName = 1
// eslint-disable-next-line no-console
export const unusedDisable = 2
```

`packages/schema/zz-unreachable.ts`:

```ts
declare function fail(message: string): never
export const afterReturn = () => {
  return 1
  fail('after return')
}
export const afterThrow = () => {
  throw new Error('x')
  fail('after throw')
}
export const afterNever = (): number => {
  fail('x')
  return 1
}
export const afterExit = (): number => {
  process.exit(1)
  return 1
}
export const afterLoop = (): number => {
  while (true) {
    fail('y')
  }
  return 1
}
```

```
$ bun lint -f json packages/schema/zz-unused.ts packages/schema/zz-unreachable.ts   (file, line, rule, severity)
zz-unreachable.ts 4 no-unreachable 2 Unreachable code.
zz-unreachable.ts 8 no-unreachable 2 Unreachable code.
zz-unreachable.ts 22 no-unreachable 2 Unreachable code.
zz-unused.ts 5 @typescript-eslint/no-unused-vars 1 'T' is defined but never used.
zz-unused.ts 7 no-unused-labels 1 'outer:' is defined but never used.
zz-unused.ts 12 unicorn/no-abusive-eslint-disable 2 Unexpected `eslint-disable` comment that does not specify any rules to disable.
zz-unused.ts 12 None 1 Unused eslint-disable directive (no problems were reported).
```

The unused `no-console` disable at line 14 is not reported, because `no-console` is off. A disable of a rule that is on, in `zz-disable.ts`:

```ts
// eslint-disable-next-line eqeqeq
export const clean = 3
```

```
$ bun lint -f json packages/schema/zz-disable.ts
1 None 1 Unused eslint-disable directive (no problems were reported from 'eqeqeq').
exit 1
```

**P4, five TS options.** The same two probe files; `tsconfig.base.json` adds `allowUnreachableCode: false`, `allowUnusedLabels: false`, `noUnusedParameters`, `noUnusedLocals` and `noImplicitReturns`.

```
$ rm -rf node_modules/.cache/tsc; "$(bunx effect-tsgo get-exe-path)" -b --pretty false
exit 2
zz-unreachable.ts(4,3): error TS7027: Unreachable code detected.
zz-unreachable.ts(8,3): error TS7027: Unreachable code detected.
zz-unreachable.ts(12,3): error TS7027: Unreachable code detected.
zz-unreachable.ts(16,3): error TS7027: Unreachable code detected.
zz-unreachable.ts(22,3): error TS7027: Unreachable code detected.
zz-unused.ts(1,22): error TS6133: 'a' is declared but its value is never read.
zz-unused.ts(3,20): error TS6133: 'unused' is declared but its value is never read.
zz-unused.ts(5,20): error TS6196: 'T' is declared but never used.
zz-unused.ts(7,3): error TS7028: Unused label.
--- outside the probes:
packages/aws/queue/queue-poll.ts(162,32): error TS7030
application/core/chat/__e2e__/data/run.repository.e2e.ts(74,13): error TS6133
application/core/chat/__e2e__/data/run.repository.e2e.ts(91,13): error TS6133
application/core/chat/__e2e__/data/run.repository.e2e.ts(110,13): error TS6133
application/core/chat/__e2e__/data/run.repository.e2e.ts(130,13): error TS6133
application/core/chat/__e2e__/data/run.repository.e2e.ts(153,13): error TS6133
```

Lines 12 (after a `never` call) and 16 (after `process.exit`) are refused by `tsc` and passed by `no-unreachable` (P3). The unused label at line 7 is refused by both.

**P5, `vitest/*` and `it.effect`.** `packages/aws/queue/__tests__/zz-probe.test.ts`:

```ts
import { Effect } from 'effect'

import { describe, expect, it } from '@effect/vitest'

describe('Probe', () => {
  it.effect('asserts nothing', () => Effect.void)
  it.effect.skip('is skipped', () => Effect.void)
  it('plain asserts nothing', () => {})
  it.skip('plain skipped', () => {
    expect(1).toBe(1)
  })
})
```

```
== (1) $ bun lint -f json .   # + "vitest/expect-expect" = "error", "vitest/no-disabled-tests" = "error"
packages/aws/queue/__tests__/zz-probe.test.ts 8 vitest/expect-expect
packages/aws/queue/__tests__/zz-probe.test.ts 9 vitest/no-disabled-tests
0 findings outside the probe
== (2) the same, expect-expect = ["error", { additionalTestBlockFunctions = ["it.effect", "it.live", "it.scoped"], assertFunctionNames = ["expect", "assert", "assert*", "assert.*"] }]
packages/aws/queue/__tests__/zz-probe.test.ts 6 vitest/expect-expect
packages/aws/queue/__tests__/zz-probe.test.ts 8 vitest/expect-expect
packages/aws/queue/__tests__/zz-probe.test.ts 9 vitest/no-disabled-tests
12 findings outside the probe
   application/core/chat/__tests__/domain/chat/chat-policy.test.ts 13 vitest/expect-expect
   application/core/chat/__tests__/domain/run-limit/run-limit-policy.test.ts 15 vitest/expect-expect
   application/generic/user/__e2e__/data/user.repository.e2e.ts 96 vitest/expect-expect
   application/supporting/usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts 19 vitest/expect-expect
   application/supporting/usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts 49 vitest/expect-expect
   application/supporting/usage/__tests__/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service.test.ts 32 vitest/expect-expect
   application/supporting/usage/__tests__/services/facade/user-llm-usage-limiter.service.test.ts 49 vitest/expect-expect
   application/supporting/usage/__tests__/services/facade/user-llm-usage-limiter.service.test.ts 57 vitest/expect-expect
   kernel/data/__e2e__/chat/chat.entity.e2e.ts 26 vitest/expect-expect
   scripts/__tests__/worktree/worktree-policy.test.ts 69 vitest/expect-expect
   scripts/__tests__/worktree/worktree-policy.test.ts 84 vitest/expect-expect
   scripts/__tests__/worktree/worktree-policy.test.ts 97 vitest/expect-expect
```

**P6, four lint rules and the casts.** `packages/aws/queue/zz-probe.ts`:

```ts
export const percent = (input: number) => Math.min(Math.max(input, 100), 0)
export const page = (text: string) => Number.parseInt(text)
type Status = 'closed' | 'merged' | 'open'
export const label = (status: Status) => {
  switch (status) {
    case 'open':
      return 'Open'
    case 'closed':
      return 'Closed'
  }
  return 'none'
}
export const widen = (value: string) => value as unknown as number
```

```
$ bun lint -f json .   # main bunfig + oxc/bad-min-max-func, radix, switch-exhaustiveness-check, no-unsafe-type-assertion at error
apps/web/app/main.ts 17 3 @typescript-eslint/no-unsafe-type-assertion
packages/aws/queue/queues.ts 108 6 @typescript-eslint/no-unsafe-type-assertion
packages/aws/queue/queues.ts 185 6 @typescript-eslint/no-unsafe-type-assertion
packages/aws/queue/queues.ts 194 6 @typescript-eslint/no-unsafe-type-assertion
packages/aws/queue/queues.ts 227 32 @typescript-eslint/no-unsafe-type-assertion
packages/aws/queue/queues.ts 297 23 @typescript-eslint/no-unsafe-type-assertion
packages/aws/queue/zz-probe.ts 1 43 oxc/bad-min-max-func
packages/aws/queue/zz-probe.ts 2 39 radix
packages/aws/queue/zz-probe.ts 5 11 @typescript-eslint/switch-exhaustiveness-check
packages/aws/queue/zz-probe.ts 13 41 @typescript-eslint/no-unsafe-type-assertion
packages/config/config-fields.ts 43 5 @typescript-eslint/no-unsafe-type-assertion
packages/config/config-fields.ts 49 5 @typescript-eslint/no-unsafe-type-assertion
packages/config/config-fields.ts 62 13 @typescript-eslint/no-unsafe-type-assertion
packages/db/db-filter.ts 35 51 @typescript-eslint/no-unsafe-type-assertion
packages/schema/schema-row-codec.ts 86 12 @typescript-eslint/no-unsafe-type-assertion
runtime/__tests__/common/app-env.test.ts 42 18 @typescript-eslint/no-unsafe-type-assertion
16 findings; 12 distinct lines of no-unsafe-type-assertion outside the probe
```

**P7, the `correctness` category.**

```
$ bun lint --doctor   # + [lint.categories] correctness = "error"
  193 rules are on   (eslint 80, @typescript-eslint 53, vitest 17, oxc 14, unicorn 14, bun:test 6, import 5, promise 3, react 1)
$ bun lint -f json .
Counter({'@typescript-eslint/no-misused-spread': 32})
$ bun lint --print-config packages/aws/queue/queues.ts   (main vs + correctness), and the same for .misc/lint/rule-filters.mjs
112 on in a .ts file on main; 184 with correctness; 74 new
TS-repeat rules on in a .ts file with correctness: constructor-super, getter-return, no-class-assign, no-const-assign, no-dupe-keys, no-func-assign, no-import-assign, no-new-native-nonconstructor, no-obj-calls, no-setter-return, no-this-before-super, no-unsafe-negation, no-with, @typescript-eslint/no-dupe-class-members, import/default, import/namespace, @typescript-eslint/no-loss-of-precision
type-aware correctness rules: on in .ts [no-misused-spread, no-meaningless-void-operator, no-useless-default-assignment, require-array-sort-compare]; on in .mjs []
```

`unbound-method` stays off: its `off` in `[lint.rules]` holds over the category.

**P8, `correctness` and the 59 named rules.** The config is `main`'s, plus `correctness = "error"` and the 59 rules of `research/bun-lint.md` › 1 outside `correctness` named at `error`, less the 6 off-dup ones. It also names `no-unsafe-type-assertion` at `error` and sets `no-misused-spread` off.

```
$ bun lint --doctor
  254 rules are on
$ bun lint -f json .
Counter({'@typescript-eslint/no-unsafe-type-assertion': 12})
in .misc: []
Linted 361 files [2.87s]
```

**P9, the queue part and two diagnostics.** `packages/aws/queue/zz-probe2.ts`:

```ts
export const later = () => setTimeout(() => {}, 100)
export const settled = () => new Promise<number>((resolve) => resolve(1))
```

```
$ effect-tsgo -b --pretty false   # + erasableSyntaxOnly, noImplicitReturns; globalTimers, newPromise, missingConcurrencyOption at error
exit 2
packages/aws/queue/__tests__/queue-poll.test.ts(28,5)  TS377188 missingConcurrencyOption
packages/aws/queue/__tests__/queues.test.ts(193,16)  TS377188 missingConcurrencyOption
packages/aws/queue/__tests__/queues.test.ts(196,13)  TS377188 missingConcurrencyOption
packages/aws/queue/message-queue.ts(118,7)  TS377188 missingConcurrencyOption
packages/aws/queue/queue-poll.ts(50,3)  TS377188 missingConcurrencyOption
packages/aws/queue/queue-poll.ts(162,32)  TS7030 Not all code paths return a value.
packages/aws/queue/queues.ts(116,5) (117,5) (118,5) (210,5) (211,5) (212,5) (290,23)  TS1294 This syntax is not allowed when 'erasableSyntaxOnly' is enabled.
packages/aws/queue/zz-probe2.ts(1,28)  TS377072 globalTimers
packages/aws/queue/zz-probe2.ts(2,30)  TS377080 newPromise
```

**Reads.**
- `wc -l .claude/CLAUDE.md` → 120.
- The first line of each ambient ban's Preview in `node_modules/@effect/tsgo/docs/rules/`:
  - `global-date.md`: "time access is represented through `Clock` from Effect";
  - `crypto-random-uuid.md`: "prefer `SecureRandom` from `effect/crypto`";
  - `global-fetch.md`: "represented through `HttpClient` from `@effect/platform`";
  - `process-env.md`: "represented through `Config` from Effect".
- `lazyEffect` (`research/effect.md`'s raw output) at `application/supporting/usage/services/llm-price/llm-price-store.service.ts(17,14)`: "Service 'LlmPriceStore' member 'list' returns a lazy Effect". The same file at `:74` is `const list = Effect.fn('LlmPriceStore.list')(`.

## A6's 69 diagnostics by group

- **(a) Bug classes, 7:** `abortControllerInEffect`, `errorPayloadShadowsName`, `globalConsole`, `globalRandom`, `globalTimers`, `missingEffectServiceDependency`, `newPromise`.
- **(b) A form that a rule or `.claude/CLAUDE.md` asks for, 16:** `allOfMapToForEach`, `catchAllTagDispatchToCatchTag`, `catchConditionalRefailToCatchIf`, `catchIfTagToCatchTag`, `catchRefailToTapError`, `catchTagToCatchReason`, `effectDoNotation`, `effectFnOpportunity`, `extendsNativeError`, `forLoopPushToForEach`, `instanceOfSchema`, `optionMatchToFromOption`, `preferEffectRecord`, `schemaUnionOfLiterals`, `serviceNotAsClass`, `unnecessaryFailYieldableError`.
- **(c) A form no rule and no bug asks for, 46:** `acquireReleaseDisposable`, `catchAllToMapError`, `catchChainToFirstSuccessOf`, `catchDieToOrDie`, `catchToIgnore`, `catchToOrElseSucceed`, `effectMapFlatten`, `effectMapVoid`, `effectSleepZeroToYieldNow`, `effectSucceedWithUndefined`, `effectSucceedWithVoid`, `failCauseToConstructor`, `flatMapIdentityToFlatten`, `flatMapIgnoredParamToAndThen`, `flatMapMapToZipWith`, `flatMapProvideServiceToProvideServiceEffect`, `flatMapToMap`, `flatMapToTap`, `manualMetricTapToTrack`, `mapConstToAs`, `mapSomeCatchNoSuchElement`, `mapSomeToAsSome`, `matchBooleanToIsSuccess`, `matchEffectToMapBoth`, `matchEffectToMatch`, `matchToResultOrOption`, `onExitFailureToOnError`, `preferSchemaTypeProperty`, `preferSucceedSomeOrNone`, `preferUnsafeConstructor`, `provideLayerSucceedToProvideService`, `raceFirstWithSleepToTimeout`, `redundantMapError`, `redundantOrDie`, `redundantSchemaTagIdentifier`, `resultMatchToFromResult`, `runOfExitToRunExit`, `schemaStructWithTag`, `suspendFailToFailSync`, `syncToSucceed`, `timeoutCatchTagToTimeoutOrElse`, `typeUnionToSchemaUnion`, `unnecessaryArrowBlock`, `unnecessaryPipe`, `unnecessaryPipeChain`, `unnecessaryTypeofType`.
- **Left out of the 73, 4:** `preferBarrelImport`, `preferNamespaceImport`, `sqlTaggedRowTypeToSqlSchema`, `provideMergeAllToArray`.
