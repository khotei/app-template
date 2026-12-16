import { Data } from 'effect'
import { Model } from 'effect/schema'

import { UserId } from '#user/domain/user/user.util'

export class User extends Model.Class<User>('User')({
  id: Model.UuidV7Insert(UserId),
  createdAt: Model.DateTimeInsertFromDate,
}) {}

// No key: the read's key is a secret's hash, which a log or a failed record must not carry.
export class UserNotFoundError extends Data.TaggedError('UserNotFoundError') {
  override get message() {
    return 'no user holds the credential'
  }
}
