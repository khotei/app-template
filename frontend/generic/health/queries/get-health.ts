import { Effect, Schema } from 'effect'
import { Query } from 'effect/ui'

import { ApiClient, ApiError, ApiFailure } from '@app-template/frontend/kernel/api'

/** The api's health, asked once per page. */
export class GetHealth extends Query.Service<GetHealth>()(
  '@app-template/frontend/generic/health/queries/GetHealth',
  {
    error: ApiError,
    staleTime: 'Infinity',
    success: Schema.Struct({ status: Schema.Literal('ok') }),
  },
) {
  static readonly layer = GetHealth.toLayer(
    Effect.gen(function* () {
      const api = yield* ApiClient

      return () =>
        api.health
          .get()
          .pipe(Effect.catchTag(ApiFailure.tags, (failure) => ApiFailure.toApiError(failure)))
    }),
  )
}
