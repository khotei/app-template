import { Context, Effect, Layer, Option } from 'effect'

import { DbQuery } from '@app-template/packages/db'

import { DatabaseClient } from '#kernel/data/database.client'
import type { UserEntity, UserEntityWhere } from '#kernel/data/user/user.entity'
import { type CredentialColumns, credentials, users } from '#kernel/data/user/user.table'

export class UserRepository extends Context.Service<
  UserRepository,
  {
    /** A user is never stored without its credential: its caller commits both in one transaction. */
    readonly insert: (user: UserEntity) => Effect.Effect<void>
    readonly insertCredential: (credential: CredentialColumns) => Effect.Effect<void>
    readonly selectOne: (where: UserEntityWhere) => Effect.Effect<Option.Option<UserEntity>>
  }
>()('@app-template/kernel/data/user/UserRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient
    return {
      insert: Effect.fn('UserRepository.insert')(
        (user: UserEntity) => db.insert(users).values(user),
        DbQuery.orDie,
      ),
      insertCredential: Effect.fn('UserRepository.insertCredential')(
        (credential: CredentialColumns) => db.insert(credentials).values(credential),
        DbQuery.orDie,
      ),
      selectOne: Effect.fn('UserRepository.selectOne')(
        (where: UserEntityWhere) => db.query.users.findFirst({ where }),
        Effect.map((row) => Option.fromUndefinedOr(row)),
        DbQuery.orDie,
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
