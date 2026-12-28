import { Effect, Exit } from 'effect'
import { HttpClient } from 'effect/http'
import { HttpApiClient, HttpApiMiddleware } from 'effect/http-api'

import { Api, IdentityMiddleware } from '@app-template/application/public/rest-api'

/**
 * Has the api know the user before a guarded call: `recognise`, sent once for the client's life and
 * shared by the calls made meanwhile, registers them or finds them by their cookie. A failed one is
 * the failure of the calls that wait for it, and is not kept: the next guarded call sends it again.
 */
export const layerIdentityMiddleware = (options: { readonly baseUrl: string }) =>
  HttpApiMiddleware.layerClient(
    IdentityMiddleware,
    Effect.gen(function* () {
      const httpClient = yield* HttpClient.HttpClient
      const recognise = yield* HttpApiClient.endpoint(Api, {
        ...options,
        endpoint: 'recognise',
        group: 'identity',
        httpClient,
      })
      const recognised = yield* recognise({ headers: { 'x-requested-with': 'fetch' } }).pipe(
        Effect.cachedWithTTL((exit) =>
          Exit.match(exit, { onFailure: () => 0, onSuccess: () => Infinity }),
        ),
      )

      return ({ next, request }) => Effect.andThen(recognised, next(request))
    }),
  )
