import { assert, describe, it } from '@effect/vitest'
import { AlchemyContext } from 'alchemy/AlchemyContext'
import { Effect, Redacted } from 'effect'

import {
  buildDatabaseUrl,
  buildMasterUserSecretByMode,
  buildUserDatabaseUrl,
} from '#runtime/resources/postgres-database'

/** Alchemy's context of a run: `alchemy dev` (`dev`), where every provider is floci's, or a deploy. */
const provideRun = ({ dev }: { readonly dev: boolean }) =>
  Effect.provideService(AlchemyContext, { dotAlchemy: '.alchemy', dev, adopt: false })

const localMasterUser = { username: 'app', password: Redacted.make('fixture-floci-only') }

describe('buildMasterUserSecretByMode', () => {
  it.effect('holds the fixed floci-only user, as RDS.Connect reads it, under alchemy dev', () =>
    Effect.gen(function* () {
      const { secret } = yield* buildMasterUserSecretByMode(localMasterUser).pipe(
        provideRun({ dev: true }),
      )
      const secretString = secret?.secretString

      assert.deepStrictEqual(secretString && JSON.parse(Redacted.value(secretString)), {
        username: 'app',
        password: 'fixture-floci-only',
      })
    }),
  )

  it.effect('names no secret on a deploy, where AWS generates the password', () =>
    Effect.gen(function* () {
      const props = yield* buildMasterUserSecretByMode(localMasterUser).pipe(
        provideRun({ dev: false }),
      )

      assert.deepStrictEqual(props, {})
    }),
  )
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
