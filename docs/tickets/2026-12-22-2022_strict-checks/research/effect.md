# Effect-specific checks: what exists and what it finds (strict-checks, stage 1)

Tree: `.claude/worktrees/strict-checks` at `71dcb35995`. Experiments in a scratch copy
(`git archive HEAD ':!repos'`, `bun install`, the copy's `tsconfig.base.json`/`bunfig.toml` edited).
Test files = `__tests__/`, `__e2e__/`, `apps/e2e/`, `packages/testing/`, `*.test*`, `*.e2e.*`.
Counts are deduplicated diagnostics from `"$(bunx effect-tsgo get-exe-path)" -b --pretty false`.
Baseline in the copy: `make typecheck` exit 0.

## 1. Language-service diagnostics of `@effect/tsgo` 0.77.1

Source: `node_modules/@effect/tsgo/schema.json` (157 names under
`effectLanguageServicePluginDiagnosticSeverityDefinition`), categories from `docs/rules/*.md`.
Defaults: 13 error, 20 warning, 67 suggestion, 57 off. Severity enum: off, error, warning, message,
suggestion. Here: 19 named in the base (17 error, 2 lowered to suggestion), 8 bans at error in 3
folders; every default error/warning not named passes today with 0 findings (baseline green, and
warnings fail `tsc -b` since `ignoreEffectWarningsInTscExitCode` defaults to false).

Experiment: every diagnostic that passes the gate today (99: default off/suggestion not named,
plus `unstableApiUsage`/`experimentalApiUsage`) set to `error` at once (bans and the test override
left as they are). Output: `work/allpassing.txt`. 73 of the 99 give zero findings.

Findings column: total / outside tests / in tests.

| Name | Category | Default | Here | Findings | Verdict | What it refuses (schema description) |
|---|---|---|---|---|---|---|
| `abortControllerInEffect` | Effect-native | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Warns when manually constructing AbortController inside Effect generators instead of using Effect.abortSignal |
| `acquireReleaseDisposable` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.acquireDisposable when Effect.acquireRelease only invokes the acquired resource's disposal protocol |
| `allOfMapToForEach` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.forEach instead of Effect.all over an effectful Array#map |
| `anyUnknownInErrorContext` | Correctness | off | error | 0 (gate) |  | Detects 'any' or 'unknown' types in Effect error or requirements channels |
| `apiStabilityLeak` | Maintainers | off | default off (passes gate) | 793 / 559 / 234 | choice (Maintainers category, for library authors): exported surface exposes unstable types | Reports exported APIs whose public surface exposes a less stable type |
| `asyncFunction` | Effect-native | off | default off (passes gate) | 3 / 0 / 3 | tests only | Warns when declaring async functions and suggests using Effect values and Effect.gen for async control flow |
| `catchAllTagDispatchToCatchTag` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.catchTag or Effect.catchTags for catch-all handlers that re-fail unmatched tagged errors |
| `catchAllToMapError` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.mapError instead of Effect.catch + Effect.fail |
| `catchChainToFirstSuccessOf` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.firstSuccessOf for consecutive error-independent Effect.catch fallbacks when the error type is preserved |
| `catchConditionalRefailToCatchIf` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.catchIf, Effect.catchCauseIf, or Effect.catchTag for conditional catch handlers that re-fail their untouched input |
| `catchDieToOrDie` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.orDie instead of Effect.catch or Effect.catchAll with an identity-forwarding Effect.die handler |
| `catchIfTagToCatchTag` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.catchTag instead of Effect.catchIf with a _tag equality or Predicate.isTagged predicate |
| `catchRefailToTapError` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.tapError for catch handlers that sequence an effect and then re-fail the original error |
| `catchTagToCatchReason` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.catchReason or Effect.catchReasons for handlers that re-fail unmatched reason._tag branches |
| `catchToIgnore` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.ignore or Effect.ignoreCause instead of Effect.catch/catchCause returning Effect.void |
| `catchToOrElseSucceed` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.orElseSucceed instead of Effect.catch + Effect.succeed |
| `catchUnfailableEffect` | Anti-pattern | suggestion | error | 0 (gate) |  | Warns when using error handling on Effects that never fail |
| `classSelfMismatch` | Correctness | error | default error (fails gate) | 0 (gate) |  | Ensures Self type parameter matches the class name in Context/Service/Tag/Schema classes |
| `cryptoRandomUUID` | Effect-native | off | error in 3 folders | see §3 |  | Warns when using crypto.randomUUID() outside Effect generators instead of SecureRandom from effect/crypto |
| `cryptoRandomUUIDInEffect` | Effect-native | off | error in 3 folders | see §3 |  | Warns when using crypto.randomUUID() inside Effect generators instead of SecureRandom from effect/crypto |
| `deterministicKeys` | Style | off | default off (passes gate) | 46 / 41 / 5 | form; expected key includes the file stem (`…/s3.client/S3Bucket`), the project rule uses the folder (`…/s3/S3Bucket`) | Enforces deterministic naming for service/tag/error identifiers based on class names |
| `duplicatePackage` | Correctness | warning | default warning (fails gate) | 0 (gate) |  | Warns when multiple versions of an Effect-related package are detected in the program |
| `effectDoNotation` | Style | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.gen or Effect.fn instead of the Effect.Do notation helpers |
| `effectFnIife` | Anti-pattern | warning | default warning (fails gate) | 0 (gate) |  | Effect.fn or Effect.fnUntraced is called as an IIFE; use Effect.gen instead |
| `effectFnImplicitAny` | Correctness | error | default error (fails gate) | 0 (gate) |  | Mirrors noImplicitAny for unannotated Effect.fn, Effect.fnUntraced, and Effect.fnUntracedEager callback parameters when no outer contextual function type exists. Requires TS's noImplicitAny: true |
| `effectFnOpportunity` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.fn for functions that return an Effect |
| `effectGenUsesAdapter` | Anti-pattern | warning | default warning (fails gate) | 0 (gate) |  | Warns when using the deprecated adapter parameter in Effect.gen |
| `effectInFailure` | Anti-pattern | warning | default warning (fails gate) | 0 (gate) |  | Warns when an Effect is used inside an Effect failure channel |
| `effectInVoidSuccess` | Anti-pattern | warning | default warning (fails gate) | 0 (gate) |  | Detects nested Effects in void success channels that may cause unexecuted effects |
| `effectMapFlatten` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.flatMap instead of Effect.map followed by Effect.flatten in piping flows |
| `effectMapVoid` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.asVoid instead of Effect.map(() => void 0), Effect.map(() => undefined), or Effect.map(() => {}) |
| `effectSleepZeroToYieldNow` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.yieldNow for cooperative yielding instead of sleeping for zero duration |
| `effectSucceedWithUndefined` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.undefined instead of Effect.succeed(undefined) or Effect.succeed(void 0) |
| `effectSucceedWithVoid` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.void instead of Effect.succeed(undefined) or Effect.succeed(void 0) |
| `effectTryWithoutCatch` | Anti-pattern | off | error | 0 (gate) |  | Reports Effect.try and Effect.tryPromise calls without a catch handler, whose failures surface as a generic unknown error |
| `errorPayloadShadowsName` | Correctness | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Detects error payload fields named `name` that shadow the error's own name |
| `experimentalApiUsage` | Correctness | warning | suggestion | 17 / 13 / 4 | choice: effect/ui (12 modules); allowlist by `allowedExperimentalApis` | Warns when using an API marked @stability experimental |
| `extendsNativeError` | Effect-native | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Warns when a class directly extends the native Error class |
| `failCauseToConstructor` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.fail/die/failSync/dieSync instead of failCause/failCauseSync wrapping a single Cause.fail/die |
| `flatMapConditionalToFilterOrFail` | Style | suggestion | default suggestion (passes gate) | 1 / 0 / 1 | tests only, form | Suggests Effect.filterOrFail or Effect.filterOrElse when Effect.flatMap conditionally passes its input through with Effect.succeed |
| `flatMapIdentityToFlatten` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.flatten instead of Effect.flatMap when the callback is Effect's identity export referenced directly or an unannotated function returning its parameter |
| `flatMapIgnoredParamToAndThen` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.andThen instead of Effect.flatMap when a zero-parameter callback returns an existing Effect value |
| `flatMapMapToZipWith` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.zipWith when Effect.flatMap only maps an independent effect with its parameter |
| `flatMapProvideServiceToProvideServiceEffect` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.provideServiceEffect when a flatMap or andThen callback only forwards its parameter to Effect.provideService |
| `flatMapToMap` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.map instead of Effect.flatMap when the callback only wraps its result with Effect.succeed |
| `flatMapToTap` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.tap when a flatMap or andThen callback runs an effect and returns its unchanged parameter |
| `floatingEffect` | Correctness | error | default error (fails gate) | 0 (gate) |  | Detects Effect values that are neither yielded nor assigned |
| `floatingEffectInVitest` | Correctness | error | default error (fails gate) | 0 (gate) |  | Detects Effects returned from non-Effect-aware Vitest callbacks |
| `forLoopPushToForEach` | Style | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.forEach instead of a for-of loop that pushes yielded Effect results into an accumulator |
| `genericEffectServices` | Correctness | warning | default warning (fails gate) | 0 (gate) |  | Prevents services with type parameters that cannot be discriminated at runtime |
| `globalConsole` | Effect-native | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Warns when using console methods outside Effect generators instead of Effect.log/Logger |
| `globalConsoleInEffect` | Effect-native | off | error | 0 (gate) |  | Warns when using console methods inside Effect generators instead of Effect.log/Logger |
| `globalDate` | Effect-native | off | error in 3 folders | see §3 |  | Warns when using Date.now() or new Date() outside Effect generators instead of Clock/DateTime |
| `globalDateInEffect` | Effect-native | off | error in 3 folders | see §3 |  | Warns when using Date.now() or new Date() inside Effect generators instead of Clock/DateTime |
| `globalErrorInEffectCatch` | Anti-pattern | warning | default warning (fails gate) | 0 (gate) |  | Warns when catch callbacks return global Error type instead of typed errors |
| `globalErrorInEffectFailure` | Anti-pattern | warning | default warning (fails gate) | 0 (gate) |  | Warns when the global Error type is used in an Effect failure channel |
| `globalFetch` | Effect-native | off | error in 3 folders | see §3 |  | Warns when using the global fetch function outside Effect generators instead of the Effect HTTP client |
| `globalFetchInEffect` | Effect-native | off | error in 3 folders | see §3 |  | Warns when using the global fetch function inside Effect generators instead of the Effect HTTP client |
| `globalJson` | Effect-native | off | default off (passes gate) | 7 / 2 / 5 | near-bug class (JSON.* throws); 2 sites outside tests: llm.client.ts:91 byte count, web main.ts:17 hydration state | Warns when using JSON.parse or JSON.stringify outside Effect generators instead of Effect Schema |
| `globalJsonInEffect` | Effect-native | off | default off (passes gate) | 4 / 0 / 4 | tests only | Warns when using JSON.parse or JSON.stringify inside Effect generators instead of Effect Schema |
| `globalRandom` | Effect-native | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Warns when using Math.random() outside Effect generators instead of the Random service |
| `globalRandomInEffect` | Effect-native | off | error | 0 (gate) |  | Warns when using Math.random() inside Effect generators instead of the Random service |
| `globalTimers` | Effect-native | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Warns when using setTimeout/setInterval outside Effect generators instead of Effect.sleep/Schedule |
| `globalTimersInEffect` | Effect-native | off | error | 0 (gate) |  | Warns when using setTimeout/setInterval inside Effect generators instead of Effect.sleep/Schedule |
| `instanceOfSchema` | Effect-native | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Schema.is instead of instanceof for Effect Schema types |
| `layerMergeAllWithDependencies` | Anti-pattern | warning | default warning (fails gate) | 0 (gate) |  | Detects interdependencies in Layer.mergeAll calls where one layer provides a service that another layer requires |
| `lazyEffect` | Anti-pattern | suggestion | default suggestion (passes gate) | 6 / 6 / 0 | form; pulls against effect-function-form (zero-arg service methods) | Suggests avoiding exported zero-argument functions and service members that lazily return Effect or Stream values |
| `lazyPromiseInEffectSync` | Anti-pattern | warning | default warning (fails gate) | 0 (gate) |  | Warns when Effect.sync lazily returns a Promise instead of using an async Effect constructor |
| `leakingRequirements` | Anti-pattern | suggestion | error | 0 (gate) |  | Detects implementation services leaked in service methods |
| `manualMetricTapToTrack` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.trackSuccesses/trackErrors/trackDefects when an Effect.tap/tapError/tapDefect only updates a metric |
| `mapConstToAs` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.as instead of Effect.map when the callback ignores its input and returns a constant |
| `mapMapErrorToMapBoth` | Style | off | default off (passes gate) | 1 / 1 / 0 | form | Suggests Effect.mapBoth when Effect.map and Effect.mapError are adjacent steps of a piping flow |
| `mapSomeCatchNoSuchElement` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.catchNoSuchElement instead of wrapping successes in Option.some and catching NoSuchElementError into Option.none |
| `mapSomeToAsSome` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.asSome instead of Effect.map when the mapper only wraps the success value with Option.some |
| `matchBooleanToIsSuccess` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.isSuccess or Effect.isFailure when Effect.match or Effect.matchEager folds to complementary boolean literals |
| `matchEffectToMapBoth` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.mapBoth when Effect.matchEffect only transforms the failure and success channels |
| `matchEffectToMatch` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.match or Effect.matchCause when both Effect.matchEffect handlers only return Effect.succeed |
| `matchToResultOrOption` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.result, Effect.option or Effect.either when match handlers, or a map step followed by a catch step, only reify the outcome |
| `missedPipeableOpportunity` | Style | off | default off (passes gate) | 23 / 11 / 12 | form | Suggests using .pipe() for nested function calls |
| `missingConcurrencyOption` | Style | off | default off (passes gate) | 46 / 19 / 27 | form: default is sequential, so no unbounded run; makes the intended concurrency explicit | Reports Effect.all and Effect.forEach calls without an explicit concurrency option, which run sequentially by default |
| `missingEffectContext` | Correctness | error | default error (fails gate) | 0 (gate) |  | Detects Effect values with unhandled context requirements |
| `missingEffectError` | Correctness | error | default error (fails gate) | 0 (gate) |  | Detects Effect values with unhandled error types |
| `missingEffectServiceDependency` | Style | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Checks that Effect.Service dependencies satisfy all required layer inputs |
| `missingLayerContext` | Correctness | error | default error (fails gate) | 0 (gate) |  | Detects Layer values with unhandled context requirements |
| `missingPipeableSignature` | Style | off | default off (passes gate) | 15 / 5 / 10 | form | Reports exported fixed-arity functions whose call signatures have no corresponding pipeable overload |
| `missingReturnYieldStar` | Correctness | error | default error (fails gate) | 0 (gate) |  | Suggests using return yield* for Effects that never succeed |
| `missingStarInYieldEffectGen` | Correctness | error | default error (fails gate) | 0 (gate) |  | Detects bare yield (without *) inside Effect generator scopes |
| `multipleCatchTag` | Style | suggestion | default suggestion (passes gate) | 2 / 0 / 2 | tests only, form | Suggests collapsing consecutive Effect.catchTag transformations into a single Effect.catchTags call when semantics stay equivalent |
| `multipleEffectProvide` | Anti-pattern | warning | default warning (fails gate) | 0 (gate) |  | Warns against chaining Effect.provide calls which can cause service lifecycle issues |
| `nestedEffectGenYield` | Style | off | error | 0 (gate) |  | Warns when yielding a nested bare Effect.gen inside an existing Effect generator context |
| `newPromise` | Effect-native | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Warns when constructing promises with new Promise instead of using Effect APIs |
| `newSchemaClass` | Style | off | default off (passes gate) | 151 / 34 / 117 | form; conflicts with `return yield* new XError(...)` of effect-generator-form | Suggests using Schema make instead of new for Schema classes |
| `noStaticLayerOnService` | Style | off | default off (passes gate) | 72 / 69 / 3 | form (bundle size); conflicts with layers-are-statics-of-their-service | Reports Effect layers stored as static members of service classes, which bundlers cannot tree-shake |
| `nodeBuiltinImport` | Effect-native | off | default off (passes gate) | 1 / 1 / 0 | form (kernel/data/data-migrations.ts imports `path`) | Warns when importing Node.js built-in modules that have Effect-native counterparts |
| `nonObjectEffectServiceType` | Correctness | error | default error (fails gate) | 0 (gate) |  | Ensures Effect.Service types are objects, not primitives |
| `obsoleteMatchImport` | Correctness | warning | default warning (fails gate) | 0 (gate) |  | Warns when importing @effect/match in projects targeting Effect v4, where Match is included directly in the effect package |
| `obsoleteSchemaImport` | Correctness | warning | default warning (fails gate) | 0 (gate) |  | Warns when importing @effect/schema in projects targeting Effect v4, where Schema is included directly in the effect package |
| `onExitFailureToOnError` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.onError when an Effect.onExit callback only acts on failure |
| `optionMatchToFromOption` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.fromOption when Option.match or an Option tag conditional only converts Some to Effect.succeed and None to Effect.fail |
| `outdatedApi` | Correctness | warning | default warning (fails gate) | 0 (gate) |  | Detects usage of APIs that have been removed or renamed in Effect v4 |
| `overriddenSchemaConstructor` | Correctness | error | default error (fails gate) | 0 (gate) |  | Prevents overriding constructors in Schema classes which breaks decoding behavior |
| `preferBarrelImport` | Style | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Reports imports of individual modules from packages configured in barrelImportPackages that should be named imports from the package barrel |
| `preferEffectArray` | Effect-native | off | default off (passes gate) | 13 / 5 / 8 | form; same direction as effect-module-for-the-shape | Suggests Effect Array APIs for native array member references, with semantic caveats |
| `preferEffectNumber` | Effect-native | off | error | 0 (gate) |  | Suggests effect/Number APIs for hand-written numeric code: clamp, round, sums and products, steps, comparators, range checks and safe division |
| `preferEffectRecord` | Effect-native | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect Record APIs for native Object member references, with semantic caveats |
| `preferEffectString` | Effect-native | off | default off (passes gate) | 48 / 4 / 44 | form; same direction as effect-module-for-the-shape | Suggests Effect String APIs for native String method invocations, with semantic caveats |
| `preferNamespaceImport` | Style | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Reports named imports from packages configured in namespaceImportPackages that should be namespace imports |
| `preferSchemaOverJson` | Effect-native | off | default off (passes gate) | 4 / 0 / 4 | deprecated rule (tsc warns TS377158); use globalJson/globalJsonInEffect | Deprecated: use globalJsonInEffect and globalJson instead. Suggests using Effect Schema for JSON operations instead of JSON.parse/JSON.stringify inside Effect code |
| `preferSchemaTaggedError` | Style | off | default off (passes gate) | 21 / 20 / 1 | conflicts with wire-error-is-a-schema-tagged-error (internal errors are Data.TaggedError) | Suggests using Schema.TaggedError instead of Data.TaggedError |
| `preferSchemaTypeProperty` | Style | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Disallows Schema.Schema.Type<typeof X> and Schema.Codec.Encoded<typeof X>-style helpers in favor of typeof X.Type and typeof X.Encoded |
| `preferSucceedSomeOrNone` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.succeedNone or Effect.succeedSome instead of wrapping Option.none or Option.some with Effect.succeed |
| `preferTypedSchemaDecoder` | Style | suggestion | default suggestion (passes gate) | 3 / 0 / 3 | tests only, form | Suggests typed Schema decoders when the input is assignable to the schema's Encoded type |
| `preferUnsafeConstructor` | Anti-pattern | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests replacing Effect.runSync of a pure effect constructor with the synchronous *Unsafe variant exported by the same module |
| `processEnv` | Effect-native | off | error in 3 folders | see §3 |  | Warns when reading process.env outside Effect generators instead of using Effect Config |
| `processEnvInEffect` | Effect-native | off | error in 3 folders | see §3 |  | Warns when reading process.env inside Effect generators instead of using Effect Config |
| `promiseAllInEffect` | Effect-native | off | error | 0 (gate) |  | Warns when Promise.all or Promise.allSettled fans out over an array inside Effect code instead of Effect.forEach or Effect.all with a concurrency option |
| `promiseInEffectSuccess` | Correctness | warning | default warning (fails gate) | 0 (gate) |  | Detects Promise types in Effect success channels where they are not awaited |
| `promiseRaceInEffect` | Effect-native | off | error | 0 (gate) |  | Warns when Promise.race or Promise.any races a list of promises inside Effect code, leaving the losing promises running |
| `provideLayerSucceedToProvideService` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests providing inline Layer.succeed and Layer.effect services directly |
| `provideMergeAllToArray` | Style | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Suggests passing an array of layers to Effect.provide instead of wrapping them in Layer.mergeAll |
| `raceFirstWithSleepToTimeout` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.timeoutOrElse when Effect.raceFirst has exactly one sleep- or delay-based timer arm |
| `redundantMapError` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests hoisting a repeated trailing Effect.mapError from every yield in an Effect generator |
| `redundantOrDie` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests hoisting a repeated trailing Effect.orDie from every yield in an Effect generator |
| `redundantSchemaTagIdentifier` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests removing redundant identifier argument when it equals the tag value in Schema.TaggedClass/TaggedError/TaggedRequest |
| `resultMatchToFromResult` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.fromResult when Result.match or a Result guard conditional only converts Success to Effect.succeed and Failure to Effect.fail |
| `returnEffectInGen` | Anti-pattern | suggestion | error | 0 (gate) |  | Warns when returning an Effect in a generator causes nested Effect<Effect<...>> |
| `runEffectInsideEffect` | Anti-pattern | suggestion | error | 0 (gate) |  | Suggests using Runtime or Effect.run*With methods instead of Effect.run* inside Effect contexts |
| `runOfExitToRunExit` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.runPromiseExit instead of passing Effect.exit to Effect.runPromise |
| `schemaClassMissingBrand` | Correctness | suggestion | default suggestion (passes gate) | 24 / 20 / 4 | type safety: unbranded Schema classes are structurally interchangeable; no bug seen | Warns when Schema classes, errors, or Opaque classes omit the brand type argument |
| `schemaClassObjectLiteral` | Correctness | warning | default warning (fails gate) | 0 (gate) |  | Warns when object literals are checked as Schema class instances without the class prototype |
| `schemaLiteralNonFinite` | Correctness | error | default error (fails gate) | 0 (gate) |  | Reports statically known non-finite numbers passed to Schema literal constructors |
| `schemaNumber` | Style | suggestion | default suggestion (passes gate) | 5 / 1 / 4 | near-bug class (NaN/Infinity accepted); 1 outside tests, runtime/templates/aurora-database.template.ts:19 | Suggests Schema.Finite and Schema.FiniteFromString instead of Schema.Number APIs when describing domain numbers |
| `schemaOpaqueInstanceMember` | Correctness | error | default error (fails gate) | 0 (gate) |  | Disallows instance members in classes extending Schema.Opaque |
| `schemaStructWithTag` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Schema.TaggedStruct instead of Schema.Struct with _tag field |
| `schemaSync` | Effect-native | off | default off (passes gate) | 6 / 1 / 5 | 1 outside tests (runtime template encodeSync of a known value): form | Suggests Effect-based Schema decoding and encoding instead of synchronous methods |
| `schemaSyncInEffect` | Anti-pattern | suggestion | error | 0 (gate) |  | Suggests using Effect-based Schema methods instead of sync methods inside Effect generators |
| `schemaUnionOfLiterals` | Style | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Suggests combining multiple Schema.Literal calls in Schema.Union into a single Schema.Literal |
| `scopeInLayerEffect` | Anti-pattern | warning | default warning (fails gate) | 0 (gate) |  | Suggests using Layer.scoped instead of Layer.effect when Scope is in requirements |
| `serviceNotAsClass` | Style | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Warns when Context.Service is used as a variable instead of a class declaration |
| `sqlTaggedRowTypeToSqlSchema` | Style | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Suggests SqlSchema instead of an explicit row type argument on Effect's sql tagged template |
| `strictBooleanExpressions` | Style | off | error | 0 (gate) |  | Enforces boolean types in conditional expressions for type safety |
| `strictEffectProvide` | Anti-pattern | off | default off (passes gate) | 292 / 6 / 286 | form; conflicts with how tests provide per case (286 in tests) | Warns when using Effect.provide with layers outside of application entry points |
| `suspendFailToFailSync` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests Effect.failSync/dieSync instead of Effect.suspend wrapping a single Effect.fail/die |
| `syncToSucceed` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests using Effect.succeed instead of Effect.sync when the thunk returns a constant value |
| `timeoutCatchTagToTimeoutOrElse` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests dedicated timeout combinators instead of catching TimeoutError immediately after Effect.timeout |
| `tryCatchInEffectGen` | Anti-pattern | suggestion | error | 0 (gate) |  | Discourages try/catch in Effect generators in favor of Effect error handling |
| `typeUnionToSchemaUnion` | Style | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Suggests composing unions of Schema .Type/.Encoded types with Schema.Union and deriving the type from it |
| `unknownInEffectCatch` | Anti-pattern | warning | default warning (fails gate) | 0 (gate) |  | Warns when catch callbacks return unknown instead of typed errors |
| `unnecessaryArrowBlock` | Style | off | default off (passes gate) | 0 / 0 / 0 | zero findings | Suggests using a concise arrow body when the block only returns an expression |
| `unnecessaryEffectGen` | Style | suggestion | default suggestion (passes gate) | 6 / 0 / 6 | form | Suggests removing Effect.gen when it contains only a single return statement |
| `unnecessaryFailYieldableError` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests yielding yieldable errors directly instead of wrapping with Effect.fail |
| `unnecessaryPipe` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Removes pipe calls with no arguments |
| `unnecessaryPipeChain` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Simplifies chained pipe calls into a single pipe call |
| `unnecessaryTypeofType` | Style | suggestion | default suggestion (passes gate) | 0 / 0 / 0 | zero findings | Suggests replacing typeof Schema.Type style annotations with the matching named type when available |
| `unsafeEffectTypeAssertion` | Correctness | off | error | 0 (gate) |  | Detects unsafe type assertions that narrow Effect, Stream, or Layer error or requirements channels |
| `unstableApiUsage` | Correctness | warning | suggestion | 962 / 328 / 634 | choice: imports of modules marked unstable (59 modules; @effect/vitest 423); allowlist possible by `allowedUnstableApis` | Warns when using an API marked @stability unstable |
| `yieldInCallArgument` | Style | off | default off (passes gate) | 242 / 7 / 235 | form; conflicts with the move form application/CLAUDE.md prescribes (`Store.update(rec, yield* Move.x(rec))`) | Suggests yielding into a const before a call instead of passing a yield* directly as a call or new argument in Effect generators |

### Zero findings when raised to `error` (73)

`abortControllerInEffect`, `acquireReleaseDisposable`, `allOfMapToForEach`, `catchAllTagDispatchToCatchTag`, `catchAllToMapError`, `catchChainToFirstSuccessOf`, `catchConditionalRefailToCatchIf`, `catchDieToOrDie`, `catchIfTagToCatchTag`, `catchRefailToTapError`, `catchTagToCatchReason`, `catchToIgnore`, `catchToOrElseSucceed`, `effectDoNotation`, `effectFnOpportunity`, `effectMapFlatten`, `effectMapVoid`, `effectSleepZeroToYieldNow`, `effectSucceedWithUndefined`, `effectSucceedWithVoid`, `errorPayloadShadowsName`, `extendsNativeError`, `failCauseToConstructor`, `flatMapIdentityToFlatten`, `flatMapIgnoredParamToAndThen`, `flatMapMapToZipWith`, `flatMapProvideServiceToProvideServiceEffect`, `flatMapToMap`, `flatMapToTap`, `forLoopPushToForEach`, `globalConsole`, `globalRandom`, `globalTimers`, `instanceOfSchema`, `manualMetricTapToTrack`, `mapConstToAs`, `mapSomeCatchNoSuchElement`, `mapSomeToAsSome`, `matchBooleanToIsSuccess`, `matchEffectToMapBoth`, `matchEffectToMatch`, `matchToResultOrOption`, `missingEffectServiceDependency`, `newPromise`, `onExitFailureToOnError`, `optionMatchToFromOption`, `preferBarrelImport`, `preferEffectRecord`, `preferNamespaceImport`, `preferSchemaTypeProperty`, `preferSucceedSomeOrNone`, `preferUnsafeConstructor`, `provideLayerSucceedToProvideService`, `provideMergeAllToArray`, `raceFirstWithSleepToTimeout`, `redundantMapError`, `redundantOrDie`, `redundantSchemaTagIdentifier`, `resultMatchToFromResult`, `runOfExitToRunExit`, `schemaStructWithTag`, `schemaUnionOfLiterals`, `serviceNotAsClass`, `sqlTaggedRowTypeToSqlSchema`, `suspendFailToFailSync`, `syncToSucceed`, `timeoutCatchTagToTimeoutOrElse`, `typeUnionToSchemaUnion`, `unnecessaryArrowBlock`, `unnecessaryFailYieldableError`, `unnecessaryPipe`, `unnecessaryPipeChain`, `unnecessaryTypeofType`

(`preferSchemaOverJson` is deprecated: naming it makes tsc print `warning TS377158 … deprecated`
on every project; leave it out.)

### Samples (outside tests unless marked)

- missingConcurrencyOption: `packages/aws/queue/message-queue.ts:118`, `packages/aws/queue/queue-poll.ts:50`,
  `application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:39` — "`Effect.forEach` runs
  sequentially unless `concurrency` is set; pass `{ concurrency: 1 }` …". 19 outside tests: packages/aws 4,
  packages/config 2, application/supporting/usage 5, runtime 2, scripts 6.
- lazyEffect: `application/supporting/usage/data/llm-price.repository.ts:12` "Service 'LlmPriceRepository'
  member 'selectMany' returns a lazy Effect"; `…/llm-price-page.client.ts:119`; `scripts/worktree/worktree.service.ts:58`.
- unnecessaryEffectGen: `application/core/chat/__tests__/domain/run-limit/run-limit-policy.test.ts:16` (all 6 in tests).
- globalJson: `kernel/llm/llm.client.ts:91` (`JSON.stringify(payload)` for a byte count in an `onExit` failure
  branch), `apps/web/app/main.ts:17` (`JSON.parse(state.textContent)` at hydration).
- schemaNumber: `runtime/templates/aurora-database.template.ts:19` "accepts NaN, Infinity …".
- strictEffectProvide: `packages/db/db.client.ts:13`, `runtime/common/app-env.ts:74`; tests 286.
- yieldInCallArgument: `application/core/chat/services/chat/chat-aggregator.service.ts:73`
  (`runs.update(run, yield* RunMove.fail(run, cause))`), `packages/aws/queue/queues.ts:369`.
- newSchemaClass: `application/core/chat/domain/chat/chat-policy.ts:17` "`RunActiveError.make(...)` can be used".
- noStaticLayerOnService: `packages/aws/s3/s3.client.ts:317`, `packages/config/writer/config-writer.ts:93`.
- deterministicKeys: `packages/aws/s3/s3.client.ts:176` actual `@app-template/packages/aws/s3/S3Bucket`,
  expected `@app-template/packages/aws/s3/s3.client/S3Bucket`.
- schemaClassMissingBrand: `application/core/chat/domain/chat/chat.model.ts:31`.
- preferSchemaTaggedError: `packages/aws/queue/queue-error.ts:3`.
- unstableApiUsage: `packages/aws/s3/s3.client.ts:123` `effect/Bytes#concat`; 59 modules, top: `@effect/vitest` 423,
  `effect/schema/Model` 67, `effect/FileSystem` 47, `effect/http-api/HttpApiSchema` 47.
- experimentalApiUsage: `apps/web/app/main.ts:13` `effect/ui/html/HtmlHydrate#hydrate`; 12 `effect/ui` modules.

## 3. Wider scopes for the ambient bans and `anyUnknownInErrorContext`

Bans (`globalDate`, `globalDateInEffect`, `cryptoRandomUUID(InEffect)`, `globalFetch(InEffect)`, `processEnv(InEffect)`)
at error in the base for every workspace (`work/bans.txt`): 36 findings, all in tests, 0 outside.

| Diagnostic | Count | Where |
|---|---|---|
| globalDateInEffect | 20 | kernel/data 13 (`__e2e__`), packages/schema 7 (`__tests__/schema-row-codec.test.ts:86`) |
| globalDate | 12 | kernel/data `__e2e__` (`chat.entity.e2e.ts:18`) |
| cryptoRandomUUID | 1 | `packages/aws/__tests__/testing/e2e/aws.test-util.ts:11` |
| cryptoRandomUUIDInEffect | 1 | `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:41` |
| globalFetchInEffect | 1 | `apps/web/__tests__/vite.config.test.ts:54` |
| processEnvInEffect | 1 | `apps/web/__tests__/vite.config.test.ts:72` |
| globalFetch, processEnv | 0 | |

So a ban on every workspace outside tests (kernel, packages, runtime, scripts, apps/api, apps/workers, apps/web,
non-test files) has 0 findings today.

`anyUnknownInErrorContext` with the test override removed (`work/anyunk.txt`): 12, all tests —
application/core 9 (`chat-assistant.llm.test.ts:301`, `chat-store.service.test.ts:205`, `chat-messager.service.test.ts:481`),
runtime/__tests__ 3.

## 4. Plugin options that change what is refused

| Option | Default | Here | Effect |
|---|---|---|---|
| ignoreEffectErrorsInTscExitCode | false | default | errors fail tsc |
| ignoreEffectWarningsInTscExitCode | false | default | warnings fail tsc |
| ignoreEffectSuggestionsInTscExitCode | true | default | suggestions never fail tsc |
| includeSuggestionsInTsc | true | false | suggestions not printed by tsc |
| diagnostics | true | default | master switch |
| skipDisabledOptimization | false | default | off rules still run so a directive can turn them on |
| keyPatterns | service+custom `default`, skipLeadingPath `src/` | default | key formula for deterministicKeys; patterns `default`, `package-identifier`, `default-hashed`, `identifier`; targets service, error, custom, taggedClass |
| extendedKeyDetection | false | default | constructors with `@effect-identifier` count for deterministicKeys |
| allowedUnstableApis / allowedExperimentalApis | [] | default | allowlist by `package/module` subtree or `#export`, so the two stability rules can be raised with the modules used by choice exempt |
| allowedDuplicatedPackages | [] | default | exemptions for duplicatePackage (warning, 0 today) |
| barrelImportPackages / namespaceImportPackages | [] | default | feed preferBarrelImport / preferNamespaceImport; with [] they find nothing |
| importAliases, topLevelNamedReexports | {}, ignore | default | how imports are resolved/followed |
| brandedSchemaClasses | Class, TaggedClass, Error, TaggedError, Opaque | default | scope of schemaClassMissingBrand |
| pipeableMinArgCount | 2 | default | threshold of missedPipeableOpportunity |
| overrides | (per-file include/exclude + options) | 2 entries | per-glob severities and the options above |

No "strict" or preset switch exists in the tsconfig plugin; the `strict` preset exists only for Oxlint (§8).

## 5. Directives

Regex in the binary: `@effect-diagnostics(-next-line)?\s+([\w:\-*]+(?:\s+[\w:\-*]+)*)`. Tracked files hold 0 directives in code
(`git ls-files ':!repos' | xargs grep -n '@effect-diagnostics'` → only `docs/knowledge/roadmap.md:1161`).
Probe in the copy (`packages/schema/zz-probe.ts`, removed):

- `// @effect-diagnostics-next-line floatingEffect:off` over a line with no finding → `warning TS377000: @effect-diagnostics directive has no effect.` (fails tsc -b).
- same with an unknown rule name, and with a rule that is `off` in config → same TS377000.
- a next-line directive that does silence a finding → nothing.
- a reason after the rule (`floatingEffect:off -- why` or `… because …`) → accepted, silences, no report.
- a file-level `// @effect-diagnostics floatingEffect:off` with no effect → not reported.
- No option requires a reason; none found in schema.json. TS377000 has no name in the schema, so its severity is not configurable there (unverified beyond the schema).

## 6–7. `@effect/oxc` (vendored `repos/effect/packages/tools/oxc`, Effect 4.2.1 pin)

`package.json`: `"private": true`, version 0.0.0, dep `@oxlint/plugins ^1.95.0`, peer `typescript >=5.0.0 <7.0.0`.
Registry: `npm view @effect/oxc` → E404, not published. No dprint or formatter part in this package (only
`oxlintrc.json` and `src/oxlint/`). Effect's `.oxlintrc.json` loads it as `jsPlugins` and turns all five rules on
(`effect/no-bigint-literals`, `no-import-from-barrel-package` off in test/examples/scripts folders).

Bun 1.5.0 loads it: `[lint] plugins = [{ name = "effect", specifier = "<abs>/src/oxlint/index.ts" }]`
(Bun docs `bun-types/docs/lint/plugins.mdx:37-45,105-113`). First run failed: `Cannot find package 'typescript'
imported from …/no-unused-internal.ts`; with `typescript@6.0.3` installed beside the plugin copy it loaded and ran
(`Linted 361 files [3.50s]`). Output `work/lint-oxc.json`.

| Rule | Refuses | For users or Effect's repo | Loads in bun lint | Findings (total / outside / tests) |
|---|---|---|---|---|
| no-bigint-literals | any bigint literal, fix to `BigInt("…")` | Effect's repo (old targets); project target is ESNext | yes | 2 / 2 / 0 (`application/supporting/usage/adapters/llm-price-page.client.ts:28` `1_000n`, `…/llm-usage.util.ts:19`) |
| no-import-from-barrel-package (Effect's options) | value imports from `effect`, `effect/<lowercase>`, `@effect/<pkg>`, relative index files; asks `import * as X from "effect/X"` | Effect's repo convention (tree-shaking of its own sources) | yes | 1408 / 543 / 865 (`application/core/chat/adapters/chat-assistant.llm.ts:2` "Use import * as Arr from \"effect/Array\"") |
| no-js-extension-imports | `.js/.jsx/.mjs/.cjs` in relative imports | Effect's repo | yes | 0 |
| no-opaque-instance-fields | instance members in `Schema.Opaque` classes | users of Schema.Opaque (same as tsgo `schemaOpaqueInstanceMember`, default error) | yes (probe fired) | 0 |
| no-unused-internal | unused `@internal` exports, their re-export or use in public types (needs the TS 5/6 JS API) | Effect's repo | yes with typescript 6 beside it | 0 (no `@internal` in the tree) |

## 8. effect-tsgo's Oxlint preset

`node_modules/@effect/tsgo/oxlint-presets/`: `recommended` (100 rules: the default-enabled diagnostics, 87 warn,
13 error), `strict` (the same 100 at error), and per-category `correctness` 26, `antipattern` 21, `effect-native` 29,
`style` 79, `maintainers` 1 (`api-stability-leak`). Rule names `effecttsgo/<kebab>`, one per language-service
diagnostic (docs give an "Oxlint name" for each). They run in a standalone Oxlint 1.96.0/1.97.0 whose native binding
`effect-tsgo patch --oxlint` replaces (or `effect-tsgo oxlint`, which preloads `lib/oxlint-bridge.cjs` to swap
`@oxlint/binding-*/oxlint.*.node` in `process.dlopen`), with `oxlint-tsgolint` 7.0.2009 or tsrs for types.
Not loadable by bun lint: `bun lint --rule 'effecttsgo/floating-effect: error'` → `Unknown rule`; `plugins = ["effecttsgo"]`
→ `Neither eslint-plugin-effecttsgo nor effecttsgo is installed`. The preset adds no check `tsc -b` cannot run: the
`strict` preset equals setting every default-enabled diagnostic to error in `diagnosticSeverity`, whose extra findings
here are the suggestion-default rows above (unnecessaryEffectGen 6, lazyEffect 6, schemaClassMissingBrand 24, schemaNumber 5,
preferTypedSchemaDecoder 3, multipleCatchTag 2, flatMapConditionalToFilterOrFail 1) plus unstableApiUsage 962 and
experimentalApiUsage 17. Registry: `@effect/tsgo` latest is 0.79.0 (pin 0.77.1).

## 9. Other published lint plugins for Effect

| Package | Newest (date) | Rules | Effect 4 | Runs where | Findings here |
|---|---|---|---|---|---|
| @effect/eslint-plugin | 0.3.2 (2025-04-24), repo Effect-TS/eslint-plugin | `dprint` (formats via dprint), `no-import-from-barrel-package`; config `disable-conflict-rules` | no effect dependency; version-agnostic | ESLint plugin (bun lint loads ESLint plugins); dprint duplicates bun fmt | not run |
| oxlint-plugin-effect | 0.32.4 (2026-11-17), cevr/effect-oxlint @ c3326134 | ~70 public rules, `recommended` 67 at error (noTryCatch, noThrowStatement, noUnboundedConcurrency, noRunPromise, noSilentCatchAll, noUnboundedRetry, requireSuppressionReason, requireForceKillAfter, noComments, noTernary, noNullish …) | peer `effect >=4.1.0 <5` | jsPlugin; loads in bun lint 1.5.0 (tried) | 575 / 261 / 314, below |
| @enfect/oxlint | 0.14.0 (2026-12-20), mpsuesser/enfect | ~73 (avoid-try-catch, avoid-untagged-errors, avoid-process-env, effect-run-in-body, imperative-loops, no-barrel-imports …) | depends on effect 4.2.1; README: "Oxlint and Bun lint plugin for Effect v4" | jsPlugin | not run |
| @opsydyn/oxlint-effect | 2.8.0 (2026-12-15), opsydyn/oxlint-effect @ ffab06f4 | ~178 `linteffect/*` in 20 groups; Effect 3 and 4 presets | v3 and v4 | jsPlugin, optional type-aware | not run |
| @phibkro/oxlint-effect-plugin | 0.2.0 (2026-10-04) | not read | deps `@effect/tsgo 0.48.0`, `typescript 7.0.2` | peer oxlint ^1.56 | not run |
| @systemfsoftware/oxlint-plugin-effect-schema | 6.2.3 | Schema declarations, tagged errors | peer effect ^4.2.1 | jsPlugin, pnpm workspace readers | not run |
| @systemfsoftware/oxlint-plugin-effect-platform | 3.0.3 | platform entrypoints, I/O boundaries | peer effect ^4.1.4 | depends on oxlint ~1.93 | not run |
| eslint-plugin-effect | — | npm E404 | | | |
| @voila.dev/biome-plugins | 0.1.1 | GritQL rules for Biome | | Biome only | n/a |

oxlint-plugin-effect 0.32.4 `recommended` through bun lint (`work/lint-ope.json`, `work/lint-ope.tally`):

| Rule | Total / outside / tests | Sample |
|---|---|---|
| noComments | 195 / 125 / 70 | conflicts with comment-says-why |
| noNullish | 91 / 23 / 68 | `application/core/chat/data/message.entity.ts:21`; conflicts with absence-spelled-by-its-kind (null in rows) |
| noGlobals | 58 / 7 / 51 | `.misc/lint/rule-filters.mjs:37` process.argv |
| noInlineProvide | 54 / 4 / 50 | `apps/workers/workers.main.ts:23` |
| noTernary | 49 / 23 / 26 | |
| preferTaggedConstructors | 27 / 4 / 23 | |
| noAs | 18 / 16 / 2 | `packages/aws/queue/queues.ts:108` |
| noShapeInSymbolNames | 16 / 16 / 0 | |
| noUnknownParameters | 9 / 7 / 2 | |
| noNewError, noThrowStatement | 8 / 4 / 4, 2 / 2 / 0 | `apps/web/app/main.ts:11` |
| noNodeBuiltinImport, noModulePathFacts | 7 / 7 / 0 each | |
| requireForceKillAfter | 3 / 3 / 0 | `scripts/scripts-program.service.ts:75` ChildProcess.make without forceKillAfter: waits for exit with no bound |
| requireSuppressionReason | 3 / 0 / 3 | `packages/schema/__tests__/schema-row-codec.test.ts:59` `@ts-expect-error` |
| noUnboundedConcurrency | 2 / 1 / 1 | `apps/workers/workers.main.ts:18` (`concurrency: 'unbounded'` over the fixed `AppQueues` list) |
| others | ≤4 each | noAsyncFunction, noChainedTypeAssertions, noUnsafeDictionaryType, noKnownValueWidening, noTestLifecycleHooks, noPromiseChainsInTests, preferServiceOf, noUnknownReturns, noFixedWaitInTests, noNewPromise, noObjectParameters |
