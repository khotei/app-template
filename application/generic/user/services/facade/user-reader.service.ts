import { Context, Effect, Layer } from 'effect'

import { UserRepository } from '#user/data/user.repository'
import type { User, UserCredential, UserNotFoundError } from '#user/domain/user/user.model'

/** Reads a user for another module, which no write of users reaches through it. */
export class UserReader extends Context.Service<
  UserReader,
  {
    /** The user that holds `credential`. */
    readonly read: (credential: UserCredential) => Effect.Effect<User, UserNotFoundError>
  }
>()('@app-template/application/generic/user/services/facade/UserReader', {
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
