import { fileURLToPath } from 'node:url'

import * as AWS from '@alchemy.run/aws'
import * as Bundle from 'alchemy/Bundle'
import { Effect, Layer } from 'effect'
import { HttpMiddleware, HttpRouter } from 'effect/http'

import { ClientBundle, WebApp } from '@app-template/web'

import clientBundle from '#runtime/functions/web-client-bundle'

type BundlePlugin = Extract<
  NonNullable<AWS.Lambda.FunctionBuildOptions['plugins']>,
  { name: string }
>

/** The module the plugin fills with the client bundle in the web Lambda's bundle. */
const clientBundleModule = fileURLToPath(new URL('./web-client-bundle.ts', import.meta.url))

const clientEntry = fileURLToPath(new URL('../../apps/web/app/main.ts', import.meta.url))

/**
 * Builds the browser's bundle of the web's client while the deploy bundles the web Lambda, as
 * the default export of `web-client-bundle.ts`: the Lambda serves it from memory.
 */
const clientBundlePlugin: BundlePlugin = {
  name: 'app-template:web-client-bundle',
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

/** The web's routes over the client bundle. */
const WebLive = WebApp.pipe(Layer.provide(Layer.succeed(ClientBundle, clientBundle)))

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
