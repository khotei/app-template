# L30: the Effect upgrade, what it brings, and its review

An `implementer` (`opus medium`), two `researcher`s (`opus high`), a `reviewer` of the bump and a second reader (`opus medium`); 694,914 tokens.

## Summaries

- effect: Effect 4.2.2 is a large patch release (246 changelog entries in `effect` alone), mostly for effect/ui kits, MCP, RPC and cluster, which this project barely uses. For this project it is a small upgrade.
Nothing has to change beyond the one line already made (`RequestRejectedError` in `llm-call.ts`).
One behaviour the project relies on changed, for the better: an Anthropic monthly spend-limit 429 is now a non-retryable quota error, so it is no longer retried twice.
One cosmetic effect: `start-app --help` now prints the default mode twice; dropping three words fixes it. The Postgres fixes (lost sessions, interrupted transactions) come free.
It removes the cause of none of the project's WORKAROUND markers. I saw no deprecation of a name the project uses, though I did not read every changed file.

- tsgo: @effect/tsgo 0.80.0 is a small, safe step from 0.77.1: three new hints, one wider check, one crash fix, and support for TypeScript 7.1.2. The patch step and existing config names work unchanged.
In my copy, `make typecheck` passes at 0.80.0 with 0 errors, no code edit and the same time (about 4.3 s).
Recommendation: bump now, as a two-line pin and lockfile change. The main reason is a crash in a check this project sets to error: at 0.77.1 one valid pipe shape makes `tsc` panic.
None of the gaps the project wrote down is closed, so its docs and `Later` items stay true.
Keep `typescript` at 7.0.2: 7.1.2 gives 15 new TS2883 errors and is a separate piece of work.

- bump-review: The bump is clean; I found no defect. Only the seven pins of the effect catalog moved, 4.2.1 to 4.2.2, and the lock holds one copy of effect.
repos/effect is byte-for-byte the tree of the upstream tag effect@4.2.2, and the vendor pull touches nothing outside it.
In my copy: typecheck, lint and api-client-check exit 0; unit 89 files, 504 tests passed; the regenerated API contract and web client are identical.
The one code line (an arm for the new RequestRejectedError reason) is needed and correct.
Two notes: an Anthropic spend-limit 429 is no longer retried, and the squash into main must carry the two git-subtree lines.

## refutedOrCorrected

- CORRECTED effect/web-ui-changes [worth-knowing] repos/effect/packages/effect/CHANGELOG.md:435, #11681: "`Component.provide` with only Layers no longer bundles the code that restores hosted providers' saved state"; :203, #12156 adds `HtmlServer.renderToStream` and a `deadline` option || ours: apps/web/features/health/health-panel.ts:64 `export const HealthPanel = Component.provide(` || proposal: Nothing. The client bundle may get a little smaller. `deadline` is not needed while the panel is `{ server: false }`. || shown: read only; bundle size not measured || TRUE INSTEAD: The client bundle gets larger, not smaller. `vite build` of apps/web in two copies: 4.2.1 gives `index-*.js 464.59 kB, gzip 153.18 kB`; 4.2.2 gives `475.46 kB, gzip 157.23 kB`, about 11 kB more (4 kB gzipped, +2.6%). The server file is unchanged at 46.54 kB. The rest holds: `HealthPanel` is `Component.provide(..., { server: false })`, and `deadline` is an opt-in option of `layerHttp`, which without it still calls `renderToHtml`.

- CORRECTED tsgo/T9-patch-mechanism-and-TypeScript-versions [worth-knowing] The CLI (`dist/effect-tsgo.cjs`) changes only its rule and version tables and adds `EFFECT_TSGO_TSRS_DIR`, for relocated tsrs builds. README of 0.80.0: TypeScript `7.0.2`, `7.1.0-beta`, `7.1.1-rc`, `7.1.2`, `7.2.0-dev.20261217.1`; 0.77.1 had no `7.1.2`. || ours: package.json:42 `"typescript": "7.0.2"`; docs/knowledge/tooling.md:535 "it embeds one TypeScript version" || proposal: Leave `typescript` at 7.0.2 in this change. 0.80.0 now makes 7.1.2 (npm `latest`) possible as its own task: 15 TS2883 errors first need type annotations or directly declared packages, in apps/api, apps/workers and apps/e2e. The line at tooling.md:535 is already loose, since each release ships builds for several TypeScript versions. || shown: Diffed the two CLI files and READMEs. Copy at tsgo 0.80.0 with typescript 7.1.2: installs and patches (7.1.2+effect-tsgo.0.80.0), `make lint` exit 0, `make typecheck` exit 2 with 15 errors, all TS2883. Examples: `apps/api/api.layer.ts(48,14): The inferred type of 'ApiLeavesLayer' cannot be named without a reference to 'PgClient'`; `apps/e2e/testing/stand.test-layer.ts(96,14): … 'layerStandTest' … 'SdkError'`. They come from the compiler, not from an Effect diagnostic; no error at 7.0.2. || TRUE INSTEAD: The proposal holds (leave TypeScript at 7.0.2), but `15 errors, all TS2883` is only what appears over declaration files left by an earlier 7.0.2 build. A clean checkout on typescript 7.1.2 with tsgo 0.80.0 gives 34 errors: 6 TS2883 in apps/api and apps/workers, then 28 others in apps/e2e and runtime/apps (TS2305, TS2345, TS2375, TS2379, TS6305 and Effect diagnostics TS377003, 377004, 377030, 377034). At least the TS6305 and TS2305 ones follow from the two apps emitting no declarations. So CI would show 34, runtime/apps among them, and fixing the first 6 uncovers the 9 TS2883 of apps/e2e/testing/stand.test-layer.ts.

