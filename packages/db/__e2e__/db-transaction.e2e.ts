import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { SqlClient, SqlError } from 'effect/sql'

import { DbTransaction } from '#db/db-transaction'
import { PgClientTest } from '#testing/db/e2e/postgres.test-layer'

/** `probes` on the test's own database, as the migrated template has no table of this package. */
const createProbes = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient
  return yield* sql`CREATE TABLE probes (id integer PRIMARY KEY)`
})

const insertProbe = Effect.fnUntraced(function* (id: number) {
  const sql = yield* SqlClient.SqlClient
  return yield* sql`INSERT INTO probes ${sql.insert({ id })}`
})

const selectProbes = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient
  return yield* sql`SELECT id FROM probes ORDER BY id`
})

describe('DbTransaction', () => {
  describe('run', () => {
    it.effect('inside a run commits with the outer', () =>
      Effect.gen(function* () {
        const transaction = yield* DbTransaction
        yield* createProbes

        yield* transaction.run(insertProbe(1).pipe(Effect.andThen(transaction.run(insertProbe(2)))))
        const probes = yield* selectProbes

        assert.deepStrictEqual(probes, [{ id: 1 }, { id: 2 }])
      }).pipe(Effect.provide(Layer.provideMerge(DbTransaction.layer, PgClientTest))),
    )

    it.effect('inside a run, failing, rolls back alone, the outer going on', () =>
      Effect.gen(function* () {
        const transaction = yield* DbTransaction
        yield* createProbes

        yield* transaction.run(
          Effect.gen(function* () {
            yield* insertProbe(1)
            yield* transaction
              .run(insertProbe(2).pipe(Effect.andThen(Effect.fail('refused'))))
              .pipe(Effect.ignore)
            yield* insertProbe(3)
          }),
        )
        const probes = yield* selectProbes

        assert.deepStrictEqual(probes, [{ id: 1 }, { id: 3 }])
      }).pipe(Effect.provide(Layer.provideMerge(DbTransaction.layer, PgClientTest))),
    )

    it.effect('inside a run rolls back with the outer', () =>
      Effect.gen(function* () {
        const transaction = yield* DbTransaction
        yield* createProbes

        yield* transaction
          .run(transaction.run(insertProbe(1)).pipe(Effect.andThen(Effect.fail('refused'))))
          .pipe(Effect.ignore)
        const probes = yield* selectProbes

        assert.deepStrictEqual(probes, [])
      }).pipe(Effect.provide(Layer.provideMerge(DbTransaction.layer, PgClientTest))),
    )

    it.effect('dies of its own SqlError', () =>
      Effect.gen(function* () {
        const transaction = yield* DbTransaction
        const client = yield* SqlClient.SqlClient

        // The table does not exist, so the statement itself fails with a SqlError.
        const defect = yield* transaction
          .run(client`SELECT 1 FROM no_such_table`)
          .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert(SqlError.isSqlError(defect))
        assert.strictEqual(defect.reason._tag, 'SqlSyntaxError')
        assert.include(String(defect.reason.cause), 'no_such_table')
      }).pipe(Effect.provide(Layer.provideMerge(DbTransaction.layer, PgClientTest))),
    )
  })
})
