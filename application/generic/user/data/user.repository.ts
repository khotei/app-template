import { Context, Effect, Layer, Option } from 'effect'

import {
  type CredentialColumns,
  credentials,
  DatabaseClient,
  users,
} from '@app-template/kernel/data'
import { DbQuery } from '@app-template/packages/db'

import type { UserEntity, UserEntityWhere } from '#user/data/user.entity'

export class UserRepository extends Context.Service<
  UserRepository,
  {
    /** A user is never stored without its credential: its caller commits both in one transaction. */
    readonly insert: (user: UserEntity) => Effect.Effect<void>
    readonly insertCredential: (credential: CredentialColumns) => Effect.Effect<void>
    readonly selectOne: (where: UserEntityWhere) => Effect.Effect<Option.Option<UserEntity>>
  }
>()('@app-template/application/generic/user/data/UserRepository', {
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
