import { assert, describe, it } from '@effect/vitest'
import { Effect, Struct } from 'effect'
import { Spy } from 'effect/testing'

import { type Run, RunFinishedError } from '@app-template/domain/chat'
import {
  cancelledRun,
  chatId,
  completedRun,
  owner,
  queuedRun,
  startedRun,
} from '@app-template/domain/chat/testing'
import { assertSchemaEquals, ranWith } from '@app-template/packages/testing'

import type { RunWhere } from '#chat/infra/data/run.repository'
import { CancelRunUseCase } from '#chat/use-cases/cancel-run.use-case'
import { recordRunWrites } from '#testing/chat/chat-repository.test-fake'
import { layerChatTest } from '#testing/chat/chat.test-layer'

const cancel = Effect.gen(function* () {
  const cancels = yield* CancelRunUseCase
  return yield* cancels.cancel({ chatId, id: queuedRun.id, userId: owner })
})

describe('CancelRunUseCase', () => {
  describe('cancel', () => {
    it.effect.each<{ readonly run: Run }>([{ run: queuedRun }, { run: startedRun }])(
      "stores the user's $run.status Run cancelled, under the status it was read in",
      ({ run }) => {
        const writes = recordRunWrites()
        const getOne = Spy.effect((_where: RunWhere) => Effect.succeed(run))
        return Effect.gen(function* () {
          const cancelled = yield* cancel

          assert.deepStrictEqual(cancelled, cancelledRun)
          assert.deepStrictEqual(yield* ranWith(getOne), [
            { chatId, id: queuedRun.id, userId: owner },
          ])
          assert.deepStrictEqual(yield* writes.updates, [
            { run: cancelledRun, where: { status: [run.status] } },
          ])
        }).pipe(
          Effect.provide(
            layerChatTest({ runs: { ...Struct.pick(writes.mock, ['update']), getOne } }),
          ),
        )
      },
    )

    it.effect('of a Run that has ended is RunFinishedError, writing nothing', () =>
      Effect.gen(function* () {
        const error = yield* cancel.pipe(Effect.flip)

        assertSchemaEquals(
          RunFinishedError,
          error,
          new RunFinishedError({ id: completedRun.id, status: completedRun.status }),
        )
      }).pipe(
        Effect.provide(layerChatTest({ runs: { getOne: () => Effect.succeed(completedRun) } })),
      ),
    )
  })
})
