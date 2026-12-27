// Lesson 17 teaches the routes.
import { Schema } from 'effect'
import { Route } from 'effect/ui'

/** The site's addresses. A lesson alone is not one of them: `/<folder>` belongs to `main.ts`. */
export const SiteRoute = Route.union({
  Lesson: Route.make('/lessons/:folder', { params: { folder: Schema.String } }),
  NotFound: Route.make('/*'),
  Start: Route.make('/'),
})
export type SiteRoute = typeof SiteRoute.Type
