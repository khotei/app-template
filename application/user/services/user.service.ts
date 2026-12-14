import { Context, Effect, Layer } from 'effect'

import { Where } from '@app-template/kernel/data'
import { Transaction } from '@app-template/packages/db'
import { RowCodec } from '@app-template/packages/schema'

import { UserRepository } from '#user/data/user.repository'
import {
  User,
  type UserCredential,
  UserNotFoundError,
  type UserWhere,
} from '#user/domain/user.model'

/** The users and the credentials they sign in with; their one writer. */
export class UserService extends Context.Service<
  UserService,
  {
    /** The user that holds the credential `where` names. */
    readonly getOne: (where: UserWhere) => Effect.Effect<User, UserNotFoundError>
    /** A new user holding `credential`, both stored in one transaction. */
    readonly create: (credential: UserCredential) => Effect.Effect<User>
  }
>()('@app-template/application/user/services/UserService', {
  make: Effect.gen(function* () {
    const users = yield* UserRepository
    const transaction = yield* Transaction

    const getOne = Effect.fn('UserService.getOne')(
      ({ credential }: UserWhere) => users.selectOne(Where.encode({ credentials: credential })),
      Effect.flatMap((row) => RowCodec.decodeOne(User)(row)),
      Effect.flatMap((found) => Effect.fromOption(found, () => new UserNotFoundError())),
    )

    // A user is never stored without its credential, so both commit together.
    const create = Effect.fn('UserService.create')(function* (credential: UserCredential) {
      const { set, row } = yield* RowCodec.makeInsert(User)({})

      yield* users.insert(row)
      yield* users.insertCredential({ ...credential, userId: set.id })
      return new User(set)
    }, transaction.run)

    return { getOne, create }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([UserRepository.layer, Transaction.layer]),
  )
}
