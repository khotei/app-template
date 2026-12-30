import { assert, describe, it } from '@effect/vitest'
import { Cause, Duration, Option } from 'effect'
import { AsyncResult } from 'effect/reactivity'

import type { RunStatus } from '@app-template/domain/chat'
import { IdentityUnknownError } from '@app-template/ui-kernel/api-client'
import {
  invalidError,
  otherShapeError,
  unreachedError,
} from '@app-template/ui-kernel/api-client/testing'
import type { ListMessagesError } from '@app-template/ui/chat'
import {
  awaitedMessages,
  chatNotFoundError,
  firstMessageAt,
  repliedMessages,
  sureMessage,
} from '@app-template/ui/chat/testing'

import { ChatScreen, ChatScreenPolicy } from '#chat/logic/chat-screen.logic'

const none = { messages: [] }
const awaited = { messages: awaitedMessages }
const replied = { messages: repliedMessages }

/** A read that failed after one that answered `replied`. */
const failAfterRead = (error: ListMessagesError) =>
  AsyncResult.failure(Cause.fail(error), {
    previousSuccess: Option.some(AsyncResult.success(replied.messages)),
  })

describe('ChatScreenPolicy.build', () => {
  it.each([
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
      result: failAfterRead(invalidError),
      screen: ChatScreen.Unavailable(replied),
    },
    {
      name: 'another shape after a read',
      result: failAfterRead(otherShapeError),
      screen: ChatScreen.Unavailable(replied),
    },
    {
      name: 'a chat not found after a read',
      result: failAfterRead(chatNotFoundError),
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

  it.each<{ readonly status: RunStatus; readonly tag: ChatScreen['_tag'] }>([
    { status: 'queued', tag: 'Replying' },
    { status: 'started', tag: 'Replying' },
    { status: 'cancelled', tag: 'Ready' },
    { status: 'completed', tag: 'Ready' },
    { status: 'failed', tag: 'Ready' },
  ])('shows $tag for a question whose Run is $status, a reply beside it', ({ status, tag }) => {
    const screen = ChatScreenPolicy.build(
      AsyncResult.success([sureMessage, firstMessageAt(status)]),
    )

    assert.strictEqual(screen._tag, tag)
  })
})

describe('ChatScreenPolicy.findNextRead', () => {
  it.each([
    { expected: Option.none(), screen: ChatScreen.Loading(none) },
    { expected: Option.none(), screen: ChatScreen.NotFound(replied) },
    { expected: Option.none(), screen: ChatScreen.Ready(replied) },
    { expected: Option.some(2000), screen: ChatScreen.Replying(awaited) },
    { expected: Option.some(10_000), screen: ChatScreen.Unavailable(replied) },
    { expected: Option.none(), screen: ChatScreen.UserUnknown(replied) },
  ])('$expected while the chat is $screen._tag', ({ expected, screen }) => {
    const wait = ChatScreenPolicy.findNextRead(screen)

    assert.deepStrictEqual(
      Option.map(wait, (duration) => Duration.toMillis(duration)),
      expected,
    )
  })
})

describe('ChatScreenPolicy.isOpenToAsk', () => {
  it.each([
    { expected: false, screen: ChatScreen.Loading(none) },
    { expected: false, screen: ChatScreen.NotFound(replied) },
    { expected: true, screen: ChatScreen.Ready(replied) },
    { expected: false, screen: ChatScreen.Replying(awaited) },
    { expected: false, screen: ChatScreen.Unavailable(replied) },
    { expected: false, screen: ChatScreen.UserUnknown(replied) },
  ])('$expected while the chat is $screen._tag', ({ expected, screen }) => {
    assert.strictEqual(ChatScreenPolicy.isOpenToAsk(screen), expected)
  })
})

describe('ChatScreenPolicy.hasForm', () => {
  it.each([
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
