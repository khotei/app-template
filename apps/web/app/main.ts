import { Effect, Layer } from 'effect'
import { HtmlHydrate } from 'effect/ui/html'

import { rootId, stateId, WebPage } from '#web/app/web-page'

const root = document.getElementById(rootId)
const state = document.getElementById(stateId)
if (root === null || state === null)
  throw new Error(`#${rootId} or #${stateId} is missing from the server-rendered page`)

HtmlHydrate.hydrate(WebPage, {}, root, JSON.parse(state.textContent)).pipe(
  Layer.launch,
  Effect.runFork,
)
