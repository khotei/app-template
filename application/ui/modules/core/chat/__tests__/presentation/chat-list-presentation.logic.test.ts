import { assert, describe, it } from '@effect/vitest'
import { Cause, DateTime, Option } from 'effect'
import { AsyncResult } from 'effect/reactivity'

import { IdentityUnknownError } from '#api-client'
import { invalidError, unreachedError } from '#api-client/testing'
import {
  ChatListPresentation,
  ChatListPresentationPolicy,
} from '#chat/presentation/chat-list-presentation.logic'
import type { ListChats } from '#chat/queries/list-chats.query'
import { olderChat, titledChat, titledChatAt } from '#chat/testing'

const chats = [titledChat]
const none = { items: [], more: { _tag: 'End' } } as const
const first = { items: chats, more: { _tag: 'Available' } } as const
const unknown = new IdentityUnknownError()

const failAfterRead = (error: typeof ListChats.error.Type) =>
  AsyncResult.failure(Cause.fail(error), {
    previousSuccess: Option.some(AsyncResult.success(first)),
  })

const failOlder = (error: typeof ListChats.error.Type) =>
  AsyncResult.success({ items: chats, more: { _tag: 'Failed', error } } as const)

describe('ChatListPresentationPolicy.build', () => {
  it.each([
    {
      name: 'no read yet',
      presentation: ChatListPresentation.Loading(),
      result: AsyncResult.initial(),
    },
    {
      name: 'a user with no chats',
      presentation: ChatListPresentation.Empty(),
      result: AsyncResult.success(none),
    },
    {
      name: 'chats with older ones to read',
      presentation: ChatListPresentation.Ready({ chats, older: 'available' }),
      result: AsyncResult.success(first),
    },
    {
      name: 'older chats being read',
      presentation: ChatListPresentation.Ready({ chats, older: 'loading' }),
      result: AsyncResult.success({ items: chats, more: { _tag: 'Loading' } } as const),
    },
    {
      name: 'the oldest chat read',
      presentation: ChatListPresentation.Ready({ chats, older: 'none' }),
      result: AsyncResult.success({ items: chats, more: { _tag: 'End' } } as const),
    },
    {
      name: 'older chats not read',
      presentation: ChatListPresentation.Ready({ chats, older: 'failed' }),
      result: failOlder(unreachedError),
    },
    {
      name: 'older chats asked for by a user unknown',
      presentation: ChatListPresentation.UserUnknown({ chats }),
      result: failOlder(unknown),
    },
    {
      name: 'a first read that failed',
      presentation: ChatListPresentation.Unavailable({ chats: [], retrying: false }),
      result: AsyncResult.fail(unreachedError),
    },
    {
      name: 'an api not reached after a read',
      presentation: ChatListPresentation.Unavailable({ chats, retrying: false }),
      result: failAfterRead(unreachedError),
    },
    {
      name: 'a failed list being read again',
      presentation: ChatListPresentation.Unavailable({ chats, retrying: true }),
      result: AsyncResult.waiting(failAfterRead(unreachedError)),
    },
    {
      name: 'a refused request after a read',
      presentation: ChatListPresentation.Unavailable({ chats, retrying: false }),
      result: failAfterRead(invalidError),
    },
    {
      name: 'a user unknown after a read',
      presentation: ChatListPresentation.UserUnknown({ chats }),
      result: failAfterRead(unknown),
    },
  ])('shows $presentation._tag for $name', ({ presentation, result }) => {
    assert.deepStrictEqual(ChatListPresentationPolicy.build(result), presentation)
  })
})

describe('ChatListPresentationPolicy.findOwnReads', () => {
  const after = DateTime.makeUnsafe('2026-12-28T10:00:00.000Z')
  const readStarted = AsyncResult.success(
    { items: [titledChatAt('started'), olderChat], more: { _tag: 'End' } } as const,
    { timestamp: DateTime.toEpochMillis(after) },
  )
  const ownRead = { after, chatId: titledChat.id }

  it.each([
    { name: 'none of a list not read yet', reads: [], result: AsyncResult.initial() },
    {
      name: 'none of a first read that failed',
      reads: [],
      result: AsyncResult.fail(unreachedError),
    },
    { name: 'the chat a reply is to come in alone', reads: [ownRead], result: readStarted },
    {
      name: 'that chat by the read before a failed one',
      reads: [ownRead],
      result: AsyncResult.failure(Cause.fail(unreachedError), {
        previousSuccess: Option.some(readStarted),
      }),
    },
  ])('finds $name', ({ reads, result }) => {
    assert.deepStrictEqual(ChatListPresentationPolicy.findOwnReads(result), reads)
  })
})
