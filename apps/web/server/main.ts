/// <reference types="effect/ui/html/HtmlServerViteDocument" />

import { document } from 'virtual:effect/ui/document'
import { Layer } from 'effect'

import { PageRoute } from '#web/layer'
import { PageDocument } from '#web/server/page-document'

/**
 * The web's server entry under `vite dev` (`vite.config.ts`): the page, filled into the web's
 * `index.html`, whose script Vite serves from the sources and reloads on a save.
 */
export default PageRoute.pipe(Layer.provide(Layer.succeed(PageDocument, { fill: document })))
