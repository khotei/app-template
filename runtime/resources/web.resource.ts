import { fileURLToPath } from 'node:url'

import * as AWS from '@alchemy.run/aws'
import type { Input } from 'alchemy/Input'
import { Stage } from 'alchemy/Stage'
import { Effect, Option, Struct } from 'effect'

import { AlchemyStage, appDomain } from '@app-template/kernel/config'

/**
 * What `AWS.Website.EffectUI` takes of the web as the dev server and as effect/ui's build alike:
 * its folder, where Vite reads its config, and the server entry effect's plugin emits, to run.
 */
const webProps = {
  rootDir: fileURLToPath(new URL('../../apps/web', import.meta.url)),
  output: 'server',
} as const

/**
 * What the build's hash reads beside its root, as the stack rebuilds the web only when the hash
 * changes: the folders of `packages/` the web imports, and the lockfile, which an `include` drops
 * by default. A glob of `packages/` whole would also hash its `node_modules`, which the lockfile pins.
 */
const webBuildMemo = {
  include: ['**/*', fileURLToPath(new URL('../../packages/ui/**', import.meta.url))],
  lockfile: true,
}

/**
 * The api's paths on the web's origin, `apiPathPrefix` of `apps/web/shared/api.client.ts`, which
 * the stack does not import: the route takes the prefix off, so the api's own routes stay as they
 * are (`/api/health` reaches it as `/health`). The edge waits for the api's answer as long as the
 * api's Lambda may run, 60 s, past the 45 s it may wait for a database that wakes: the Router's
 * origin waits 20 s alone, and a write the api commits after the edge gave up looks failed.
 */
const apiRoute = {
  pattern: '/api/*',
  rewrite: { regex: '^/api/?', to: '/' },
  origin: { timeouts: { readTimeout: 60 } },
} as const

/**
 * The one origin the browser reaches on a deploy: a CloudFront `Router` that sends the api's paths
 * to its Function URL and every other path to the web, `AWS.Website.EffectUI` attached to it, which
 * runs effect/ui's `vite build` of `apps/web`, serves each client file it wrote from S3 and every
 * other path from its server entry on a Lambda `WebFunction`. The page calls the api on its own
 * origin, so neither needs CORS nor the other's address. With `DOMAIN` set, the Router also serves
 * the stage's host in it, its certificate and records made in the domain's Route 53 hosted zone.
 */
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
    ...webProps,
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

/**
 * The web under `make dev`: `AWS.Website.EffectUI` attached to no Router, which under
 * `alchemy dev` runs Vite's dev server of `apps/web` on this machine, on `port`, and makes nothing
 * in floci. `strictPort` fails the run only when the port is taken on `127.0.0.1`: held on every
 * address alone, Vite moves to the next port, which the site's `url` then names. The server takes the
 * api's address as `API_PROXY_URL`, which `apps/web/vite.config.ts` passes the page's `/api` on
 * to: the browser reaches both on the web's one origin, as through the Router on a deploy. The
 * address is typed as `Command.Dev` types its `url`, absent when it has no `port`: Vite would then
 * pass `/api` on to nothing, with no error.
 */
export const WebDev = Effect.fn('WebDev')((apiUrl: Input<string | undefined>, port: number) =>
  AWS.Website.EffectUI('web', {
    ...webProps,
    dev: { host: '127.0.0.1', port, strictPort: true },
    env: { API_PROXY_URL: apiUrl },
  }),
)
