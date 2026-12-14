import { Data } from 'effect'
import { Model } from 'effect/schema'

import { UserId } from '#user/domain/user.util'

export class User extends Model.Class<User>('User')({
  id: Model.UuidV7Insert(UserId),
  createdAt: Model.DateTimeInsertFromDate,
}) {}

/** What a user signs in with, as stored: the hex SHA-256 of a secret, never the secret. */
export interface UserCredential {
  readonly kind: 'secret'
  readonly hash: string
}

/** The user that holds `credential`. */
export interface UserWhere {
  readonly credential: UserCredential
}

export class UserNotFoundError extends Data.TaggedError('UserNotFoundError') {
  override get message() {
    return 'no user holds the credential'
  }
}
