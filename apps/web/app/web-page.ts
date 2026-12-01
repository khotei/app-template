import { renderHealthPanel } from '#web/features/health/health-panel'
import { apiUrlMetaName } from '#web/shared/api.client'

/** Where the page loads the client bundle from. */
export const clientBundlePath = '/client.js'

/** `value` as an HTML attribute's text: each character that could end the attribute, escaped. */
const escapeAttribute = (value: string) =>
  value.replace(/[&"<>]/g, (char) => `&#${char.charCodeAt(0)};`)

/**
 * The page's document as the server renders it, with the api's address the client calls and the
 * script that hydrates it.
 */
export const renderPage = (apiUrl: string): string => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="${apiUrlMetaName}" content="${escapeAttribute(apiUrl)}" />
    <title>App Template</title>
  </head>
  <body>
    <main id="root">${renderHealthPanel()}</main>
    <script type="module" src="${clientBundlePath}"></script>
  </body>
</html>
`
