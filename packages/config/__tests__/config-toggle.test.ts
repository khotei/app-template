import { assert, describe, it } from '@effect/vitest'
import { Config, ConfigProvider, Effect, Option, Schema } from 'effect'

import { issuePathsOf } from '@app-template/packages/testing'

import { ConfigToggle } from '#config/config-toggle'

const count = ConfigToggle.build('COUNT_ENABLED', Config.schema(Schema.FiniteFromString, 'COUNT'))

describe('ConfigToggle.build', () => {
  /*
   * No variable is `undefined`, as a process's environment with none has no node at its root,
   * where `{}` is a record to read.
   */
  it.effect.each([
    { env: undefined, name: 'no variable is set' },
    { env: { COUNT: 'abc' }, name: 'the toggle is unset' },
    { env: { COUNT: 'abc', COUNT_ENABLED: 'false' }, name: 'the toggle is false' },
  ])('gives none while $name, reading no setting', ({ env }) =>
    Effect.gen(function* () {
      const read = yield* count.parse(ConfigProvider.fromUnknown(env))

      assert.deepStrictEqual(read, Option.none())
    }),
  )

  it.effect('gives the setting while the toggle is true', () =>
    Effect.gen(function* () {
      const env = { COUNT: '5', COUNT_ENABLED: 'true' }

      const read = yield* count.parse(ConfigProvider.fromUnknown(env))

      assert.deepStrictEqual(read, Option.some(5))
    }),
  )

  it.effect.each([
    { env: { COUNT_ENABLED: 'true' }, name: 'a toggle on without its setting', path: 'COUNT' },
    {
      env: { COUNT: '5', COUNT_ENABLED: 'yes' },
      name: 'a toggle neither true nor false',
      path: 'COUNT_ENABLED',
    },
  ])('fails $name, naming $path alone', ({ env, path }) =>
    Effect.gen(function* () {
      const error = yield* count.parse(ConfigProvider.fromUnknown(env)).pipe(Effect.flip)

      assert.instanceOf(error, Config.ConfigError)
      assert.deepStrictEqual(issuePathsOf(error.cause), [[path]])
    }),
  )
})
