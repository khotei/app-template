import { fileURLToPath } from 'node:url'

import type * as AWS from '@alchemy.run/aws'
import { NodeHttpClient } from '@effect/platform-node'
import * as Bundle from 'alchemy/Bundle'
import { Config, Effect, Layer, Option } from 'effect'
import {
  FetchHttpClient,
  HttpClient,
  HttpClientRequest,
  HttpMiddleware,
  HttpRouter,
} from 'effect/http'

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
export const clientBundlePlugin: BundlePlugin = {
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

/** `request` sent to floci's `gateway`, under the host its URL names. */
const sendThroughGateway = (request: HttpClientRequest.HttpClientRequest, gateway: URL) => {
  const url = new URL(request.url)
  // A string keeps the request's query, which `setUrl` holds apart from its URL.
  return request.pipe(
    HttpClientRequest.setUrl(new URL(url.pathname, gateway).href),
    HttpClientRequest.setHeader('host', url.host),
  )
}

/**
 * The `HttpClient` the web reaches the api with. Floci serves a web function's URL, a
 * `*.localhost` name only the host machine resolves, on its gateway by the `Host` header; inside
 * floci, which sets `FLOCI_ENDPOINT`, each request goes to the gateway under that header, over
 * `node:http`, as `fetch` drops a `Host` it is given.
 */
const ApiHttpClient = Layer.unwrap(
  Effect.gen(function* () {
    const gateway = yield* Config.option(Config.URL('FLOCI_ENDPOINT'))

    return Option.match(gateway, {
      onNone: () => FetchHttpClient.layer,
      onSome: (gateway) =>
        Layer.effect(
          HttpClient.HttpClient,
          Effect.gen(function* () {
            const http = yield* HttpClient.HttpClient
            return HttpClient.mapRequest(http, (request) => sendThroughGateway(request, gateway))
          }),
        ).pipe(Layer.provide(NodeHttpClient.layerNodeHttp)),
    })
  }),
)

/** The web's routes over the client bundle and the `HttpClient` that reaches the api. */
const WebLive = WebApp.pipe(Layer.provide([ClientBundleFromBuild, ApiHttpClient]))

/** The init of the web's Lambda: its routes, built once per environment, served as one `fetch`. */
export const webInit = Effect.gen(function* () {
  const routes = yield* HttpRouter.toHttpEffect(WebLive)
  // The log line per response `HttpRouter.serve` adds by default, which a bare handler lacks.
  return { fetch: HttpMiddleware.logger(routes) }
})
