import { Context, Layer } from 'effect'
import { HtmlServer } from 'effect/ui/html'

import { clientBundlePath, rootId } from '#web/app/web-page'

/** The document the page is filled into, with the script that hydrates it; its root gives it. */
export class PageDocument extends Context.Service<
  PageDocument,
  { readonly fill: (rendered: HtmlServer.Rendered<unknown>) => string }
>()('@app-template/apps/web/server/PageDocument') {
  /**
   * The document whose script is the client bundle at `clientBundlePath`. It copies
   * `index.html`, the document under `vite dev`, but for that script: a change to either, its
   * title, a meta or the root's id, goes into both.
   */
  static readonly layerClientBundle = Layer.succeed(this, {
    fill: (rendered) =>
      HtmlServer.document(
        `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>App Template</title>
  </head>
  <body>
    <main id="${rootId}"><!--app-html--></main>
    <script type="module" src="${clientBundlePath}"></script>
  </body>
</html>
`,
        rendered,
      ),
  })
}
