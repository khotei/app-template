import { fileURLToPath } from 'node:url'

import * as AWS from '@alchemy.run/aws'
import * as Bundle from 'alchemy/Bundle'
import { Effect, Layer } from 'effect'
import { HttpMiddleware, HttpRouter } from 'effect/http'

import { ClientBundle, WebApp } from '@app-template/web'

type BundlePlugin = Extract<
  NonNullable<AWS.Lambda.FunctionBuildOptions['plugins']>,
  { name: string }
>

/** The module the web Lambda's bundle imports the client bundle from; no file holds it. */
const clientBundleModule = 'virtual:web-client-bundle'

const clientEntry = fileURLToPath(new URL('../../apps/web/app/main.ts', import.meta.url))

/**
 * Builds the browser's bundle of the web's client while the deploy bundles the web Lambda, as
 * the default export of `virtual:web-client-bundle`: the Lambda serves it from memory.
 */
const clientBundlePlugin: BundlePlugin = {
  name: 'app-template:web-client-bundle',
  resolveId: (id) => (id === clientBundleModule ? id : null),
  load: async (id) => {
    if (id !== clientBundleModule) return null
    const bundle = await Effect.runPromise(
      Bundle.build(
        { input: clientEntry, platform: 'browser' },
        { format: 'esm', codeSplitting: false, minify: true },
      ),
    )
    return `export default ${JSON.stringify(bundle.files[0].content)}`
  },
}

/**
 * The client bundle the plugin built into the Lambda. The deploy runs the init too, on Bun,
 * where no plugin resolves the module and nothing is served, so there it is empty.
 */
const ClientBundleFromBuild = Layer.effect(
  ClientBundle,
  globalThis.__ALCHEMY_RUNTIME__
    ? Effect.promise(() => import('virtual:web-client-bundle')).pipe(
        Effect.map((module) => module.default),
      )
    : Effect.succeed(''),
)

/** The web's routes over the client bundle. */
const WebLive = WebApp.pipe(Layer.provide(ClientBundleFromBuild))

/** The init of the web's Lambda: its routes, built once per environment, served as one `fetch`. */
const webInit = Effect.gen(function* () {
  const routes = yield* HttpRouter.toHttpEffect(WebLive)
  // The log line per response `HttpRouter.serve` adds by default, which a bare handler lacks.
  return { fetch: HttpMiddleware.logger(routes) }
})

/**
 * The Lambda that serves the web's page and its client bundle; the stack binds the api's URL into
 * its environment as `API_URL`, so its bundle holds nothing of the api.
 */
export default class WebFunction extends AWS.Lambda.WebFunction<WebFunction>()(
  'web',
  {
    main: import.meta.url,
    authType: 'ApplicationManaged',
    build: { plugins: [clientBundlePlugin] },
  },
  webInit,
) {}
