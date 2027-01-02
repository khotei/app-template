import { assert, describe, it } from '@effect/vitest'

import { ChatListText } from '#chat/presentation/chat-list-text'
import type { ChatRowReply } from '#chat/presentation/chat-row-presentation.logic'
import { titledChat, untitledChat } from '#chat/testing'

describe('ChatListText.buildTitle', () => {
  it.each([
    { chat: titledChat, name: "a chat's title", text: 'Weekend in Lisbon' },
    { chat: untitledChat, name: 'the words in the place of one it has not', text: 'Untitled chat' },
  ])('says $name', ({ chat, text }) => {
    assert.strictEqual(ChatListText.buildTitle(chat.title), text)
  })
})

describe('ChatListText.buildReply', () => {
  it.each<{ readonly reply: ChatRowReply; readonly text: string }>([
    { reply: 'failed', text: 'Reply failed' },
    { reply: 'none', text: '' },
    { reply: 'replying', text: 'The assistant is replying' },
  ])("says '$text' of a mark that tells $reply", ({ reply, text }) => {
    assert.strictEqual(ChatListText.buildReply(reply), text)
  })
})
