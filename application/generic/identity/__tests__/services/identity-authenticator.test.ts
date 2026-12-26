import { BunCrypto } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Exit, Layer, Redacted, Ref, Result } from 'effect'
import { Base64Url, Hex } from 'effect/encoding'

import { RegisterUserUseCase, UserReader } from '@app-template/application/user'
import {
  User,
  type UserCredential,
  UserId,
  UserNotFoundError,
  UserSecretHash,
} from '@app-template/application/user/domain'
import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import {
  IdentityClaims,
  IdentityUnknownError,
} from '#identity/domain/identity-claims/identity-claims.model'
import { IdentityAuthenticator } from '#identity/services/identity-authenticator'

const storedUser = new User({
  createdAt: epoch,
  id: UserId.make('0192d4e0-7b3a-7c00-8000-000000000010'),
})

const unknownSecret = Redacted.make('q3Jx0V8m2bZ9yT_4kW-1sN7uP5oA6dLcE0fG8hI2jK4')

const unknownSecretHash = UserSecretHash.make(
  'efa0eb6e0b647dbaa156534db6ca85a066e35f98e1c4c3081de24717a18b35bb',
)

/** A recorder standing in for user's registration: it keeps each credential, answering `storedUser`. */
function recordRegistrations() {
  const credentials = Ref.makeUnsafe<ReadonlyArray<UserCredential>>([])
  return {
    credentials: Ref.get(credentials),
    register: (credential: UserCredential) =>
      Ref.update(credentials, (all) => Arr.append(all, credential)).pipe(Effect.as(storedUser)),
  }
}

/**
 * `IdentityAuthenticator` over user's read and its registration, each a `Layer.mock` of the method
 * a case lets it call; one left out dies.
 */
const layerIdentityAuthenticatorTest = (
  users: Layer.PartialEffectful<UserReader['Service']>,
  registrations: Layer.PartialEffectful<RegisterUserUseCase['Service']> = {},
) =>
  IdentityAuthenticator.layerNoDeps.pipe(
    Layer.provide([
      Layer.mock(UserReader, users),
      Layer.mock(RegisterUserUseCase, registrations),
      BunCrypto.layer,
    ]),
  )

describe('IdentityAuthenticator', () => {
  describe('authenticate', () => {
    it.effect('reads the user by the hex SHA-256 of the secret and answers its claims', () => {
      const reads = Ref.makeUnsafe<ReadonlyArray<UserCredential>>([])
      return Effect.gen(function* () {
        const service = yield* IdentityAuthenticator

        const claims = yield* service.authenticate(unknownSecret)

        assert.deepStrictEqual(yield* Ref.get(reads), [{ hash: unknownSecretHash, kind: 'secret' }])
        assert.deepStrictEqual(claims, new IdentityClaims({ userId: storedUser.id }))
      }).pipe(
        Effect.provide(
          layerIdentityAuthenticatorTest({
            read: (credential) =>
              Ref.update(reads, (all) => Arr.append(all, credential)).pipe(Effect.as(storedUser)),
          }),
        ),
      )
    })

    it.effect('of an unknown secret is IdentityUnknownError', () =>
      Effect.gen(function* () {
        const service = yield* IdentityAuthenticator

        const error = yield* service.authenticate(unknownSecret).pipe(Effect.flip)

        assertSchemaEquals(IdentityUnknownError, error, new IdentityUnknownError())
      }).pipe(
        Effect.provide(
          layerIdentityAuthenticatorTest({ read: () => Effect.fail(new UserNotFoundError()) }),
        ),
      ),
    )
  })

  describe('recognise', () => {
    it.effect('of a stored user answers its claims and the secret, registering none', () => {
      const registrations = recordRegistrations()
      return Effect.gen(function* () {
        const service = yield* IdentityAuthenticator

        const { claims, secret } = yield* service.recognise(unknownSecret)

        assert.deepStrictEqual(claims, new IdentityClaims({ userId: storedUser.id }))
        assert.strictEqual(Redacted.value(secret), Redacted.value(unknownSecret))
        assert.deepStrictEqual(yield* registrations.credentials, [])
      }).pipe(
        Effect.provide(
          layerIdentityAuthenticatorTest(
            { read: () => Effect.succeed(storedUser) },
            { register: registrations.register },
          ),
        ),
      )
    })

    it.effect(
      'of an unknown secret registers a user holding only the hex SHA-256 of a new secret and answers its claims and that secret',
      () => {
        const registrations = recordRegistrations()
        return Effect.gen(function* () {
          const service = yield* IdentityAuthenticator

          const { claims, secret } = yield* service.recognise(unknownSecret)

          // by Web Crypto, apart from the service's Digest
          const digest = yield* Effect.promise(() =>
            crypto.subtle.digest('SHA-256', new TextEncoder().encode(Redacted.value(secret))),
          )
          assert.deepStrictEqual(claims, new IdentityClaims({ userId: storedUser.id }))
          assert.notStrictEqual(Redacted.value(secret), Redacted.value(unknownSecret))
          assert.deepStrictEqual(
            Result.map(Base64Url.decode(Redacted.value(secret)), (bytes) => bytes.length),
            Result.succeed(32),
          )
          assert.deepStrictEqual(yield* registrations.credentials, [
            { hash: UserSecretHash.make(Hex.encode(new Uint8Array(digest))), kind: 'secret' },
          ])
        }).pipe(
          Effect.provide(
            layerIdentityAuthenticatorTest(
              { read: () => Effect.fail(new UserNotFoundError()) },
              { register: registrations.register },
            ),
          ),
        )
      },
    )

    it.effect('of an unknown secret twice registers two users, each by a secret of its own', () => {
      const registrations = recordRegistrations()
      return Effect.gen(function* () {
        const service = yield* IdentityAuthenticator

        const first = yield* service.recognise(unknownSecret)
        const second = yield* service.recognise(unknownSecret)

        assert.notStrictEqual(Redacted.value(second.secret), Redacted.value(first.secret))
        assert.lengthOf(
          Arr.dedupe(Arr.map(yield* registrations.credentials, ({ hash }) => hash)),
          2,
        )
      }).pipe(
        Effect.provide(
          layerIdentityAuthenticatorTest(
            { read: () => Effect.fail(new UserNotFoundError()) },
            { register: registrations.register },
          ),
        ),
      )
    })

    it.effect('dies and registers none when the read of the user dies', () => {
      const registrations = recordRegistrations()
      return Effect.gen(function* () {
        const service = yield* IdentityAuthenticator

        const exit = yield* service.recognise(unknownSecret).pipe(Effect.exit)

        assert.deepStrictEqual(Exit.findDefect(exit), Result.succeed('the database is gone'))
        assert.deepStrictEqual(yield* registrations.credentials, [])
      }).pipe(
        Effect.provide(
          layerIdentityAuthenticatorTest(
            { read: () => Effect.die('the database is gone') },
            { register: registrations.register },
          ),
        ),
      )
    })
  })
})
