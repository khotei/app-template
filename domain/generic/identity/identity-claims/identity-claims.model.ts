import { Schema } from 'effect'

import { UserId } from '#user'

/**
 * What a request's credential claims: today the user's id, later a token's claims; the user's whole
 * record is a `User`.
 */
export class IdentityClaims extends Schema.Class<IdentityClaims, { readonly brand: unique symbol }>(
  'IdentityClaims',
)({
  userId: UserId,
}) {}

export class IdentityUnknownError extends Schema.TaggedError<IdentityUnknownError>()(
  'IdentityUnknownError',
  {},
  { httpApiStatus: 401 },
) {
  override get message() {
    return 'the request names no known user'
  }
}
