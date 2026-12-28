import { Effect, Layer, PubSub } from 'effect'
import { FetchHttpClient, HttpClient } from 'effect/http'

import { ApiOutcomes } from '@app-template/ui-kernel/api'

/** The browser's `HttpClient`, for the calls of the api, which publishes how each of them ended. */
export const ApiHttpClientLayer = Layer.effect(
  HttpClient.HttpClient,
  Effect.gen(function* () {
    const client = yield* HttpClient.HttpClient
    const outcomes = yield* ApiOutcomes

    return client.pipe(
      HttpClient.tap(({ status }) => PubSub.publish(outcomes, status >= 500 ? 'lost' : 'answered')),
      HttpClient.tapError(() => PubSub.publish(outcomes, 'lost')),
    )
  }),
).pipe(Layer.provide(FetchHttpClient.layer))
