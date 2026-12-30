import {
  Context,
  Data,
  Effect,
  Layer,
  Number as Num,
  Option,
  PubSub,
  Stream,
  type Types,
} from 'effect'
import { HttpClient } from 'effect/http'

type Request = { readonly method: string; readonly url: string }

/**
 * What became of one request to the api: it was sent; it succeeded; or it failed, with the status of
 * the api's answer, or none where the api was not reached.
 */
export type ApiClientEvent = Data.TaggedEnum<{
  RequestFailed: Types.Simplify<Request & { readonly status: Option.Option<number> }>
  RequestSent: Request
  RequestSucceeded: Request
}>
export const ApiClientEvent = Data.taggedEnum<ApiClientEvent>()

const isFailure = Num.isGreaterThanOrEqualTo(400)

/** The events of the api's client, in order: it publishes them, and `ApiClient` gives them. */
export class ApiClientEvents extends Context.Service<
  ApiClientEvents,
  {
    readonly publish: (event: ApiClientEvent) => Effect.Effect<void>
    /** The events from the last one published before it on. */
    readonly subscribe: Stream.Stream<ApiClientEvent>
  }
>()('@app-template/application/ui/kernel/api-client/ApiClientEvents') {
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

  /** Has a client publish to `events` each request it sends and what became of it. */
  static readonly publishTo =
    (events: ApiClientEvents['Service']) =>
    (client: HttpClient.HttpClient): HttpClient.HttpClient =>
      HttpClient.transform(client, (answer, { method, url }) =>
        events.publish(ApiClientEvent.RequestSent({ method, url })).pipe(
          Effect.andThen(answer),
          Effect.tap(({ status }) =>
            events.publish(
              isFailure(status)
                ? ApiClientEvent.RequestFailed({ method, status: Option.some(status), url })
                : ApiClientEvent.RequestSucceeded({ method, url }),
            ),
          ),
          Effect.tapError(({ response }) =>
            events.publish(
              ApiClientEvent.RequestFailed({
                method,
                status: Option.fromUndefinedOr(response?.status),
                url,
              }),
            ),
          ),
        ),
      )
}
