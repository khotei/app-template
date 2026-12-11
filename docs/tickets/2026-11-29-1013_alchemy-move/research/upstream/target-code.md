# Target code and behaviour: dev, preview and deploy once the upstream fixes land

> **Superseded, 2026-12-04.** The owner replaced this target the same day by the minimal shape of
> [roadmap › 37 `dev-as-deploy`](../../../../knowledge/roadmap.md#37-dev-as-deploy): no Router,
> domain or https in dev, one origin, the web as `AWS.Website.EffectUI`'s dev server. Nothing
> below is planned; it stays as the record of what two hosts behind the deploy's Router in dev
> would take, and of the upstream issues that design met.

What the app does, and the code it holds, once the issues of
[roadmap › 37 `dev-as-deploy`](../../../../knowledge/roadmap.md#37-dev-as-deploy) reach a release.
The ids (A1, F2, N1, M4 and so on) are [the inventory's](./inventory.md); its
[Watch list](./inventory.md#watch-list) gives each issue's state.

How to read a block:

- **Before** quotes the file at `1599767d26` (2026-12-04), as `path:line`.
- **After** uses an API that exists in `@alchemy.run/aws` 2.0.0-beta.88 (`repos/alchemy`) or
  effect 4.2.0 (`repos/effect`), cited once as `path:line`; or one an issue proposes, marked
  **proposed in #N**, kept to what the issue asks; or our own code, marked **ours**.
- **Waits on** names the issue, and **Also** what else must hold.
- Shorthands: `AW` = `repos/alchemy/packages/aws/src`, `AL` = `repos/alchemy/packages/alchemy/src`,
  `EF` = `repos/effect/packages/effect/src`.

## Functionality

Three modes, each one make target. Each runs the same stack; they differ in where the apps run.

```
browser ──https app.<domain>──────▶ Router "router" ──▶ web (Vite │ WebFunction + S3)
browser ──https api.app.<domain>──▶ Router "api-router" ──/*──▶ api (process │ Lambda)
api ──SendMessage──▶ SQS ──▶ worker (process │ Lambda)
```

### dev: `make dev`

- **Runs** `alchemy dev` on the tree's stage (`app-template_<tree>`), the apps as processes.
- **Where.** floci holds the queues, the bucket, the database, a hosted zone for the tree's
  domain and both Routers. The api and the worker run as `bun --watch` processes.
  `AWS.Website.EffectUI` starts Vite itself and registers it as the web Router's origin
  (`AW/Website/FrameworkSite.ts:307-313`, `AW/Website/DevRouterRoute.ts:53-57`).
- **URL.** The web is on `https://app.<tree>.app-template.localhost`, the api on
  `https://api.app.<tree>.app-template.localhost`. `make dev` prints the web's.
- **https.** Each Router gets a certificate from floci's ACM, signed by floci's CA. The browser
  trusts that CA only after a step nobody has written yet (roadmap › 37, "https in a browser").
- **HMR.** Vite's socket goes through the web's Router (F9). With `server.ws` unset (Vite 8 moved
  `server.hmr`'s socket options there, `dist/node/chunks/node.js:2823`), the port the client gets
  is `null` (`:17285`) and the client opens the socket on the page's own host and port
  (`vite@8.3.4`, `dist/client/client.mjs:938-940`).
- **Cookies.** The api on its own host sets the identity cookie. The page sends it with
  `credentials: 'include'` under the api's CORS (see the [two-hosts cost](#two-hosts-the-cost)).
- **For** the edit loop, in the deploy's shape: the same Routers, hosts and CORS.

### preview: `make preview`

`make preview` was removed in L8.146 (`f3127d2e7e`). These fixes bring it back.

- **Runs** `alchemy dev` on the tree's preview stage (`<stage>-preview`), with
  `APP_COMPUTE=cloud`.
- **Where.** Everything runs in floci:
  - the web's `vite build`, its server entry on a `WebFunction` and its client files in S3,
    behind the web's Router (A7 [#4100](https://github.com/alchemy-run/alchemy/issues/4100)
    `dev: { mode: "preview" }`, F2 with its fix proposed in
    [alchemy-run/floci#39](https://github.com/alchemy-run/floci/pull/39), open);
  - the api as a Lambda: a `WebFunction` once A1
    [#3753](https://github.com/alchemy-run/alchemy/issues/3753) lands, a `Function` until then;
  - the worker as a Lambda per queue.
- **URL.** The preview stage has its own domain, `preview.<tree>.app-template.localhost`. The web
  is on `https://app.preview.<tree>.app-template.localhost` and the api on
  `https://api.app.preview.…`.
- **Data.** The preview stage has its own database, queues and bucket, separate from dev's.
- **HMR.** None. A save re-plans the stack and rebuilds only what the build hash says changed.
- **For** checking the production build before AWS: the client's asset paths, the server entry,
  the Router's routes, cache headers, CORS and cookies through CloudFront.

### deploy: `make deploy`

- **Runs** `alchemy deploy` on `prod` or `pr-<n>`, the apps as Lambdas on AWS, with `DOMAIN` set;
  without it the stack fails with `StageDomainMissingError` at the plan.
- **URL.** `prod` is on `DOMAIN`: the web on `https://app.<DOMAIN>`, the api on
  `https://api.app.<DOMAIN>`. `pr-<n>` is on `pr-<n>.<DOMAIN>`, with the web on
  `app.pr-<n>.<DOMAIN>` and the api on `api.app.pr-<n>.<DOMAIN>`.
- **https.** ACM certificates. The records go into the domain's public Route 53 zone, which
  Alchemy finds by the host (`AW/Website/shared.ts:75-82`).
- **For** production and a pull request's review stage.

| | dev | preview | deploy |
|---|---|---|---|
| web | Vite, started by `EffectUI` | build: `WebFunction` and S3 | build: `WebFunction` and S3 |
| api | `bun --watch` process | Lambda in floci | Lambda on AWS |
| worker | `bun --watch` process | Lambda per queue in floci | Lambda per queue on AWS |
| Router | 2, in floci | 2, in floci | 2, CloudFront |
| domain | `<tree>.app-template.localhost` | `preview.<tree>.app-template.localhost` | `DOMAIN`, `pr-<n>.DOMAIN` |
| https | floci's CA | floci's CA | ACM |
| HMR | through the Router | none | none |
| data | the tree's stage in floci | the preview stage in floci | the stage on AWS |

### What leaves the repo

- Vite's `/api` proxy, `API_PROXY_URL`, its test, and the `web-host` `Command.Dev`. The web's
  dev server is `EffectUI`'s.
- `Struct.pick` over the Router (N1), and the `functionUrl` cast once the api is a
  `WebFunction` (A1).
- `runAsRequestRoot` (A2), `drift --repair` with `buildRepairE2e` (A10, A8), and
  `NODE_EXTRA_CA_CERTS` in `flociClientEnv` (A17).
- `DatabaseEnv`, which reads floci at plan (A14, M4); the `__ALCHEMY_RUNTIME__` stand-ins (A3,
  and one with no inventory id); the floci image guard (A9, A22).
- `reloadOnServerSave` (M5) and the `prerender` export (an Effect issue, none filed).
- The one-origin `/api/*` route and its rewrite: the api moves to its own host.

### Two hosts: the cost

The owner chose two hosts on 2026-12-04 (roadmap › 37, "Decided by the owner"). Until the fixes
land, the one origin stays as a stopgap. What two hosts cost:

- **A second Router per stage**: one more CloudFront distribution and certificate. A url route
  on one Router carries no host (A12: `AW/Website/Router.ts:207` leaves the third field empty).
  `AWS.Lambda.Function`'s `domain` (API Gateway) is not composed under `alchemy dev`
  (`AW/Lambda/Function.ts:296-297`), so it cannot serve dev.
- **CORS on the api**, with the web's origin allowed and `credentials: true`. On a `Function` this
  needs A2's fix and, in floci, F1
  ([floci-io/floci#10138](https://github.com/floci-io/floci/issues/10138)) in the image Alchemy
  pins.
- **The settled first-party cookie of [roadmap › 7 `web-app`](../../../../knowledge/roadmap.md#7-web-app)
  reopens.** `app.<domain>` and `api.app.<domain>` share their site, so the cookie stays
  same-site. Still, the client must send `credentials: 'include'`, and the api must answer
  `Access-Control-Allow-Credentials` for the exact origin. Not run.
- **A deploy without `DOMAIN` cannot have two hosts.** The web's CloudFront URL would have to
  reach the api while the api's URL goes to its Router: a cycle (roadmap › 37, "The api's CORS").
  So two hosts need `DOMAIN` on every deploy, and `WebSite` fails one without it
  ([`stageDomain`](#runtimeresourceswebresourcets-two-routers-the-site-attached-whole)).
- **The option of keeping one origin:** the `/api/*` route of `web.resource.ts:30-34` on the one
  Router, in dev too. Vite's proxy goes all the same. CORS, the cookie decision and the second
  Router are not needed. The owner chose otherwise.

## Domain and Router in dev

### `kernel/config/config-stage.ts`: a stage's domain (ours)

**Waits on** nothing upstream. **Also:** F7
[#4104](https://github.com/alchemy-run/alchemy/issues/4104) and F8
[#4105](https://github.com/alchemy-run/alchemy/issues/4105) before floci serves the name.

```diff
 // kernel/config/config-stage.ts:1
-import { Schema } from 'effect'
+import { Option, pipe, Schema, String as Str } from 'effect'

 // :16-18
-  /** The host a deploy stage serves the app on in `domain`: `prod` the domain, `pr-<n>` below it. */
-  static readonly buildHostName = (stage: string, domain: string) =>
-    stage === 'prod' ? domain : `${stage}.${domain}`
+  /**
+   * The domain a stage serves the app under: `prod` on `domain`, `pr-<n>` below it; a tree's
+   * `<app>_<tree>` on `<tree>.<app>.localhost`, its `<app>_<tree>-preview` on
+   * `preview.<tree>.<app>.localhost`. None for a deploy without `domain`, or a dev stage of
+   * another form.
+   */
+  static readonly buildDomain = (stage: string, domain: Option.Option<string>) =>
+    AlchemyStage.buildKind(stage) === 'deploy'
+      ? Option.map(domain, (name) => (stage === 'prod' ? name : `${stage}.${name}`))
+      : pipe(
+          stage,
+          Str.match(/^([^_]+)_(.+?)(-preview)?$/),
+          Option.map(([, app, tree, preview]) =>
+            `${preview === undefined ? '' : 'preview.'}${tree}.${app}.localhost`),
+        )
+
+  /** The web's host and the api's on a stage's domain. */
+  static readonly buildHosts = (domain: string) => ({ web: `app.${domain}`, api: `api.app.${domain}` })
```

```diff
 // kernel/config/config.ts:60-64
 /**
- * The domain a deploy serves the app on, `AlchemyStage.buildHostName` naming each stage's host in
- * it; absent, a deploy serves it on its CloudFront domain alone.
+ * The domain a deploy serves the app on, `AlchemyStage.buildDomain` naming each deploy stage's in
+ * it; a deploy without it fails, as the web and the api each need a host on it.
  */
 export const appDomain = Config.option(Config.String('DOMAIN'))
```

```ts
// kernel/config/config.model.ts (new) and its export from kernel/config/index.ts
/** `stage` has no domain: a deploy without `DOMAIN`, or a dev stage not named `<app>_<tree>`. */
export class StageDomainMissingError extends Data.TaggedError('StageDomainMissingError')<{
  readonly stage: string
}> {}
```

`StageDomainMissingError` is **ours**: a kernel part's errors sit in its `.model` file
(`.claude/rules/naming.md`), and `kernel/config` has none yet. `Str.match` is
`EF/String.ts:833-839`. `buildPreview` (`:20-23`) stays: `make preview` uses it again.

The tests of `buildHostName` (`kernel/config/__tests__/config-stage.test.ts:26-33`, `prod` and
`pr-12` on `example.com`) turn into `buildDomain` cases:

| stage | `domain` | `buildDomain` |
|---|---|---|
| `prod` | `example.com` | `example.com` |
| `pr-12` | `example.com` | `pr-12.example.com` |
| `pr-12` | none | none |
| `app-template_main` | none | `main.app-template.localhost` |
| `app-template_main-preview` | none | `preview.main.app-template.localhost` |
| `main` | none | none |

`buildHosts('example.com')` gives `app.example.com` and `api.app.example.com`.

### `runtime/resources/web.resource.ts`: two Routers, the site attached whole

**Waits on** N1 [#4103](https://github.com/alchemy-run/alchemy/issues/4103) (PR
[#3043](https://github.com/alchemy-run/alchemy/pull/3043)) to pass `router` whole; N2
[#4102](https://github.com/alchemy-run/alchemy/issues/4102) for `hostedZoneId: zone.id`; F7,
F8 and F9 [#4106](https://github.com/alchemy-run/alchemy/issues/4106) for floci to serve it; A11
[#2197](https://github.com/alchemy-run/alchemy/issues/2197) (PR
[#2826](https://github.com/alchemy-run/alchemy/pull/2826)) for more than one `Set-Cookie`
through the emulated Router. For preview, A7 and F2.
**Also:** N3 [#4101](https://github.com/alchemy-run/alchemy/issues/4101) before a live stage
renames `DOMAIN`.

Before (`runtime/resources/web.resource.ts:30-34`, `:44-72`):

```ts
const apiRoute = {
  pattern: '/api/*',
  rewrite: { regex: '^/api/?', to: '/' },
  origin: { timeouts: { readTimeout: 60 } },
} as const
// …
export const WebSite = Effect.fn('WebSite')(function* (apiUrl: Input<string>) {
  const stage = yield* Stage
  const domain = yield* appDomain

  const router = yield* AWS.Website.Router('router', {
    routes: {
      [apiRoute.pattern]: { url: apiUrl, rewrite: apiRoute.rewrite, origin: apiRoute.origin },
    },
    domain: Option.getOrNull(Option.map(domain, (name) => AlchemyStage.buildHostName(stage, name))),
  })
  yield* AWS.Website.EffectUI('web', {
    rootDir: webRoot,
    output: 'server',
    memo: webBuildMemo,
    // The fields a site attached by path alone reads; the whole Router fails to type under
    // `exactOptionalPropertyTypes`, as its `bindTargets` may hold an `undefined` certificate.
    domain: {
      router: Struct.pick(router, [
        'kvStoreArn',
        'kvNamespace',
        'distributionId',
        'distributionArn',
        'url',
      ]),
    },
  })

  return router
})
```

After:

```ts
// The other imports stay; `Option` and `Struct` go.
import type { ServerDevProps } from 'alchemy/Website/Server'
import { ConfigProvider, Effect, Layer } from 'effect'

import { AlchemyStage, appDomain, StageDomainMissingError } from '@app-template/kernel/config'

/** The api's origin: the edge waits as long as the api's Lambda may run, past the Router's 20 s. */
const apiOrigin = { timeouts: { readTimeout: 60 } } as const

/** The stage's domain, or `StageDomainMissingError`: a deploy needs `DOMAIN`, as two hosts do. */
const stageDomain = Effect.gen(function* () {
  const stage = yield* Stage
  const configured = yield* appDomain
  const domain = AlchemyStage.buildDomain(stage, configured)
  return yield* Effect.fromOption(domain, () => new StageDomainMissingError({ stage }))
})

/**
 * The zone a stage's Routers put their records in: a tree's domain gets one in floci, from this
 * stack; a deploy's exists, and Alchemy finds it by the host (`AW/Website/shared.ts:75-82`).
 */
const zoneOf = Effect.fn('WebSite.zone')(function* (domain: string) {
  const stage = yield* Stage
  if (AlchemyStage.buildKind(stage) === 'deploy') return {}
  const zone = yield* AWS.Route53.HostedZone('zone', { name: domain })
  return { hostedZoneId: zone.id }
})

/**
 * The api's settings that name the web's origin, which its CORS allows with the identity cookie;
 * `WebOriginSettings` provides them as `ApiSettings` does.
 */
export const webOriginSettings = Effect.map(stageDomain, (domain) => ({
  WEB_ORIGIN: `https://${AlchemyStage.buildHosts(domain).web}`,
}))

export const WebOriginSettings = webOriginSettings.pipe(
  Effect.map((settings) =>
    ConfigProvider.layerAdd(ConfigProvider.fromUnknown(settings), { asPrimary: true }),
  ),
  Layer.unwrap,
)

/**
 * The web and the api, each on its own host of the stage's domain behind a CloudFront `Router`:
 * the web `AWS.Website.EffectUI` attached to one, its build on a deploy, Vite or its build under
 * `alchemy dev` as `dev` says; the api the other's one route.
 */
export const WebSite = Effect.fn('WebSite')(function* (apiUrl: Input<string>, dev: ServerDevProps) {
  const domain = yield* stageDomain
  const zone = yield* zoneOf(domain)
  const hosts = AlchemyStage.buildHosts(domain)

  const router = yield* AWS.Website.Router('router', { domain: { name: hosts.web, ...zone } })
  const apiRouter = yield* AWS.Website.Router('api-router', {
    routes: { '/*': { url: apiUrl, origin: apiOrigin } },
    domain: { name: hosts.api, ...zone },
  })
  yield* AWS.Website.EffectUI('web', {
    rootDir: webRoot,
    output: 'server',
    memo: webBuildMemo,
    dev,
    domain: { router },
  })

  return { url: router.url, apiUrl: apiRouter.url }
})
```

APIs:

- `Router` props `domain` and `routes`: `AW/Website/shared.ts:379-417`. A `domain` object's
  `name` and `hostedZoneId`: `:65-82`. `hostedZoneId` is typed `string`, which is N2.
- An `http://` url route stays on http: `AW/Website/Router.ts:194-198`.
- `router.url` is `https://<domain.name>` when a domain is set: `AW/Website/Router.ts:418-427`.
- `HostedZone` and its `id` output: `AW/Route53/HostedZone.ts:62-69`, `:110-115`.
- `Effect.fromOption(option, onNone)`: `EF/Effect.ts:2006-2018`. `ConfigProvider.layerAdd` over
  `fromUnknown`, as `runtime/settings/api.settings.ts:13-15` builds `ApiSettings`.
- `EffectUI`'s `dev` is `ServerDevProps` (`AW/Website/FrameworkSite.ts:50-54`). Today its
  modes are `"server"`, with `port`, `strictPort` and `host`, and `"external"`
  (`AL/Website/Server.ts:75-116`). Under `alchemy dev`, a site attached to a Router binds Vite to
  `0.0.0.0` (`AW/Website/FrameworkSite.ts:283-293`) and registers it with the Router. On a
  deploy `dev` still reaches the site's `Build` resource (`:297-305`), and only `Server`'s local
  provider reads it (`AL/Website/Server.ts:510-519`), so a deploy runs no dev server.
- `domain: { router }` matches any host on that Router (`AW/Website/shared.ts:128-166`).

Why the zone waits on N2 and does not go through `dns: AWS.Route53.Adapter({ hostedZoneId:
zone.id })`, which takes `Input<string>` today (`AW/Route53/Adapter.ts:29`, `:53-56`) and types on
a `Router`, as #4102's own repro shows: the adapter pins the alias records alone. The Router
hands its certificate `domain.hostedZoneId` (`AW/Website/Router.ts:105-116`), and with Route 53
as `dns` the certificate takes those props as given (`AW/CustomDomain.ts:71-72`). With no
`hostedZoneId`, the certificate looks a public zone up by its name
(`AW/ACM/Certificate.ts:722-723`), with no dependency on the `HostedZone`, so a first run may look
before the zone exists and leave the certificate pending (`:709-710`). Read, not run.

### `runtime/app.stack.ts`: the site in every mode

**Waits on** the same issues as `web.resource.ts`. Today only `CloudApps` yields `WebSite`.
After, the stack yields it for both computes, each compute handing its api's URL and the web's
`dev` mode.

```diff
 // runtime/app.stack.ts:83-86
-    const apps = yield* appsByCompute[compute]
+    const { apiUrl, webDev, ...apps } = yield* appsByCompute[compute]
+    const site = yield* WebSite(apiUrl, webDev)

     return {
       ...apps,
+      url: site.url,
+      apiUrl: site.apiUrl,
```

**Also:** `appsByCompute`'s `satisfies` (`:70`) names `{ apiUrl: Input<string>; webDev:
ServerDevProps }` in place of `unknown`, and `StageDomainMissingError` beside
`Config.ConfigError`, as both computes now read the stage's domain. `web.resource.ts` imports no app, so the stack may import
it at the top (`runtime/CLAUDE.md`, "loads no app").

### `runtime/resources/host.resource.ts`: no `web-host`

**Waits on** F2, A11, F7, F8 and F9: the roadmap's first row. Not on A7, which the roadmap's
"Vite started by hand" row names: A7's `mode: "preview"` runs the deploy's build in floci, which
is `make preview`'s. Dropping `web-host` needs only `EffectUI` to start Vite under `alchemy dev`
behind the Router, which it does today (`AW/Website/FrameworkSite.ts:307-313`); the Router in
front is what waits.

```diff
 // runtime/resources/host.resource.ts:90-112
   const leaves = { ...flociClientEnv, ...queueUrls, ...databaseEnv }
+  const webOrigin = yield* webOriginSettings

   const api = yield* Command.Dev('api-host', {
     command: buildCommand('api'),
     cwd: root,
     port: base + portOffset.api,
-    env: { ...leaves, ...apiSettings },
+    env: { ...leaves, ...apiSettings, ...webOrigin },
   })
-  const webPort = base + portOffset.web
-  const web = yield* Command.Dev('web-host', {
-    // On every address as the api is, and on this port or none, the one `url` names.
-    command: `bun --bun vite --port ${webPort} --strictPort --host`,
-    cwd: webRoot,
-    port: webPort,
-    env: { API_PROXY_URL: api.url },
-  })
   yield* Command.Dev('worker-host', {
     command: buildCommand('worker'),
     cwd: root,
     env: { ...leaves, ...workerSettings, ANTHROPIC_API_KEY: yield* anthropicApiKey },
   })

-  return { url: web.url }
+  return {
+    // Set: `port` is given.
+    apiUrl: api.url.as<string>(),
+    // Vite runs under `AWS.Website.EffectUI`, on this port or none, behind the web's Router.
+    webDev: { port: base + portOffset.web, strictPort: true },
+  }
```

`webRoot` (`:22-23`) goes. `api.url` is `string | undefined` (`AL/Command/Dev.ts:55`), which
`WebSite`'s `Input<string>` refuses; with `port` it is `http://localhost:<port>` (`:52-53`), so
the cast holds, as `cloud.resource.ts:23-24` holds its own today. The file imports
`webOriginSettings` from `#runtime/resources/web.resource`, beside `:14-17`; it is in
[`web.resource.ts`](#runtimeresourceswebresourcets-two-routers-the-site-attached-whole).

### `runtime/resources/cloud.resource.ts`: no cast

**Waits on** A1 [#3753](https://github.com/alchemy-run/alchemy/issues/3753): a `WebFunction`'s
`url` is `string` (`AW/Lambda/WebFunction.ts:267`). For a `Function`, `functionUrl` is `string |
undefined` whatever the props (`AW/Lambda/Function.ts:772`), and no issue asks to narrow it, so
the cast stays while the api is a `Function`.

```diff
 // runtime/resources/cloud.resource.ts:20-30
-  const api = yield* ApiFunction.pipe(Effect.provide(ApiSettings))
+  const api = yield* ApiFunction.pipe(Effect.provide([ApiSettings, WebOriginSettings]))
   yield* bindQueueSends(api)
   yield* Effect.forEach([api, ...Record.values(workers)], bindDatabase, { discard: true })
-  // Set: the api's props ask for a Function URL.
-  const site = yield* WebSite(api.functionUrl.as<string>())

   return {
-    // The CloudFront domain over HTTPS.
-    url: site.url,
+    apiUrl: api.url,
+    // Under `alchemy dev`, `make preview`: the web's build in floci, as a deploy runs it.
+    webDev: { mode: 'preview' } as const,
     workerFunctions: Record.map(workers, (worker) => worker.functionName),
   }
```

`{ mode: 'preview' }` is **proposed in #4100**. Today `ServerDevProps` has no such mode
(`AL/Website/Server.ts:75-116`), so the line types only once #4100 lands. **Also:**
`bindQueueSends` and `bindDatabase` take an `AWS.Lambda.Function`
(`runtime/resources/queue.resource.ts:35`, `runtime/resources/database.resource.ts:95`). Whether
a `WebFunction` passes there is not checked.

### `apps/web/shared/api.client.ts`: the api on its own host (ours)

**Waits on** the api's CORS (below).

```diff
 // apps/web/shared/api.client.ts:1-21
-import { Context, Layer } from 'effect'
-import { FetchHttpClient } from 'effect/http'
+import { Context, Effect, Layer } from 'effect'
+import { FetchHttpClient, HttpClient } from 'effect/http'
 import { HttpApiClient } from 'effect/http-api'

 import { Api } from '#web/shared/api.generated'

-/**
- * The path the api answers under on the page's own origin: on a deploy the web's CloudFront routes
- * it to the api, under `make dev` Vite's dev server proxies it (`vite.config.ts`), each removing it
- * before the api sees the path.
- */
-export const apiPathPrefix = '/api'
+/** The api's origin: the page's host under `api.`, the web on `app.<domain>`, the api below it. */
+const apiOrigin = () => `${location.protocol}//api.${location.host}`

 export class ApiClient extends Context.Service<ApiClient, HttpApiClient.ForApi<typeof Api>>()(
   '@app-template/apps/web/shared/ApiClient',
 ) {
-  /** Calls the api on the page's own origin, so it needs no CORS. */
+  /** Calls the api on its own host, the identity cookie sent along under the api's CORS. */
   static readonly layer = Layer.effect(
     this,
-    HttpApiClient.make(Api, { baseUrl: apiPathPrefix }),
+    Effect.suspend(() =>
+      HttpApiClient.make(Api, {
+        baseUrl: apiOrigin(),
+        transformClient: HttpClient.transform((response) =>
+          Effect.provideService(response, FetchHttpClient.RequestInit, { credentials: 'include' }),
+        ),
+      }),
+    ),
   ).pipe(Layer.provide(FetchHttpClient.layer))
 }
```

APIs:

- `HttpApiClient.make`'s `baseUrl` and `transformClient`: `EF/http-api/HttpApiClient.ts:661-669`.
- `HttpClient.transform`: `EF/http/HttpClient.ts:306-318`.
- `FetchHttpClient.RequestInit` is read from the request's fiber, so it is provided per request
  and not on the layer: `EF/http/FetchHttpClient.ts:84-86`, `:121`.

**Also:** the client is built in the browser alone. The health panel runs with `{ server:
false }`; with that, the server render calls no api. Not run.

## The api

### `runtime/functions/api.function.ts`: no request root, then a `WebFunction`

**Waits on**, first, A2 [#4079](https://github.com/alchemy-run/alchemy/issues/4079), fixed by PR
[#4092](https://github.com/alchemy-run/alchemy/pull/4092), merged and not released after
beta.88. Then A1 [#3753](https://github.com/alchemy-run/alchemy/issues/3753) for the
`WebFunction`.
**Also:** the identity cookie's `Set-Cookie`, and the CORS headers on a 404 and a 500, are seen
on the api's Lambda.

Step 1, at A2's release (`runtime/functions/api.function.ts:3-4`, `:45-74`):

```diff
-import { Deferred, Duration, Effect, Layer } from 'effect'
-import { HttpEffect, HttpMiddleware, HttpRouter, type HttpServerResponse } from 'effect/http'
+import { Duration, Effect, Layer } from 'effect'
+import { HttpMiddleware, HttpRouter } from 'effect/http'
 // …
-/**
- * Runs `handler` as a request root, so each response it ends in, an unhandled failure's too, passes
- * …
- */
-const runAsRequestRoot = <E, R>(
-  handler: Effect.Effect<HttpServerResponse.HttpServerResponse, E, R>,
-) =>
-  Effect.gen(function* () {
-    const sent = yield* Deferred.make<HttpServerResponse.HttpServerResponse>()
-    yield* HttpEffect.toHandled(handler, (_, response) => Deferred.succeed(sent, response)).pipe(
-      Effect.ignoreCause,
-    )
-    return yield* Deferred.await(sent)
-  })
-
 /**
  * The init of the api's Lambda: its routes, whose layers `toHttpEffect` builds once per
  * environment on its scope, served as one `fetch`.
  */
 const apiInit = Effect.gen(function* () {
   const routes = yield* HttpRouter.toHttpEffect(ApiLive)
   // The log line per response `HttpRouter.serve` adds by default, which a bare handler lacks.
-  return { fetch: HttpMiddleware.logger(routes).pipe(runAsRequestRoot) }
+  return { fetch: HttpMiddleware.logger(routes) }
 })
```

Step 2, at A1's release (`:12-27`, `:76-85`):

```diff
-/**
- * The api Lambda's limits: a request is cut at `timeout`, past the 45 s a pool connection may
- * wait for a database that wakes; at 128 MB, Lambda's default, its init is killed (floci: exit 137).
- */
+/**
+ * The api's Web Function: a request is cut at `timeout`, past the 45 s a pool connection may
+ * wait for a database that wakes; one environment serves `maxConcurrencyPerEnvironment` at once.
+ */
 const apiFunctionProps = {
-  // Public: the api checks its callers itself.
-  functionUrl: true,
-  memorySize: 256,
+  // Public: the api checks its callers itself.
+  authType: 'ApplicationManaged',
   timeout: Duration.seconds(60),
+  maxConcurrencyPerEnvironment: 16,
 } as const

-/**
- * The pool one environment of the api holds, kept across its invocations: one connection, as a
- * `Function` serves one request at a time, which waits up to 45 s for a database that wakes.
- */
-const apiPool = { maxConnections: 1, connectTimeout: Duration.seconds(45) } as const
+/** The pool one environment holds: a connection per request it may serve at once. */
+const apiPool = {
+  maxConnections: apiFunctionProps.maxConcurrencyPerEnvironment,
+  connectTimeout: Duration.seconds(45),
+} as const
 // …
-/**
- * The Lambda that serves the api's routes on its Function URL. A `Function`, not a `WebFunction`:
- * Alchemy's bundle leaves `@aws-sdk/*` out, which a Web Function's runtime does not provide
- * (alchemy-run/alchemy#3753).
- */
-export default class ApiFunction extends AWS.Lambda.Function<ApiFunction>()(
+/** The Web Function that serves the api's routes on its URL, many requests per environment. */
+export default class ApiFunction extends AWS.Lambda.WebFunction<ApiFunction>()(
   'api',
   { main: import.meta.url, ...apiFunctionProps },
   apiInit,
 ) {}
```

APIs: `WebFunction`'s `authType`, `timeout` and `maxConcurrencyPerEnvironment` are in
`AW/Lambda/WebFunction.ts:167`, `:177` and `:185`; its class form with a `fetch` init is at
`:359-386`; an environment has a fixed 2 GB, so there is no `memorySize` (`:173-174`). The 16 is
**ours**, a figure to size against the database's `max_connections` times `maxEnvironments`; not
decided.

### The api's CORS (ours)

**Waits on** A2 for the headers on a `Function`, and F1 in floci. No upstream gap remains on
CORS itself: `HttpRouter.cors` answers it on any root that runs pre-response handlers.

```ts
// kernel/config/config.ts, beside appDomain
/** The web's origin, which the api's CORS allows with its cookie; absent, the api answers none. */
export const webOrigin = Config.option(Config.String('WEB_ORIGIN'))

// apps/api: composed beside ApiApp at both roots
// (runtime/host/api.host.ts:15, runtime/functions/api.function.ts:35)
/** CORS for the web's origin, with credentials, so the page sends the identity cookie. */
export const ApiCors = webOrigin.pipe(
  Effect.map(
    Option.match({
      onNone: () => Layer.empty,
      onSome: (origin) => HttpRouter.cors({ allowedOrigins: [origin], credentials: true }),
    }),
  ),
  Layer.unwrap,
)
```

`HttpRouter.cors`: `EF/http/HttpRouter.ts:1338-1347`; its options, `allowedOrigins` and
`credentials`, are in `EF/http/HttpMiddleware.ts:591-606`. `WEB_ORIGIN` reaches the api from
`webOriginSettings` (a process's env) and `WebOriginSettings` (a Lambda's layer), both in
[`web.resource.ts`](#runtimeresourceswebresourcets-two-routers-the-site-attached-whole): effects,
as the origin needs the stage and `DOMAIN`. `webOrigin` stays an option for the e2e, which runs
the api with no stack. **Also:** a deploy without `DOMAIN` fails with `StageDomainMissingError`
(see [the cost](#two-hosts-the-cost)). The Router allows
`OPTIONS` and forwards every viewer header but `Host`, `Origin` among them
(`AW/Website/Router.ts:287`, `:291`). No preflight through it has been run.

## Config and secrets

### `runtime/resources/host.resource.ts`: floci's CA and the master user

**Waits on** A17 [#2888](https://github.com/alchemy-run/alchemy/issues/2888) (PR
[#2897](https://github.com/alchemy-run/alchemy/pull/2897)) for the CA. For the master user, A14
(none filed; its draft is in the inventory) and M4
[#3288](https://github.com/alchemy-run/alchemy/issues/3288).

```diff
 // runtime/resources/host.resource.ts:30-36
 const flociClientEnv = {
   AWS_ENDPOINT_URL: DEFAULT_LOCAL_ENDPOINT,
   AWS_REGION: FLOCI_REGION,
   AWS_ACCESS_KEY_ID: 'test',
   AWS_SECRET_ACCESS_KEY: 'test',
-  NODE_EXTRA_CA_CERTS: FLOCI_CA_PATH,
 } as const
```

`DatabaseEnv` (`:38-66`) and its imports, `secretsManager`, `flociServices` and
`decodeMasterUser` (`:4-6`, `:14`), go once a process outside Alchemy's deploys holds a binding.
What that binding looks like is for #3288 to decide, and no issue proposes it yet, so this file
writes no after for it. Once M4 lands, the rest of `flociClientEnv` may go too.

### `runtime/resources/{queue,database,anthropic}.resource.ts`: the deploy's stand-ins

**Waits on** A3, which the inventory rates as by design and which is not filed. These after
blocks hold only if Alchemy lets bound env win over what the config hook records, or gives the
hook an opt-out (`AL/Platform.ts:612-633`, `:703-707`). No issue proposes either.

```diff
 // runtime/resources/queue.resource.ts:54-78
-/** An empty URL per queue, as the deploy's init reads them. */
-const unboundQueueUrls = ConfigProvider.fromUnknown( … )
-
 /**
- * The SQS client and every queue's URL for an event's queue in a Lambda's init: where it runs, read
- * from the environment, which `bindQueueSends` fills. At the deploy the init reads neither: Alchemy's
- * config hook would put what it reads in the Lambda's environment, over the bound URLs, so there it
- * gets a client that never sends and an empty URL per queue.
+ * The SQS client and every queue's URL for an event's queue in a Lambda's init, read from the
+ * environment, which `bindQueueSends` fills.
  */
-export const SqsFromBindings = Effect.sync(() =>
-  globalThis.__ALCHEMY_RUNTIME__
-    ? SqsServiceFromConfig
-    : Layer.mergeAll(
-        SQSService.layer({}),
-        ConfigProvider.layerAdd(unboundQueueUrls, { asPrimary: true }),
-      ),
-).pipe(Layer.unwrap)
+export const SqsFromBindings = SqsServiceFromConfig
```

The imports only those lines read go with them (`ConfigProvider`, `SQSService`, and what builds
`unboundQueueUrls`).

```diff
 // runtime/resources/database.resource.ts:141-151
 export const layerPgClientFromBindings = (pool: PoolOptions) =>
-  Effect.sync(() =>
-    globalThis.__ALCHEMY_RUNTIME__
-      ? layerPgClientFromConfig(pool)
-      : PgClient.layer({ username: 'deploy' }),
-  ).pipe(
-    Layer.unwrap,
+  layerPgClientFromConfig(pool).pipe(
     // Built at the deploy too, where it binds the read of the secret.
     Layer.provide(DatabaseUserFromSecret),
     Layer.orDie,
   )
```

What stays:

- `DatabaseUserFromSecret`'s guard (`database.resource.ts:119`) and the `''` key of
  `AnthropicApiKeyFromSecret` (`anthropic.resource.ts:38-47`) stay. A binding's call runs only
  where the Lambda runs: PR [#4025](https://github.com/alchemy-run/alchemy/pull/4025) gives S3
  bindings a `RuntimeContext` type for this, and A14 asks the same for Secrets Manager.
- `AnthropicApiKey`'s props branch (`anthropic.resource.ts:16-24`) stays: a Lambda reads no
  props.

### `runtime/functions/worker/worker.init.ts`: one `HttpClient`

**Waits on** nothing filed, with no inventory id: Bun's undici cannot close its `Agent` when the
init runs at the deploy.

```diff
 // runtime/functions/worker/worker.init.ts:27-34, :44
-/**
- * The assistant's `HttpClient`: undici's in the Lambda, which waits out a long answer that Node's
- * `fetch` cuts at 300 s. The deploy runs the init on Bun, whose undici cannot close its `Agent`,
- * and asks no model, so there it is `fetch`'s.
- */
-const AnswerHttpClient = Effect.sync(() =>
-  globalThis.__ALCHEMY_RUNTIME__ ? NodeHttpClient.layerUndici : FetchHttpClient.layer,
-).pipe(Layer.unwrap)
 // …
-      WorkerAssistant.pipe(Layer.provide([AnswerHttpClient, AnthropicApiKeyFromSecret])),
+      // undici's, which waits out a long answer that Node's `fetch` cuts at 300 s.
+      WorkerAssistant.pipe(Layer.provide([NodeHttpClient.layerUndici, AnthropicApiKeyFromSecret])),
```

`FetchHttpClient` (`:5`) goes from the imports.

## Dev loop

### `apps/web/vite.config.ts`: Vite's own config alone

**Waits on**, for the proxy: F2, A11, F7, F8 and F9. For `reloadOnServerSave`: M5, an Effect
issue, none filed. Its fix would be that `HtmlServerVite`'s plugin sends a `full-reload` on a save
of a module the server renders from; no issue proposes it.

```diff
 // apps/web/vite.config.ts:1-51, whole; `…` stands for lines left out
-import { Config, Effect, Option } from 'effect'
 import { plugin } from 'effect/ui/html/HtmlServerVite'
-import { defineConfig, type Plugin } from 'vite'
-
-import { apiPathPrefix } from '#web/shared/api.client'
-
-/**
- * Reloads the open page on a save of a module the server renders it from: …
- */
-const reloadOnServerSave: Plugin = { … }
-
-/**
- * The api's address under `make dev`, which the stack hands Vite's process; …
- */
-const apiProxyUrl = Effect.runSync(Config.option(Config.String('API_PROXY_URL')))
-
-/**
- * The page's calls of the api on its own origin, sent on to the api without the prefix, …
- */
-const apiProxy = Option.match(apiProxyUrl, { … })
+import { defineConfig } from 'vite'

 /**
- * The web: under `vite dev` the server renders the page from `server/main.ts`; `vite build`, which
- * Alchemy's `AWS.Website.EffectUI` runs on a deploy (`runtime/resources/web.resource.ts`), writes
- * the client to `dist/client` and that entry's handler to `dist/server`.
+ * The web, which Alchemy's `AWS.Website.EffectUI` runs (`runtime/resources/web.resource.ts`):
+ * under `alchemy dev` its dev server renders the page from `server/main.ts`; its `vite build`
+ * writes the client to `dist/client` and that entry's handler to `dist/server`.
  */
 export default defineConfig({
-  plugins: [plugin({ entry: '/server/main.ts', serverOutDir: 'dist/server' }), reloadOnServerSave],
-  server: { proxy: apiProxy },
+  plugins: [plugin({ entry: '/server/main.ts', serverOutDir: 'dist/server' })],
   build: { outDir: 'dist/client' },
 })
```

No `server.ws` is set (nor the deprecated `server.hmr.*`): Vite's client opens its socket on the
page's host and port (`vite@8.3.4`, `dist/client/client.mjs:938-940`), which is the Router's, and
the Router forwards the socket once F9 is fixed. `apps/web/__tests__/vite.config.test.ts` goes with the proxy, and so
do `.env.example:70-72`. `reloadOnServerSave` goes only at M5's fix. `EffectUI` runs Vite on this
same config (`rootDir`), so the plugin works under it unchanged until then.

### `apps/web/server/main.ts`: no `prerender` export

**Waits on** an Effect issue, none filed. The plugin's server entry reads `entry.prerender` off a
namespace import (`effect@4.2.0`, `src/ui/html/HtmlServerVite.ts:324`, `:338`), so Rolldown
warns `IMPORT_IS_UNDEFINED` when the export is missing. Yet the entry takes a missing export as
`[]`.

```diff
 // apps/web/server/main.ts:27-28
-/** No page is prerendered; named all the same, as the plugin's server entry imports it. */
-export const prerender: ReadonlyArray<string> = []
```

**Also:** the export stays if `/` is ever prerendered (the lab's Later).

### `scripts/stage/`: `dev` alone, `preview` back

**Waits on**, for the repair: A10 [#2724](https://github.com/alchemy-run/alchemy/issues/2724)
(PR [#2822](https://github.com/alchemy-run/alchemy/pull/2822)) and A8
[#4080](https://github.com/alchemy-run/alchemy/issues/4080) (PR
[#4090](https://github.com/alchemy-run/alchemy/pull/4090)). For preview: A7, F2, and the
`WebSite` blocks above.

```diff
 // scripts/stage/stage-command.ts:22-33
-/**
- * A watched run of the app stack on `stage`, the apps run where `compute` says: the repair first
- * recreates what a floci restart lost, until a release carries Alchemy's PR 2822; then the dev
- * run, which deploys and watches.
- */
-const buildWatch = (stage: string, compute: AppCompute): ReadonlyArray<AlchemyCommand> => {
-  const env = buildComputeEnv(compute)
-  return [
-    { args: ['drift', '--repair', ...stacks.app], stage, env },
-    { args: ['dev', ...stacks.app], stage, env },
-  ]
-}
+/** A watched run of the app stack on `stage`, the apps run where `compute` says. */
+const buildWatch = (stage: string, compute: AppCompute): ReadonlyArray<AlchemyCommand> => [
+  { args: ['dev', ...stacks.app], stage, env: buildComputeEnv(compute) },
+]

 // :37-38, then
   static readonly buildDev = (stage: string) => buildWatch(stage, 'host')
+
+  /** `preview`'s: a watched run of the tree's preview stage, the deploy's graph in floci. */
+  static readonly buildPreview = (stage: string) =>
+    buildWatch(AlchemyStage.buildPreview(stage), 'cloud')

 // :62-68
-  static readonly buildRepairE2e = (stage: string): ReadonlyArray<AlchemyCommand> => [
-    { args: ['drift', '--repair', ...stacks.e2e], stage },
-  ]
```

`StageService.testE2e` loses its first line (`scripts/stage/stage.service.ts:93`). The rest
comes back from `f3127d2e7e^` as it was, with the help text naming the build:

- `scripts/stage/preview.command.ts` (24 lines);
- `StageService.preview`, which runs `StagePolicy.ensureKind(stage, 'dev')`, then
  `runAll(StageCommand.buildPreview(stage))`;
- `preview` in `scripts/main.ts`' subcommands;
- the `make preview` target;
- `preview` in `StageKindError`'s two messages (`scripts/stage/stage.model.ts:12-15`);
- the deleted tests `scripts/__tests__/stage/preview.command.test.ts`. Their expected calls lose
  the `drift --repair` line.

```make
preview: ## Run the tree's preview stage, <stage>-preview, in floci: the deploy's graph, no HMR; prod and pr-<n> refused
	$(SCRIPTS) preview $(STAGE_ARG)
```

`make reset`'s destroy of `<stage>-preview` (`scripts/stage/stage-command.ts:56-60`) and
`AlchemyStage.buildPreview` stop being leftovers: they serve `make preview` again (roadmap › 37,
"Ours, no upstream").

## Tests and tooling

### `runtime/__tests__/testing/e2e/e2e.test-setup.ts`: a verified connection

**Waits on** A17's PR [#2897](https://github.com/alchemy-run/alchemy/pull/2897), if its trust of
floci's CA reaches the test run's own process. Not checked.

```diff
 // runtime/__tests__/testing/e2e/e2e.test-setup.ts:26-32
-// The CA floci signs with reaches only the processes started after the deploy (the tests'),
-// through `NODE_EXTRA_CA_CERTS` (`aws/src/Local/Floci.ts:209-219`), not this one.
 const onDatabase = (address: string, port: number, database: string) =>
-  PgClient.layer({
-    url: Redacted.make(buildDatabaseUrl(address, port, database)),
-    ssl: { rejectUnauthorized: false },
-  })
+  PgClient.layer({ url: Redacted.make(buildDatabaseUrl(address, port, database)) })
```

**Also:** the URL keeps `sslmode=require` (`:20`). How `@effect/sql-pg` maps that to
verification was not read.

### `scripts/worktree/`: no floci image guard

**Waits on** A9 and A22. Neither is filed; PR
[#3916](https://github.com/alchemy-run/alchemy/pull/3916) holds A22's env part. A9 would give a
recreate a warning, or a container per image; A22 would give each tree its own floci. Either
removes the guard.

```diff
 // scripts/worktree/worktree-policy.ts:56-67
-  /**
-   * `tree`'s reset recreates no floci of another image: …
-   */
-  static readonly ensureFlociImage = Effect.fnUntraced(function* ( … ) { … })

 // scripts/worktree/worktree-state.ts:7, :17-21
-const flociImage = /DEFAULT_FLOCI_IMAGE = "([^"]+)"/
-  static readonly buildFlociImage = flow(Str.match(flociImage), Option.flatMap(Arr.get(1)))
```

Their callers go with them: `scripts/worktree/worktree.service.ts:19`, `:89`, `:185-195`. So do
`FlociImageMismatchError` (`scripts/worktree/worktree.model.ts:72`) and its tests.

## Lines by file and issue

| File | Removed or changed | Waits on |
|---|---|---|
| `kernel/config/config-stage.ts`, its test | `:1`, `:16-18` → `buildDomain`, `buildHosts`; test `:26-33` | ours; F7, F8 to serve it |
| `kernel/config/config.ts` | `:60-64` (`appDomain`'s doc) | ours |
| `kernel/config/config.model.ts`, `index.ts` | + `StageDomainMissingError` | ours |
| `runtime/resources/web.resource.ts` | `:30-34`, `:44-72` → two Routers, `router` whole, `dev` | N1, N2, F7, F8, F9, A11; preview: A7, F2 |
| `runtime/app.stack.ts` | `:70`, `:83-86` → `WebSite` in every mode | as above |
| `runtime/resources/host.resource.ts` | `:22-23`, `:98-105`, `:112` (web-host) | F2, A11, F7, F8, F9 |
| `runtime/resources/host.resource.ts` | `:35` (`NODE_EXTRA_CA_CERTS`) | A17 |
| `runtime/resources/host.resource.ts` | `:38-66` (`DatabaseEnv`) | A14 (unfiled), M4 |
| `runtime/resources/cloud.resource.ts` | `:23-24` (cast), `:26-28` | A1 (none filed for a `Function`) |
| `apps/web/shared/api.client.ts` | `:7-21` → the api's host, credentials | ours; the api's CORS |
| `runtime/functions/api.function.ts` | `:45-64`, `:73` (`runAsRequestRoot`) | A2 |
| `runtime/functions/api.function.ts` | `:16-27`, `:81` → `WebFunction`, pool | A1 |
| `kernel/config/config.ts`, `apps/api` | + `webOrigin`, `ApiCors` | ours; A2, F1 |
| `runtime/resources/queue.resource.ts` | `:54-78` | A3 (by design, unfiled) |
| `runtime/resources/database.resource.ts` | `:142-147` | A3 (by design, unfiled) |
| `runtime/functions/worker/worker.init.ts` | `:27-34`, `:44` | none filed, no id |
| `apps/web/vite.config.ts` | `:19-40`, `:49`, `:1`, `:5` | F2, A11, F7, F8, F9 |
| `apps/web/vite.config.ts` | `:7-17`, `:48` (`reloadOnServerSave`) | M5 (Effect, unfiled) |
| `apps/web/__tests__/vite.config.test.ts`, `.env.example:70-72` | whole, the block | with the proxy |
| `apps/web/server/main.ts` | `:27-28` | Effect, unfiled |
| `scripts/stage/stage-command.ts` | `:22-33`, `:62-68`; + `buildPreview` | A10, A8; preview: A7, F2 |
| `scripts/stage/` (`preview.command.ts`, service, model), `scripts/main.ts`, `Makefile` | restored from `f3127d2e7e^` | A7, F2 |
| `runtime/__tests__/testing/e2e/e2e.test-setup.ts` | `:26-32` | A17 (reach not checked) |
| `scripts/worktree/worktree-policy.ts`, `worktree-state.ts`, callers | `:56-67`; `:7`, `:17-21` | A9, A22 (unfiled) |

The docs that restate these go in the same commits: `docs/knowledge/aws.md` (its local stand-in,
and `:56`, a deploy's host by `buildHostName`), `docs/knowledge/architecture.md:205`
(`buildHostName`),
`docs/knowledge/tooling.md:227` and `.claude/rules/tooling.md:16` (`API_PROXY_URL` as an example),
and `runtime/CLAUDE.md` (the host processes and the web's Vite).

## Not written: an after would need an API nobody proposes

- **The master user's binding on a host process** (M4, A14): #3288 names the need, not an API.
- **A3's opt-out, or bound env winning:** by design, unfiled. The stand-in after blocks above
  only remove code; they assume no new prop.
- **The api on its own host through one Router:** a host on a url route (A12) does not exist, so
  this file uses a second Router.
- **`reloadOnServerSave`'s and `prerender`'s fixes in Effect:** unfiled, so the after only
  deletes our lines.
- **https in a browser** (roadmap › 37, gaps): how a browser comes to trust floci's CA, which the
  dev and preview URLs above rely on, is asked of no upstream; F8 covers HTTP/2 alone. No code
  of ours can be written for it yet.
- **`dev: { mode: "preview" }`:** the name is #4100's. The inventory records it, not what else
  that mode takes. The draft it came from asked for `"build"` (`framework-site-emulator-mode.md`).
