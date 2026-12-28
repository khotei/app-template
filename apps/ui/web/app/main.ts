import { Effect, Layer, Schema } from 'effect'
import { Router } from 'effect/ui'
import { BrowserRouter, HtmlHydrate } from 'effect/ui/html'

import { WebPage } from '#web/app/web-page.component'
import { PageConfigLayer } from '#web/app/web-platform.layer'
import { WebRoute } from '#web/app/web-route'

const PageState = Schema.fromJsonString(Schema.Record(Schema.String, Schema.Unknown))

HtmlHydrate.hydrate(
  WebPage,
  Router.props(WebRoute),
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- `index.html` holds it
  document.getElementById('root')!,
  Schema.decodeUnknownSync(PageState)(document.getElementById('state')?.textContent),
).pipe(
  Layer.provide([BrowserRouter.layer({ routes: WebRoute }), PageConfigLayer]),
  Layer.launch,
  Effect.runFork,
)