## missed

- The web's client bundle grows with the bump, and no reader measured it (one guessed it would shrink): `bunx --bun vite build` in apps/web gives `index-*.js` 464.59 kB (gzip 153.18 kB) on 4.2.1 and 475.46 kB (gzip 157.23 kB) on 4.2.2, about +4 kB gzipped. No action needed; one line for the PR description. The cause was not traced.

- Nothing else in the changelogs of effect, sql-pg, vitest, platform-bun, platform-node, platform-node-shared, openapi-generator and ai-anthropic was found to change what the project does. Two entries that look relevant are not. #11988 (`.pipe` returning before its last function) is a Bun 1.4.5 miscompile whose fix was on Bun's main by 2026-12-12 (oven-sh/bun#50400); the project pins bun@1.5.0, released 2026-12-18. #12206 (`Pool.reserve` stalls) concerns multiplexed Postgres pools: `multiplex` defaults to false (repos/effect/packages/sql/pg/src/PgPool.ts:180) and the project never sets it.

## confirmed

- effect/anthropic-spend-limit-not-retried [act] repos/effect/packages/ai/anthropic/CHANGELOG.md:12, #11800: "Report Anthropic 402 billing errors and 429 spend limit errors as non-retryable `QuotaExhaustedError` instead of `UnknownError` and `RateLimitError`, and expose Anthropic's `error.details.error_code`". Code: repos/effect/packages/ai/anthropic/src/internal/errors.ts, `mapStatusCodeToReason`. || ours: kernel/llm/llm-call.ts:27 `error.isRetryable &&` (in `isRetryableSoon`), used by the retry at :80-84 (`times: 2`); :20 `toLlmError = ({ message }: AiError.AiError) => new LlmError({ message })` || proposal: Nothing to change in code; the relied-on behaviour changed for the better. A spend-limit 429 now fails at once instead of being resent up to twice. An ordinary 429, a 500 and a 529 stay retryable. Side effect: for a 402 the `LlmError` message is now the generic "Quota exhausted. Check your account billing and usage limits." instead of the provider's own text. Optional, small: a unit case that a spend-limit 429 is not retried. || shown: Ran one probe under 4.2.1 and 4.2.2 in scratch copies, AnthropicLanguageModel over a fake HttpClient. 429 with `enforced_spend_limit_reached`: old `RateLimitError retryable true`, new `QuotaExhaustedError retryable false`. 402: old `UnknownError`, new `QuotaExhaustedError`, both not retryable. 429 plain, 500, 529 and 400: same in both. The project's own `LlmCall.retry` was read, not run on these answers.

- effect/request-rejected-error-arm [act] repos/effect/packages/effect/CHANGELOG.md:67, #11845: "Add experimental `LanguageModel.layerProviderTransformer` to wrap every language model provider request, and `AiError.RequestRejectedError` for requests refused locally. Update exhaustive matches on `AiErrorReason`" || ours: kernel/llm/llm-call.ts:48 `RequestRejectedError: () => false,` || proposal: Already done in this range, one line; nothing left. `false` (not a transport error) fits a request that was refused locally and never sent. || shown: Read the diff of 13bc1a9615..HEAD outside repos/: only bun.lock, package.json and this line changed.

- effect/cli-help-default-twice [act] repos/effect/packages/effect/CHANGELOG.md:103, #12086: "CLI `--help` now shows static `Flag.withDefault` and `Argument.withDefault` values" || ours: scripts/stage/start-app.command.ts:17 ends with `Default: ${defaultAppMode}` and :19 has `Flag.withDefault(defaultAppMode)` || proposal: Cosmetic, optional: drop ` Default: ${defaultAppMode}` from the description, one line. The other flags' `Default:` texts describe a prompt or an .env key, not a static default, so they stay. The two flags defaulting to `false` (scripts/scripts-confirm.ts:20, scripts/worktree/create-worktree.command.ts:18) gain nothing in the help, by the code read. || shown: Ran `start-app --help` through Command.runWith in both copies. 4.2.2 prints `Default: dev (choices: dev, local, stack) (default: "dev")`; 4.2.1 prints it without the last part.

