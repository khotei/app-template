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

/** The user that holds the credential `credentials` names, the relation's name in the store. */
export interface UserWhere {
  readonly credentials: UserCredential
}

// No key: the read's key is a secret's hash, which a log or a failed record must not carry.
export class UserNotFoundError extends Data.TaggedError('UserNotFoundError') {
  override get message() {
    return 'no user holds the credential'
  }
}
