import { assert, describe, it } from '@effect/vitest'
import { Cause, DateTime, Option } from 'effect'
import { AsyncResult } from 'effect/reactivity'

import type { RunStatus } from '@app-template/domain/chat'

import { IdentityUnknownError } from '#api-client'
import { invalidError, otherShapeError, unreachedError } from '#api-client/testing'
import type { GetChatError } from '#chat/infra/chat.repository'
import {
  ChatRowPresentationPolicy,
  type ChatRowReply,
} from '#chat/presentation/chat-row-presentation.logic'
import {
  chatCreatedAt,
  chatNotFoundError,
  titledChat,
  titledChatAt,
  untitledChat,
} from '#chat/testing'

/** `titledChat`, its reply under way, read a second after `titledChat` was. */
const laterChat = {
  ...titledChatAt('started'),
  readAt: DateTime.add(chatCreatedAt, { seconds: 1 }),
}

/** A read that failed after one that answered `laterChat`. */
const failAfterRead = (error: GetChatError) =>
  AsyncResult.failure(Cause.fail(error), {
    previousSuccess: Option.some(AsyncResult.success(laterChat)),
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
      name: 'its own read, later than its page',
      own: AsyncResult.success(laterChat),
      row: replying,
    },
    {
      chat: laterChat,
      name: 'its page, read later than its own read',
      own: AsyncResult.success(titledChat),
      row: replying,
    },
    {
      chat: untitledChat,
      name: 'its own read, later than its page, after the api was not reached',
      own: failAfterRead(unreachedError),
      row: replying,
    },
    {
      chat: { ...titledChat, readAt: DateTime.add(laterChat.readAt, { seconds: 1 }) },
      name: 'its page, read later than its own read, after the api was not reached',
      own: failAfterRead(unreachedError),
      row: none,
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
      chat: laterChat,
      name: 'its page with no mark, where its first own read did not find it',
      own: AsyncResult.fail(chatNotFoundError),
      row: none,
    },
  ])('shows a chat as $name', ({ chat, own, row }) => {
    assert.deepStrictEqual(ChatRowPresentationPolicy.build(chat, own), row)
  })
})
