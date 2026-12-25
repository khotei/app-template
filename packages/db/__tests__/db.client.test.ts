import { Socket } from 'node:net'

import { defineRelations, sql } from 'drizzle-orm'

import { PgClient } from '@effect/sql-pg'
import { assert, describe, it } from '@effect/vitest'
import { Effect, References } from 'effect'

import { recordLogs } from '@app-template/packages/testing'

import { DbClient } from '#db/db.client'

describe('DbClient.create', () => {
  it.effect('logs a statement with its parameters at Debug', () => {
    const { logs, layer: logger } = recordLogs('query', 'params')
    return Effect.gen(function* () {
      const db = yield* DbClient.create(defineRelations({}))

      yield* db.execute(sql`select ${'hello'}::text as greeting`, 'objects').pipe(Effect.exit)

      assert.deepStrictEqual(logs, [
        {
          annotations: { params: ['hello'], query: 'select $1::text as greeting' },
          level: 'Debug',
          message: 'sql',
        },
      ])
    }).pipe(
      // The library's own client on a closed socket: a statement is logged, then fails unsent.
      Effect.provide([
        PgClient.layer({ stream: () => new Socket().destroy(), username: 'test' }),
        logger,
      ]),
      Effect.provideService(References.MinimumLogLevel, 'Debug'),
    )
  })
})
