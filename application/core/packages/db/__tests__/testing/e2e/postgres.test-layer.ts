import { inject } from 'vitest'

import { PgClient } from '@effect/sql-pg'
import { Clock, Effect, Layer, Redacted } from 'effect'

declare module 'vitest' {
  export interface ProvidedContext {
    readonly databaseUrl: string
  }
}

/** A fixture: the migrated database the `globalSetup` creates, which `PgClientTest` copies. */
export const templateDatabase = 'e2e_template'

function buildDatabaseUrl(url: string, database: string) {
  const target = new URL(url)
  target.pathname = `/${database}`
  return Redacted.make(target.href)
}

const runAdmin = (url: string, statement: string) =>
  Effect.gen(function* () {
    const client = yield* PgClient.PgClient
    return yield* client.unsafe(statement)
  }).pipe(Effect.provide(PgClient.layer({ url: Redacted.make(url) })))

/**
 * `@effect/sql-pg`'s pool reads `Clock` once, when built, and times its connections by it; on a
 * test's `TestClock` a `setTime` far ahead hangs the next statement, so the pool gets the live
 * clock.
 */
const LiveClockTest = Layer.sync(Clock.Clock, () => Clock.Clock.defaultValue())

/**
 * A test client: a `PgClient` on a fresh database copied from the migrated template, dropped when
 * the layer's scope closes, provided per test so no test sees another's rows.
 */
export const PgClientTest = Layer.unwrap(
  Effect.gen(function* () {
    const adminUrl = inject('databaseUrl')
    const database = `test_${crypto.randomUUID().replaceAll('-', '')}`

    yield* Effect.acquireRelease(
      runAdmin(adminUrl, `CREATE DATABASE ${database} TEMPLATE ${templateDatabase}`),
      () => runAdmin(adminUrl, `DROP DATABASE ${database} WITH (FORCE)`).pipe(Effect.orDie),
    )

    return PgClient.layer({ url: buildDatabaseUrl(adminUrl, database) }).pipe(
      Layer.provide(LiveClockTest),
    )
  }),
)
