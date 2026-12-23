import { assert, describe, it } from '@effect/vitest'
import { Config, ConfigProvider, Effect, Layer, Option } from 'effect'

import { issuePathsOf } from '@app-template/packages/testing'

import { UserRunLimit } from '#chat/infra/settings/user-run-limit'

/** The limit `layerFromConfig` gives over the environment `env`. */
const readLimit = (env: Record<string, string>) => {
  const limitFromEnv = UserRunLimit.layerFromConfig.pipe(
    Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown(env))),
  )
  return Effect.gen(function* () {
    return yield* UserRunLimit
  }).pipe(Effect.provide(limitFromEnv))
}

describe('UserRunLimit.layerFromConfig', () => {
  it.effect.each([
    { env: {}, name: 'unset' },
    {
      env: { USER_ACTIVE_RUNS_LIMIT: 'abc', USER_ACTIVE_RUNS_LIMIT_ENABLED: 'false' },
      name: 'off',
    },
  ])('gives none while the toggle is $name, reading no count', ({ env }) =>
    Effect.gen(function* () {
      const limit = yield* readLimit(env)

      assert.deepStrictEqual(limit, Option.none())
    }),
  )

  it.effect('gives the count the owner sets, once enabled', () =>
    Effect.gen(function* () {
      const limit = yield* readLimit({
        USER_ACTIVE_RUNS_LIMIT: '1',
        USER_ACTIVE_RUNS_LIMIT_ENABLED: 'true',
      })

      assert.deepStrictEqual(limit, Option.some(1))
    }),
  )

  it.effect.each([
    {
      env: { USER_ACTIVE_RUNS_LIMIT_ENABLED: 'true' },
      name: 'enabled without the count',
      paths: [['USER_ACTIVE_RUNS_LIMIT_ENABLED'], ['USER_ACTIVE_RUNS_LIMIT']],
    },
    {
      env: { USER_ACTIVE_RUNS_LIMIT: '5', USER_ACTIVE_RUNS_LIMIT_ENABLED: 'yes' },
      name: 'on a toggle neither true nor false',
      paths: [['USER_ACTIVE_RUNS_LIMIT_ENABLED'], ['USER_ACTIVE_RUNS_LIMIT_ENABLED']],
    },
  ])('fails $name', ({ env, paths }) =>
    Effect.gen(function* () {
      const error = yield* readLimit(env).pipe(Effect.flip)

      assert.instanceOf(error, Config.ConfigError)
      assert.deepStrictEqual(issuePathsOf(error.cause), paths)
    }),
  )
})
