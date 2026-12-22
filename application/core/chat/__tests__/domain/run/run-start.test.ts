import { assert, describe, it } from '@effect/vitest'
import { Option, Struct } from 'effect'

import { RunStart, RunStartOutcome } from '#chat/domain/run/run-start'
import { RunStartedError } from '#chat/domain/run/run.model'
import { queuedRun, startedRun } from '#testing/chat/chat.test-fixture'

describe('RunStart', () => {
  describe('decide', () => {
    it.fails('starts a queued Run, the same Run started', () => {
      assert.deepStrictEqual(
        RunStart.decide(queuedRun),
        RunStartOutcome.Started({ from: queuedRun, to: startedRun }),
      )
    })

    it.fails(
      'abandons a Run found started with RunStartedError, naming it, and fails it with its text',
      () => {
        const abandoned = RunStartOutcome.$match(RunStart.decide(startedRun), {
          Abandoned: (outcome) => outcome,
          Started: () => assert.fail('a Run found started was started again'),
        })

        assert.instanceOf(abandoned.error, RunStartedError)
        assert.deepStrictEqual(Struct.pick(abandoned.error, ['id']), { id: startedRun.id })
        assert.strictEqual(abandoned.from, startedRun)
        assert.deepInclude(abandoned.to, {
          assistantMessageId: Option.none(),
          id: startedRun.id,
          status: 'failed',
          usage: Option.none(),
        })
        assert.match(
          abandoned.to.failure.cause,
          new RegExp(
            `^RunStartedError: Run ${startedRun.id} was started by a worker that stopped before it ended(\\n|$)`,
          ),
        )
      },
    )
  })
})
