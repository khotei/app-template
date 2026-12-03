import { Config, Effect } from 'effect'
import { HttpRouter, HttpServerResponse } from 'effect/http'
import { HtmlServer } from 'effect/ui/html'

import { buildApiUrlMeta, WebPage } from '#web/app/web-page'
import { PageDocument } from '#web/server/page-document'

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
