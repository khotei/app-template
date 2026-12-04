import { Schema } from 'effect'
import { Html } from 'effect/ui/html'

import { WebRoute } from '#web/app/web-route'
import { checkingText, HealthPanel } from '#web/features/health/health-panel'

/** The id of the element the page is rendered into and hydrated in. */
export const rootId = 'root'

/** The id `HtmlServer.document` gives the `<script>` holding the state the browser hydrates from. */
export const stateId = 'state'

/** The page: the health panel, which the server renders as still checking. */
export const WebPage = Html.component({
  name: 'WebPage',
  props: Schema.Struct({ route: WebRoute }),
  model: Schema.Struct({}),
  message: Schema.Never,
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div(HealthPanel(h, { fallback: () => h.p.attr('class', 'health').children(checkingText) })),
})
