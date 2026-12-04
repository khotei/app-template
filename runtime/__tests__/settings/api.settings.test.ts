import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { nodeEnv } from '@app-template/kernel/config'

import { ApiSettings } from '#runtime/settings/api.settings'

describe('ApiSettings', () => {
  it.effect("states production to the api's Lambda, whose cookie is then Secure", () =>
    Effect.gen(function* () {
      assert.strictEqual(yield* nodeEnv, 'production')
    }).pipe(Effect.provide(ApiSettings)),
  )
})
