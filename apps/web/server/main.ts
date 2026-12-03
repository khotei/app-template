/// <reference types="effect/ui/html/HtmlServerViteDocument" />

import { document } from 'virtual:effect/ui/document'
import { Layer } from 'effect'
import { HttpMiddleware, HttpRouter } from 'effect/http'

import { PageRoute } from '#web/layer'
import { PageDocument } from '#web/server/page-document'

/**
 * The web's server entry under `vite dev` (`vite.config.ts`): the page, filled into the web's
 * `index.html`, whose script Vite serves from the sources and reloads on a save.
 */
export default Layer.mergeAll(
  PageRoute.pipe(Layer.provide(Layer.succeed(PageDocument, { fill: document }))),
  // The log line per response, with a failed render's cause, which the plugin's handler leaves out.
  HttpRouter.middleware(HttpMiddleware.logger, { global: true }),
)
