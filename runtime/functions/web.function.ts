import { fileURLToPath } from 'node:url'

import * as AWS from '@alchemy.run/aws'
import * as Bundle from 'alchemy/Bundle'
import { Effect, Layer, Predicate } from 'effect'
import { HttpMiddleware, HttpRouter } from 'effect/http'

import { ClientBundle, WebApp } from '@app-template/web'

import clientBundle from '#runtime/functions/web-client-bundle'

type BundlePlugin = Extract<
  NonNullable<AWS.Lambda.FunctionBuildOptions['plugins']>,
  { name: string }
>

/**
 * The specifier the web imports its client bundle by, above: the plugin resolves it to a module
 * of its own, which it fills.
 */
const clientBundleSpecifier = '#runtime/functions/web-client-bundle'

const clientBundleId = `\0${clientBundleSpecifier}`

const clientEntry = fileURLToPath(new URL('../../apps/web/app/main.ts', import.meta.url))

/**
 * Builds the browser's bundle of the web's client while the deploy bundles the web Lambda, as
 * the default export of `clientBundleSpecifier`: the Lambda serves it from memory. The build
 * fails when the Lambda never imported the specifier, as it would ship the stub's empty bundle.
 */
const clientBundlePlugin: BundlePlugin = {
  name: 'app-template:web-client-bundle',
  resolveId: (source) => (source === clientBundleSpecifier ? clientBundleId : null),
  load: async (id) => {
    if (id !== clientBundleId) return null
    const bundle = await Effect.runPromise(
      Bundle.build(
        { input: clientEntry, platform: 'browser' },
        { format: 'esm', codeSplitting: false, minify: true },
      ),
    )
    return `export default ${JSON.stringify(bundle.files[0].content)}`
  },
  buildEnd(error) {
    // A build that already failed keeps its own error, which this one would hide.
    if (Predicate.isUndefined(error) && ![...this.getModuleIds()].includes(clientBundleId))
      this.error(
        `The web Lambda never imported '${clientBundleSpecifier}', so its client bundle would be empty: import it by this specifier, or rename the constant with the module`,
      )
  },
}

/** The web's routes over the client bundle. */
const WebLive = WebApp.pipe(
  Layer.provide(Layer.succeed(ClientBundle, { code: Effect.succeed(clientBundle) })),
)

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
