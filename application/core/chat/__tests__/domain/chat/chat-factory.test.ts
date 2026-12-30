import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Option } from 'effect'

import { isUuidV7 } from '@app-template/packages/testing'

import { ChatFactory } from '#chat/domain/chat/chat-factory'
import { Chat, ChatTitle } from '#chat/domain/chat/chat.model'
import { chat, completedRun, messageId, owner } from '#testing/chat/chat.test-fixture'

/**
 * `chat` titled, its context compacted, as read with its newest Run; older than the clock's time.
 */
const used = new Chat({
  ...chat,
  context: Option.some({ compacted: 'Asked for a weekend.', headMessageId: messageId }),
  createdAt: DateTime.makeUnsafe(-2000),
  run: Option.some(completedRun),
  title: Option.some(ChatTitle.make('Lisbon')),
  updatedAt: DateTime.makeUnsafe(-1000),
})

describe('ChatFactory.buildChat', () => {
  it.effect(
    'makes a new chat of the user, untitled, with no context compacted and no Run, a new id on it',
    () =>
      Effect.gen(function* () {
        const created = yield* ChatFactory.buildChat({ title: Option.none(), userId: owner })

        assert.isTrue(isUuidV7(created.id))
        assert.deepStrictEqual(created, new Chat({ ...chat, id: created.id }))
      }),
  )

  it.effect("replaces a chat's title alone, its id and times kept", () =>
    Effect.gen(function* () {
      const title = Option.some(ChatTitle.make('Porto'))

      const titled = yield* ChatFactory.buildChat({ ...used, title })

      assert.deepStrictEqual(titled, new Chat({ ...used, title }))
    }),
  )

  it.effect("replaces a chat's context alone, its id and times kept", () =>
    Effect.gen(function* () {
      const context = Option.some({
        compacted: 'Settled on Porto.',
        headMessageId: completedRun.assistantMessageId,
      })

      const compacted = yield* ChatFactory.buildChat({ ...used, context })

      assert.deepStrictEqual(compacted, new Chat({ ...used, context }))
    }),
  )
})
