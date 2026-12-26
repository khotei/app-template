import { assert, describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { RunPickup } from '#chat/domain/run/run-pickup'
import { FailedRun, type Run, RunNotFoundError } from '#chat/domain/run/run.model'
import { completedRun, failedRun, queuedRun, startedRun } from '#testing/chat/chat.test-fixture'

describe('RunPickup.startOrAbandonRun', () => {
  it.effect('answers a queued Run started', () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(yield* RunPickup.startOrAbandonRun(queuedRun), startedRun)
    }),
  )

  it.effect('answers a Run found started failed, with the text of RunStartedError naming it', () =>
    Effect.gen(function* () {
      const failed = yield* RunPickup.startOrAbandonRun(startedRun)

      assert.instanceOf(failed, FailedRun)
      assert.deepInclude(failed, {
        assistantMessageId: Option.none(),
        id: startedRun.id,
        status: 'failed',
        usage: Option.none(),
      })
      assert.match(
        failed.failure.cause,
        new RegExp(
          `^RunStartedError: Run ${startedRun.id} was started by a worker that stopped before it ended(\\n|$)`,
        ),
      )
    }),
  )

  it.effect.each<{ readonly run: Run }>([{ run: completedRun }, { run: failedRun }])(
    'refuses a $run.status Run with RunNotFoundError, naming its user message',
    ({ run }) =>
      Effect.gen(function* () {
        const error = yield* RunPickup.startOrAbandonRun(run).pipe(Effect.flip)

        assertSchemaEquals(
          RunNotFoundError,
          error,
          new RunNotFoundError({ where: { userMessageId: run.userMessageId } }),
        )
      }),
  )
})
