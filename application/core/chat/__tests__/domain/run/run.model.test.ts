import { assert, describe, it } from '@effect/vitest'
import { Arbitrary, Array as Arr, Effect, Option, Schema } from 'effect'

import { activeRunStatuses as indexedRunStatuses, runStatuses } from '@app-template/kernel/data'
import { SchemaRowCodec } from '@app-template/packages/schema'
import { encodeRow, issuePathsOf, issuesOf } from '@app-template/packages/testing'

import {
  ActiveRun,
  activeRunStatuses,
  FinishedRun,
  Run,
  RunActiveError,
  RunNotFoundError,
  RunUsage,
} from '#chat/domain/run/run.model'
import {
  completedRun,
  failedRun,
  queuedRun,
  runUsage,
  startedRun,
} from '#testing/chat/chat.test-fixture'
import { defectOf, rowOf } from '#testing/chat/chat.test-util'

/** A failure as the `runs` table holds it, on a row whose status holds none. */
const failure = failedRun.failure

/** What `Run`'s union expects of a row no Run of it decodes: one of its four statuses. */
const noRunOfItsUnion =
  'Expected { readonly "status": "queued", ... } | { readonly "status": "started", ... } | { readonly "status": "completed", ... } | { readonly "status": "failed", ... }'

/** What `ActiveRun`'s union expects of a row no active Run decodes: one of its two statuses. */
const noActiveRun =
  'Expected { readonly "status": "queued", ... } | { readonly "status": "started", ... }'

describe('Run', () => {
  it.effect.prop(
    'decodes the row a read finds back into the Run of its status',
    { value: Arbitrary.schema(Run) },
    ({ value }) =>
      Effect.gen(function* () {
        const decoded = yield* encodeRow(Run)(value)().pipe(
          Effect.flatMap((row) => SchemaRowCodec.decodeUnknownOne(Run)(row)),
        )

        assert.deepStrictEqual(decoded, Option.some(value))
      }),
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
  ])('refuses $name, naming the column refused', ({ columns, path, run }) =>
    Effect.gen(function* () {
      const row = yield* rowOf(Run)(run, columns)

      const defect = yield* defectOf(SchemaRowCodec.decodeUnknownOne(Run)(row))

      assert.isTrue(Schema.isSchemaError(defect))
      assert.deepStrictEqual(issuePathsOf(defect), [path])
    }),
  )

  // The union refuses the row whole and keeps no input, so the refused status is not read back.
  it.effect('refuses a row of a status no Run has, as no Run of its union', () =>
    Effect.gen(function* () {
      const row = yield* rowOf(Run)(queuedRun, { status: 'cancelled' })

      const defect = yield* defectOf(SchemaRowCodec.decodeUnknownOne(Run)(row))

      assert.isTrue(Schema.isSchemaError(defect))
      assert.deepStrictEqual(issuesOf(defect), [{ message: noRunOfItsUnion, path: ['value'] }])
    }),
  )
})

describe('RunNotFoundError', () => {
  it.each([
    { text: `no Run ${queuedRun.id}`, where: { id: queuedRun.id } },
    {
      text: `the newest Run of message ${queuedRun.userMessageId} is not active`,
      where: { userMessageId: queuedRun.userMessageId },
    },
  ])('says "$text"', ({ text, where }) => {
    assert.strictEqual(new RunNotFoundError({ where }).message, text)
  })
})

describe('RunActiveError', () => {
  it('says which Run of the chat is still active', () => {
    assert.strictEqual(
      new RunActiveError({ id: queuedRun.id }).message,
      `the chat's newest Run ${queuedRun.id} is still active`,
    )
  })
})

describe('RunUsage', () => {
  it.each([
    { count: 'promptTokens' },
    { count: 'outputTokens' },
    { count: 'cacheReadTokens' },
    { count: 'cacheWriteTokens' },
  ] as const)('accepts a $count of 0', ({ count }) => {
    assert.isTrue(Schema.is(RunUsage)({ ...runUsage, [count]: 0 }))
  })

  it.effect.each([
    { count: 'promptTokens' },
    { count: 'outputTokens' },
    { count: 'cacheReadTokens' },
    { count: 'cacheWriteTokens' },
  ] as const)('refuses a completed row whose $count is -1, naming that count', ({ count }) =>
    Effect.gen(function* () {
      const row = yield* rowOf(Run)(completedRun, { usage: { ...runUsage, [count]: -1 } })

      const defect = yield* defectOf(SchemaRowCodec.decodeUnknownOne(Run)(row))

      assert.isTrue(Schema.isSchemaError(defect))
      assert.deepStrictEqual(issuePathsOf(defect), [['value', 'usage', count]])
    }),
  )
})

describe('ActiveRun', () => {
  it.effect('refuses a completed row, as no Run of the active union', () =>
    Effect.gen(function* () {
      const row = yield* rowOf(Run)(completedRun)

      const defect = yield* defectOf(SchemaRowCodec.decodeUnknownOne(ActiveRun)(row))

      assert.isTrue(Schema.isSchemaError(defect))
      assert.deepStrictEqual(issuesOf(defect), [{ message: noActiveRun, path: ['value'] }])
    }),
  )
})

describe('FinishedRun', () => {
  it('holds a completed and a failed Run, and no active one', () => {
    assert.deepStrictEqual(
      Arr.map([queuedRun, startedRun, completedRun, failedRun], Schema.is(FinishedRun)),
      [false, false, true, true],
    )
  })
})

describe('Run.discriminants', () => {
  it('names the statuses the runs table holds', () => {
    assert.deepStrictEqual(Run.discriminants, runStatuses)
  })
})

describe('activeRunStatuses', () => {
  it('names the statuses the index of active Runs holds', () => {
    assert.deepStrictEqual(activeRunStatuses, indexedRunStatuses)
  })
})
