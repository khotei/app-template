import { Effect, Schema } from 'effect'
import { Query } from 'effect/ui'

import { ApiClient, ApiError } from '@app-template/ui-kernel/api-client'

/** The api's health, asked again when the user comes back to the page. */
export class GetHealth extends Query.Service<GetHealth>()(
  '@app-template/apps/ui/application/generic/health/queries/GetHealth',
  {
    error: ApiError,
    staleTime: 0,
    success: Schema.Struct({ status: Schema.Literal('ok') }),
  },
) {
  static readonly layer = GetHealth.toLayer(
    Effect.gen(function* () {
      const api = yield* ApiClient

      return () => api.health.get()
    }),
  )
}
