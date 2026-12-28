/// <reference types="effect/ui/html/HtmlServerViteDocument" />

import { document } from 'virtual:effect/ui/document'

import { Layer } from 'effect'

import { PageConfigLayer } from '#app/platform/web-platform.layer'
import { WebApp } from '#app/server/web.layer'

export default WebApp.layer({ document }).pipe(Layer.provide(PageConfigLayer))

/**
 * WORKAROUND(no issue): Rolldown warns of effect/ui's read of it where it is missing; it goes when
 * the plugin reads it optionally.
 */
export const prerender: ReadonlyArray<string> = []
