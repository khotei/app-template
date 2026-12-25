import { Context, Effect, Layer, Redacted } from 'effect'
import { Digest, SecureRandom } from 'effect/crypto'
import { Base64Url } from 'effect/encoding'

import { RegisterUserUseCase, UserReader } from '@app-template/application/user'
import { type UserCredential, UserSecretHash } from '@app-template/application/user/domain'

import {
  IdentityClaims,
  IdentityUnknownError,
} from '#identity/domain/identity-claims/identity-claims.model'
import { UserSecretBytes } from '#identity/domain/user-secret/user-secret-bytes'
import {
  randomBytesPerSecret,
  type UserSecret,
} from '#identity/domain/user-secret/user-secret.model'

/** Says who sends a request, by the user secret it carries. */
export class IdentityAuthenticator extends Context.Service<
  IdentityAuthenticator,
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
>()('@app-template/application/generic/identity/services/IdentityAuthenticator', {
  make: Effect.gen(function* () {
    const users = yield* UserReader
    const registrations = yield* RegisterUserUseCase
    const digest = yield* Digest.Digest
    const random = yield* SecureRandom.SecureRandom

    const hashSecret = Effect.fnUntraced(function* (
      secret: UserSecret,
    ): Effect.fn.Return<UserCredential> {
      const hash = yield* digest.digestHex(Digest.sha256, UserSecretBytes.build(secret))
      return { hash: UserSecretHash.make(hash), kind: 'secret' }
    })

    const authenticate = Effect.fn('IdentityAuthenticator.authenticate')(
      (secret: UserSecret) => hashSecret(secret),
      Effect.flatMap((credential) => users.read(credential)),
      Effect.map((user) => new IdentityClaims({ userId: user.id })),
      Effect.catchTag('UserNotFoundError', () => Effect.fail(new IdentityUnknownError())),
    )

    // A secret the client sent and no user holds is never stored: a new user gets a fresh one.
    const register = Effect.fnUntraced(function* () {
      const bytes = yield* random.randomBytes(randomBytesPerSecret)
      const fresh = Redacted.make(Base64Url.encode(bytes))

      const credential = yield* hashSecret(fresh)
      const user = yield* registrations.register(credential)
      return { claims: new IdentityClaims({ userId: user.id }), secret: fresh }
    })

    const recognise = Effect.fn('IdentityAuthenticator.recognise')(
      function* (secret: UserSecret) {
        const claims = yield* authenticate(secret)
        return { claims, secret }
      },
      Effect.catchTag('IdentityUnknownError', () => register()),
    )

    return { authenticate, recognise }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([UserReader.layer, RegisterUserUseCase.layer]),
  )
}
