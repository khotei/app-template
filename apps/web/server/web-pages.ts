import type { HtmlServer } from 'effect/ui/html'
import { layerHttp } from 'effect/ui/html/HtmlServerHttp'

import { WebPage } from '#web/app/web-page'
import { WebRoute } from '#web/app/web-route'

/** The web's pages, filled into `document`. */
export const layerWebPages = ({
  document,
}: {
  readonly document: (rendered: HtmlServer.Rendered<unknown>) => string
}) => layerHttp(WebPage, { routes: WebRoute, document })
