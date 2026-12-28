import { assert, describe, it } from '@effect/vitest'

import type { ApiError } from '@app-template/frontend/kernel/api'

import { HealthText } from '#health/texts/health-text'

describe('HealthText.buildFailure', () => {
  it.each<{ _tag: ApiError['_tag']; text: string }>([
    {
      _tag: 'HttpClientError',
      text: 'API unavailable: it could not be reached or answered with an error.',
    },
    {
      _tag: 'RequestInvalidError',
      text: 'API status unknown: the api refused the health check.',
    },
    {
      _tag: 'SchemaError',
      text: 'API status unknown: the api answered in an unexpected shape.',
    },
  ])('says a check that ended in $_tag', ({ _tag, text }) => {
    const said = HealthText.buildFailure({ _tag })

    assert.strictEqual(said, text)
  })
})
