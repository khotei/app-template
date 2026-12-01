import { Config, Effect } from 'effect'

import index from '#web/index.html'

const config = Config.all({
  apiUrl: Config.URL('API_URL'),
  nodeEnv: Config.Literals(['development', 'test', 'production'], 'NODE_ENV').pipe(
    Config.withDefault('development'),
  ),
}).pipe(Effect.runSync)

function proxyToApi(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const target = new URL(url.pathname.replace(/^\/api/, '') + url.search, config.apiUrl)
  const forwarded = new Request(target, request)
  // The api's URL is served by host name, which the browser's `Host` would override.
  forwarded.headers.delete('host')
  return fetch(forwarded)
}

const server = Bun.serve({
  // A free port, so the trees' dev servers run side by side; the stack reads it from this log.
  port: 0,
  routes: {
    '/': index,
    '/api/*': proxyToApi,
  },
  development: config.nodeEnv === 'development' && { hmr: true, console: true },
})

console.log(`web listening on ${server.url} (api proxied from ${config.apiUrl.origin})`)
