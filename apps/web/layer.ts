import { Config, Effect } from 'effect'
import { HttpRouter, HttpServerResponse } from 'effect/http'
import { HtmlServer } from 'effect/ui/html'

import { buildApiUrlMeta, WebPage } from '#web/app/web-page'

/**
 * The page at `GET /`, filled into `document` as effect/ui's `layerHttp` takes it, naming the
 * api's address, `API_URL`, which is read per request: the deploy binds every setting an init
 * reads, and the api's URL is no setting of the deployer's.
 */
export const layerPageRoute = (options: {
  readonly document: (rendered: HtmlServer.Rendered<unknown>) => string
}) =>
  HttpRouter.add(
    'GET',
    '/',
    Effect.gen(function* () {
      const apiUrl = yield* Config.String('API_URL')
      const rendered = yield* HtmlServer.renderToHtml(WebPage, {})
      const head = `${rendered.head}${buildApiUrlMeta(apiUrl)}`
      return HttpServerResponse.html(options.document({ ...rendered, head }))
    }).pipe(Effect.orDie),
  )
