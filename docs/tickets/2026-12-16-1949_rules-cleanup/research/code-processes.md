# Code audit: processes (apps/api, apps/rest-api, apps/workers, apps/queues)

Source: the code only (49 tracked files, all read except `apps/rest-api/openapi.json`, a generated
snapshot). No file under `.claude/rules/`, `docs/knowledge/` or any `CLAUDE.md` was opened. Every
count below comes from the command next to it, run at `/Users/v/lab/app-template` on branch
`docs/rules-cleanup` (HEAD 0baa8dbf9a). `P` = `apps/api apps/rest-api apps/workers apps/queues`.

History note: 48 of the 49 files were created or rewritten by one commit, `e059c1c526 2026-12-16
feat(spend-limits)` (`git show --stat -M e059c1c526 -- $P`), so "which is newer" is mostly decided
by `git blame` on the lines, not by file logs.

## 1. Conventions

| # | Convention | Exemplar | Follow / break | Counted by |
|---|---|---|---|---|
| C1 | A source file lives in a module folder (`chat/`, `identity/`, `usage/`, `health/`, `request/`) and is named `<module>.<kind>.ts` (`.handler`, `.http`, `.mapper`, `.middleware`, `.layer`) or `<module>-<role>.<kind>.ts` (`-api.model`, `-middleware.layer`); a package's root files are `<app>.<kind>.ts` (`api.layer.ts`, `api.main.ts`, `api.http.ts`, `workers.layer.ts`, `workers.main.ts`). | apps/api/chat/chat.handler.ts:1 | 24 / 1 (`apps/queues/queues.ts`; `index.ts` barrels not counted) | `git ls-files $P \| grep '\.ts$' \| grep -v __tests__` |
| C2 | api (implementation) and rest-api (contract) hold the same module folders. | apps/rest-api/chat/chat.http.ts:26 ↔ apps/api/chat/chat.handler.ts:9 | 5 / 0 (chat health identity request usage in both) | `git ls-files apps/<a> \| grep -v __tests__ \| awk -F/ 'NF>3{print $3}' \| sort -u` |
| C3 | Inside a package, files import each other through its `#<pkg>/…` alias (`#api/`, `#rest-api/`, `#queues/`, `#workers/`, `#testing/`), never a relative path. | apps/api/api.layer.ts:18 | 42 import lines in 25 files / 0 relative | `git grep -hE "from '#" -- $P \| wc -l`; `git grep -nE "from '\.{1,2}/" -- $P` |
| C4 | Imports in three groups separated by a blank line: libraries, `@app-template/**`, then `#` aliases (Biome `organizeImports`, `.misc/lint/biome.base.json:57`). | apps/api/__tests__/chat/chat.handler.test.ts:1-27 | 40 / 0 .ts files | awk group-order check over every .ts file in `$P` (3 false alarms were multi-line imports, checked by eye) |
| C5 | `Array` from `effect` is always imported as `Array as Arr`. | apps/api/chat/chat.handler.ts:1 | 6 / 0 | `git grep -n "Array as Arr" -- $P` |
| C6 | An HTTP contract group is `export class <Module>Http extends HttpApiGroup.make('<group>').add(HttpApiEndpoint.<verb>(…)) {}`. | apps/rest-api/usage/usage.http.ts:5 | 4 / 0 | `git grep -nP "HttpApiGroup\.make" -- $P` |
| C7 | A wire schema lives in `<module>-api.model.ts`, is named `Api<Model>` and carries `identifier: 'Api<Model>'`. | apps/rest-api/chat/chat-api.model.ts:15 | 5 / 1 (`RequestIssue`, request-api.model.ts:4: no prefix, no identifier) | `git grep -nP "identifier: '" -- $P` |
| C8 | An HTTP handler group is `export const <Module>Handler = HttpApiBuilder.group(Api, '<group>', Effect.fnUntraced(function* (handlers) { const svc = yield* Service; return handlers.handle…(…) }))`. | apps/api/usage/usage.handler.ts:7 | 3 / 1 (health) | `git grep -nP "HttpApiBuilder\.group" -- $P`; `git grep -n "Effect.fnUntraced" -- $P` |
| C9 | Each endpoint body is `Effect.fn('<Module>Handler.<endpoint>')(function* ({ params, payload }) {…})`. | apps/api/chat/chat.handler.ts:56 | 13 / 1 endpoint (`HealthHandler` get) | `git grep -nP "Effect\.fn\(" -- apps/api` |
| C10 | Every `Effect.fn` span is named `<Owner>.<member>`, the exported const or class plus the key or static. | apps/queues/chat/reply-to-message.handler.ts:11 | 15 / 0 | `git grep -nP "Effect\.fn\(" -- $P` |
| C11 | A handler that needs the user reads it per endpoint, `const identity = yield* Identity`, and passes `identity.userId` (or `{ id, chatId, userId }`) to the service. | apps/api/chat/chat.handler.ts:57-59 | 12 / 0 | `git grep -nE "yield\* Identity$" -- $P` |
| C12 | HTTP handlers never catch or map errors: the endpoint's `error:` lists the domain's own tagged errors, which carry `httpApiStatus`. | apps/rest-api/chat/chat.http.ts:55-61 | 0 catch/mapError/orElse in apps/api sources; 8 of the listed errors checked carry `httpApiStatus` | `git grep -nP "catch\|mapError\|orElse" -- apps/api ':!*__tests__*'`; grep of each class in application/ |
| C13 | `error:` is a single class when there is one, an array when several. | apps/rest-api/chat/chat.http.ts:32 / :55 | 7 / 0 (5 single, 2 arrays) | read of chat.http.ts |
| C14 | A context key is `'@app-template/apps/<pkg>/<folder>/<Name>'`, the file's path plus the name. | apps/rest-api/identity/identity.middleware.ts:11 | 7 / 0 | `git grep -n "'@app-template/apps/" -- $P` |
| C15 | Class members are `static readonly`; a layer, a handler or a mapper hangs off a class as a static. | apps/api/chat/chat.mapper.ts:7 | 12 / 0 (`static` without `readonly`: none) | `git grep -nP "^\s+static " -- $P` |
| C16 | A process is a `<App>App` class with `layer` (what every host builds on) and `layerProcess` (that layer in a local process), plus `<app>.main.ts`: `Effect.gen(function* () { yield* AppEnv.logSource; return yield* … }).pipe(…, BunRuntime.runMain)`. | apps/api/api.layer.ts:52, apps/api/api.main.ts:14 | 2 / 0 | read of api.layer.ts, api.main.ts, workers.layer.ts, workers.main.ts |
| C17 | A queue handler is a class `<Name>Handler` with `static readonly handle = Effect.fn('<Name>Handler.handle')(function* (event) {…}, Effect.catchTags({…}), (effect, event) => Effect.annotateLogs(effect, { messageId, chatId, userId }))`. | apps/queues/chat/chat-initialized.handler.ts:6-32 | 2 / 0 | `git grep -nP "Effect\.annotateLogs" -- $P` |
| C18 | A queue handler ends an expected failure by logging it, `Effect.logInfo\|logWarning('<noun> skipped\|failed', Cause.fail(error))`; a defect passes through. | apps/queues/chat/reply-to-message.handler.ts:21 | 6 / 0 | `git grep -nP "Effect\.log\w+\('[^']+', Cause\.\w+" -- $P` |
| C19 | A queue joins the app in `queues.ts` as `.handle(<Event>Queue, (event) => <X>Handler.handle(event))`. | apps/queues/queues.ts:29 | 3 / 0 | read of queues.ts |
| C20 | Post-processing of an `Effect.fn` body is passed as extra pipeline arguments of `Effect.fn`, never as `.pipe` on its result. | apps/api/chat/chat.handler.ts:17-23 | 6 / 0 | `git grep -nP "\}\)\.pipe\(" -- $P ':!*__tests__*'` (4 hits, none on an Effect.fn) |
| C21 | `package.json`: imports `#<pkg>/*` → `./*.ts`; `./testing` export and `#testing/*` → `__tests__/testing/`; deps `workspace:*` or a named `catalog:<ns>`, never a version. | apps/api/package.json:8-25 | 4/4 `#<pkg>/*`; 3/3 `./testing` where a testing layer exists; 13 `workspace:*`, 14 named catalog, 0 unnamed, 0 pinned | `git grep -hP '"catalog:[a-z-]+"'`, `'"catalog:"'`, `'"workspace:\*"'` on the 4 package.json |
| C22 | A testing entry is `__tests__/testing/index.ts` = `export * from '#testing/<pkg>.test-layer'`. | apps/api/__tests__/testing/index.ts:1 | 3 / 0 | `git ls-files 'apps/*/__tests__/testing/*'` |
| C23 | A test sits at `__tests__/<module>/<source-basename>.test.ts`, mirroring the file it tests. | apps/queues/__tests__/chat/reply-to-message.handler.test.ts | 6 / 1 (`apps/rest-api/__tests__/openapi.test.ts`, a snapshot of the whole contract) | `git ls-files 'apps/*/__tests__/*.test.ts'` |
| C24 | A test is `it.effect(name, () => Effect.gen(function* () {…}).pipe(Effect.provide(layer)))`, asserting with `assert.*` of `@effect/vitest`. | apps/api/__tests__/health/health.handler.test.ts:9-14 | 30 / 0 `it.effect` cases end in `.pipe(Effect.provide…)`; 60 `assert.*` vs 1 `expect` (openapi snapshot, comment says why) | perl count of `}).pipe(\s*Effect.provide` per file; `git grep -oP "\bassert\.\w+" -- $P` |
| C25 | A test replaces a service with `Layer.mock(Service, { method })`; api tests pass these through the `ApiServiceMocks` keys of `layerApiTest`. | apps/api/__tests__/testing/api.test-layer.ts:51-56 | 8 / 0 | `git grep -nP "Layer\.mock\(" -- $P` |
| C26 | Queue tests capture logs with `recordLogs(...annotations)` and compare an error with `assertSchemaEquals`. | apps/queues/__tests__/chat/chat-initialized.handler.test.ts:40-46 | 8 recordLogs, 8 assertSchemaEquals / 0 | `git grep -nP "recordLogs\(" -- $P`, `"assertSchemaEquals\("` |
| C27 | Every export of a composition file (`api.layer.ts`, `workers.layer.ts`, `queues.ts`) carries a JSDoc that says what it leaves open. | apps/api/api.layer.ts:45-49 | 15 / 0 | awk over exported declarations: preceding line ends in `*/` |

