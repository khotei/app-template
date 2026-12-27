import { Data, Schema } from 'effect'
import { Model } from 'effect/schema'

import { UserId } from '#user/domain/user/user.util'

/** An anonymous browser, as `users` holds it: no account, as there is nothing to sign in to. */
export class User extends Model.Class<User>('User')({
  createdAt: Model.DateTimeInsertFromDate,
  id: Model.UuidV7Insert(UserId),
}) {}

/** The hex SHA-256 of a user secret, stored in its place. */
export const UserSecretHash = Schema.String.check(Schema.isPattern(/^[0-9a-f]{64}$/)).pipe(
  Schema.brand('UserSecretHash'),
)
export type UserSecretHash = typeof UserSecretHash.Type

/**
 * What a user is recognised by, as stored: the hash of a secret, never the secret. A type alone, as
 * no path decodes one: its kind is a literal the code writes, and its hash has a schema of its own.
 */
export interface UserCredential {
  readonly kind: 'secret'
  readonly hash: UserSecretHash
}

// No key: the read's key is a secret's hash, which a log or a failed record must not carry.
export class UserNotFoundError extends Data.TaggedError('UserNotFoundError') {
  override get message() {
    return 'no user holds the credential'
  }
}
