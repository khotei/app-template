import { Effect, Layer } from 'effect'
import { HttpRouter, HttpServerResponse } from 'effect/http'

import { clientBundlePath, renderPage } from '#web/app/web-page'
import { ApiForwardRoute } from '#web/server/api-forward-route'
import { ClientBundle } from '#web/server/client-bundle'

export { ClientBundle } from '#web/server/client-bundle'

const PageRoute = HttpRouter.add('GET', '/', HttpServerResponse.html(renderPage()))

const ClientBundleRoute = HttpRouter.use(
  Effect.fnUntraced(function* (router) {
    const code = yield* ClientBundle

    yield* router.add(
      'GET',
      clientBundlePath,
      HttpServerResponse.text(code, { contentType: 'text/javascript' }),
    )
  }),
)

/**
 * The web's routes: the page rendered on the server, the client bundle that hydrates it, and the
 * api's routes under `/api`; its root provides the bundle and the `HttpClient`.
 */
export const WebApp = Layer.mergeAll(PageRoute, ClientBundleRoute, ApiForwardRoute)
