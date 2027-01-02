import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { assertSchemaEquals, isUuidV7 } from '@app-template/packages/testing'

import type { Chat } from '#chat/chat/chat.model'
import { RunTransition } from '#chat/run/run-transition'
import { QueuedRun, type Run, RunFinishedError, RunNotRetryableError } from '#chat/run/run.model'
import {
  cancelledRun,
  chat,
  completedRun,
  failedRun,
  queuedRun,
  runUsage,
  startedRun,
  sureMessage,
  withNewest,
} from '#testing/chat/chat.test-fixture'

/** What `completedRun` keeps of its reply. */
const sure = { assistantMessageId: sureMessage.id, usage: runUsage }

describe('RunTransition.retryRun', () => {
  it.effect("answers a new queued Run of the failed newest Run's user message", () =>
    Effect.gen(function* () {
      const queued = yield* RunTransition.retryRun(withNewest(failedRun))

      assert.isTrue(isUuidV7(queued.id) && queued.id !== failedRun.id)
      assert.deepStrictEqual(queued, new QueuedRun({ ...queuedRun, id: queued.id }))
    }),
  )

  it.effect.each<{ readonly name: string; readonly chat: Chat }>([
    { chat, name: 'a chat stored with no message' },
    { chat: withNewest(completedRun), name: 'a chat whose newest Run has not failed' },
  ])('answers no Run for $name, refused with RunNotRetryableError', ({ chat }) =>
    Effect.gen(function* () {
      const error = yield* RunTransition.retryRun(chat).pipe(Effect.flip)

      assertSchemaEquals(RunNotRetryableError, error, new RunNotRetryableError())
    }),
  )
})

describe('RunTransition.completeRun', () => {
  it.effect('answers a started Run completed with its reply, all else kept', () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(yield* RunTransition.completeRun(startedRun, sure), completedRun)
    }),
  )

  it.effect.each<{ readonly run: Run }>([
    { run: completedRun },
    { run: failedRun },
    { run: cancelledRun },
  ])('refuses a $run.status Run with RunFinishedError, naming it', ({ run }) =>
    Effect.gen(function* () {
      const error = yield* RunTransition.completeRun(run, sure).pipe(Effect.flip)

      assertSchemaEquals(
        RunFinishedError,
        error,
        new RunFinishedError({ id: run.id, status: run.status }),
      )
    }),
  )
})

describe('RunTransition.cancelRun', () => {
  it.effect.each<{ readonly run: Run }>([{ run: queuedRun }, { run: startedRun }])(
    'answers a $run.status Run cancelled, all else kept',
    ({ run }) =>
      Effect.gen(function* () {
        const cancelled = yield* RunTransition.cancelRun(run)

        assert.deepStrictEqual(cancelled, cancelledRun)
      }),
  )

  it.effect.each<{ readonly run: Run }>([
    { run: completedRun },
    { run: failedRun },
    { run: cancelledRun },
  ])('refuses a $run.status Run with RunFinishedError, naming it', ({ run }) =>
    Effect.gen(function* () {
      const error = yield* RunTransition.cancelRun(run).pipe(Effect.flip)

      assertSchemaEquals(
        RunFinishedError,
        error,
        new RunFinishedError({ id: run.id, status: run.status }),
      )
    }),
  )
})
