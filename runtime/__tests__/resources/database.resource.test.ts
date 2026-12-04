import { assert, describe, it } from '@effect/vitest'
import { Effect, Redacted, Schema } from 'effect'

import { decodeMasterUser } from '#runtime/resources/database.resource'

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
