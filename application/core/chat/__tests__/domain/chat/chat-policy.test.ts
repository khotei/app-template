import { describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import { RunActiveError } from '#chat/domain/run/run.model'
import { RunId } from '#chat/domain/run/run.util'

const id = RunId.make('0192d4e0-7b3a-7c00-8000-000000000001')

describe('ChatPolicy.ensureNoActiveRun', () => {
  it.effect('takes a chat no ask has reached', () => ChatPolicy.ensureNoActiveRun(Option.none()))

  it.effect.each([{ status: 'done' }, { status: 'failed' }] as const)(
    'takes a chat whose newest Run is $status',
    ({ status }) => ChatPolicy.ensureNoActiveRun(Option.some({ id, status })),
  )

  it.effect.each([{ status: 'queued' }, { status: 'generating' }] as const)(
    'refuses a chat whose newest Run is $status with RunActiveError, naming that Run',
    ({ status }) =>
      Effect.gen(function* () {
        const error = yield* ChatPolicy.ensureNoActiveRun(Option.some({ id, status })).pipe(
          Effect.flip,
        )

        assertSchemaEquals(RunActiveError, error, new RunActiveError({ id }))
      }),
  )
})
