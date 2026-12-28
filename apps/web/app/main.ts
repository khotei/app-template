import { ConfigProvider, Effect, Layer } from 'effect'
import { type Renderer, Router } from 'effect/ui'
import { BrowserRouter, HtmlHydrate } from 'effect/ui/html'

import { rootId, stateId, WebPage } from '#web/app/web-page'
import { WebRoute } from '#web/app/web-route'

const root = document.getElementById(rootId)
const state = document.getElementById(stateId)
if (root === null || state === null)
  // eslint-disable-next-line no-restricted-syntax -- the page's entry, before any Effect runs
  throw new Error(`#${rootId} or #${stateId} is missing from the server-rendered page`)

/**
 * The settings Vite hands the page, read in a file of the web, which the browser asks Vite for on
 * each load. Not by Effect's default provider: under `vite dev` that sits in the bundled `effect`,
 * which the browser keeps for a year under a hash that covers no setting, so a page would go on
 * calling the api at the address of an earlier start.
 */
const PageConfig = ConfigProvider.layer(ConfigProvider.fromUnknown(import.meta.env))

HtmlHydrate.hydrate(
  WebPage,
  Router.props(WebRoute),
  root,
  // @effect-diagnostics-next-line globalJson:off -- the server's own render wrote it
  JSON.parse(state.textContent) as Renderer.State,
).pipe(
  Layer.provide([BrowserRouter.layer({ routes: WebRoute }), PageConfig]),
  Layer.launch,
  Effect.runFork,
)
