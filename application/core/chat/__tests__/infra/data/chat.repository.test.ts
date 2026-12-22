import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Option } from 'effect'

import { epoch } from '@app-template/packages/testing'

import { ChatTitle } from '#chat/domain/chat/chat.model'
import { ChatStatement } from '#chat/infra/data/chat.repository'
import { chat, firstMessage } from '#testing/chat/chat.test-fixture'

/** The time each update writes: the `TestClock`'s, `epoch`. */
const updatedAt = DateTime.toDateUtc(epoch)

describe('ChatStatement.update', () => {
  it.effect.each([
    {
      name: 'a title',
      set: { title: Option.some(ChatTitle.make('Lisbon weekend')) },
      written: { title: 'Lisbon weekend', updatedAt },
    },
    {
      name: 'a context',
      set: { context: Option.some({ compacted: 'A summary.', headMessageId: firstMessage.id }) },
      written: {
        context: { compacted: 'A summary.', headMessageId: firstMessage.id },
        updatedAt,
      },
    },
  ])(
    'of $name sets its column and updatedAt moved to now, never the id, and returns the time the model holds',
    ({ set, written }) =>
      Effect.gen(function* () {
        const statement = yield* ChatStatement.update(set, { id: chat.id })

        assert.deepStrictEqual(statement, { set: written, updatedAt: epoch })
      }),
  )
})
