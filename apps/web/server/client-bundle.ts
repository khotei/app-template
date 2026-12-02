import { Context, type Effect } from 'effect'

/**
 * The browser's bundle of `app/main.ts`, which the page loads to hydrate; its root builds it.
 * `code` is read per request, so a root that rebuilds the bundle serves its latest.
 */
export class ClientBundle extends Context.Service<
  ClientBundle,
  { readonly code: Effect.Effect<string> }
>()('@app-template/apps/web/server/ClientBundle') {}
