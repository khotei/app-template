import { Context, type Data, Effect, Layer, Predicate, Stream } from 'effect'
import type { HttpClient } from 'effect/http'
import { HttpApiClient } from 'effect/http-api'

import { Api } from '@app-template/api/rest'

import { ApiClientEvent, ApiClientEvents } from '#kernel/api-client/api-client-events.service'

type EventOf<Tag extends ApiClientEvent['_tag']> = Data.TaggedEnum.Value<ApiClientEvent, Tag>

/**
 * The api's client, which leaves open the `HttpClient` each interface sends through. An interface
 * hears by `on` what became of its calls, whichever part of it made them.
 */
export class ApiClient extends Context.Service<ApiClient, HttpApiClient.ForApi<typeof Api>>()(
  '@app-template/ui/kernel/api-client/ApiClient',
) {
  static readonly layer = ({
    baseUrl,
  }: {
    readonly baseUrl: string
  }): Layer.Layer<ApiClient | ApiClientEvents, never, HttpClient.HttpClient> =>
    Layer.effect(
      ApiClient,
      Effect.gen(function* () {
        const events = yield* ApiClientEvents

        return yield* HttpApiClient.make(Api, {
          baseUrl,
          transformClient: ApiClientEvents.publishTo(events),
        })
      }),
    ).pipe(Layer.provideMerge(ApiClientEvents.layer))

  /** What `handlers` make of the events they name, in order; an event none of them names is skipped. */
  static readonly on = <
    Lost = never,
    Refused = never,
    Succeeded = never,
    Unknown = never,
  >(handlers: {
    readonly RequestLost?: (event: EventOf<'RequestLost'>) => Lost
    readonly RequestRefused?: (event: EventOf<'RequestRefused'>) => Refused
    readonly RequestSucceeded?: (event: EventOf<'RequestSucceeded'>) => Succeeded
    readonly UserUnknown?: (event: EventOf<'UserUnknown'>) => Unknown
  }) =>
    Stream.unwrap(Effect.map(ApiClientEvents, ({ subscribe }) => subscribe)).pipe(
      Stream.map(
        ApiClientEvent.$match({
          RequestLost: (event) => handlers.RequestLost?.(event),
          RequestRefused: (event) => handlers.RequestRefused?.(event),
          RequestSucceeded: (event) => handlers.RequestSucceeded?.(event),
          UserUnknown: (event) => handlers.UserUnknown?.(event),
        }),
      ),
      Stream.filter(Predicate.isNotUndefined),
    )
}
