import { assert, describe, it } from '@effect/vitest'
import { Option, Struct } from 'effect'

import { ChatFactory } from '#chat/domain/chat/chat-factory'
import { Chat, ChatTitle } from '#chat/domain/chat/chat.model'
import { chat, completedRun, messageId, owner } from '#testing/chat/chat.test-fixture'

/** The id and times `chat` was made with. */
const generated = Struct.pick(chat, ['createdAt', 'id', 'updatedAt'])

/** `chat` titled, its context cut, as read with its newest Run. */
const used = new Chat({
  ...chat,
  context: Option.some({ compacted: 'Asked for a weekend.', headMessageId: messageId }),
  run: Option.some(completedRun),
  title: Option.some(ChatTitle.make('Lisbon')),
})

describe('ChatFactory.buildChat', () => {
  it('makes a new chat of the user, untitled, with no context cut and no Run', () => {
    assert.deepStrictEqual(
      ChatFactory.buildChat({ ...generated, title: Option.none(), userId: owner }),
      chat,
    )
  })

  it("replaces a chat's title alone", () => {
    const title = Option.some(ChatTitle.make('Porto'))

    assert.deepStrictEqual(ChatFactory.buildChat({ ...used, title }), new Chat({ ...used, title }))
  })

  it("replaces a chat's context alone", () => {
    const context = Option.some({
      compacted: 'Settled on Porto.',
      headMessageId: completedRun.assistantMessageId,
    })

    assert.deepStrictEqual(
      ChatFactory.buildChat({ ...used, context }),
      new Chat({ ...used, context }),
    )
  })
})
