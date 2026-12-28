import { Component } from 'effect/ui'

import { WebRootLayer } from '#app/root/web-root.layer'
import { Pages } from '#pages/pages.component'

/** The web's pages with all they call, which the browser's entry and the server's both draw. */
export const WebRoot = Component.provide(Pages, WebRootLayer)
