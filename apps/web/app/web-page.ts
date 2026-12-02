import { Schema } from 'effect'
import { Html, HtmlServer } from 'effect/ui/html'

import { checkingText, HealthPanel } from '#web/features/health/health-panel'
import { apiUrlMetaName } from '#web/shared/api.client'

/** Where the page loads the client bundle from. */
export const clientBundlePath = '/client.js'

/** The id of the element the page is rendered into and hydrated in. */
export const rootId = 'root'

/** The id `HtmlServer.document` gives the `<script>` holding the state the browser hydrates from. */
export const stateId = 'state'

/** The page: the health panel, which the server renders as still checking. */
export const WebPage = Html.component({
  name: 'WebPage',
  model: Schema.Struct({}),
  message: Schema.Never,
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div(HealthPanel(h, { fallback: () => h.p.attr('class', 'health').children(checkingText) })),
})

/** `value` as an HTML attribute's text: each character that could end the attribute, escaped. */
const escapeAttribute = (value: string) =>
  value.replace(/[&"<>]/g, (char) => `&#${char.charCodeAt(0)};`)

/**
 * The page's document around what the server `rendered` of `WebPage`, with the api's address the
 * client calls, the state it hydrates from and the script that hydrates it.
 */
export const renderPage = (apiUrl: string, rendered: HtmlServer.Rendered<unknown>): string =>
  HtmlServer.document(
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="${apiUrlMetaName}" content="${escapeAttribute(apiUrl)}" />
    <title>App Template</title>
  </head>
  <body>
    <main id="${rootId}"><!--app-html--></main>
    <script type="module" src="${clientBundlePath}"></script>
  </body>
</html>
`,
    rendered,
  )
