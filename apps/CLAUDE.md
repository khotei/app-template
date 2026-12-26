# apps

The processes' code: `api` (HTTP), `workers` (queue messages) and `web` (an `effect/ui` page the
server renders and the browser hydrates); the app's contracts, `rest-api` (HTTP) and `queues`
(`AppQueues`, one chain: the queues, each listed once, their handlers in `queues/<module>/` and
the services those read), which run as no process; and `e2e`, a test app.

- Apps import no app but the contracts: the api takes `rest-api` and `queues`, the workers
  `queues`; a contract imports no app. Only an app's `<app>.layer.ts` imports
  `@app-template/kernel/data`, its tests and `e2e` aside; `apps/queues` imports only modules'
  entries and `/queues`, model entries, `/config` and `packages/aws/queue`.
- An app's layers are one class, `<App>App` in `<app>.layer.ts`: `layer`, the same on every host,
  leaves open what only the host knows (the queue's sender, the database's client, the platform),
  which a host variant or a Lambda's init in `runtime/` closes; `<app>.main.ts` adds only what a
  process's root owns alone.
- A process's `<App>App.layerProcess` reads what the stack hands it through `AppEnv` of
  `@app-template/kernel/config`; a Lambda reads its bindings.
- An app class's statics are bundled whole into every Lambda, so the class holds no host-only
  import (Bun's server).
- A middleware's layer is a constant `<Name>Layer` in `<folder>-middleware.layer.ts` of the api's
  folder, as the layer reads the module's entry.
- Dev reload, from a save in a process under `make app-start` to the change shown, is near
  0.35 s, and its limit is a rise below 0.15 s; `@alchemy.run/aws` imported whole cost about 1 s
  in one measure, not repeated.

## The API contract

- `rest-api` holds each group in its module's folder, and the api its handlers in a folder of the
  same name. A group takes the domain's schemas as they are: an endpoint or a middleware lists the bare
  error class, and a model goes on the wire only as its `<Model>.json` (an unstored
  `Schema.Class` model as `Schema.Struct(<Model>.fields)`), never the class, with
  `.mapFields(…)` where the wire adds or swaps a field, named by an `identifier` (`Api<Model>`).
- `rest-api` imports only `effect`, a module's model entry
  (`@app-template/application/<module>/domain`) and its own files, its tests aside; never a
  module's entry, which loads its services and the data layer.
- An api folder, `apps/api/<folder>/`, reads of the api only its own files, the contract through
  `@app-template/rest-api`, and of the modules only its own module's entry and `/domain`, its
  tests aside.
- A group whose every endpoint needs a user joins `Api`'s first `.add(…)`; otherwise the second,
  with `.middleware(IdentityMiddleware)` per endpoint: a middleware reaches only groups added
  before it.

## The web

- The web declares no workspace of the app but `packages`, and of it imports only
  `@app-template/packages/ui` and, in `vite.config.ts` alone, its `/config`: a `packages` folder it
  starts to import also joins the `except` of the web's zone in the `[lint]` of `bunfig.toml`, and
  the `memo` of the web's build in `runtime`, or a deploy keeps the old web.
- Its client is generated from the API contract's OpenAPI snapshot, which it reads by path, and
  checked in; `make api-snapshot` rewrites both.
- A web feature that asks the api is provided with `{ server: false }`: the server never builds
  `ApiClient`, which resolves `/api` on the browser's origin.

## The e2e app

- `apps/e2e` starts nothing of its own: its suites run the apps' layers in the test's runtime. It
  aliases its support `#testing/*` and is the one workspace that imports the processes'
  `./testing`.