- effect/postgres-connection-fixes [worth-knowing] repos/effect/packages/sql/pg/CHANGELOG.md:15, #11936: "fail active statements immediately and close the connection when PostgreSQL reports `FATAL` or `PANIC`"; :13, #12160: "Fix interrupted `PgConnection.pin`, `PgClient` reservations and transactions leaving a pooled connection permanently unavailable". repos/effect/packages/effect/CHANGELOG.md:299, #11994 (statements after a lost session fail with the connection's own error, not "transaction has already ended"); :371, #11615 (interrupting `withTransaction` also stops an unanswered `BEGIN`); :373, #12053 (connection released when `begin` throws). || ours: packages/db/db-transaction.ts:19 `sql.withTransaction(self).pipe(Effect.catchTag('SqlError', (error) => Effect.die(error)))`; kernel/data/database.client.ts:52 `PgClient.layerConfig({ ssl: ..., url })` || proposal: Nothing. The gain is for long-lived processes (one pool for the workers' life) and for a database that drops sessions: clearer errors, no pool slot lost after an interruption. || shown: read only (PgClient.ts, PgConnection.ts, SqlClient.ts, Pool.ts diffs)

- effect/config-provider-underscore-keys [worth-knowing] repos/effect/packages/effect/CHANGELOG.md:147, #12203: "Fix `ConfigProvider.fromEnv` not finding structs, records, and arrays under path segments that contain `_`". Unnamed in the entry: a key that prefixes another key is now looked up as a record node carrying a value. || ours: application/core/chat/infra/settings/user-run-limit.ts:22-23, `USER_ACTIVE_RUNS_LIMIT` beside `USER_ACTIVE_RUNS_LIMIT_ENABLED`, the pair in .env.example with this shape || proposal: Nothing; the change does not alter what the project reads. || shown: Ran the project's `ConfigToggle.build` on these two keys (a plain number schema in place of `RunLimit`) under both versions, through fromEnv and fromDotEnvContents. Five cases (both set, on but limit missing, off, off and missing, none) gave identical output; on-but-missing still fails with a ConfigError.

- effect/concurrent-foreach-rewrite [worth-knowing] repos/effect/packages/effect/CHANGELOG.md:139, #12054: "Fix concurrent `Effect.all` and `Effect.forEach` so a sibling failure during startup skips pending work and waits for interrupted fibers to finish cleanup". Code: `iterateConcurrentImpl` in repos/effect/packages/effect/src/internal/effect.ts is rewritten. || ours: apps/workers/workers.layer.ts:64 `{ concurrency: 'unbounded', discard: true }`; kernel/data/file/file.repository.ts:34; packages/aws/queue/message-queue.ts:190 (`Effect.partition`); scripts/scripts-program.service.ts:94 || proposal: Nothing. Failing siblings are now cleaned up before the error surfaces. It is a rewrite of a core path, so look here first if a concurrency oddity appears after the bump. || shown: read only (the rewritten function's diff)

- effect/vitest-reports-every-failure [worth-knowing] repos/effect/packages/vitest/CHANGELOG.md:13, #11965: "Report every failure of an Effect test to Vitest, including finalizer failures after a timeout, instead of logging them alongside a single squashed error" || ours: 112 test files import @effect/vitest, e.g. apps/web/__tests__/features/health/health-panel.test.ts:1 `import { afterEach, assert, describe, it, vi } from '@effect/vitest'` || proposal: Nothing. A failing test's output changes shape: several failures arrive as one AggregateError, and are no longer also logged. || shown: Read the diff. Ran 15 unit files (packages/schema, config, db, kernel/llm, scripts stage) at 4.2.2 in a scratch copy: 89 tests passed. No failing test was run to see the new output.

- effect/child-process-fixes [worth-knowing] repos/effect/packages/platform/node-shared/CHANGELOG.md:18, #12182: "Fix `NodeChildProcessSpawner` leaking file descriptors when a command's scope closes with unread output"; :16, #12224: reading output after the scope closes "now always fails with a `PlatformError`" || ours: scripts/scripts-program.service.ts:91-97, stdout read inside `Effect.scoped` || proposal: Nothing. The project reads the output before the scope closes, so the stricter behaviour does not reach it. || shown: read only

- effect/httpapi-field-errors [worth-knowing] repos/effect/packages/effect/CHANGELOG.md:221, #11757: "Preserve field-level validation errors in `HttpApiBuilder` for a single payload schema with a failing literal field" || ours: apps/rest-api/chat/chat.http.ts:45 and :60, single-struct payloads with no literal field || proposal: Nothing today; the first payload with a literal field will get field-level issues in its 400. The implementer reports the OpenAPI snapshot and generated client unchanged. || shown: read only

- effect/provider-transformer [worth-knowing] repos/effect/packages/effect/CHANGELOG.md:67, #11845: experimental `LanguageModel.layerProviderTransformer`; example in repos/effect/ai-docs/src/71_ai/40_provider-transformer.ts || ours: kernel/llm/llm.client.ts:79 `private static readonly recordRequests = (`, which wraps the Anthropic client by hand; :114-115 `createMessageStream` dies || proposal: Do not adopt now. The hook sees the prompt and tools but not the model, `max_tokens` or payload, which the `Unanswered` usage record needs (:93-95). Worth a look, as a design question, if replies start streaming or a second provider is added. || shown: read only (LanguageModel.ts `ProviderOptions` and the example)

