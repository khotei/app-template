/**
 * The web's server entry as `vite build` writes it, `apps/web/dist/server/index.js`, whose
 * `handler` answers what the client's files do not. The web Lambda's build puts that file in this
 * module's place (`webBuildPlugin`, web.function.ts); the deploy, which runs the init on Bun and
 * serves nothing, imports this module as it stands.
 */
export const handler = (_request: Request): Promise<Response> =>
  Promise.reject(new Error('The web is served from the vite build of apps/web alone'))
