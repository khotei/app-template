import { Component } from 'effect/ui'

import { WebPlatformLayer } from '#app/platform/web-platform.layer'
import { PagesContainer } from '#pages/pages-container.component'

/** The web's pages over the browser, which every feature on them reaches: what both entries draw. */
export const WebRoot = Component.provide(PagesContainer, WebPlatformLayer)
