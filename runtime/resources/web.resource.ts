import { fileURLToPath } from 'node:url'

import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import type { Input } from 'alchemy/Input'
import { Server } from 'alchemy/Website/Server'
import { Effect } from 'effect'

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
 * The web as a deploy serves it, under `make preview` too: effect/ui's `vite build` of `apps/web`,
 * its server entry a Lambda `WebFunction` that renders the page naming the api's URL, and
 * CloudFront in front, the client's hashed files from S3 under `/assets/*` and every other path
 * from the Lambda. Alchemy's own pieces, the build and the Lambda as `AWS.Website.EffectUI` makes
 * them (`repos/alchemy/packages/aws/src/Website/FrameworkSite.ts:297-305`, `:358-374`), as that
 * site reads one mode for all its resources and, under `alchemy dev`, runs Vite or sends them all
 * to AWS (`FrameworkSite.ts:277-279`). The edge is `SsrSite`, not that site's `makeKvSite`, which is
 * `@internal` (`StaticSite.ts:333-338`): it routes `/assets/*` alone to S3, so a client file
 * outside that folder (a `public/` file) reaches the Lambda instead.
 */
export const WebSite = Effect.fn('WebSite')(function* (apiUrl: Input<string>) {
  // The build alone runs as on a deploy: under `alchemy dev` its local mode would start Vite.
  // It calls no cloud, so it needs no credentials.
  const build = yield* Server('web-build', {
    framework: '@alchemy.run/frontend-frameworks/effect-ui',
    target: '@alchemy.run/frontend-frameworks/effect-ui/node',
    root: webRoot,
    options: { output: 'server' },
    memo: webBuildMemo,
  }).pipe(Alchemy.remote())

  const server = yield* AWS.Lambda.WebFunction('web-server', {
    // Read when the Lambda is bundled, after the build; `undefined` only for a build with no
    // server entry, which `output: 'server'` fails instead.
    main: build.serverEntry as unknown as string,
    authType: 'ApplicationManaged',
    env: { API_URL: apiUrl },
  })

  return yield* AWS.Website.SsrSite('web-site', {
    server: { type: 'url', url: server.url },
    assets: { sourcePath: build.clientDir as unknown as string, pathPattern: '/assets/*' },
    // Its one failure is a domain with `dns: false` and no certificate; the site names no domain.
  }).pipe(Effect.orDie)
})
