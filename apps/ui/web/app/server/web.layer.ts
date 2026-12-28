import type { HtmlServer } from 'effect/ui/html'
import { layerHttp } from 'effect/ui/html/HtmlServerHttp'

import { WebRoute } from '#app/pages/web.route'
import { WebPage } from '#app/web-page.component'

export class WebApp {
  /** The web's pages, filled into `document`. */
  static readonly layer = ({
    document,
  }: {
    readonly document: (rendered: HtmlServer.Rendered<unknown>) => string
  }) => layerHttp(WebPage, { document, routes: WebRoute })
}
