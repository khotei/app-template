import { assert, describe, it } from '@effect/vitest'
import { Effect, Redacted, Result } from 'effect'
import { Base64Url, Hex } from 'effect/encoding'

import type { UserCredential, UserWhere } from '@app-template/application/user'
import { User, UserId, UserNotFoundError } from '@app-template/application/user/domain'
import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import {
  IdentityClaims,
  IdentityUnknownError,
  type UserSecret,
} from '#identity/domain/identity/identity.model'
import { IdentityAuthenticator } from '#identity/services/facade/identity-authenticator.service'
import { layerIdentityTest } from '#testing/identity/identity.test-layer'

const storedUser = new User({
  id: UserId.make('0192d4e0-7b3a-7c00-8000-000000000010'),
  createdAt: epoch,
})

const unknownSecret = Redacted.make('q3Jx0V8m2bZ9yT_4kW-1sN7uP5oA6dLcE0fG8hI2jK4')

/** The hex SHA-256 of a secret by Web Crypto, apart from the service's `Digest`. */
const hashWithWebCrypto = (secret: UserSecret) =>
  Effect.promise(() =>
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(Redacted.value(secret))),
  ).pipe(Effect.map((digest) => Hex.encode(new Uint8Array(digest))))

describe('IdentityAuthenticator', () => {
  describe('authenticate', () => {
    it.effect('reads the user by the hex SHA-256 of the secret and answers its claims', () => {
      const wheres: Array<UserWhere> = []
      return Effect.gen(function* () {
        const service = yield* IdentityAuthenticator

        const claims = yield* service.authenticate(unknownSecret)

        const hash = yield* hashWithWebCrypto(unknownSecret)
        assert.deepStrictEqual(wheres, [{ credentials: { kind: 'secret', hash } }])
        assert.deepStrictEqual(claims, new IdentityClaims({ userId: storedUser.id }))
      }).pipe(
        Effect.provide(
          layerIdentityTest({
            getOne: (where) => Effect.sync(() => wheres.push(where)).pipe(Effect.as(storedUser)),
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
        Effect.provide(layerIdentityTest({ getOne: () => Effect.fail(new UserNotFoundError()) })),
      ),
    )
  })

  describe('recognise', () => {
    it.effect('of a stored user answers its claims and the secret, inserting none', () =>
      Effect.gen(function* () {
        const service = yield* IdentityAuthenticator

        const { claims, secret } = yield* service.recognise(unknownSecret)

        assert.deepStrictEqual(claims, new IdentityClaims({ userId: storedUser.id }))
        assert.strictEqual(Redacted.value(secret), Redacted.value(unknownSecret))
      }).pipe(Effect.provide(layerIdentityTest({ getOne: () => Effect.succeed(storedUser) }))),
    )

    it.effect(
      'of an unknown secret creates a user holding only the hex SHA-256 of a new secret and answers its claims and that secret',
      () => {
        const creates: Array<UserCredential> = []
        return Effect.gen(function* () {
          const service = yield* IdentityAuthenticator

          const { claims, secret } = yield* service.recognise(unknownSecret)

          const hash = yield* hashWithWebCrypto(secret)
          assert.deepStrictEqual(claims, new IdentityClaims({ userId: storedUser.id }))
          assert.notStrictEqual(Redacted.value(secret), Redacted.value(unknownSecret))
          assert.deepStrictEqual(
            Result.map(Base64Url.decode(Redacted.value(secret)), (bytes) => bytes.length),
            Result.succeed(32),
          )
          assert.deepStrictEqual(creates, [{ kind: 'secret', hash }])
        }).pipe(
          Effect.provide(
            layerIdentityTest({
              getOne: () => Effect.fail(new UserNotFoundError()),
              create: (credential) =>
                Effect.sync(() => creates.push(credential)).pipe(Effect.as(storedUser)),
            }),
          ),
        )
      },
    )
  })
})
