# apps

The processes' code: `api` (HTTP), `workers` (queue messages) and `web` (an `effect/ui` page the
server renders and the browser hydrates); the app's contract `queues` (`AppQueues`, one chain:
the queues, each listed once, their handlers in `queues/<module>/` and the services those read),
which runs as no process; and `e2e`, a test app. The API contract is
`@app-template/application/public/rest-api`.

- Apps import no app but `queues`, which the api and the workers take and which imports no app. It
  imports only modules' entries and `/queues`, model entries, `/config` and `packages/aws/queue`.
- An app's layers are one class, `<App>App` in `<app>.layer.ts`: `layer`, the same on every host,
  leaves open what only the host knows (the queue's sender, the database's client, the platform),
  which a host variant or a Lambda's init in `runtime/` closes; the web's takes the `document`
  its server entry hands it. `<app>.main.ts` adds only what a process's root owns alone.
- A process's `<App>App.layerProcess` reads what the stack hands it through `AppEnv` of
  `@app-template/kernel/config`; a Lambda reads its bindings.
- An app class's statics are bundled whole into every Lambda, so the class holds no host-only
  import (Bun's server).
- A middleware's layer is a constant `<Name>Layer` in `<folder>-middleware.layer.ts` of the api's
  folder, as the layer reads the module's entry.
- Dev reload, from a save in a process under `make app-start` to the change shown, is near
  0.35 s, and its limit is a rise below 0.15 s; `@alchemy.run/aws` imported whole cost about 1 s
  in one measure, not repeated.

## The web

- The web declares `frontend` and `packages`, no other workspace of the app: of `packages` it
  imports only `@app-template/packages/ui/config`. A `packages` folder it starts to import joins the
  `except` of the web's zone in the `[lint]` of `bunfig.toml`.
- The `memo` of the web's build in `runtime` lists the folders the page is built from: one it does
  not list leaves the old web on a deploy.
- A feature is the view over a logic of `frontend/`, provided with its own queries and Commands and
  `{ server: false }`, so the browser alone asks the api, at the address a browser reaches it at.
- The page provides the api's one client and the kit's `Toaster`. The server builds that client as
  it renders, so the server's entry provides the settings the browser's does, the ones Vite bakes
  in: a page renders whatever the server's environment holds.
- The page's styles are the `<style>` of the web's `index.html`.

## The e2e app

- `apps/e2e` starts nothing of its own: its suites run the apps' layers in the test's runtime. It
  aliases its support `#testing/*` and is the one workspace that imports the processes'
  `./testing`.