## 2. Inconsistencies (same job, two or more ways)

### I1. A handler group with no span: `HealthHandler`
- **A** (3 groups, 13 endpoints): `Effect.fnUntraced(function* (handlers) {…})` plus `Effect.fn('XHandler.endpoint')` per endpoint. apps/api/usage/usage.handler.ts:7-21.
- **B** (1 group, 1 endpoint): a plain arrow, the endpoint a bare `() => Effect.succeed(…)`, no span. apps/api/health/health.handler.ts:6-8.
- **Same job:** an endpoint body; B's lack of services explains the arrow builder, not the missing span.
- **Newer:** A. `git blame apps/api/health/health.handler.ts` puts lines 6-8 at d142143f407, the first commit of the file; A's lines are 341ef8c23a (2026-12-11) and e059c1c526 (2026-12-16).
- **Copy risk:** an agent adding a service-free endpoint (a `version`, a `ready`) copies health and ships an untraced endpoint.
- Counted: `git grep -nP "handlers\.handle(All)?\(" -- $P`; `git grep -nP "Effect\.fn\(" -- apps/api`.

### I2. How a layer is named and where it hangs
- **A** static on a class (8): `ApiApp.layer`, `ApiApp.layerProcess`, `WorkersApp.layer`, `WorkersApp.layerProcess`, `AppQueueUrls.layerFromConfig`, `AppQueueUrls.layerTest`, `ApiClient.layer`, `StrangerApiClient.layer`. apps/workers/workers.layer.ts:28.
- **B** top-level `export const <X>Layer` (5): `ApiRoutesLayer`, `ApiServicesLayer`, `ApiLeavesLayer` (apps/api/api.layer.ts:29,38,49), `IdentityMiddlewareLayer`, `SchemaErrorsLayer`.
- **C** top-level layer with no `Layer` in its name (4): `ChatHandler`, `HealthHandler`, `IdentityHandler`, `UsageHandler` (`HttpApiBuilder.group` returns a layer).
- **Same job:** naming and exporting a layer of a process. B and A sit in one file, api.layer.ts: `ApiRoutesLayer` (top-level) feeds `ApiApp.layer` (static). Middleware and handler layers implement a tag declared in rest-api, which may explain why they cannot be statics there; the three `Api*Layer` consts have no such reason.
- **Newer:** both. `ApiRoutesLayer` is 341ef8c23a; `ApiServicesLayer`, `ApiLeavesLayer` are e059c1c526, the same commit as `WorkersApp`.
- **Copy risk:** a third process (a cron, an admin api) gets either `CronApp.layer` or `CronRoutesLayer`/`CronServicesLayer` depending on which file the agent opens first; a reviewer then asks for the other.
- Counted: `git grep -nP "export const \w+Layer\b" -- $P`; `git grep -nP "^\s+static " -- $P`; `git grep -nP "HttpApiBuilder\.group" -- $P`.

