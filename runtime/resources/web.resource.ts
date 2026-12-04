import { fileURLToPath } from 'node:url'

import * as AWS from '@alchemy.run/aws'
import type { Input } from 'alchemy/Input'
import { Effect, Struct } from 'effect'

/** The web's folder, where effect/ui's `vite build` reads its config. */
const webRoot = fileURLToPath(new URL('../../apps/web', import.meta.url))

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
 * are (`/api/health` reaches it as `/health`).
 */
const apiRoute = { pattern: '/api/*', rewrite: { regex: '^/api/?', to: '/' } } as const

/**
 * The one origin the browser reaches on a deploy: a CloudFront `Router` that sends the api's paths
 * to its Function URL and every other path to the web, `AWS.Website.EffectUI` attached to it, which
 * runs effect/ui's `vite build` of `apps/web`, serves each client file it wrote from S3 and every
 * other path from its server entry on a Lambda `WebFunction`. The page calls the api on its own
 * origin, so neither needs CORS nor the other's address.
 */
export const WebSite = Effect.fn('WebSite')(function* (apiUrl: Input<string>) {
  const router = yield* AWS.Website.Router('router', {
    routes: { [apiRoute.pattern]: { url: apiUrl, rewrite: apiRoute.rewrite } },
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
