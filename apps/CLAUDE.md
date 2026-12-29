# apps

The processes' code: `server` (the api, HTTP), `workers` (queue messages) and `ui/web` (an
`effect/ui` page the server renders and the browser hydrates); and, as no process, what the
interfaces share, `ui/headless`, `ui/application`, `ui/kernel` and `ui/packages`. The API contract is
`@app-template/application/public/rest-api`, the app's queues `@app-template/queues` in `core/`.

- An app imports no app, but an interface of `ui/` what the interfaces share.
- An app's layers are one class, `<App>App` in `<app>.layer.ts`: `layer`, the same on every host,
  leaves open what only the host knows (the queue's sender, the database's client, the platform),
  which a host variant or a Lambda's init in `runtime/` closes. The web has none: its server entry
  serves its root component. `<app>.main.ts` adds only what a process's root owns alone.
- A process's `<App>App.layerProcess` reads what the stack hands it through `AppEnv` of
  `@app-template/kernel/config`; a Lambda reads its bindings.
- An app class's statics are bundled whole into every Lambda, so the class holds no host-only
  import (Bun's server).
- A middleware's layer is a constant `<Name>Layer` in `<folder>-middleware.layer.ts` of the api's
  folder, as the layer reads the module's entry.
- Dev reload, from a save in a process under `make app-start` to the change shown, is near
  0.35 s, and its limit is a rise below 0.15 s; `@alchemy.run/aws` imported whole cost about 1 s
  in one measure, not repeated.
