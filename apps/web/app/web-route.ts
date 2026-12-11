import { Route } from 'effect/ui'

/** The web's routes: its one page, at `/`; the server answers any other path with a 404. */
export const WebRoute = Route.union({ Home: Route.make('/') })
