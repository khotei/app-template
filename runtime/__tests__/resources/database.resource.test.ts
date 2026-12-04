import { assert, describe, it } from '@effect/vitest'
import { AlchemyContext } from 'alchemy/AlchemyContext'
import { Effect, Redacted, Schema } from 'effect'

import { decodeMasterUser, masterUserSecret } from '#runtime/resources/database.resource'

const secretString = '{"username":"app_user","password":"fixture-password"}'

describe('decodeMasterUser', () => {
  it.effect.each([
    { form: 'plain text', value: secretString },
    { form: 'Redacted', value: Redacted.make(secretString) },
  ])('reads the user of a secret handed back as $form', ({ value }) =>
    Effect.gen(function* () {
      const user = yield* decodeMasterUser(value)

      assert.deepStrictEqual(user, { username: 'app_user', password: 'fixture-password' })
    }),
  )

  it.effect.each([
    { secret: 'no value', value: undefined },
    { secret: 'no JSON', value: 'fixture-password' },
    { secret: 'no password', value: '{"username":"app_user"}' },
  ])('fails with a SchemaError on a secret of $secret', ({ value }) =>
    Effect.gen(function* () {
      const error = yield* decodeMasterUser(value).pipe(Effect.flip)

      assert.isTrue(Schema.isSchemaError(error))
    }),
  )
})

/** Alchemy's context of a run: `alchemy dev` (`dev`), where every provider is floci's, or a deploy. */
const provideRun = ({ dev }: { readonly dev: boolean }) =>
  Effect.provideService(AlchemyContext, { dotAlchemy: '.alchemy', dev, adopt: false })

describe('masterUserSecret', () => {
  it.effect('holds the fixed floci-only user under alchemy dev', () =>
    Effect.gen(function* () {
      const { secret } = yield* masterUserSecret.pipe(provideRun({ dev: true }))
      const user = yield* decodeMasterUser(secret?.secretString)

      assert.deepStrictEqual(user, { username: 'app', password: 'dev-floci-only' })
    }),
  )

  it.effect('names no secret on a deploy, where AWS generates the password', () =>
    Effect.gen(function* () {
      const props = yield* masterUserSecret.pipe(provideRun({ dev: false }))

      assert.deepStrictEqual(props, {})
    }),
  )
})