- effect/testing-spy [worth-knowing] repos/effect/packages/effect/CHANGELOG.md:145, #11923: "Add `Spy` to `effect/testing` to record, inspect, and wait for function calls and Effect executions" (marked unstable) || ours: application/core/chat/__tests__/testing/chat-repository.test-fake.ts, hand-written `Ref` recorders || proposal: Optional, medium: could replace simple call recorders in tests. It would not replace fakes that hold state or answer. It is unstable, so waiting costs nothing. || shown: read only

- effect/schema-internals-refactor [worth-knowing] Performance work on schema construction and decoding (#11889, #11916, #12011, #12051): repos/effect/packages/effect/src/internal/schema/make.ts `make` is split into `makeSchema`/`makeWrapper`, with large diffs in Schema.ts and SchemaAST.ts || ours: packages/schema/schema-model.ts:41 `field?.ast.context?.constructorDefault`; packages/schema/schema-row-codec.ts:55 `field.schema.to.identifier === 'Override'` || proposal: Nothing now. These two helpers read schema structure rather than a documented helper, so they are the first place to check on each Effect bump. || shown: Read the diffs; ran the packages/schema unit files at 4.2.2 (within the 89 passing tests).

- effect/workarounds-not-removed [worth-knowing] No 4.2.2 change removes the cause of a WORKAROUND marker. Record.ts and Struct.ts are not in the diff; `Schema.toTaggedUnion` keeps its type; HtmlServerVite still reads `entry.prerender`; the undici client is unchanged. || ours: packages/config/config-fields.ts:43,66; packages/schema/schema-model.ts:59; packages/schema/schema-row-codec.ts:94; packages/schema/schema-union.ts:8; apps/web/server/main.ts:33; apps/web/vite.config.ts:12; apps/workers/workers.layer.ts:30; kernel/llm/llm.client.ts:23; packages/config/writer/config-writer.ts:27 || proposal: Keep them all. || shown: Ran a request through `NodeHttpClient.layerUndici` under Bun 1.5.0 with both versions: both fail with `dispatcher.request is not a function`. The others are read only. The remaining markers name Alchemy, floci, Vite, Drizzle, tsc or Bun, not Effect.

- effect/error-equality-workaround [worth-knowing] Not a 4.2.2 change: repos/effect/packages/effect/src/internal/equal.ts:6 `const errorSiteKeys = ["line", "column", "sourceURL", "originalLine", "originalColumn"]`, already there at 13bc1a9615 || ours: packages/testing/schema.test-util.ts:12 `WORKAROUND(no issue): Bun puts its own position keys on an `Error` once the JIT compiles the code` || proposal: Its stated reason looks out of date, since `Equal.equals` ignores those keys in both versions. A separate small task could retest it and simplify `assertSchemaEquals`; not part of this bump. || shown: Compared 100,000 pairs of equal `Data.TaggedError` values with `Equal.equals` under Bun 1.5.0: 0 unequal in both versions. In that run both sides of every pair had the same keys, so the original random mismatch was not reproduced; the code reading is the stronger evidence.

- tsgo/T1-bump-now [act] npm holds five versions in the range: 0.77.1, 0.78.0, 0.78.3, 0.79.0, 0.80.0. The changelog also lists 0.78.1, 0.78.2 and 0.79.1, which were never published to npm; 0.78.3 and 0.80.0 carry their changes. Source: `_packages/tsgo/CHANGELOG.md` in Effect-TS/tsgo at tag @effect/tsgo@0.80.0 (the npm tarball has no changelog). || ours: package.json:41 `"@effect/tsgo": "0.77.1"`; Makefile:157 `bunx effect-tsgo tsc -b`; package.json:17 `"prepare": "husky && effect-tsgo patch"` || proposal: Bump now to 0.80.0. Cost: one line of package.json plus bun.lock. No code fix, no config name to change, no doc line made false. The alternative, staying, costs nothing today but keeps the crash of T2. || shown: Copy with the pin at 0.80.0: `bun install` ok and `Patched typescript`; `make typecheck` exit 0, 0 errors, 4.3 s against 4.2 s at 0.77.1. Bumping in place over an installed 0.77.1 also re-patched: `tsc --version` and `effect-tsgo tsc --version` both print 7.0.2+effect-tsgo.0.80.0, typecheck exit 0. The incremental cache is not stale after the bump: a planted error only 0.80.0 reports was found without `--force`.

- tsgo/T2-crash-allOfMapToForEach [act] CHANGELOG 0.78.2 (reaches npm in 0.78.3), PR #1214: "Fix a crash (nil pointer dereference) in the `allOfMapToForEach` rule when a data-last `Effect.all` in a pipe follows a bare function reference step, such as `Record.fromEntries`." || ours: tsconfig.base.json:77 `"allOfMapToForEach": "error"`. The tree does not hold the shape today, since typecheck passes at 0.77.1. || proposal: Covered by the bump. Until then, anyone who writes `pipe(xs, Arr.map(f), Record.fromEntries, Effect.all)` gets a Go stack trace from the typecheck gate instead of a diagnostic. || shown: Planted that pipe in kernel/config of both copies. 0.77.1: `panic: runtime error: invalid memory address or nil pointer dereference` in ast.IsOuterExpression, exit 2. 0.80.0: no output, exit 0.

- tsgo/T3-errorPayloadShadowsName-wider [worth-knowing] CHANGELOG 0.78.0, PR #1201: "`errorPayloadShadowsName` now reads the payload from its type instead of the syntax, so it also reports a `name` field when the payload is declared away from the class" (an interface, a fields constant, a spread, a helper). The error now sits on the `extends` element, not on the field. || ours: tsconfig.base.json:96 `"errorPayloadShadowsName": "error"`; docs/knowledge/tooling.md:638 "an error class with a field called `name`" || proposal: Nothing to do beyond the bump. The gate gets stronger, and the project's error classes have no new finding. The doc sentence stays true. || shown: Probe with three error classes. 0.77.1 reports only the inline payload (9,57). 0.80.0 reports all three: shared fields constant (6,24), interface payload (8,24), inline (9,24). The project's tree at 0.80.0: 0 findings.

- tsgo/T4-two-new-Option-diagnostics [worth-knowing] CHANGELOG 0.79.0: new `optionMatchToCombinator` (TS377241) and `optionMatchBooleanToPredicate` (TS377246), both default `suggestion`, both with a quick fix. They refuse an `Option.match` that only unwraps (use `Option.getOrNull`, `getOrUndefined`, `getOrElse`, `toArray`) or only folds to booleans (use `Option.isSome`, `isNone`, `exists`). || ours: .claude/rules/effect/modules.md, effect-module-for-the-shape: "an `Option` read by its combinators". Their sibling is already a gate: tsconfig.base.json:80 `"optionMatchToFromOption": "error"`. The tree has 17 `Option.match` lines. || proposal: Options. (a) Leave the default: editor hint only, gate unchanged. (b) Set both to `error` beside `optionMatchToFromOption`: two config lines, 0 code fixes, and the doc's "Thirteen names hold forms the Effect rules ask for" (docs/knowledge/tooling.md:683) becomes fifteen. This is the owner's choice and can be apart from the bump. || shown: Ran 0.80.0 over the project with every diagnostic it lists set to `error`: neither name appears, so 0 findings.

- tsgo/T6-documented-gaps-still-open [worth-knowing] No changelog entry from 0.78.0 to 0.80.0 touches these gaps. The shipped rule pages for schemaClassMissingBrand, strictEffectProvide, processEnv, globalDate, globalFetch and globalTimers are identical in both versions. || ours: docs/knowledge/tooling.md:710-714 (what passes) and 676-682 (`Model.Class` is not read); docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:15965-15971 (`Later`, from L25's review) || proposal: Keep the doc lines and the `Later` item as they are; review still holds these cases. Result per gap at 0.80.0: idle file-wide `*:off` not reported, OPEN (an idle file-wide `globalDate:off` too); `Stream.provide(layer)`, OPEN; `Temporal.Now.instant()` and `zonedDateTimeISO()`, OPEN; `window.fetch` and `window.setTimeout` in apps/web, OPEN (`self.fetch` too, while `globalThis.fetch` is caught by both versions); `Bun.env` and destructured `process.env`, OPEN (spread and `node:process` env too); `Model.Class` without a brand, OPEN. || shown: Planted each case beside a control in kernel/config and apps/web/shared of both copies. Every control was reported (`new Date()`, `process.env['X']`, `Effect.provide(layer)`, `fetch`, `setTimeout`, `Schema.Class`), no gap case was. The two versions' outputs differ only in the errorPayloadShadowsName lines of T3.

- bump-review/B1-anthropic-spend-limit-not-retried [worth-knowing] repos/effect/packages/ai/anthropic/CHANGELOG.md, 4.2.2, PR #11800: "Report Anthropic 402 billing errors and 429 spend limit errors as non-retryable `QuotaExhaustedError` instead of `UnknownError` and `RateLimitError`". In code: repos/effect/packages/ai/anthropic/src/internal/errors.ts:290 (`case 402`) and :316 (`metadata.errorCode === "enforced_spend_limit_reached"`). || ours: kernel/llm/llm-call.ts, isRetryableSoon: `error.isRetryable && Duration.isLessThanOrEqualTo(LlmCall.getRetryAfter(error), Duration.seconds(30))`. An Anthropic 429 with error_code enforced_spend_limit_reached used to be a RateLimitError, asked again up to twice when its retryAfter was at most 30 s. It now fails at once as an LlmError. Ordinary 429s stay RateLimitError. || proposal: No code change: this is the better behaviour, and the existing QuotaExhaustedError arm covers it. The implementer left it under Unverified and the bump commit does not mention it, so one sentence in the PR description would record it. || shown: Read the diff of errors.ts and AiError.ts between 13bc1a9615 and HEAD; QuotaExhaustedError.isRetryable returns false (AiError.ts:570). No request was sent, so the change in our retry is read only.

- bump-review/B2-subtree-lines-in-pr-body [worth-knowing] Commit 81e71a8b1a carries `git-subtree-dir: repos/effect` and `git-subtree-split: 41ae3ce37fa43400c9ec758dfaaaa07ee7708e82`. || ours: .claude/rules/workflow/pull-requests.md, squash-merge-with-the-description (strict): a PR that pulls a vendored repository "carries that pull's `git-subtree-dir:` and `git-subtree-split:` lines in its description, each at a line's start and outside the `<!-- … -->` block". || proposal: When this work reaches main by squash, put both lines in that PR's description. Without them the next `make vendor-effect` would start from the old split 97bb35b0d0. Two lines of text; nothing in the commits to fix. || shown: git log -1 --format=%B 81e71a8b1a | grep git-subtree; the previous bump 91187959de (#117) carries the same two lines in its squash body. No PR description was available to check.

## unjudged

## unverified

- effect: I did not read every one of the 243 changed files in packages/effect/src. The core, schema, SQL, HTTP, AI, CLI, config, vitest and process diffs were read, some only in part; ui kit, MCP, RPC and cluster were judged by changelog entry and by the absence of an import.

- effect: `make check` exit 0, 504 unit tests, 144 e2e tests and the unchanged API snapshot and client are the implementer's report. I ran only 15 unit files (89 tests) at 4.2.2.

- effect: The Postgres, concurrency, child-process and HttpApi fixes were read in the diff, not reproduced.

- effect: That Anthropic really sends `error_code: enforced_spend_limit_reached` on a spend-limit 429 is the library's claim; my probe used a made-up response.

- effect: Whether Bun 1.5.0 still has the `pipe` miscompilation the library now avoids was not checked.

- effect: #12173 (for...in enumeration) and the new unstable `Assert` module were not examined in depth; a search for `for (const … in …)` in the project's .ts files found nothing.

- effect: Scratch copies and probe files remain under /private/tmp/claude-501/s/964436684703/scratchpad/l30-research/effect/. Nothing in the repository or any worktree was changed.

- tsgo: CI's Linux build of 0.80.0: everything ran on macOS arm64 only.

- tsgo: Unit and e2e tests were not run at 0.80.0. By reading alone, the bump only replaces the `tsc` binary, which those tests do not use.

- tsgo: The editor/LSP path: `tsc --lsp --stdio` started and answered `initialize` as 7.0.2+effect-tsgo.0.80.0, but my probe script failed to parse later messages in both versions, so go-to-definition was not confirmed in either.

- tsgo: Whether the 15 TS2883 errors under TypeScript 7.1.2 are the full list: more could appear once the first ones are fixed.

- tsgo: Which of the project's gates use the piping-flow recognition that 0.80.0 widened: not read in the source; only seen that none gives a new finding on the current tree.

- bump-review: The e2e run (22 files, 144 tests) was not repeated, as the brief forbids it; its counts come from the implementer's log. By the implementer's report it ran before the vendor pull, which changes only repos/effect.

- bump-review: The behaviour changes of the other upstream commits (Cache, Pool, Semaphore, SqlClient transactions, HttpClient, Match, Schema) were not assessed against the project; I judged only the bump, AiError.ts and ai-anthropic's errors.ts.

- bump-review: The four Alchemy peer ranges are read from the lock; Alchemy's run-time behaviour on effect 4.2.2 was not exercised in my copy.

- bump-review: The owner's words quoted in the commit as "part 507" match the brief, but a search of the ticket's lab.md at HEAD found no entry for part 507 or L30.

- bump-review: Not judged: the 886 vendored files under repos/effect line by line; I checked them only as identical to the squash commit's tree and by the split sha against the upstream tag.

## noEffect

- effect/other-core-changes: repos/effect/packages/effect/CHANGELOG.md: :129 #12204 `DateTime.add` near month ends; :411 #12118 `Locator.text` is now an exact match; :219 #12115 cheaper `HttpServerResponse.toWeb`; :445 #11719 `withSpan` honours `captureStackTrace`; #12089 semaphore lost wakeup; #12152/#12207 CLI parsing. Function.ts:1071 `pipe` avoids a Bun 1.4.5 miscompilation (oven-sh/bun#50400). || DateTime: only single-unit adds seen. Locator not used: searched `Locator|HtmlScene|fileWeb` (the one ui test uses `TestHost`). Semaphore: packages/aws/queue/queue-poll.ts takes and releases one permit with one taker. Bun is pinned at package.json:28 `bun@1.5.0`. || read only, plus git grep at HEAD

- effect/unused-areas: Most of the remaining entries: effect/ui kit components (Calendar, Menu, Dialog, Toast, Markdown), McpServer, RPC, cluster, Persistable, OTLP (`OtlpTracer.makeWith`), Jose/Jwk, MySQL, `HttpClient.retryTransient` || not used: no matching import seen in the project's Effect import list at HEAD outside repos/ || read only

- tsgo/T5-emptySchemaStructInTool: CHANGELOG 0.78.0: new `emptySchemaStructInTool` (TS377237, default `suggestion`). It reports `Schema.Struct({})` as the `parameters` of `Tool.make` or `Tool.dynamic` and suggests `Tool.EmptyParams`. || not used: searched `Tool\.make|Tool\.dynamic` in *.ts outside repos and docs, no hit || 0 findings on the project at 0.80.0 with the name set to `error`.

- tsgo/T7-directives-unchanged: No changelog entry changes the directives. || kernel/llm/llm.client.ts:92, apps/web/app/main.ts:18, runtime/templates/aurora-database.template.ts:18, each `// @effect-diagnostics-next-line <name>:off -- <why>` || Same result in both versions: a used `-next-line` directive silences its line; an idle one, or one with the wrong name, prints `TS377000: @effect-diagnostics directive has no effect`, and an idle one alone makes `tsc -b` exit 2. The project's three directives pass.

- tsgo/T8-pipe-rules-and-other-fixes: CHANGELOG 0.78.3: `missedPipeableOpportunity` no longer suggests a pipe that would reorder evaluation. 0.79.0: `missingPipeableSignature` skips signatures declared in another file. 0.80.0: rules built on piping flows now see data-first `Array.map`, `Array.flatMap`, `Chunk.map` and similar. || not used: neither name is set in tsconfig.base.json. Some of the project's gates may read piping flows, but none gave a new finding. || With suggestions printed, both versions give identical output on the project (984 unstableApiUsage, 17 experimentalApiUsage, 9 preferTypedSchemaDecoder, 1 flatMapConditionalToFilterOrFail). With every diagnostic set to `error`, only two counts move: missedPipeableOpportunity 26 to 24, missingPipeableSignature 18 to 16.

- bump-review/B3-pins-and-lock: package.json: seven pins of catalog "effect", each 4.2.1 to 4.2.2. bun.lock: eight packages changed version, the seven plus @effect/platform-node-shared, a dependency of the two platform packages. || Outside repos/, the range touches only bun.lock, kernel/llm/llm-call.ts and package.json. No other catalog, no workspace version and nothing under docs/tickets/ moved. || Diffed every resolved package of the old and new lock: only those eight differ, all at 4.2.2. The lock has one "effect@" entry, effect@4.2.2, and no 4.2.1. After bun install in my copy, node_modules/.bun holds one effect folder and one of each @effect package above. Who asks for effect: the workspaces through catalog:effect; the @effect packages by peer ^4.2.2; the @alchemy.run packages (docker, kubernetes, sql, test) by ~4.2.0; @effect-aws/commons by >=4.0.0-beta.66 <5.0.0; drizzle-orm by >=4.0.0. 4.2.2 satisfies each of these ranges.

- bump-review/B4-vendored-tree: Merge 1a66dd3315 of squash 81e71a8b1a: 886 files, all under repos/effect/. repos/effect/packages/effect/package.json says 4.2.2. || Vendored paths named by .claude/CLAUDE.md:19, docs/knowledge/ai.md:21, roadmap.md:949 and :1333, testing.md:212, tooling.md:736 and packages/aws/queue/queues.ts:192. || git ls-remote --tags gives 41ae3ce37fa43400c9ec758dfaaaa07ee7708e82 for effect@4.2.2, equal to the split line, with no peeled entry. HEAD:repos/effect and the squash commit's tree are the same object, 461adfd29c. git diff --name-only HEAD^1 HEAD lists 0 files outside repos/effect/. git cat-file -e passed for all eight paths checked, and RpcGroup.ts:312 still is `toHandlers`.

- bump-review/B5-request-rejected-arm: repos/effect/packages/effect/src/ai/AiError.ts:1562 adds RequestRejectedError: "Error indicating the application refused a request before it reached the provider", with isRetryable false. || kernel/llm/llm-call.ts:48: `RequestRejectedError: () => false,` || Removed the arm in my copy: make typecheck fails with TS2345 at llm-call.ts(35,29) and TS377029 at (60,34), as reported. With the arm it exits 0. In the project's source I read or searched, the name appears only at this arm.

- bump-review/B6-contract: No change in the generated OpenAPI document or in the output of @effect/openapi-generator for this project. || apps/rest-api/openapi.json and apps/web/shared/api.generated.ts are not in the range's diff. || Ran make api-snapshot in my copy (exit 0) and compared both files byte for byte with 13bc1a9615: identical. make api-client-check exit 0.

- bump-review/B7-gates: The whole range at HEAD, without repos/. || Whole project except the e2e. || In /private/tmp/claude-501/s/964436684703/scratchpad/l30-review/copy: bun install, 296 packages; make typecheck exit 0; make lint exit 0 (379 files linted, 415 formatted); make api-client-check exit 0; bun --bun vitest run --project unit: 89 files, 504 tests passed.

- bump-review/B8-commit-message: c5a2808a03 `:wrench: chore(chat-domain-unions): L30.2 Bump Effect to 4.2.2`, then the vendor pull as the next commit. || Rule files checked: commits.md none; commit-scope.md none (one-change-per-commit makes a tool's own commit, such as a vendored pull after its bump, the next commit of the same change); always.md (claim-only-what-was-seen, library-facts-from-the-pinned-version) none; pull-requests.md none yet, see B2. || The subject is 20 characters past the round id; no body line is over 72; it has a Decision paragraph, a reading order and Refs. Facts confirmed: seven pins, TS2345, 504 unit tests, unchanged contract. The 144 e2e tests (22 files) are read from the implementer's check2.log, not rerun.

- bump-review/B9-old-version-in-docs: 4.2.1 is no longer the pinned version. || docs/knowledge/tooling.md:626: `(every module of `effect/ui` since 4.2.1) by choice, pinned exactly`. It is the only mention outside repos/, docs/tickets/ and bun.lock. || git grep -n "4\.2\.1" HEAD -- . ':!repos' ':!docs/tickets' ':!bun.lock' returns that one line. I did not check that every effect/ui module carries the stability mark at 4.2.2.

## The build's report

Effect is now at 4.2.2 and vendored, in three commits. The tree is clean and nothing is pushed. The bump also forced one line of code, described under Deviations.

## Commits (`git log --oneline 13bc1a9615..HEAD`, oldest first)
1. `c5a2808a03` `:wrench: chore(chat-domain-unions): L30.2 Bump Effect to 4.2.2`
2. `81e71a8b1a` `Squashed 'repos/effect/' changes from 97bb35b0d0..41ae3ce37f` (written by git subtree)
3. `1a66dd3315` `:wrench: chore(deps): Vendor effect at effect@4.2.2` (the merge made by `make vendor-effect`)

**Bump commit:** 3 files changed, 23 insertions, 22 deletions.
- `package.json`: 14 lines (7 added, 7 removed)
- `bun.lock`: 30 lines (15 added, 15 removed)
- `kernel/llm/llm-call.ts`: 1 line added

**Vendor pull, merge against its first parent:** `886 files changed, 42412 insertions(+), 10336 deletions(-)`. All of it is under `repos/effect/`.

**The subtree lines, for the PR body:**
```
git-subtree-dir: repos/effect
git-subtree-split: 41ae3ce37fa43400c9ec758dfaaaa07ee7708e82
```
`git ls-remote` shows the tag `effect@4.2.2` at that same sha.

## Verification
- **npm:** `bun pm view` shows all seven packages published at 4.2.2, each with `latest` at 4.2.2.
- **`bun install`:** exit 0, with no peer dependency warning. The full output after "Saved lockfile":
  ```
  $ husky && effect-tsgo patch
  typescript skipped because its hash matches the replacement.
  + drizzle-kit@1.0.0-rc.6
  28 packages installed [2.24s]
  ```
- **`make api-snapshot`:** exit 0. Neither `apps/rest-api/openapi.json` nor `apps/web/shared/api.generated.ts` changed.
- **First `make check`, pins only:** exit 2, red at typecheck:
  - `kernel/llm/llm-call.ts(35,29): error TS2345 … Property 'RequestRejectedError' is missing in type …`
  - `kernel/llm/llm-call.ts(60,34): error TS377029: Unexpected any type in condition …`, which went away with the same fix.
- **`make check` with the fix:** exit 0, run twice, the second time as the commit's guard. Unit: 89 files, 504 tests passed. The e2e counts were 22 files, 144 tests passed.
- **After the vendoring:**
  - `make typecheck lint docs api-client-check migration-check` gave exit 0, and migration-check printed `"status":"no_changes"`.
  - `repos/effect/packages/effect/package.json` is at `4.2.2`.
  - `repos/effect/LLMS.md` and `repos/effect/migration/v3-to-v4.md` exist.

## Deviations
- **The fix is in the bump commit**, because the bump alone is not green; the commit body says so.
- `Assumed:` **What should `LlmCall.isTransportError` answer for the new reason `RequestRejectedError`?** The options were `false` or `true`, each one line in `kernel/llm/llm-call.ts`. I picked `false`.
  - The library's doc settles it: "the application refused a request before it reached the provider". Nothing was cut on its way or billed.
  - Every other reason except `NetworkError` already answers `false`, and `choice-over-a-closed-set-is-total` requires the arm.
  - The reason's `isRetryable` is `false`, so it is never retried either way.
- **No test added:** no code in `kernel/`, `application/` or `apps/` raises this reason, so behaviour does not change.

## Unverified
- I did not read what else changed in the library. `@effect/ai-anthropic`'s `src/internal/errors.ts` and `src/Generated.ts` differ from 4.2.1, and I did not check whether that changes which provider failures count as retryable. It is worth a look by whoever reads the release.
- The e2e was not run again after the vendoring, as the brief allows.

## Later
- None.

Logs are in `/private/tmp/claude-501/s/964436684703/scratchpad/l30-build/`: `snap.log`, `check.log`, `check2.log`, `check3.log`, `vendor.log`, `cheap.log`.