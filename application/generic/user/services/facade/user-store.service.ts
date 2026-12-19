import { Context, Effect, Layer } from 'effect'

import { Where } from '@app-template/kernel/data'
import { DbTransaction } from '@app-template/packages/db'
import { SchemaRowCodec } from '@app-template/packages/schema'

import { UserRepository } from '#user/data/user.repository'
import { User, UserNotFoundError } from '#user/domain/user/user.model'

/** What a user signs in with, as stored: the hex SHA-256 of a secret, never the secret. */
export interface UserCredential {
  readonly kind: 'secret'
  readonly hash: string
}

/** The user that holds the credential `credentials` names, the relation's name in the database. */
export interface UserWhere {
  readonly credentials: UserCredential
}

/** The users and the credentials they sign in with; their one writer. */
export class UserStore extends Context.Service<
  UserStore,
  {
    /** The user that holds the credential `where` names. */
    readonly getOne: (where: UserWhere) => Effect.Effect<User, UserNotFoundError>
    /** A new user holding `credential`, both stored in one transaction. */
    readonly create: (credential: UserCredential) => Effect.Effect<User>
  }
>()('@app-template/application/generic/user/services/facade/UserStore', {
  make: Effect.gen(function* () {
    const users = yield* UserRepository
    const transaction = yield* DbTransaction

    const getOne = Effect.fn('UserStore.getOne')(
      (where: UserWhere) => users.selectOne(Where.encode(where)),
      Effect.flatMap((row) => SchemaRowCodec.decodeOne(User)(row)),
      Effect.flatMap((found) => Effect.fromOption(found, () => new UserNotFoundError())),
    )

    // A user is never stored without its credential, so both commit together.
    const create = Effect.fn('UserStore.create')(function* (credential: UserCredential) {
      const { set, row } = yield* SchemaRowCodec.makeInsert(User)({})

      yield* users.insert(row)
      yield* users.insertCredential({ ...credential, userId: set.id })
      return new User(set)
    }, transaction.run)

    return { getOne, create }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([UserRepository.layer, DbTransaction.layer]),
  )
}
