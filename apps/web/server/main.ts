/// <reference types="effect/ui/html/HtmlServerViteDocument" />
/// <reference types="vite/client" />

import { document } from 'virtual:effect/ui/document'
import { Layer, UndefinedOr } from 'effect'
import { HttpMiddleware, HttpRouter } from 'effect/http'

import { layerWebPages } from '#web/server/web-pages'

/**
 * The web's server entry (`vite.config.ts`): the page, filled into the web's `index.html`, under
 * `vite dev` with the script Vite serves from the sources, in `vite build` with the client's
 * built script.
 */
export default Layer.mergeAll(
  layerWebPages({ document }),
  // The log line per response, with a failed render's cause, which the plugin's handler leaves out
  // under `vite dev` alone: the built handler logs each response itself. Vite sets `import.meta.hot`
  // under `vite dev` alone; `import.meta.env.DEV` follows `NODE_ENV`, `production` in
  // `make app-start`'s Vite process.
  UndefinedOr.match(import.meta.hot, {
    onUndefined: () => Layer.empty,
    onDefined: () => HttpRouter.middleware(HttpMiddleware.logger, { global: true }),
  }),
)

/**
 * No page is prerendered.
 *
 * WORKAROUND(no issue): named all the same, as effect/ui's server entry reads it off a namespace
 * import, which Rolldown warns of when it is missing; it goes when the plugin reads it optionally.
 */
export const prerender: ReadonlyArray<string> = []
