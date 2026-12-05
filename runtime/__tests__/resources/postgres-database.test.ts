import { assert, describe, it } from '@effect/vitest'
import { Redacted } from 'effect'

import {
  buildDatabaseUrl,
  buildMasterUserSecretString,
  buildUserDatabaseUrl,
} from '#runtime/resources/postgres-database'

describe('buildMasterUserSecretString', () => {
  it('holds the master user as the JSON RDS.Connect reads', () => {
    const secretString = buildMasterUserSecretString({
      username: 'app',
      password: Redacted.make('fixture-password'),
    })

    assert.deepStrictEqual(JSON.parse(Redacted.value(secretString)), {
      username: 'app',
      password: 'fixture-password',
    })
  })
})

describe('buildDatabaseUrl', () => {
  it("keeps the URL Alchemy's connection resolves, asking for the certificate verified", () => {
    const url = buildDatabaseUrl({
      // As `RDS.Connect` formats it, which escapes the user and asks for no check of the certificate.
      url: Redacted.make(
        'postgresql://app%40user:p%40ss%2Fw%3Ard%23@db.example:5432/app_template?sslmode=no-verify',
      ),
    })

    assert.strictEqual(
      Redacted.value(url),
      'postgresql://app%40user:p%40ss%2Fw%3Ard%23@db.example:5432/app_template?sslmode=verify-full',
    )
  })
})

describe('buildUserDatabaseUrl', () => {
  it("names the user, escaped, on the cluster's address, asking for the certificate verified", () => {
    const url = buildUserDatabaseUrl({
      host: 'db.example',
      port: 5432,
      databaseName: 'app_template',
      user: { username: 'app@user', password: Redacted.make('p@ss/w:rd#') },
    })

    assert.strictEqual(
      Redacted.value(url),
      'postgresql://app%40user:p%40ss%2Fw%3Ard%23@db.example:5432/app_template?sslmode=verify-full',
    )
  })
})
