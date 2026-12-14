import { Context, Effect, Layer, Redacted } from 'effect'
import { Digest, SecureRandom } from 'effect/crypto'
import { Base64Url } from 'effect/encoding'

import { UserService } from '@app-template/application/user'

import {
  IdentityClaims,
  IdentityUnknownError,
  randomBytesPerSecret,
  type UserSecret,
} from '#identity/domain/identity.model'
import { UserSecretBytes } from '#identity/domain/user-secret-bytes'

export class IdentityService extends Context.Service<
  IdentityService,
  {
    /**
     * The claims of the user a valid secret names, with that secret; any other secret registers a
     * new user and answers its claims with a new secret.
     */
    readonly recognise: (
      secret: UserSecret,
    ) => Effect.Effect<{ readonly claims: IdentityClaims; readonly secret: UserSecret }>
    readonly authenticate: (
      secret: UserSecret,
    ) => Effect.Effect<IdentityClaims, IdentityUnknownError>
  }
>()('@app-template/application/identity/services/IdentityService', {
  make: Effect.gen(function* () {
    const users = yield* UserService
    const digest = yield* Digest.Digest
    const random = yield* SecureRandom.SecureRandom

    const hashSecret = Effect.fnUntraced(function* (secret: UserSecret) {
      const hash = yield* digest.digestHex(Digest.sha256, UserSecretBytes.build(secret))
      return { kind: 'secret', hash } as const
    })

    const authenticate = Effect.fn('IdentityService.authenticate')(
      (secret: UserSecret) => hashSecret(secret),
      Effect.flatMap((credential) => users.getOne({ credentials: credential })),
      Effect.map((user) => new IdentityClaims({ userId: user.id })),
      Effect.catchTag('UserNotFoundError', () => Effect.fail(new IdentityUnknownError())),
    )

    // A secret the client sent and no user holds is never stored: a new user gets a fresh one.
    const register = Effect.fnUntraced(function* () {
      const bytes = yield* random.randomBytes(randomBytesPerSecret)
      const fresh = Redacted.make(Base64Url.encode(bytes))

      const credential = yield* hashSecret(fresh)
      const user = yield* users.create(credential)
      return { claims: new IdentityClaims({ userId: user.id }), secret: fresh }
    })

    const recognise = Effect.fn('IdentityService.recognise')(
      function* (secret: UserSecret) {
        const claims = yield* authenticate(secret)
        return { claims, secret }
      },
      Effect.catchTag('IdentityUnknownError', () => register()),
    )

    return { recognise, authenticate }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(UserService.layer))
}
