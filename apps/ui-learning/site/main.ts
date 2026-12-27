// Lesson 17 teaches the props that come from the address.
import { Effect, Layer } from 'effect'
import { FetchHttpClient } from 'effect/http'
import { Router } from 'effect/ui'
import { BrowserHost, BrowserRouter } from 'effect/ui/html'

import { Site } from '#ui-learning/site/site'
import { SiteRoute } from '#ui-learning/site/site-route'

const root = document.getElementById('root')
if (root === null) throw new Error('#root is missing from index.html')

/*
 * The lessons in the site's frames have an origin of their own, `lesson.localhost`, the same server
 * by another name. On one origin a frame shares its `sessionStorage` with the page around it, and
 * there the devtools keep every Model over a reload, under one key: when a save reloads both, the
 * site takes what the lesson kept, and the lesson starts from `init`.
 *
 * No lesson is imported by the site, or every save that reloads a lesson would reload the site too.
 * Some still do, as those of the seventeenth's code: the frame then starts again at `/<folder>`.
 */
const props = Effect.map(Router.props(SiteRoute), ({ route }) => ({
  lessonOrigin: `http://lesson.localhost:${location.port}`,
  route,
}))

BrowserHost.mount(Site, props, root).pipe(
  Layer.provide(BrowserRouter.layer({ routes: SiteRoute })),
  Layer.provide(FetchHttpClient.layer),
  Layer.launch,
  Effect.runFork,
)
