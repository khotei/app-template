/// <reference types="effect/ui/html/HtmlServerViteDocument" />
/// <reference types="vite/client" />

import { document } from 'virtual:effect/ui/document'
import { Layer } from 'effect'
import { HttpMiddleware, HttpRouter } from 'effect/http'

import { PageRoute } from '#web/layer'
import { PageDocument } from '#web/server/page-document'

/**
 * The web's server entry (`vite.config.ts`): the page, filled into the web's `index.html`, under
 * `vite dev` with the script Vite serves from the sources, in `vite build` with the client's
 * built script.
 */
export default Layer.mergeAll(
  PageRoute.pipe(Layer.provide(Layer.succeed(PageDocument, { fill: document }))),
  // The log line per response, with a failed render's cause, which the plugin's handler leaves out
  // under `vite dev` alone: the built handler logs each response itself.
  import.meta.env.DEV
    ? HttpRouter.middleware(HttpMiddleware.logger, { global: true })
    : Layer.empty,
)

/** No page is prerendered: the page names the api's address, read per request. */
export const prerender: ReadonlyArray<string> = []
