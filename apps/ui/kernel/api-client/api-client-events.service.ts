import { Context, Data, Effect, Layer, PubSub, Stream } from 'effect'
import { HttpClient } from 'effect/http'

/**
 * What became of one request to the api: `RequestSucceeded`, or `RequestFailed`, as the api refused
 * it, broke on it or was not reached, which leaves it no `status`.
 */
export type ApiClientEvent = Data.TaggedEnum<{
  RequestFailed: {
    readonly method: string
    readonly status: number | undefined
    readonly url: string
  }
  RequestSucceeded: { readonly method: string; readonly status: number; readonly url: string }
}>
export const ApiClientEvent = Data.taggedEnum<ApiClientEvent>()

/** The events of the api's client, in order, which it publishes by `publishTo`. */
export class ApiClientEvents extends Context.Service<
  ApiClientEvents,
  {
    readonly publish: (event: ApiClientEvent) => Effect.Effect<void>
    /** The events from the last one published before it on. */
    readonly subscribe: Stream.Stream<ApiClientEvent>
  }
>()('@app-template/apps/ui/kernel/api-client/ApiClientEvents') {
  static readonly layer = Layer.effect(
    this,
    Effect.gen(function* () {
      const events = yield* PubSub.unbounded<ApiClientEvent>({ replay: 1 })

      const publish = Effect.fn('ApiClientEvents.publish')((event: ApiClientEvent) =>
        PubSub.publish(events, event),
      )

      return { publish, subscribe: Stream.fromPubSub(events) }
    }),
  )

  /** Has a client publish to `events` what became of each request, a `transformClient` of `ApiClient`. */
  static readonly publishTo =
    (events: ApiClientEvents['Service']) =>
    (client: HttpClient.HttpClient): HttpClient.HttpClient =>
      client.pipe(
        HttpClient.tap(({ request: { method, url }, status }) =>
          events.publish(
            status >= 400
              ? ApiClientEvent.RequestFailed({ method, status, url })
              : ApiClientEvent.RequestSucceeded({ method, status, url }),
          ),
        ),
        HttpClient.tapError(({ request: { method, url }, response }) =>
          events.publish(ApiClientEvent.RequestFailed({ method, status: response?.status, url })),
        ),
      )
}
