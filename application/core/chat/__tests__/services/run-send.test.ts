import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer } from 'effect'

import { QueueError } from '@app-template/packages/aws/queue'

import { RunRepository } from '#chat/infra/data/run.repository'
import { RunSend } from '#chat/services/run-send'
import { recordRunWrites } from '#testing/chat/chat-repository.test-fake'
import { queuedRun } from '#testing/chat/chat.test-fixture'

const failOnRefusal = Effect.fnUntraced(function* (sent: Effect.Effect<void, QueueError>) {
  const runSend = yield* RunSend
  return yield* sent.pipe(runSend.failOnRefusal(queuedRun))
})

describe('RunSend', () => {
  describe('failOnRefusal', () => {
    it.effect(
      'moves the Run as read from queued to failed with the text of its cause, answering it as written',
      () => {
        const runs = recordRunWrites()
        return Effect.gen(function* () {
          const failed = yield* failOnRefusal(
            Effect.fail(new QueueError({ cause: new Error('SQS is unavailable') })),
          )

          const moves = yield* runs.moves
          assert.deepStrictEqual(
            [failed],
            Arr.map(moves, ({ to }) => to),
          )
          assert.deepStrictEqual(
            Arr.map(moves, ({ from, to }) => ({ from, status: to.status })),
            [{ from: queuedRun, status: 'failed' }],
          )
          const [move] = moves
          assert.include(
            move?.to.status === 'failed' ? move.to.failure.cause : '',
            'SQS is unavailable',
          )
        }).pipe(
          Effect.provide(
            RunSend.layerNoDeps.pipe(Layer.provide(Layer.mock(RunRepository, runs.mock))),
          ),
        )
      },
    )
  })
})
