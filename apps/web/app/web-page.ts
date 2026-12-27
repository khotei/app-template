import { Schema } from 'effect'
import { Html } from 'effect/ui/html'

import { healthBrokenText } from '@app-template/frontend/health'

import { WebRoute } from '#web/app/web-route'
import { HealthPanel } from '#web/features/health/health-panel'

/** The id of the element the page is rendered into and hydrated in. */
export const rootId = 'root'

/** The id `HtmlServer.document` gives the `<script>` holding the state the browser hydrates from. */
export const stateId = 'state'

/**
 * The page: the health panel, which the server renders as still checking, or an alert in its place
 * once a bug breaks it.
 */
export const WebPage = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'WebPage',
  props: Schema.Struct({ route: WebRoute }),
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div(HealthPanel(h, { fallback: () => h.p.attr('role', 'alert').children(healthBrokenText) })),
})
