import { Context, Effect, Layer } from 'effect'

import type { User, UserCredential, UserNotFoundError } from '@app-template/domain/user'

import { UserRepository } from '#user/infra/data/user.repository'

/** Reads a user for another module, which no write of users reaches through it. */
export class UserReader extends Context.Service<
  UserReader,
  {
    /** The user that holds `credential`. */
    readonly read: (credential: UserCredential) => Effect.Effect<User, UserNotFoundError>
  }
>()('@app-template/application/core/modules/generic/user/services/UserReader', {
  make: Effect.gen(function* () {
    const users = yield* UserRepository

    const read = Effect.fn('UserReader.read')((credential: UserCredential) =>
      users.getOne({ credentials: credential }),
    )

    return { read }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(UserRepository.layer))
}
