import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect } from 'effect'

import { recordLogs } from '@app-template/packages/testing'

import { AppEnv } from '#kernel/config/app-env'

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

      assert.deepStrictEqual(logs, [['Info', message]])
    }).pipe(Effect.provide([logger, ConfigProvider.layer(ConfigProvider.fromUnknown(env))]))
  })
})
