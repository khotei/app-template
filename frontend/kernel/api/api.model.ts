import { Schema } from 'effect'

/**
 * A call of the api that ended in none of its endpoint's own errors: the api refused the request,
 * was not reached or answered with an error, or answered in a shape the contract does not hold.
 * `message` is the client's report or, for a refusal, the fields the api refused.
 */
export class ApiError extends Schema.TaggedError<ApiError>()('ApiError', {
  message: Schema.String,
  reason: Schema.Literals(['refused', 'unavailable', 'unexpected']),
}) {}
