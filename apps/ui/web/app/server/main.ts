/// <reference types="effect/ui/html/HtmlServerViteDocument" />

import { document } from 'virtual:effect/ui/document'

import { layerHttp } from 'effect/ui/html/HtmlServerHttp'

import { WebRoot } from '#app/root/web-root.component'
import { WebRoute } from '#pages/web.route'

export default layerHttp(WebRoot, { document, routes: WebRoute })

/**
 * WORKAROUND(no issue): Rolldown warns of effect/ui's read of it where it is missing; it goes when
 * the plugin reads it optionally.
 */
export const prerender: ReadonlyArray<string> = []
