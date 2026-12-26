import { Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { type Renderer, Router } from 'effect/ui'
import { BrowserRouter, HtmlHydrate } from 'effect/ui/html'

import { ApiClient } from '#ui-learning/api/api.client'
import { ServedChat, ServedChatRoute } from '#ui-learning/l19-server/served-chat'

const root = document.getElementById('root')
const state = document.getElementById('state')
if (root === null || state === null)
  throw new Error('#root or #state is missing from the page the server sent')

/*
 * STEP 5. The browser takes the page over. It gives the page an `ApiClient` of its own, which sends
 * by `fetch` to the server that the page came from: this is the first lesson whose requests show in
 * the Network tab.
 *
 * ⚛️ `hydrateRoot(root, <ServedChat />)`. The route is no prop to send along: `Router.props` reads
 *    it from the URL on both sides, and here `BrowserRouter` is what reads the address bar.
 * 🔬 `ui/internal/hydrateRun.ts › serves`: a component is adopted where the state holds its path.
 *    The list's path stands in `~deferred` alone, so the browser builds it: in the devtools, under
 *    *Everything*, there is one `FetchStarted`, for `SearchChats`.
 * ⚠️ `BrowserHost.mount`, as the other lessons' `main.ts` has it, adopts nothing: it draws a second
 *    page below the server's, and asks for the chat again. The compiler takes either.
 */
HtmlHydrate.hydrate(
  ServedChat,
  Router.props(ServedChatRoute),
  root,
  JSON.parse(state.textContent) as Renderer.State,
).pipe(
  Layer.provide([
    BrowserRouter.layer({ routes: ServedChatRoute }),
    ApiClient.layerSameOrigin.pipe(Layer.provide(FetchHttpClient.layer)),
  ]),
  Layer.launch,
  Effect.runFork,
)