### I3. What `layerProcess` closes versus what `main.ts` provides
- **A** api: `ApiApp.layerProcess` closes the queue URLs (`AppQueueUrls.layerFromConfig`), the SQS client (`MessageQueue.layerClient`), the database pool and `SecureCookie`; `api.main.ts` adds only the HTTP server. apps/api/api.layer.ts:78-90.
- **B** workers: `WorkersApp.layerProcess` closes only the pool; `workers.main.ts` provides `AppQueueUrls.layerFromConfig` and `MessageQueue.layerClient` itself. apps/workers/workers.layer.ts:52-54, apps/workers/workers.main.ts:24-28.
- **Same job:** "this process's layer over the settings the stack writes". Neither JSDoc says why the URLs and the SQS client sit on different sides of the line; the e2e uses neither `layerProcess` (it builds `ApiServerTest` and `layerWorkersTest`), so the tests do not explain it.
- **Newer:** both e059c1c526.
- **Copy risk:** a new process puts its config either in `layerProcess` or in `main.ts`; a Lambda entry (`runtime/apps/*.app.ts`) that reuses `layer` then misses or duplicates a provide.
- Counted: read of the four files; `git grep -n "MessageQueue.layerClient\|AppQueueUrls.layerFromConfig" -- $P`.

### I4. A package's entry: a barrel or the layer file
- **A** `index.ts` with named re-exports (2): rest-api, queues. apps/queues/index.ts:1.
- **B** `exports["."]` points at the layer file, which re-exports extras (2): api (`./api.layer.ts`, with `export { SecureCookie }` at apps/api/api.layer.ts:93), workers (`./workers.layer.ts`).
- **Same job:** a workspace's public surface; `runtime/apps/api.app.ts:6` imports `{ ApiApp, SecureCookie } from '@app-template/api'`, a handler-file symbol re-exported by the layer file.
- **Newer:** both e059c1c526.
- **Copy risk:** a new export of api is added either beside `export { SecureCookie }` or in a new `index.ts`, changing what `@app-template/api` loads.
- Counted: the four `package.json` `exports`; `git grep -nP "from '@app-template/(api|workers)'"`.

