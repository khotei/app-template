import { Context } from 'effect'

/** The browser's bundle of `app/main.ts`, which the page loads to hydrate; its root builds it. */
export class ClientBundle extends Context.Service<ClientBundle, { readonly code: string }>()(
  '@app-template/apps/web/server/ClientBundle',
) {}
