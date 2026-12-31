import { assert, describe, it } from '@effect/vitest'
import { Cause, Option } from 'effect'
import { AsyncResult } from 'effect/reactivity'

import type { RunStatus } from '@app-template/domain/chat'

import { IdentityUnknownError } from '#api-client'
import { invalidError, otherShapeError, unreachedError } from '#api-client/testing'
import type { GetChatError } from '#chat/infra/chat.repository'
import {
  ChatRowPresentationPolicy,
  type ChatRowReply,
} from '#chat/presentation/chat-row-presentation.logic'
import { chatNotFoundError, titledChat, titledChatAt, untitledChat } from '#chat/testing'

/** The chat as its own read answers it: titled, its reply under way. */
const ownChat = titledChatAt('started')

/** A read that failed after one that answered `ownChat`. */
const failAfterRead = (error: GetChatError) =>
  AsyncResult.failure(Cause.fail(error), {
    previousSuccess: Option.some(AsyncResult.success(ownChat)),
  })

const none = { reply: 'none', title: titledChat.title } as const
const replying = { reply: 'replying', title: titledChat.title } as const

describe('ChatRowPresentationPolicy.build', () => {
  it.each<{ readonly reply: ChatRowReply; readonly status: RunStatus }>([
    { reply: 'replying', status: 'queued' },
    { reply: 'replying', status: 'started' },
    { reply: 'failed', status: 'failed' },
    { reply: 'none', status: 'completed' },
    { reply: 'none', status: 'cancelled' },
  ])('tells $reply of a chat whose newest Run is $status', ({ reply, status }) => {
    const row = ChatRowPresentationPolicy.build(titledChatAt(status), AsyncResult.initial())

    assert.deepStrictEqual(row, { reply, title: titledChat.title })
  })

  it.each([
    {
      chat: untitledChat,
      name: 'its own read, over its page',
      own: AsyncResult.success(ownChat),
      row: replying,
    },
    {
      chat: untitledChat,
      name: 'its own read after the api was not reached',
      own: failAfterRead(unreachedError),
      row: replying,
    },
    {
      chat: untitledChat,
      name: 'its own read after a refused request',
      own: failAfterRead(invalidError),
      row: replying,
    },
    {
      chat: untitledChat,
      name: 'its own read after an answer of another shape',
      own: failAfterRead(otherShapeError),
      row: replying,
    },
    {
      chat: untitledChat,
      name: 'its own read after the user was unknown',
      own: failAfterRead(new IdentityUnknownError()),
      row: replying,
    },
    {
      chat: untitledChat,
      name: 'its own read with no mark, once it is not found',
      own: failAfterRead(chatNotFoundError),
      row: none,
    },
    {
      chat: ownChat,
      name: 'its page with no mark, where its first own read did not find it',
      own: AsyncResult.fail(chatNotFoundError),
      row: none,
    },
  ])('shows a chat as $name', ({ chat, own, row }) => {
    assert.deepStrictEqual(ChatRowPresentationPolicy.build(chat, own), row)
  })
})
