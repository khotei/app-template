import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Redacted } from 'effect'

import { recordLogs } from '@app-template/packages/testing'

import { AppEnv } from '#kernel/config/app-env'

const secretAccessKey = 'a-secret-access-key'

describe('AppEnv.config', () => {
  it.effect('reads the AWS secret access key as a secret, which no log or error prints', () =>
    Effect.gen(function* () {
      const secret = yield* AppEnv.config.AWS_SECRET_ACCESS_KEY

      assert.isTrue(Redacted.isRedacted(secret))
      assert.notInclude(String(secret), secretAccessKey)
      assert.strictEqual(Redacted.value(secret), secretAccessKey)
    }).pipe(
      Effect.provide(
        ConfigProvider.layer(
          ConfigProvider.fromUnknown({ AWS_SECRET_ACCESS_KEY: secretAccessKey }),
        ),
      ),
    ),
  )
})

describe('AppEnv.logSource', () => {
  it.effect.each([
    {
      source: 'the file',
      env: { APP_ENV_FILE: '/tree/.alchemy/app.env' },
      message: 'settings from /tree/.alchemy/app.env',
    },
    {
      source: 'the environment alone',
      env: {},
      message: 'no .alchemy/app.env loaded (make app-start writes it); reading the environment',
    },
  ])('logs that the settings come from $source', ({ env, message }) => {
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      yield* AppEnv.logSource

      assert.deepStrictEqual(logs, [{ level: 'Info', message, annotations: {} }])
    }).pipe(Effect.provide([logger, ConfigProvider.layer(ConfigProvider.fromUnknown(env))]))
  })
})
