# apps

The processes' code: `api` (HTTP), `worker` (queue messages) and `web` (an `effect/ui` page the
server renders and the browser hydrates).

- **No app holds a process:** `<app>.layer.ts` exports the app's one layer (`ApiApp`, `WorkerApp`),
  which a Lambda's entry in `runtime/` runs with its resources provided, and its services
  (`ApiServices`, `WorkerServices`), the e2e's seam; the web is Vite's, served from its own folder.
  That layer provides the app's services by their `layer`
  ([effect/layers.md](../.claude/rules/effect/layers.md)) and closes their leaves on the settings
  they read from `Config`, leaving its root what only the host knows: the queue's sender, the
  database's client, the platform
  ([decision](../docs/knowledge/decisions.md#clients-from-the-context)). What each export is:
  [architecture.md › Where things live](../docs/knowledge/architecture.md#where-things-live); what
  the apps' unit suites and the e2e build and run on:
  [tooling.md › Tests](../docs/knowledge/tooling.md#tests).
- **A web feature that asks the api is provided with `{ server: false }`:** the server never
  builds `ApiClient`, which resolves `/api` on the browser's origin.
- **Apps never import each other.** Shared code moves down into `application` or `packages/*`
  ([decision](../docs/knowledge/decisions.md#independent-apps)).
- **The web declares no workspace of the app but `packages`:** its client is generated from the
  API contract's OpenAPI snapshot, which it reads by path, and checked in; `make api-snapshot`
  rewrites both, never by hand. A folder of `packages` it starts to import joins the `memo` of
  the web's build in `runtime`, or a deploy keeps the old web.
- **The api implements the API contract, `@app-template/application/http-api`:** its handlers,
  its middlewares' layers (`<name>.layer.ts`, a constant per service) and its OpenAPI snapshot
  live here; a group, a wire shape or a middleware's definition goes into the contract
  ([application/CLAUDE.md](../application/CLAUDE.md)). Decision:
  [The API contract in the api](../docs/knowledge/decisions.md#the-api-contract-in-the-api).
- **`apps/e2e` is a test app, not a fourth process:** it starts nothing of its own, and its
  suites run the apps' layers in the test's runtime; what it may import:
  [tooling.md › Tests](../docs/knowledge/tooling.md#tests).
