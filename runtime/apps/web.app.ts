import { Duration, Effect, Option, Path, Struct } from 'effect'

import * as AWS from '@alchemy.run/aws'
import * as Output from 'alchemy/Output'
import { Stage } from 'alchemy/Stage'

import { AlchemyStage, type StageKind } from '@app-template/kernel/config'
import { ConfigFields } from '@app-template/packages/config'
import { UiEnv } from '@app-template/ui-packages/config'

import { apiDeadline } from '#runtime/apps/api-deadline'
import { AppEnvResource } from '#runtime/common/app-env'
import { CurrentStage } from '#runtime/common/current-stage'

/**
 * What `AWS.Website.EffectUI` takes of the web: its folder, where Vite reads its config, and the
 * server entry effect's plugin emits, to run.
 */
const buildSiteProps = ({ resolve }: Path.Path) =>
  ({ output: 'server', rootDir: resolve(import.meta.dir, '../../apps/web') }) as const

/**
 * What the build's hash reads beside its root, as the stack rebuilds the web only when the hash
 * changes: each folder the page is built from, down to the models behind the api's contract, the
 * manifests whose `exports` and `imports` pick its files, and the lockfile, which an `include`
 * drops by default. A glob of a workspace whole would also hash its `node_modules`, which the
 * lockfile pins.
 */
const buildWebMemo = ({ resolve }: Path.Path) => ({
  include: [
    '**/*',
    resolve(
      import.meta.dir,
      '../../application/ui/{modules,headless}/{core,supporting,generic}/**',
    ),
    resolve(import.meta.dir, '../../application/ui/kernel/{api-client,bootstrap/web}/**'),
    resolve(import.meta.dir, '../../application/ui/packages/{config,web-kit}/**'),
    resolve(import.meta.dir, '../../api/rest/**'),
    resolve(import.meta.dir, '../../domain/{core,supporting,generic}/**'),
    resolve(import.meta.dir, '../../packages/{config,schema}/**'),
    resolve(
      import.meta.dir,
      '../../application/ui/{modules,headless,kernel,packages}/package.json',
    ),
    resolve(import.meta.dir, '../../{api,domain,packages}/package.json'),
  ],
  lockfile: true,
})

/** The api as the Router's origin, which waits 20 s for an answer unless told longer. */
const apiOrigin = { timeouts: { readTimeout: Duration.toSeconds(apiDeadline) } }

/** What the web's site takes: the api's address, its process's or its Function URL. */
interface WebProps {
  readonly apiUrl: Output.Output<string> | string
}

/** What the stack hands Vite: the address the page calls the api at. */
const WebSiteEnv = UiEnv.schema.mapFields(Struct.pick(['VITE_API_URL']))

/**
 * The one origin the browser reaches on a deploy: a CloudFront `Router` that sends the api's paths
 * to its Function URL and every other path to the web, `AWS.Website.EffectUI` attached to it, which
 * runs effect/ui's `vite build` of `apps/web`, serves each client file it wrote from S3 and every
 * other path from its server entry on a Lambda `WebFunction`. The page calls the api under `/api` on
 * its own origin. With `DOMAIN` set, the Router also serves the stage's host in it, its certificate
 * and records made in the domain's Route 53 hosted zone.
 */
const WebDeploy = Effect.fn('WebDeploy')(function* ({ apiUrl }: WebProps) {
  const stage = yield* Stage
  const path = yield* Path.Path
  const domain = yield* AlchemyStage.config.DOMAIN

  const router = yield* AWS.Website.Router('router', {
    domain: Option.getOrNull(
      Option.map(domain, (name) => AlchemyStage.buildHostName(stage, { domain: name })),
    ),
    routes: {
      '/api/*': { origin: apiOrigin, rewrite: { regex: '^/api/?', to: '/' }, url: apiUrl },
    },
  })
  yield* AWS.Website.EffectUI('web', {
    ...buildSiteProps(path),
    /*
     * WORKAROUND(alchemy-run/alchemy#4103): the fields a site attached by path alone reads; the
     * whole Router fails to type under `exactOptionalPropertyTypes`, as its `bindTargets` may hold
     * an `undefined` certificate. The Router goes whole once its type admits it.
     */
    domain: {
      router: Struct.pick(router, [
        'kvStoreArn',
        'kvNamespace',
        'distributionId',
        'distributionArn',
        'url',
      ]),
    },
    env: yield* ConfigFields.encode(WebSiteEnv)({ VITE_API_URL: '/api' }),
    memo: buildWebMemo(path),
  })

  return router
})

/**
 * The web on a tree's stage: Vite's dev server on the port past the tree's base, whose page calls
 * the api at its own address, another origin than the page's. Its port is the one
 * `.alchemy/app.env` names for a start by hand, both from `AppEnvResource.buildPorts`.
 *
 * WORKAROUND(alchemy-run/alchemy#4082, alchemy-run/alchemy#2197): no Router on floci, whose edge
 * answers 502 for an origin floci runs and keeps only the last `Set-Cookie` of a response; the
 * Router serves a tree's stage too once floci's edge reaches its origins and keeps every
 * `Set-Cookie`.
 */
const WebDev = Effect.fn('WebDev')(function* ({ apiUrl }: WebProps) {
  const path = yield* Path.Path
  const base = yield* AlchemyStage.config.PORT_BASE
  return yield* AWS.Website.EffectUI('web', {
    ...buildSiteProps(path),
    /*
     * WORKAROUND(no issue): the port set here and in Vite's config from WEB_PORT, as a start by
     * hand sets it: Alchemy picks the port before Vite loads its config, an ephemeral one unless
     * `dev.port` names it, and hands it to Vite inline, which overrides the config's
     * (alchemy/Website/Server.ts, frontend-frameworks/vite/Vite.ts). One place once Alchemy reads
     * the port from Vite's config.
     */
    dev: { port: AppEnvResource.buildPorts(base).web, strictPort: true },
    env: Output.asOutput(apiUrl).pipe(
      Output.mapEffect((VITE_API_URL: string) => ConfigFields.encode(WebSiteEnv)({ VITE_API_URL })),
    ),
  })
})

const webByKind = { deploy: WebDeploy, dev: WebDev } as const satisfies Record<StageKind, unknown>

/** The web, by the stage's kind. */
export const WebSite = Effect.fn('WebSite')(function* (props: WebProps) {
  const web = yield* CurrentStage.pick(webByKind)
  return yield* web(props)
})
