import { assert, describe, it } from '@effect/vitest'
import { Option, Result } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { RunPickup } from '#chat/domain/run/run-pickup'
import { FailedRun, type Run, RunNotFoundError } from '#chat/domain/run/run.model'
import { completedRun, failedRun, queuedRun, startedRun } from '#testing/chat/chat.test-fixture'

describe('RunPickup.startOrAbandonRun', () => {
  it('answers a queued Run started', () => {
    assert.deepStrictEqual(RunPickup.startOrAbandonRun(queuedRun), Result.succeed(startedRun))
  })

  it('answers a Run found started failed, with the text of RunStartedError naming it', () => {
    const failed = RunPickup.startOrAbandonRun(startedRun).pipe(
      Result.getSuccess,
      Option.filter((run) => run instanceof FailedRun),
      Option.getOrThrow,
    )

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
  })

  it.each<{ readonly newest: Run }>([{ newest: completedRun }, { newest: failedRun }])(
    'refuses a $newest.status Run with RunNotFoundError, naming its user message',
    ({ newest }) => {
      const refused = RunPickup.startOrAbandonRun(newest)

      assertSchemaEquals(
        RunNotFoundError,
        Result.merge(refused),
        new RunNotFoundError({ where: { userMessageId: newest.userMessageId } }),
      )
    },
  )
})
