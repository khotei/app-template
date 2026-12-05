import { type Redacted, Schema } from 'effect'

import { UserId } from '@app-template/application/user/contract'

/**
 * What a request's credential claims: today the user's id, later a token's claims; the user's whole
 * record is a `User`.
 */
export class IdentityClaims extends Schema.Class<IdentityClaims>('IdentityClaims')({
  userId: UserId,
}) {}

export class IdentityUnknownError extends Schema.TaggedError<IdentityUnknownError>()(
  'IdentityUnknownError',
  {},
  { httpApiStatus: 401 },
) {}

/**
 * The identity module's error: what one of its services fails with, by its reason. Its text is
 * the reason's under its name.
 */
export class IdentityError extends Schema.TaggedError<IdentityError>()('IdentityError', {
  reason: Schema.Union([IdentityUnknownError]),
}) {
  override get message() {
    return `${this.reason._tag}: ${this.reason.message}`
  }
}

/** The 32 random bytes a user signs in with, as base64url; only its hash is stored. */
export type UserSecret = Redacted.Redacted<string>

export const randomBytesPerSecret = 32
