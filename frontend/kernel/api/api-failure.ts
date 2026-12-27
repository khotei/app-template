import { Match, type Schema } from 'effect'
import type { HttpClientError } from 'effect/http'

import type { RequestInvalidError } from '@app-template/application/public/rest-api'

import { ApiError } from '#kernel/api/api.model'

/** What a call of the api can end in beside its endpoint's own errors. */
type ApiCallFailure = HttpClientError.HttpClientError | RequestInvalidError | Schema.SchemaError

/**
 * The failures every call of the api shares, as its one `ApiError`: caught by `tags`, they leave an
 * endpoint's own errors as they are.
 */
export class ApiFailure {
  static readonly tags = ['HttpClientError', 'RequestInvalidError', 'SchemaError'] as const

  static readonly toApiError = (failure: ApiCallFailure): ApiError =>
    Match.valueTags(failure, {
      // Whole, never by its reason: a status the contract does not declare, a 503 among them, comes
      // as a `DecodeError`, which would read as an answer of another shape.
      HttpClientError: ({ message }) => new ApiError({ message, reason: 'unavailable' }),
      RequestInvalidError: () => new ApiError({ message: '', reason: 'refused' }),
      SchemaError: ({ message }) => new ApiError({ message, reason: 'unexpected' }),
    })
}
