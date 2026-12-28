import { Schema } from 'effect'
import { HttpClientError } from 'effect/http'

import { RequestInvalidError } from '@app-template/application/public/rest-api'

/**
 * What a call of the api ends in beside its endpoint's own errors, as the client raises it: the api
 * was not reached or answered with an error, answered in a shape the contract does not hold, or
 * refused the request. The first two have no JSON form, so a query that fails on the server is
 * asked again by the browser.
 */
export const ApiError = Schema.Union([
  Schema.instanceOf(HttpClientError.HttpClientError),
  Schema.instanceOf(Schema.SchemaError),
  RequestInvalidError,
])
export type ApiError = typeof ApiError.Type
