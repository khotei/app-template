import { assert, describe, it } from '@effect/vitest'
import { Cause, Option } from 'effect'
import { AsyncResult } from 'effect/reactivity'

import { IdentityUnknownError } from '#api-client'
import { invalidError, otherShapeError, unreachedError } from '#api-client/testing'
import type { ListChatsError } from '#chat/infra/chat.repository'
import {
  ChatListPresentation,
  ChatListPresentationPolicy,
} from '#chat/presentation/chat-list-presentation.logic'
import { titledChat } from '#chat/testing'

const chats = [titledChat]
const none = { items: [], more: { _tag: 'End' } } as const
const first = { items: chats, more: { _tag: 'Available' } } as const
const unknown = new IdentityUnknownError()

const failAfterRead = (error: ListChatsError) =>
  AsyncResult.failure(Cause.fail(error), {
    previousSuccess: Option.some(AsyncResult.success(first)),
  })

const failOlder = (error: ListChatsError) =>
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
      presentation: ChatListPresentation.Unavailable({ chats: [] }),
      result: AsyncResult.fail(unreachedError),
    },
    {
      name: 'an api not reached after a read',
      presentation: ChatListPresentation.Unavailable({ chats }),
      result: failAfterRead(unreachedError),
    },
    {
      name: 'a refused request after a read',
      presentation: ChatListPresentation.Unavailable({ chats }),
      result: failAfterRead(invalidError),
    },
    {
      name: 'another shape after a read',
      presentation: ChatListPresentation.Unavailable({ chats }),
      result: failAfterRead(otherShapeError),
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
