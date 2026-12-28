import { assert, describe, it } from '@effect/vitest'
import { Cause, Option } from 'effect'
import { AsyncResult } from 'effect/reactivity'

import { RequestInvalidError } from '@app-template/ui-kernel/api-client'
import { otherShapeError, unreachedError } from '@app-template/ui-kernel/api-client/testing'
import { IdentityUnknownError } from '@app-template/ui/identity/domain'

import { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { ChatScreen, ChatScreenPolicy } from '#chat/logic/chat-screen.logic'
import type { ListMessagesError } from '#chat/queries/list-messages.query'
import { chatId, firstMessageAt, sureMessage } from '#testing/chat/chat.test-fixture'

const none = { messages: [] }
const awaited = { messages: [firstMessageAt('started')] }
const replied = { messages: [firstMessageAt('completed'), sureMessage] }

/** A read that failed after one that answered `replied`. */
const failAfterRead = (error: ListMessagesError) =>
  AsyncResult.failure(Cause.fail(error), {
    previousSuccess: Option.some(AsyncResult.success(replied.messages)),
  })

describe('ChatScreenPolicy', () => {
  describe('build', () => {
    it.fails.each([
      { name: 'no read yet', result: AsyncResult.initial(), screen: ChatScreen.Loading(none) },
      {
        name: 'a reply still to come',
        result: AsyncResult.success(awaited.messages),
        screen: ChatScreen.Replying(awaited),
      },
      {
        name: 'a reply',
        result: AsyncResult.success(replied.messages),
        screen: ChatScreen.Ready(replied),
      },
      {
        name: 'a first read that failed',
        result: AsyncResult.fail(unreachedError),
        screen: ChatScreen.Unavailable(none),
      },
      {
        name: 'an api not reached after a read',
        result: failAfterRead(unreachedError),
        screen: ChatScreen.Unavailable(replied),
      },
      {
        name: 'a refused request after a read',
        result: failAfterRead(new RequestInvalidError({ issues: [] })),
        screen: ChatScreen.Unavailable(replied),
      },
      {
        name: 'another shape after a read',
        result: failAfterRead(otherShapeError),
        screen: ChatScreen.Unavailable(replied),
      },
      {
        name: 'a chat not found after a read',
        result: failAfterRead(new ChatNotFoundError({ id: chatId })),
        screen: ChatScreen.NotFound(replied),
      },
      {
        name: 'a user unknown after a read',
        result: failAfterRead(new IdentityUnknownError()),
        screen: ChatScreen.UserUnknown(replied),
      },
    ])('shows $screen._tag for $name', ({ result, screen }) => {
      assert.deepStrictEqual(ChatScreenPolicy.build(result), screen)
    })
  })

  describe('takesAsk', () => {
    it.fails.each([
      { expected: false, screen: ChatScreen.Loading(none) },
      { expected: false, screen: ChatScreen.NotFound(replied) },
      { expected: true, screen: ChatScreen.Ready(replied) },
      { expected: false, screen: ChatScreen.Replying(awaited) },
      { expected: false, screen: ChatScreen.Unavailable(replied) },
      { expected: false, screen: ChatScreen.UserUnknown(replied) },
    ])('$expected while the chat is $screen._tag', ({ expected, screen }) => {
      assert.strictEqual(ChatScreenPolicy.takesAsk(screen), expected)
    })
  })

  describe('hasForm', () => {
    it.fails.each([
      { expected: true, name: 'a chat loading', screen: ChatScreen.Loading(none) },
      { expected: false, name: 'a chat never there', screen: ChatScreen.NotFound(none) },
      {
        expected: true,
        name: 'a chat gone since it was read',
        screen: ChatScreen.NotFound(replied),
      },
      { expected: true, name: 'a chat ready', screen: ChatScreen.Ready(replied) },
      { expected: true, name: 'a chat replying', screen: ChatScreen.Replying(awaited) },
      { expected: true, name: 'a chat unavailable', screen: ChatScreen.Unavailable(none) },
      { expected: true, name: 'a user unknown', screen: ChatScreen.UserUnknown(none) },
    ])('$expected for $name', ({ expected, screen }) => {
      assert.strictEqual(ChatScreenPolicy.hasForm(screen), expected)
    })
  })
})
