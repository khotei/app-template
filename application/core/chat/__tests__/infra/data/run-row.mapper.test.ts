import { assert, describe, it } from '@effect/vitest'
import { Effect, Option, Schema } from 'effect'

import { encodeRow, issuePathsOf, issuesOf } from '@app-template/packages/testing'

import { Run } from '#chat/domain/run/run.model'
import { RunRowMapper } from '#chat/infra/data/run-row.mapper'
import {
  completedRun,
  failedRun,
  queuedRun,
  runUsage,
  startedRun,
} from '#testing/chat/chat.test-fixture'

/** A failure as the `runs` table holds it, on a row whose status holds none. */
const failure = failedRun.failure

/** What `Run`'s union expects of a row no Run of it decodes: one of its four statuses. */
const noRunOfItsUnion =
  'Expected { readonly "status": "queued", ... } | { readonly "status": "started", ... } | { readonly "status": "completed", ... } | { readonly "status": "failed", ... }'

/** What `ActiveRun`'s union expects of a row no active Run decodes: one of its two statuses. */
const noActiveRun =
  'Expected { readonly "status": "queued", ... } | { readonly "status": "started", ... }'

/** The row of `run` as a read finds it, its columns overwritten by `columns`. */
const rowOf = (run: Run, columns: object = {}) =>
  encodeRow(Run)(run)().pipe(
    Effect.map((row) => Option.map(row, (found) => ({ ...found, ...columns }))),
  )

/** The defect a decode dies with, read off as it is. */
const defectOf = <A>(decoded: Effect.Effect<A>) =>
  decoded.pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

describe('RunRowMapper', () => {
  describe('toRun', () => {
    it.effect.each([
      { run: queuedRun },
      { run: startedRun },
      { run: completedRun },
      { run: failedRun },
    ])(
      'decodes a $run.status row into the Run of its status',
      ({ run }) =>
        Effect.gen(function* () {
          const row = yield* rowOf(run)

          const decoded = yield* RunRowMapper.toRun(row)

          assert.deepStrictEqual(decoded, Option.some(run))
        }),
      { fails: true },
    )

    it.effect.each([
      {
        columns: { failure },
        name: 'a started row with a failure',
        path: ['value', 'failure'],
        run: startedRun,
      },
      {
        columns: { usage: runUsage },
        name: 'a queued row with a usage',
        path: ['value', 'usage'],
        run: queuedRun,
      },
      {
        columns: { failure },
        name: 'a completed row with a failure',
        path: ['value', 'failure'],
        run: completedRun,
      },
    ])(
      'dies on $name, naming the column refused',
      ({ columns, path, run }) =>
        Effect.gen(function* () {
          const row = yield* rowOf(run, columns)

          const defect = yield* defectOf(RunRowMapper.toRun(row))

          assert.isTrue(Schema.isSchemaError(defect))
          assert.deepStrictEqual(issuePathsOf(defect), [path])
        }),
      { fails: true },
    )

    // The union refuses the row whole and keeps no input, so the refused status is not read back.
    it.effect.fails('dies on a row of a status no Run has, refused as no Run of its union', () =>
      Effect.gen(function* () {
        const row = yield* rowOf(queuedRun, { status: 'cancelled' })

        const defect = yield* defectOf(RunRowMapper.toRun(row))

        assert.isTrue(Schema.isSchemaError(defect))
        assert.deepStrictEqual(issuesOf(defect), [{ message: noRunOfItsUnion, path: ['value'] }])
      }),
    )
  })

  describe('toActiveRun', () => {
    it.effect.fails('dies on a completed row, refused as no Run of the active union', () =>
      Effect.gen(function* () {
        const row = yield* rowOf(completedRun)

        const defect = yield* defectOf(RunRowMapper.toActiveRun(row))

        assert.isTrue(Schema.isSchemaError(defect))
        assert.deepStrictEqual(issuesOf(defect), [{ message: noActiveRun, path: ['value'] }])
      }),
    )
  })
})
