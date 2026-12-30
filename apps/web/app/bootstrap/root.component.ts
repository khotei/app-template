import { Component } from 'effect/ui'

import { RootLayer } from '#app/bootstrap/root.layer'
import { Pages } from '#pages/pages.component'

/** The web's pages with all they call, which the browser's entry and the server's both draw. */
export const Root = Component.provide(Pages, RootLayer)
