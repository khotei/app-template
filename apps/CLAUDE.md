# apps

The processes' code: `api` (HTTP), `worker` (queue messages) and `web` (an `effect/ui` page the
server renders and the browser hydrates).

- No app holds a process: `layer.ts` exports the app's one open layer, which a Lambda's init or a
  process's entry in `runtime/` runs, save the web, which Vite serves from its own folder through
  its config and the plugin's server entry, under `vite dev` in `make dev` and as the `vite build`
  `AWS.Website.EffectUI` runs on a deploy. `ApiApp` and `WorkerApp`, which the e2e
  run too, are the app over its services' layers, which bring Postgres's repositories and the
  transaction, its leaves (the clients, the HTTP platform, the assistant) left to its root; it
  reads no setting of a store.
  The web's pages are effect/ui's `layerHttp` over its routes, built in `server/`; the browser
  calls the api under `/api` on the page's own origin, which the edge passes on to the api.
  A web feature that asks the api is a component provided with `{ server: false }`: the server
  never builds `ApiClient`, which resolves `/api` on the browser's origin, and renders the
  feature's view from its `init`, its queries still initial; the browser builds it fresh and asks.
  `ApiRoutes` leaves open the `application/` services and use cases the api's handlers read, which
  each group yields at its build; `queueWorkers` is each queue's `QueueWorker`, over the services
  `WorkerServices` gives its handlers. The app's unit tests run those two over the modules'
  services, each by its `layerNoDeps`, over mocks, so none builds a service's `layer`; the e2e
  does, through the app's `./testing`, which runs the app's layer, the api on an ephemeral port,
  the worker under a receive loop. Where those e2e and the apps' unit suites live and what they
  run on:
  [tooling.md › Tests](../docs/knowledge/tooling.md#tests).
- **Apps never import each other.** Shared code moves down into `application` or `packages/*`.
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
