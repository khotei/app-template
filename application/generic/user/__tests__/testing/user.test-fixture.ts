import { DateTime } from 'effect'

import { User, type UserCredential, UserSecretHash } from '#user/domain/user/user.model'
import { UserId } from '#user/domain/user/user.util'

/**
 * A fixture: Ada, a stored user, made at a time with milliseconds, not at `epoch`, so a read of her
 * from Postgres shows that the column keeps them.
 */
export const ada = new User({
  createdAt: DateTime.makeUnsafe('2026-10-18T00:00:00.123Z'),
  id: UserId.make('0192d4e0-7b3a-7c00-8000-000000000010'),
})

/** A fixture: the credential Ada holds where a case stores one. */
export const adaCredential: UserCredential = {
  hash: UserSecretHash.make('a'.repeat(64)),
  kind: 'secret',
}
