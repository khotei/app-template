import { assert, describe, it } from '@effect/vitest'
import { Effect, Option, Schema } from 'effect'

import { encodeRow, issuePathsOf } from '@app-template/packages/testing'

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
const failure = { cause: 'LlmError: 529 overloaded' }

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
      {
        columns: { status: 'cancelled' },
        name: 'a row of a status no Run has',
        path: ['value'],
        run: queuedRun,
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
  })

  describe('toActiveRun', () => {
    it.effect.fails('dies on a completed row, naming its status refused', () =>
      Effect.gen(function* () {
        const row = yield* rowOf(completedRun)

        const defect = yield* defectOf(RunRowMapper.toActiveRun(row))

        assert.isTrue(Schema.isSchemaError(defect))
        assert.deepStrictEqual(issuePathsOf(defect), [['value']])
      }),
    )
  })
})
