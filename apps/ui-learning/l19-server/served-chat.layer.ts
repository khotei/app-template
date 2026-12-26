import { Layer } from 'effect'
import type { HtmlServer } from 'effect/ui/html'
import { layerHttp } from 'effect/ui/html/HtmlServerHttp'

import { ApiClient } from '#ui-learning/api/api.client'
import { ApiRoutesLayer, PageHttpClientLayer } from '#ui-learning/api/api.layer'
import { ServedChat, ServedChatRoute } from '#ui-learning/l19-server/served-chat'

/*
 * STEP 4. What the server answers: the page, and the api that the page asks later. Vite's dev
 * server hands it each request that is no file of the page, through `server/main.ts`.
 *
 * ⚛️ `next dev`, with `app/page.tsx` and `app/chats/route.ts`.
 * 🔬 `ui/internal/runtime.ts › prerender`: it draws the page, waits until no query is on its way,
 *    500 ms at most, draws what came, and writes the HTML once. It runs no Command.
 * ⚠️ Nothing is streamed, so the slowest query holds back the whole page: no `<Suspense>` shell
 *    comes first. A query past the time is left to the browser.
 * 🧪 Write `{ budget: '300 millis', document, routes: ServedChatRoute }`: "sends the chat in the
 *    first HTML" and "sends the reply in the state, before anyone asks to see it" fail. On the page
 *    the source says "Loading the chat…", and the Network tab has `chats/c1`.
 * ⚠️ A save of this file does not reload the page. The next reload shows it.
 * ⚠️ These Layers are built once and serve every request, so the user of a request has no place in
 *    them: `ui/html/HtmlServer.ts › renderToHtml` draws a page for one request.
 */
export class ServedChatApp {
  /** `document` puts what was drawn into the page's `index.html`. */
  static readonly layer = ({
    document,
  }: {
    readonly document: (rendered: HtmlServer.Rendered<unknown>) => string
  }) =>
    Layer.merge(
      // The api is in this process, so the server's own reads go through no network.
      layerHttp(ServedChat, { document, routes: ServedChatRoute }).pipe(
        Layer.provide(ApiClient.layer),
        Layer.provide(PageHttpClientLayer),
      ),
      // The api for the browser. `layerHttp` answers only the paths that no other route has.
      // ⚠️ It is a second copy, with chats of its own: an ask sent to it would not be in the page
      //    that the server draws next. An app reads both from one store.
      ApiRoutesLayer,
    )
}
