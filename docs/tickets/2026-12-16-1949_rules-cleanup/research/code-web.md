# Code audit: web (apps/web, packages/ui)

Scope: all 20 tracked files of `apps/web` and `packages/ui` read in full (17 `.ts`, 2 `.json`, 1 `.html`).
`apps/web/shared/api.generated.ts` (364 lines) is generator output, excluded from Biome
(`.misc/lint/biome.base.json:17`), and left out of the counts unless stated. The area is small:
most counts are 1-14, so a "convention" here is often one or two units; repo-wide counts are
given where the web shares a pattern with the other apps. No rule file, `docs/knowledge/` or
`CLAUDE.md` was opened on purpose. Commands ran from `/Users/v/lab/app-template` (zsh, so paths are spelled out).

Every file was last touched between 2026-12-04 and 2026-12-16; the area is young, so "newer" is
rarely decidable (most files: 341ef8c23a 2026-12-11 alchemy-move, 1cecad3ec6 2026-12-13 test-organisation).

## Conventions

| # | Convention | Exemplar | Follow / break | How counted |
|---|---|---|---|---|
| 1 | A workspace reaches its own files only through its `#<name>/` alias (`#web/…`, `#ui/…`, `#testing/…`), never a relative path | apps/web/app/main.ts:5 | 17 / 0 | `git grep -n "from '#" -- apps/web packages/ui`; `git grep -nE "from '\.\.?/" -- apps/web packages/ui` (0) |
| 2 | Imports in three blank-separated groups: externals, `@app-template/…`, then `#` aliases (Biome `organizeImports`, biome.base.json:60-67) | apps/web/features/health/health-panel.ts:1-10 | 13 files with imports / 0 | read each file; config at `.misc/lint/biome.base.json:57-70` |
| 3 | The web imports from other workspaces only `@app-template/packages/ui` (Biome override biome.base.json:76-93) | apps/web/shared/api.client.ts:5 | 3 / 0 | `git grep -n "from '@app-template" -- apps/web packages/ui` |
| 4 | Type-only imports are `import type` | apps/web/web.layer.ts:1 | 2 / 0 | `git grep -nE "import type " -- apps/web packages/ui` |
| 5 | Effect pieces are imported as named namespaces from a barrel subpath (`{ Schema } from 'effect'`, `{ HttpRouter } from 'effect/http'`, `{ Html } from 'effect/ui/html'`) | apps/web/features/health/health-panel.ts:1-5 | 27 import lines / 2 deep-file imports (see I6) | `git grep -nhE "from '(effect|@effect)[^']*'" -- apps/web packages/ui ':!apps/web/shared/api.generated.ts' \| sed -E "s/.*from //" \| sort \| uniq -c` |
| 6 | A service is a class extending a factory called with itself, id `'@app-template/<repo folder path>/<ClassName>'` | apps/web/shared/api.client.ts:9-11 | web 2 / 0; repo 14 / 0 | `git grep -nE "'@app-template/(apps\|packages)/[A-Za-z0-9/_-]*'" -- 'apps/**/*.ts' 'packages/**/*.ts' \| grep -v "from '"` |
| 7 | A unit's layer is `static readonly layer` on its class, built with `Layer.effect(this, …)` for a service | apps/web/shared/api.client.ts:17-20 | 2 / 0 (`GetHealth.layer` comes from `QueryService`) | `git grep -nE "static readonly" -- apps/web packages/ui` |
| 8 | An app's composition is a class `<App>App` in `<app>.layer.ts` with `static readonly layer` | apps/web/web.layer.ts:8-15 | 3 apps / 0 (`ApiApp` apps/api/api.layer.ts:52, `WorkersApp` apps/workers/workers.layer.ts:20) | `git grep -nE "^export class " -- apps/api/api.layer.ts apps/workers/workers.layer.ts apps/web/web.layer.ts` |
| 9 | A component is `Html.component({ name, [props], model: Schema.Struct({}), message: Schema.Never, [queries] }).make({ init: () => ({}), update: ($) => $.model, view: (h) => … })` | apps/web/app/web-page.ts:14-24 | 2 / 0 | `git grep -n "Html.component" -- apps/web` |
| 10 | A component is a PascalCase `const` whose `name:` string equals the exported name, in a kebab file of that name | apps/web/features/health/health-panel.ts:33-34,64 | 2 / 0 (WebPage, HealthPanel) | `git grep -nE "name: '" -- apps/web/app apps/web/features` |
| 11 | A component that needs services is declared as an unexported `<Name>NoDeps`, and exported as `Component.provide(<Name>NoDeps, <Query>.layer.pipe(Layer.provide(ApiClient.layer)), { server: false })` | apps/web/features/health/health-panel.ts:64-68 | 1 / 0 | `git grep -n "NoDeps\|Component.provide" -- apps/web` |
| 12 | A query is a module-private `class Get<X> extends UiHttpApi.QueryService<Get<X>>()(id, { api: Api, client: ApiClient, group, endpoint, staleTime })` in the feature file that uses it | apps/web/features/health/health-panel.ts:13-16 | 1 / 0 | `git grep -n "QueryService" -- apps packages` |
| 13 | A query's result is rendered by `AsyncResult.builder(h.queries.<q>).onInitial().onError().onSuccess().render()`, the error by an exhaustive `Match.valueTags` and a `as const satisfies Record<Error['kind'], string>` text table | apps/web/features/health/health-panel.ts:20-28,42-57 | 1 / 0 | `git grep -nE "AsyncResult.builder\|Match.valueTags\|satisfies" -- apps/web` |
| 14 | The api contract is the generated `shared/api.generated.ts` (`Api`), never hand-written; the client and queries import `Api` from it | apps/web/shared/api.client.ts:7 | 2 / 0 | `git grep -n "api.generated" -- apps/web` |
| 15 | Folders by kind: `app/` (entry, page, routes), `features/<feature>/` (components with their queries), `shared/` (api client), `server/` (SSR entry); `web.layer.ts`, `vite.config.ts` at the root | apps/web/features/health/health-panel.ts | 9 source files / 0 | `git ls-files apps/web \| sed 's\|/[^/]*$\|\|' \| sort \| uniq -c` |
| 16 | File names are kebab-case, a role after a dot where one exists (`.client`, `.layer`, `.generated`, `.config`, `.test`, `.test-fake`) | apps/web/shared/api.client.ts | 17 / 0 kebab (role separator: see I8) | `git ls-files apps/web packages/ui \| grep '\.ts$'` |
| 17 | packages/ui files carry the package's name as prefix (`ui-<topic>.ts`) and are re-exported by one `index.ts`, the only entry (`@app-template/packages/ui`) | packages/ui/index.ts:1-2 | 2 / 0 (as `db-*`, `schema-*` in packages) | `git ls-files packages \| grep -v __tests__ \| grep '\.ts$'` |
| 18 | Tests live in `apps/web/__tests__/<source basename>.test.ts`, one per tested source file, `describe('<exported subject>')` | apps/web/__tests__/web.layer.test.ts:24 | 4 / 0 (folder placement: see I1) | `git ls-files 'apps/*/__tests__/*' \| grep -v testing`; `git grep -nE "describe\(" -- apps/web` |
| 19 | Tests import `describe, it, assert, vi, afterEach` from `@effect/vitest` and assert with `assert.*`, never `expect` | apps/web/__tests__/api.client.test.ts:1,25 | 4 files, 9 `assert.` / 0 `expect(` | `git grep -c "assert\." -- apps/web`; `git grep -c "expect(" -- apps/web` |
| 20 | A test case is `it.effect`/`it.live(title, () => Effect.gen(function* () { … }).pipe(<provide>))` | apps/web/__tests__/health-panel.test.ts:35-49 | 5 / 0 | `git grep -n "Effect.gen" -- apps/web` |
| 21 | A test title is a lowercase present-tense sentence of behaviour ("calls…", "shows $name", "fills…") | apps/web/__tests__/web.layer.test.ts:25 | 5 / 0 | `git grep -nE -A1 "it\.(effect\|live)" -- apps/web` |
| 22 | The api is faked by a `buildFetch(respond)` provided as `FetchHttpClient.Fetch`, not a stubbed global `fetch`; the origin by `vi.stubGlobal('location', new URL('https://web.test/…'))` | apps/web/__tests__/health-panel.test.ts:37,45-48 | 2 / 0 | `git grep -nE "buildFetch\|stubGlobal" -- apps/web` |
| 23 | A test helper is `__tests__/testing/<topic>.test-<kind>.ts` (fake, layer, util, fixture), exported as a loose `const` function, imported as `#testing/<file>` | apps/web/__tests__/testing/fetch.test-fake.ts:6 | web 1 / 0; repo 18 helper files, all `.test-<kind>` | `git ls-files apps packages \| grep '__tests__/testing/'`; `git grep -nE "from '#testing[^']*'" -- apps packages` |
| 24 | Every exported declaration has a `/** … */` doc, a noun phrase opening with "The …"/"A …" | apps/web/app/web-route.ts:3 | 12 of 14 exports documented (see I7); 17 of 21 docs open with The/A/backtick (see I9) | `git grep -nE "^export " -- apps/web packages/ui ':!apps/web/shared/api.generated.ts'`; `git grep -nE "^[[:space:]]*/\*\*" -- apps/web packages/ui` |
| 25 | An inline comment is `//` for one line, `/* … */` for several | apps/web/vite.config.ts:68; apps/web/server/main.ts:17-22 | 4 / 0 | `git grep -nE "^[[:space:]]*// " -- apps/web packages/ui`; `git grep -nE "^[[:space:]]*/\*$" -- apps/web packages/ui` |
| 26 | A workaround is marked `WORKAROUND(<owner/repo#n> \| no issue): <why>; it goes when <condition>` inside the doc comment | apps/web/vite.config.ts:10-11 | 3 / 1 (see I5); repo 23 markers | `git grep -nE "WORKAROUND\(" -- apps packages runtime` |
| 27 | Functions are arrow `const`s; no `function` declarations (only `function*` in generators) | apps/web/vite.config.ts:65 | 6 arrow functions / 0 `function` | `git grep -nE "\bfunction\b" -- apps/web packages/ui ':!apps/web/shared/api.generated.ts'` |
| 28 | Arrays are typed `ReadonlyArray<T>`, `Array<T>` only for an accumulator a test pushes to; never `T[]` | packages/ui/ui-class-name.ts:2 | 4 / 0 | `git grep -nE "(Readonly)?Array<" -- apps/web packages/ui ':!apps/web/shared/api.generated.ts'` |
| 29 | Settings are read through Effect `Config` (`Config.String`, `Config.Port`), never `process.env`, in source | apps/web/vite.config.ts:28,45 | 2 / 0 (`process.env` only in a test's spawn env) | `git grep -n "process.env\|Config\." -- apps/web` |
| 30 | Functions that group behaviour live as `static readonly` members of a class used as a namespace (`ClassName.join`); plain data groups are `as const` objects (`apiRoute`) | packages/ui/ui-class-name.ts:1-4 | 2 / 0 | `git grep -nE "static readonly\|as const" -- apps/web packages/ui` |

## Inconsistencies

### I1. Where a test of a nested source file lives: flat vs mirrored folder
- **Same job:** placing the test of a source file that sits in a subfolder.
- **A, flat:** `apps/web/__tests__/health-panel.test.ts` tests `apps/web/features/health/health-panel.ts`; `apps/web/__tests__/api.client.test.ts` tests `apps/web/shared/api.client.ts`. Count 2 (web).
- **B, mirrored:** `apps/api/__tests__/chat/chat.handler.test.ts` tests `apps/api/chat/chat.handler.ts`. Count 6 (apps/api 4, apps/queues 2).
- **How counted:** `git ls-files 'apps/*/__tests__/*' | grep -v testing` beside `git ls-files apps/api apps/web | grep -v __tests__`.
- **Newer:** unknown: commit 1cecad3ec6 (2026-12-13, "Organise tests by rules") last touched both sides.
- **Copy risk:** a test for `features/chat/chat-list.ts` written as `__tests__/chat-list.test.ts` (copying web) or `__tests__/features/chat/chat-list.test.ts` (copying api); two features named alike (`health-panel` in two features) would collide in the flat form.

### I2. Undoing vitest stubs: `afterEach` hook vs `Effect.ensuring`
- **Same job:** restore what `vi.stub*` changed after a test.
- **A, hook:** `afterEach(() => { vi.unstubAllGlobals() })`, apps/web/__tests__/api.client.test.ts:8-10. Count 2 (api.client, health-panel).
- **B, in the effect:** `.pipe(Effect.ensuring(Effect.sync(() => vi.unstubAllEnvs())))`, apps/web/__tests__/vite.config.test.ts:60. Count 1.
- **How counted:** `git grep -nE "vi\.(stub|unstub)" -- apps/web`.
- **Newer:** unknown: all three files last touched by 1cecad3ec6 (vite.config.test.ts also by e059c1c526 2026-12-16).
- **Copy risk:** a new test that stubs both globals and env gets one cleanup in each style, or stubs env in a file with only the `afterEach` for globals and leaks `API_PROXY_URL` into the next test.

### I3. Where a test provides its fake `fetch`: per call vs on the test's effect
- **Same job:** give the code under test `FetchHttpClient.Fetch` from `buildFetch`.
- **A, per call inside the generator:** `yield* api.health.get().pipe(Effect.provideService(FetchHttpClient.Fetch, recordingFetch))`, apps/web/__tests__/api.client.test.ts:23. Count 1.
- **B, on the whole test effect:** `.pipe(Effect.provide(TestHost.layer()), Effect.provideService(FetchHttpClient.Fetch, buildFetch(…)))`, apps/web/__tests__/health-panel.test.ts:43-49. Count 1.
- **How counted:** `git grep -n "provideService(" -- apps/web/__tests__`.
- **Newer:** unknown (both 1cecad3ec6).
- **Situation check:** api.client.test also provides `ApiClient.layer` on the outer pipe (line 26), so the same test mixes both placements; the fake could sit on the outer pipe there too. It is the same job.
- **Copy risk:** a neighbour test provides the layer outside and the fake inside, or the reverse, with no reason recorded.

### I4. The "checking" state of the health panel is written twice
- **Same job:** render the panel before the api answers.
- **A:** `h.p.attr('class', 'health').children(checkingText)` in the panel's `onInitial`, apps/web/features/health/health-panel.ts:43.
- **B:** the same expression again as the page's `fallback`, apps/web/app/web-page.ts:23. Count 2 identical copies; `checkingText` is exported (health-panel.ts:31) only so the page can rebuild it.
- **How counted:** `git grep -nE "attr\('class', 'health'\)" -- apps/web`.
- **Newer:** web-page.ts last touched by 341ef8c23a (2026-12-11); health-panel.ts by 91187959de (2026-12-12).
- **Copy risk:** the next feature panel exports its own `…Text` constant and the page repeats its markup as `fallback`; a class change on one copy (`health--checking`) leaves the server render and the client render different.

### I5. WORKAROUND marker: with vs without the condition under which it goes
- **Same job:** mark a workaround.
- **A, with removal condition:** apps/web/vite.config.ts:10-11 ("it goes when the plugin reloads"); also server/main.ts:32-33, vite.config.ts:56-59. Count 3.
- **B, without:** apps/web/vite.config.ts:42-43 ("the stack passes the same port itself, as Alchemy picks it before Vite reads this config"), no condition. Count 1.
- **How counted:** `git grep -nE "WORKAROUND\(" -- apps/web` and reading each paragraph.
- **Newer:** all in vite.config.ts / server/main.ts, last 341ef8c23a and e059c1c526; unknown which line is newer without blame.
- **Copy risk:** a new workaround written without an exit condition, so nobody knows when to remove it.

### I6. Effect imports: barrel namespace vs one module file's named export
- **Same job:** import a piece of `effect/ui/html`.
- **A, barrel namespace:** `import type { HtmlServer } from 'effect/ui/html'`, apps/web/web.layer.ts:1. Count 27 barrel import lines in the area.
- **B, module file:** `import { layerHttp } from 'effect/ui/html/HtmlServerHttp'`, apps/web/web.layer.ts:2; `import { plugin } from 'effect/ui/html/HtmlServerVite'`, apps/web/vite.config.ts:2. Count 2, the only two in the repo.
- **How counted:** `git grep -nE "from 'effect/[a-z-]+/[a-z-]+/[A-Z]|from 'effect/[a-z-]+/[A-Z]" -- apps packages runtime application kernel`.
- **Newer:** both from 341ef8c23a (2026-12-11).
- **Situation check (unverified):** the deep imports may be required because the barrel does not re-export server/Vite-only modules; node_modules was out of bounds, so not confirmed. If so, the two styles rightly differ and only a comment is missing.
- **Copy risk:** a newcomer writes `import { HtmlServerHttp } from 'effect/ui/html'` (copying line 1) and either fails to resolve or pulls server code into the browser bundle; or deep-imports a module the barrel does export.

### I7. Exported unit without a doc comment
- **Same job:** document an exported declaration.
- **A, documented:** 12 exports, e.g. apps/web/app/web-route.ts:3.
- **B, undocumented:** `export class ApiClient` (apps/web/shared/api.client.ts:9, only its `layer` has a doc) and `export class ClassName` with `join` (packages/ui/ui-class-name.ts:1-3, no doc at all). Count 2.
- **How counted:** `git grep -nE "^export " -- apps/web packages/ui ':!apps/web/shared/api.generated.ts'` against `git grep -nE "^[[:space:]]*/\*\*" -- apps/web packages/ui`.
- **Newer:** ui-class-name.ts and api.client.ts last 341ef8c23a; documented files are the same age.
- **Copy risk:** a new service class copied from `ApiClient` gets no doc on the class.

### I8. Role separator in file names: dot vs hyphen
- **Same job (arguably):** name a file after its topic and its kind.
- **A, dot role:** `api.client.ts`, `web.layer.ts`, `api.generated.ts` (count 3 own; repo apps use `.handler`, `.mapper`, `.http`, `.middleware`, `.layer`).
- **B, hyphen:** `web-page.ts`, `web-route.ts`, `health-panel.ts` (count 3), where page, route and panel are kinds of unit too.
- **How counted:** `git ls-files apps/web | grep '\.ts$'`.
- **Newer:** all 341ef8c23a or earlier; unknown.
- **Situation check:** page/route/panel have no counterpart role in other workspaces, so whether they are "roles" is a judgement, not a count. Reported so the owner can decide; no evidence either way.
- **Copy risk:** a chat list named `chat-list.ts`, `chat.panel.ts` or `chat-panel.ts` depending on the neighbour opened first.

### I9. A doc comment as a noun phrase vs a verb phrase
- **Same job:** describe a unit in its doc, including two layers.
- **A, noun phrase:** `/** The web's pages, filled into \`document\`. */` on `WebApp.layer`, apps/web/web.layer.ts:9. Count 17 of 21 docs ("The …", "A …", backtick).
- **B, verb phrase:** "Calls the api under its route's prefix…" on `ApiClient.layer`, apps/web/shared/api.client.ts:13; "Reloads the open page…", apps/web/vite.config.ts:8. Count 2 (plus one statement, "No page is prerendered.", server/main.ts:30).
- **How counted:** `git grep -hE -A1 "^[[:space:]]*/\*\*" -- apps/web packages/ui | grep -oE "(/\*\*|\*) +[A-Za-z\`']+" | sort | uniq -c`.
- **Newer:** unknown (same commits).
- **Copy risk:** low; style drift in docs only.

### I10. An absent value: Effect matcher vs native null check (partly situational)
- **Same job:** branch on a value that may be missing.
- **A, Effect matcher:** `UndefinedOr.match(import.meta.hot, {…})`, apps/web/server/main.ts:23; `Option.match(webPort, {…})`, apps/web/vite.config.ts:47. Count 2.
- **B, native:** `if (root === null || state === null) throw new Error(…)`, apps/web/app/main.ts:10-11. Count 1 in source (plus `?.`/`??` twice in vite.config.test.ts:50,72).
- **How counted:** `git grep -nE "(Option|UndefinedOr|NullOr|Match)\.(match|valueTags)|=== null|\?\?|\?\." -- apps/web packages/ui ':!apps/web/shared/api.generated.ts'`.
- **Newer:** main.ts 341ef8c23a, server/main.ts e059c1c526 (2026-12-16, newer), vite.config.ts 341ef8c23a.
- **Situation check:** main.ts is the browser bootstrap and throws before any Effect runs; a throw there may be deliberate. Still the same job of handling `null`.
- **Copy risk:** a new entry or config reads `x ?? default` where neighbours use `Option`/`UndefinedOr.match`.

## Rightly different (not inconsistencies)

- **Eager vs lazy `Effect.runSync` in vite.config.ts** (:45 at module load, :84 only under `serve`): `WEB_PORT` is optional (`Config.option`), `API_PROXY_URL` is required and must not fail `vite build`. Copy risk remains: a new required variable read at module level like :45 would break `vite build`. No comment says so at :45.
- **Class attribute as a raw string vs `ClassName.join`**: raw for one class (web-page.ts:23, health-panel.ts:43), `join` for two (health-panel.ts:45,54): consistent by class count (2 / 2).
- **Panel texts inline vs as constants**: constants only where reused (`unavailableText` 6 uses, `checkingText` 2 files); single-use texts inline (health-panel.ts:27,47,55).
- **`it.effect` vs `it.live`**: `it.live` only where real servers and processes run (vite.config.test.ts).
- **`api.generated.ts`** uses double quotes, `import * as Schema from "effect/Schema"` and long lines: generator output, excluded from Biome.
- **`__tests__/testing/` without `index.ts`** in web, while api, rest-api, workers have one: those indexes back a `./testing` export in their `package.json`; web exports nothing and imports its helper by file, as every workspace does inside itself (`#testing/<file>`, 33 import lines repo-wide).

## Unverified

- Whether `effect/ui/html` re-exports `HtmlServerHttp`/`HtmlServerVite` (I6): node_modules and repos/ were out of bounds.
- "Newer" for I2-I10: the files share one or two commits; no per-line blame was run.
