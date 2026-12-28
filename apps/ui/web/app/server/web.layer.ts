import type { HtmlServer } from 'effect/ui/html'
import { layerHttp } from 'effect/ui/html/HtmlServerHttp'

import { WebRoot } from '#app/platform/web-root.component'
import { WebRoute } from '#pages/web.route'

export class WebApp {
  /** The web's pages, filled into `document`. */
  static readonly layer = ({
    document,
  }: {
    readonly document: (rendered: HtmlServer.Rendered<unknown>) => string
  }) => layerHttp(WebRoot, { document, routes: WebRoute })
}
