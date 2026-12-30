import { Context, type Data, Effect, Layer, Stream } from 'effect'
import type { HttpClient } from 'effect/http'
import { HttpApiClient } from 'effect/http-api'

import { Api } from '@app-template/api/rest'

import { ApiClientEvent, ApiClientEvents } from '#api-client/api-client-events.service'

type EventOf<Tag extends ApiClientEvent['_tag']> = Data.TaggedEnum.Value<ApiClientEvent, Tag>

const listenTo = <Tag extends ApiClientEvent['_tag'], A>(
  tag: Tag,
  handler: (event: EventOf<Tag>) => A,
): Stream.Stream<A, never, ApiClientEvents> =>
  Stream.unwrap(Effect.map(ApiClientEvents, ({ subscribe }) => subscribe)).pipe(
    Stream.filter(ApiClientEvent.$is(tag)),
    Stream.map((event) => handler(event)),
  )

/**
 * The api's client, which leaves open the `HttpClient` each interface sends through. An interface
 * hears by `onRequest`, `onSucceed` and `onFail` of its calls, whichever part of it made them.
 */
export class ApiClient extends Context.Service<ApiClient, HttpApiClient.ForApi<typeof Api>>()(
  '@app-template/application/ui/kernel/api-client/ApiClient',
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

  /** What `handler` makes of each request as it is sent. */
  static readonly onRequest = <A>(handler: (event: EventOf<'RequestSent'>) => A) =>
    listenTo('RequestSent', handler)

  /** What `handler` makes of each request the api answered with no error. */
  static readonly onSucceed = <A>(handler: (event: EventOf<'RequestSucceeded'>) => A) =>
    listenTo('RequestSucceeded', handler)

  /** What `handler` makes of each request the api answered with an error, or did not answer. */
  static readonly onFail = <A>(handler: (event: EventOf<'RequestFailed'>) => A) =>
    listenTo('RequestFailed', handler)
}
