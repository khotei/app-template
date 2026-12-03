import { Config, Effect, Layer } from 'effect'
import type { HtmlServer } from 'effect/ui/html'
import { layerHttp } from 'effect/ui/html/HtmlServerHttp'

import { buildApiUrlMeta, WebPage } from '#web/app/web-page'
import { WebRoute } from '#web/app/web-route'

/**
 * The web's pages, filled into `document` with the `<meta>` naming the api's address, `API_URL`,
 * which is read once, when the layer is built: by the server entry's handler on its first request.
 */
export const layerWebPages = ({
  document,
}: {
  readonly document: (rendered: HtmlServer.Rendered<unknown>) => string
}) =>
  Config.String('API_URL').pipe(
    Effect.map((apiUrl) =>
      layerHttp(WebPage, {
        routes: WebRoute,
        document: (rendered) =>
          document({ ...rendered, head: `${rendered.head}${buildApiUrlMeta(apiUrl)}` }),
      }),
    ),
    Layer.unwrap,
  )
