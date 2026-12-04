import { assert, describe, it } from '@effect/vitest'
import { Redacted } from 'effect'

import { buildDatabaseUrl } from '#runtime/clients/database.client'

describe('buildDatabaseUrl', () => {
  it('names the database by its settings, the user escaped, the certificate verified', () => {
    const url = buildDatabaseUrl({
      host: 'db.example',
      port: 5432,
      database: 'app_template',
      username: 'app@user',
      password: Redacted.make('p@ss/w:rd#'),
    })

    assert.strictEqual(
      Redacted.value(url),
      'postgresql://app%40user:p%40ss%2Fw%3Ard%23@db.example:5432/app_template?sslmode=verify-full',
    )
  })
})
