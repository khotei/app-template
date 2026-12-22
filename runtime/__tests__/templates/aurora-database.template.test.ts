import { assert, describe, it } from '@effect/vitest'
import { Redacted } from 'effect'

import { AuroraMasterUser } from '#runtime/templates/aurora-database.template'

describe('AuroraMasterUser.buildSecretString', () => {
  it('holds the master user as the JSON RDS.Connect reads', () => {
    const secretString = AuroraMasterUser.buildSecretString({
      password: Redacted.make('fixture-password'),
      username: 'app',
    })

    assert.deepStrictEqual(JSON.parse(Redacted.value(secretString)), {
      password: 'fixture-password',
      username: 'app',
    })
  })
})

describe('AuroraMasterUser.buildDatabaseUrl', () => {
  it("names the user, escaped, on the cluster's address, asking for the certificate verified", () => {
    const url = AuroraMasterUser.buildDatabaseUrl({
      databaseName: 'app_template',
      host: 'db.example',
      port: 5432,
      user: { password: Redacted.make('p@ss/w:rd#'), username: 'app@user' },
    })

    assert.strictEqual(
      Redacted.value(url),
      'postgresql://app%40user:p%40ss%2Fw%3Ard%23@db.example:5432/app_template?sslmode=verify-full',
    )
  })
})
