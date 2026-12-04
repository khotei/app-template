import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect } from 'effect'

import { nodeEnv } from '@app-template/kernel/config'

import { ApiSettings, apiSettingsByKind } from '#runtime/settings/api.settings'

describe('ApiSettings', () => {
  it.effect("states production to the api's Lambda, whose cookie is then Secure", () =>
    Effect.gen(function* () {
      assert.strictEqual(yield* nodeEnv, 'production')
    }).pipe(Effect.provide(ApiSettings)),
  )
})

describe('apiSettingsByKind', () => {
  it.effect("states development to the api's process on a tree's stage, served over http", () =>
    Effect.gen(function* () {
      assert.strictEqual(yield* nodeEnv, 'development')
    }).pipe(
      Effect.provide(ConfigProvider.layer(ConfigProvider.fromUnknown(apiSettingsByKind.dev))),
    ),
  )
})
