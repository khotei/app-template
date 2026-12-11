import { describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { ChatId } from '#chat/domain/chat.util'
import { ChatPolicy } from '#chat/domain/chat-policy'
import { RunActiveError } from '#chat/domain/run.model'

const chatId = ChatId.make('0192d4e0-7b3a-7c00-8000-000000000002')

describe('ChatPolicy.ensureNotBusy', () => {
  it.effect('takes a chat no ask has reached', () => ChatPolicy.ensureNotBusy(Option.none()))

  it.effect.each([{ status: 'done' }, { status: 'failed' }] as const)(
    'takes a chat whose newest Run is $status',
    ({ status }) => ChatPolicy.ensureNotBusy(Option.some({ chatId, status })),
  )

  it.effect.each([{ status: 'queued' }, { status: 'generating' }] as const)(
    'refuses a chat whose newest Run is $status with RunActiveError',
    ({ status }) =>
      Effect.gen(function* () {
        const error = yield* ChatPolicy.ensureNotBusy(Option.some({ chatId, status })).pipe(
          Effect.flip,
        )

        assertSchemaEquals(RunActiveError, error, new RunActiveError({ id: chatId }))
      }),
  )
})
