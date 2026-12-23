import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, DateTime, Effect, Layer } from 'effect'

import { QueueError } from '@app-template/packages/aws/queue'
import { epoch } from '@app-template/packages/testing'

import { RunFactory } from '#chat/domain/run/run-factory'
import { FailedRun, QueuedRun } from '#chat/domain/run/run.model'
import { RunRepository } from '#chat/infra/data/run.repository'
import { RunSend } from '#chat/services/run-send'
import { recordRunWrites } from '#testing/chat/chat-repository.test-fake'
import { queuedRun } from '#testing/chat/chat.test-fixture'

/** What SQS's refusal of the event fails with. */
const refusal = new QueueError({ cause: new Error('SQS is unavailable') })

/** The queued Run as a case reads it: before `epoch`, so the write shows its `updatedAt` moved. */
const readQueued = new QueuedRun({ ...queuedRun, updatedAt: DateTime.makeUnsafe(-1000) })

const failOnRefusal = Effect.fnUntraced(function* (sent: Effect.Effect<void, QueueError>) {
  const runSend = yield* RunSend
  return yield* sent.pipe(runSend.failOnRefusal(readQueued))
})

describe('RunSend', () => {
  describe('failOnRefusal', () => {
    it.effect(
      'writes the failed Run its factory makes of the Run as read, with the text of its cause, under the status it was read in, answering it at the time the write returned',
      () => {
        const runs = recordRunWrites()
        return Effect.gen(function* () {
          const answered = yield* failOnRefusal(Effect.fail(refusal))

          const failed = RunFactory.fail(readQueued, Cause.fail(refusal))
          const updates = yield* runs.updates
          assert.deepStrictEqual(
            Arr.map(updates, ({ set }) => set),
            [failed],
          )
          assert.deepStrictEqual(
            Arr.map(updates, ({ where }) => where),
            [{ id: readQueued.id, status: ['queued'] }],
          )
          assert.include(failed.failure.cause, 'SQS is unavailable')
          assert.deepStrictEqual(answered, new FailedRun({ ...failed, updatedAt: epoch }))
        }).pipe(
          Effect.provide(
            RunSend.layerNoDeps.pipe(Layer.provide(Layer.mock(RunRepository, runs.mock))),
          ),
        )
      },
    )
  })
})
