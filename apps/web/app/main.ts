import { ConfigProvider, Effect, Layer, Schema } from 'effect'
import { Router } from 'effect/ui'
import { BrowserRouter, HtmlHydrate } from 'effect/ui/html'

import { WebPage } from '#web/app/web-page.component'
import { WebRoute } from '#web/app/web-route'

const PageState = Schema.fromJsonString(Schema.Record(Schema.String, Schema.Unknown))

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
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- `index.html` holds it
  document.getElementById('root')!,
  Schema.decodeUnknownSync(PageState)(document.getElementById('state')?.textContent),
).pipe(
  Layer.provide([BrowserRouter.layer({ routes: WebRoute }), PageConfig]),
  Layer.launch,
  Effect.runFork,
)
