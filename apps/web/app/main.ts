import { Effect, Layer } from 'effect'
import { type Renderer, Router } from 'effect/ui'
import { BrowserRouter, HtmlHydrate } from 'effect/ui/html'

import { rootId, stateId, WebPage } from '#web/app/web-page'
import { WebRoute } from '#web/app/web-route'

const root = document.getElementById(rootId)
const state = document.getElementById(stateId)
if (root === null || state === null)
  // eslint-disable-next-line no-restricted-syntax -- the page's entry, before any Effect runs
  throw new Error(`#${rootId} or #${stateId} is missing from the server-rendered page`)

HtmlHydrate.hydrate(
  WebPage,
  Router.props(WebRoute),
  root,
  // @effect-diagnostics-next-line globalJson:off -- the server's own render wrote it
  JSON.parse(state.textContent) as Renderer.State,
).pipe(Layer.provide(BrowserRouter.layer({ routes: WebRoute })), Layer.launch, Effect.runFork)
