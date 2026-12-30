import {
  Context,
  Data,
  Effect,
  Layer,
  Match,
  Number as Num,
  PubSub,
  Stream,
  type Types,
} from 'effect'
import { HttpClient } from 'effect/http'

type Request = { readonly method: string; readonly url: string }

/**
 * What became of one request to the api: it was answered; refused with a 4xx; refused as the api
 * does not know the user, a 401; or lost, as the api was not reached or broke on it with a 5xx.
 */
export type ApiClientEvent = Data.TaggedEnum<{
  RequestLost: Request
  RequestRefused: Types.Simplify<Request & { readonly status: number }>
  RequestSucceeded: Request
  UserUnknown: Request
}>
export const ApiClientEvent = Data.taggedEnum<ApiClientEvent>()

const toEvent = (request: Request, status: number | undefined): ApiClientEvent =>
  Match.value(status).pipe(
    Match.when(undefined, () => ApiClientEvent.RequestLost(request)),
    Match.when(Num.isGreaterThanOrEqualTo(500), () => ApiClientEvent.RequestLost(request)),
    Match.when(401, () => ApiClientEvent.UserUnknown(request)),
    Match.when(Num.isGreaterThanOrEqualTo(400), (refused) =>
      ApiClientEvent.RequestRefused({ ...request, status: refused }),
    ),
    Match.orElse(() => ApiClientEvent.RequestSucceeded(request)),
  )

/** The events of the api's client, in order: it publishes them, and `ApiClient.on` gives them. */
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

  /** Has a client publish to `events` what became of each request. */
  static readonly publishTo =
    (events: ApiClientEvents['Service']) =>
    (client: HttpClient.HttpClient): HttpClient.HttpClient =>
      client.pipe(
        HttpClient.tap(({ request: { method, url }, status }) =>
          events.publish(toEvent({ method, url }, status)),
        ),
        HttpClient.tapError(({ request: { method, url }, response }) =>
          events.publish(toEvent({ method, url }, response?.status)),
        ),
      )
}
