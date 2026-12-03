import { Config, Effect, Layer } from 'effect'
import { HttpRouter, HttpServerResponse } from 'effect/http'
import { HtmlServer } from 'effect/ui/html'

import { buildApiUrlMeta, clientBundlePath, WebPage } from '#web/app/web-page'
import { ClientBundle } from '#web/server/client-bundle'
import { PageDocument } from '#web/server/page-document'

export { ClientBundle } from '#web/server/client-bundle'

/**
 * The page, filled into the `PageDocument` in context, naming the api's address, `API_URL`, which
 * is read per request: the deploy binds every setting an init reads, and the api's URL is no
 * setting of the deployer's.
 */
export const PageRoute = HttpRouter.use(
  Effect.fnUntraced(function* (router) {
    const document = yield* PageDocument

    yield* router.add(
      'GET',
      '/',
      Effect.gen(function* () {
        const apiUrl = yield* Config.String('API_URL')
        const rendered = yield* HtmlServer.renderToHtml(WebPage, {})
        const head = `${rendered.head}${buildApiUrlMeta(apiUrl)}`
        return HttpServerResponse.html(document.fill({ ...rendered, head }))
      }).pipe(Effect.orDie),
    )
  }),
)

const ClientBundleRoute = HttpRouter.use(
  Effect.fnUntraced(function* (router) {
    const bundle = yield* ClientBundle

    yield* router.add(
      'GET',
      clientBundlePath,
      Effect.map(bundle.code, (code) =>
        HttpServerResponse.text(code, { contentType: 'text/javascript' }),
      ),
    )
  }),
)

/**
 * The web's routes: the page that loads the client bundle and the bundle that hydrates it; its
 * root provides the bundle.
 */
export const WebApp = Layer.mergeAll(PageRoute, ClientBundleRoute).pipe(
  Layer.provide(PageDocument.layerClientBundle),
)
