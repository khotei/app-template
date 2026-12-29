import { Context, Effect, Layer } from 'effect'

import { DbTransaction } from '@app-template/core-packages/db'

import { UserFactory } from '#user/domain/user/user-factory'
import type { User, UserCredential } from '#user/domain/user/user.model'
import { UserRepository } from '#user/infra/data/user.repository'

/** A browser that no stored credential recognises becomes a new user. */
export class RegisterUserUseCase extends Context.Service<
  RegisterUserUseCase,
  {
    /**
     * Registers a new user holding `credential`, the two stored in one transaction, and returns the
     * user; dies, storing neither, when a user holds the credential already.
     */
    readonly register: (credential: UserCredential) => Effect.Effect<User>
  }
>()('@app-template/application/generic/user/use-cases/RegisterUserUseCase', {
  make: Effect.gen(function* () {
    const users = yield* UserRepository
    const transaction = yield* DbTransaction

    const register = Effect.fn('RegisterUserUseCase.register')(function* (
      credential: UserCredential,
    ) {
      const generated = yield* UserFactory.generateFields
      const user = yield* users.insert(UserFactory.buildUser(generated))
      yield* users.insertCredential({ ...credential, userId: user.id })
      return user
    }, transaction.run)

    return { register }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([UserRepository.layer, DbTransaction.layer]),
  )
}
