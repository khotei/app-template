import { Config, Effect, Layer } from 'effect'
import { HttpRouter, HttpServerResponse } from 'effect/http'
import { HtmlServer } from 'effect/ui/html'

import { clientBundlePath, renderPage, WebPage } from '#web/app/web-page'
import { ClientBundle } from '#web/server/client-bundle'

export { ClientBundle } from '#web/server/client-bundle'

/**
 * The page, naming the api's address, `API_URL`, which is read per request: the deploy binds
 * every setting an init reads, and the api's URL is no setting of the deployer's.
 */
const PageRoute = HttpRouter.add(
  'GET',
  '/',
  Effect.gen(function* () {
    const apiUrl = yield* Config.String('API_URL')
    const rendered = yield* HtmlServer.renderToHtml(WebPage, {})
    return HttpServerResponse.html(renderPage(apiUrl, rendered))
  }).pipe(Effect.orDie),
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
 * The web's routes: the page rendered on the server and the client bundle that hydrates it; its
 * root provides the bundle.
 */
export const WebApp = Layer.mergeAll(PageRoute, ClientBundleRoute)
