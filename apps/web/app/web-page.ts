import { renderHealthPanel } from '#web/features/health/health-panel'

/** Where the page loads the client bundle from. */
export const clientBundlePath = '/client.js'

/** The page's document as the server renders it, with the script that hydrates it. */
export const renderPage = (): string => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>App Template</title>
  </head>
  <body>
    <main id="root">${renderHealthPanel()}</main>
    <script type="module" src="${clientBundlePath}"></script>
  </body>
</html>
`
