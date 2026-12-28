/// <reference types="effect/ui/html/HtmlServerViteDocument" />

import { document } from 'virtual:effect/ui/document'

import { Layer } from 'effect'

import { PageConfig } from '#web/shared/page-config.layer'
import { WebApp } from '#web/web.layer'

export default WebApp.layer({ document }).pipe(Layer.provide(PageConfig))

/** WORKAROUND(no issue): Rolldown warns of effect/ui's read of it where it is missing. */
export const prerender: ReadonlyArray<string> = []