### I5. Test-layer names
- **A** a function `layer<X>Test` (3): `layerApiTest`, `layerApiServerTest`, `layerWorkersTest`; plus `layerApiClient`. apps/workers/__tests__/testing/workers.test-layer.ts:15.
- **B** a const `<X>Test` (1): `ApiServerTest`, apps/api/__tests__/testing/api.test-layer.ts:23, the api over real services for the e2e, beside `layerApiServerTest`, the api over mocks.
- **C** a static `X.layerTest` (1): `AppQueueUrls.layerTest`, apps/queues/queues.ts:43.
- **Same job:** a layer a test builds on. `ApiServerTest` vs `layerApiServerTest` differ by the prefix alone while one is real and one mocked.
- **Newer:** all e059c1c526 (file rewritten there).
- **Copy risk:** an e2e author reaches for `layerApiServerTest` and gets mocks that die on any unmocked call, or a unit test author uses `ApiServerTest` and needs Postgres.
- Counted: `git grep -nP "export (const|class) \w+" -- 'apps/*/__tests__/testing/*.ts'`.

### I6. Recording what a mocked service was called with
- **A** a mutable array (7 in the area): `const calls: Array<unknown> = []` and `Effect.sync(() => void calls.push(…))`. apps/api/__tests__/chat/chat.handler.test.ts:108,129.
- **B** a `Ref` (1 in the area): `Ref.makeUnsafe<ReadonlyArray<UserId>>([])` and `Ref.update(…, Arr.append)`, read with `yield* Ref.get`. apps/api/__tests__/usage/usage.handler.test.ts:58,74.
- **Same job:** spy on a `Layer.mock` method. Outside the area the tests use B: 39 `Ref.makeUnsafe` in `*.test.ts` against 7 arrays, all 7 in these apps.
- **Newer:** both written in e059c1c526 (blame of chat.handler.test.ts:108 and usage.handler.test.ts:58).
- **Copy risk:** a new handler test copies whichever file is beside it; a reviewer who reads application/ tests asks for the `Ref`.
- Counted: `git grep -hP ": Array<unknown> = \[\]" -- '*.test.ts' ':!repos' \| wc -l` (7); `git grep -hP "Ref\.makeUnsafe" -- '*.test.ts' ':!repos' \| wc -l` (39).

