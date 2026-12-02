import { type Context, Duration, Effect, Layer, Stream } from 'effect'
import { Sse } from 'effect/encoding'
import { HttpRouter, HttpServerResponse } from 'effect/http'

import { BundleClient } from '#bundle/bundle.client'

/** How soon a page asks for the events again once their stream drops, as when the server restarts. */
const reconnectAfter = new Sse.Retry({ duration: Duration.millis(250), lastEventId: undefined })

const built: Sse.Event = { _tag: 'Event', event: 'message', id: undefined, data: 'built' }

/** A page that reloads itself on each build of its bundle, over Server-Sent Events. */
export class BundleReload {
  /**
   * The browser's code that reloads the page on each event at `path`, and once the events come
   * back after a drop, as a restarted server serves a new page.
   */
  static readonly buildScript = (path: HttpRouter.PathInput) => `
;(() => {
  const events = new EventSource(${JSON.stringify(path)})
  let dropped = false
  events.onerror = () => { dropped = true }
  events.onopen = () => { if (dropped) location.reload() }
  events.onmessage = () => location.reload()
})()
`

  /**
   * `key`, the bundle a page loads, as the latest build of the `BundleClient` in context followed
   * by the script that reloads the page on each event at `path`.
   */
  static readonly layerBundle = <Id>(
    key: Context.Key<Id, { readonly code: Effect.Effect<string> }>,
    path: HttpRouter.PathInput,
  ) =>
    Layer.effect(
      key,
      Effect.gen(function* () {
        const bundle = yield* BundleClient
        const script = BundleReload.buildScript(path)
        return { code: Effect.map(bundle.code, (code) => `${code}${script}`) }
      }),
    )

  /** `GET path`: an event per build of the `BundleClient` in context, from when the page asks. */
  static readonly layerRoute = (path: HttpRouter.PathInput) =>
    HttpRouter.use(
      Effect.fnUntraced(function* (router) {
        const bundle = yield* BundleClient

        const events = Stream.make(reconnectAfter).pipe(
          Stream.concat(Stream.map(bundle.rebuilds, () => built)),
          Stream.map(Sse.encoder.write),
          Stream.encodeText,
        )
        yield* router.add(
          'GET',
          path,
          HttpServerResponse.stream(events, { contentType: 'text/event-stream' }),
        )
      }),
    )
}