### I7. Asserting that a route failed with error X
- **A** (3) the raw body against a literal tag: `assert.deepStrictEqual(yield* response.json, { _tag: 'IdentityUnknownError' })`. apps/api/__tests__/usage/usage.handler.test.ts:90.
- **B** (1, a 9-case table) the raw body including the tag: `assert.deepInclude(yield* response.json, { _tag: error._tag })`. chat.handler.test.ts:283.
- **C** (4) the raw body decoded: `response.json.pipe(Effect.flatMap((body) => Schema.decodeUnknownEffect(X)(body)))` then `assertSchemaEquals`. chat.handler.test.ts:386-391.
- **D** (2) the typed client flipped: `api.chats.list().pipe(Effect.flip)` then `assertSchemaEquals`. chat.handler.test.ts:71,75.
- **Same job:** status plus error body. One test (chat.handler.test.ts:65-81) does A and D together. The comment at identity.handler.test.ts:107 explains raw over typed only for cookies.
- **Newer:** all in e059c1c526.
- **Copy risk:** each new error case picks a style at random; a review asks to "decode it properly" or "just check the tag".
- Counted: `git grep -nP "assert\.deep(StrictEqual|Include)\(yield\* response\.json, \{ _tag"`; `"Schema\.decodeUnknownEffect\(\w+\)\(body\)"`; `"Effect\.flip"` in `$P`.

### I8. Reading the level and message of recorded logs
- **A** a local helper `levels(logs)` (3 uses). apps/queues/__tests__/chat/reply-to-message.handler.test.ts:22,53.
- **B** inline `Arr.map(logs, Arr.take(2))` (2). apps/queues/__tests__/chat/chat-initialized.handler.test.ts:44.
- **Same job**, in sibling test files of one folder; both files also inline `Arr.take(5)` once.
- **Newer:** both e059c1c526.
- **Copy risk:** a third queue handler's test defines a third helper.
- Counted: `git grep -nP "levels\(logs\)|Arr\.map\(logs, " -- $P`.

### I9. The local name of a yielded service
- **A** the role noun of the class (4): `messager` (ChatMessager), `calculator`, `authenticator` ×2. apps/api/usage/usage.handler.ts:11.
- **B** the thing it gives, plural (3): `titles` (ChatTitleGenerator), `replies` (ChatReplier), `userChats` (UserChatController). apps/queues/chat/chat-initialized.handler.ts:13.
- Outside the area the same class takes more names: `ChatMessager` as `asks` ×2 and `inner`; `IdentityAuthenticator` as `service` ×4.
- **Same job:** naming the service in a generator.
- **Newer:** chat.handler.ts:13-14 (`userChats`, `messager`) are e059c1c526 lines; the queue handlers are e059c1c526 too.
- **Copy risk:** low for behaviour, high for review churn: "rename `calculator` to `usages`".
- Counted: `git grep -nP "const \w+ = yield\* [A-Z]\w+$" -- $P ':!*__tests__*'`; repo-wide `git grep -hP "const \w+ = yield\* (ChatReplier|…)\b" -- ':!repos' \| sort \| uniq -c`.

### I10. Where a domain model is shaped for the wire
- **A** a mapper class in the api: `ChatMapper.build` adds `state`, applied in 4 of 10 chat endpoints. apps/api/chat/chat.mapper.ts:7.
- **B** the schema in rest-api does it: `ApiUserLlmUsage` renames keys and converts units (`Schema.encodeKeys`, `NanousdFromUsd`), apps/rest-api/usage/usage-api.model.ts:15-23; `ApiRun`'s `.json` drops `failure`, chat-api.model.ts:15.
- **Same job, partly:** both turn a domain value into its wire shape. A computes a value from another field (`ChatState.build(chat.run)`), B renames or re-encodes; so they may rightly differ, but nothing in the code says which goes where.
- **Newer:** ChatMapper since 8f08e9be12 (2026-11-26); `ApiUserLlmUsage` e059c1c526.
- **Copy risk:** a new derived field goes into a second mapper or into a schema transformation, and the other side looks wrong in review.

### I11. A queue handler named after its event or its action
- **A** event: `ChatInitializedHandler`, chat-initialized.handler.ts. **B** action: `ReplyToMessageHandler`, reply-to-message.handler.ts (it handles two events, `UserMessageCreated` and `MessageRetried`).
- **Same job:** naming a queue handler. B's two events explain an action name, but nothing says to name by action only then.
- **Newer:** both since 341ef8c23a (`git log --follow`).
- **Copy risk:** a handler for `ChatDeleted` is named `ChatDeletedHandler` or `PurgeChatHandler`.

### I12. JSDoc on handler and contract groups
- Composition files document every export (C27, 15/15), but the groups do not: 2 of 8 handler/contract groups carry one (`IdentityHandler` identity.handler.ts:18, `IdentityHttp` identity.http.ts:6-9), 0 of 2 middleware tags (`IdentityMiddleware`, `SchemaErrors`), the queue handler classes 0 of 2 (their `handle` is documented).
- The two documented groups explain something non-obvious; that may be the rule the code follows, but it is not visible.
- **Copy risk:** a reviewer asks for a JSDoc on a new handler group, or one is removed as noise.
- Counted: awk over exported declarations, 30 with a preceding `*/`, 16 without.

### I13. Naming the unit under test in `describe`
- **A** by HTTP group (4): `describe('chats')`, apps/api/__tests__/chat/chat.handler.test.ts:64.
- **B** by `Class.method` (2): `describe('ChatInitializedHandler.handle')`, apps/queues/__tests__/chat/chat-initialized.handler.test.ts:22.
- **Same job**; HTTP cases are then named method-and-path first in 13 of 20 and by behaviour in 7 (all 7 in chat.handler.test.ts, e.g. :358 "a title or a text holding U+0000 is 400…").
- Counted: `git grep -nP "^describe\(" -- $P`; read of api test names.

### I14. Small schema-shape differences in rest-api
- `export type X = typeof X.Type` beside 2 of 7 wire schemas (`ApiChat`, used by chat.mapper.ts:2; `RequestIssue`, used nowhere outside its file: `git grep -nP "\bRequestIssue\b" -- ':!repos'`).
- `identifier` set by `.annotate` on 4 schemas, by `Schema.annotateEncoded` on 1 (`ApiUserLlmUsage`, usage-api.model.ts:22), likely because `encodeKeys` makes it a transformation (unverified).

## 3. Looks different, rightly (not inconsistencies)
- `Chat.json.mapFields(…)` vs `Schema.Struct(IdentityClaims.fields)`: the comment at apps/rest-api/identity/identity-api.model.ts:5 says a `Schema.Class` has no `json`.
- `handlers.handle` (2 groups of one endpoint) vs `handlers.handleAll` (2 groups of several).
- `SecureCookie` as `Context.Reference` (it has a default) vs `Context.Service` for the rest.
- api `main` launches a layer, workers `main` runs a program: workers.main.ts:14 says a failed poll must end the process.
- `Layer.provideMerge` in `WorkersApp.layerProcess`: workers.layer.ts:49-50 says the pool must stay in the output for the transaction.

## Unverified
- Whether I3 (where queue URLs and the SQS client are provided) is deliberate: no comment or test shows it.
- Why `ApiUserLlmUsage` uses `annotateEncoded` (I14).
- `RunNotFoundError`'s `httpApiStatus` was not read (its declaration is longer than the 4 lines grepped); the tests expect 404.
