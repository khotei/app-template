import { assert, describe, it } from '@effect/vitest'
import { Cause, Duration, Option } from 'effect'
import { AsyncResult } from 'effect/reactivity'

import type { RunStatus } from '@app-template/domain/chat'

import { IdentityUnknownError } from '#api-client'
import { invalidError, otherShapeError, unreachedError } from '#api-client/testing'
import type { ListMessagesError } from '#chat/infra/chat.repository'
import {
  ChatPresentation,
  ChatPresentationPolicy,
} from '#chat/presentation/chat-presentation.logic'
import {
  awaitedMessages,
  chatNotFoundError,
  firstMessageAt,
  repliedMessages,
  sureMessage,
} from '#chat/testing'

const none = { messages: [] }
const awaited = { messages: awaitedMessages }
const replied = { messages: repliedMessages }

/** A read that failed after one that answered `replied`. */
const failAfterRead = (error: ListMessagesError) =>
  AsyncResult.failure(Cause.fail(error), {
    previousSuccess: Option.some(AsyncResult.success(replied.messages)),
  })

describe('ChatPresentationPolicy.build', () => {
  it.each([
    {
      name: 'no read yet',
      presentation: ChatPresentation.Loading(none),
      result: AsyncResult.initial(),
    },
    {
      name: 'a reply still to come',
      presentation: ChatPresentation.Replying(awaited),
      result: AsyncResult.success(awaited.messages),
    },
    {
      name: 'a reply',
      presentation: ChatPresentation.Ready(replied),
      result: AsyncResult.success(replied.messages),
    },
    {
      name: 'a first read that failed',
      presentation: ChatPresentation.Unavailable(none),
      result: AsyncResult.fail(unreachedError),
    },
    {
      name: 'an api not reached after a read',
      presentation: ChatPresentation.Unavailable(replied),
      result: failAfterRead(unreachedError),
    },
    {
      name: 'a refused request after a read',
      presentation: ChatPresentation.Unavailable(replied),
      result: failAfterRead(invalidError),
    },
    {
      name: 'another shape after a read',
      presentation: ChatPresentation.Unavailable(replied),
      result: failAfterRead(otherShapeError),
    },
    {
      name: 'a chat not found after a read',
      presentation: ChatPresentation.NotFound(replied),
      result: failAfterRead(chatNotFoundError),
    },
    {
      name: 'a user unknown after a read',
      presentation: ChatPresentation.UserUnknown(replied),
      result: failAfterRead(new IdentityUnknownError()),
    },
  ])('shows $presentation._tag for $name', ({ presentation, result }) => {
    assert.deepStrictEqual(ChatPresentationPolicy.build(result), presentation)
  })

  it.each<{ readonly status: RunStatus; readonly tag: ChatPresentation['_tag'] }>([
    { status: 'queued', tag: 'Replying' },
    { status: 'started', tag: 'Replying' },
    { status: 'cancelled', tag: 'Ready' },
    { status: 'completed', tag: 'Ready' },
    { status: 'failed', tag: 'Ready' },
  ])('shows $tag for a question whose Run is $status, a reply beside it', ({ status, tag }) => {
    const presentation = ChatPresentationPolicy.build(
      AsyncResult.success([sureMessage, firstMessageAt(status)]),
    )

    assert.strictEqual(presentation._tag, tag)
  })
})

describe('ChatPresentationPolicy.findNextRead', () => {
  it.each([
    { expected: Option.none(), presentation: ChatPresentation.Loading(none) },
    { expected: Option.none(), presentation: ChatPresentation.NotFound(replied) },
    { expected: Option.none(), presentation: ChatPresentation.Ready(replied) },
    { expected: Option.some(2000), presentation: ChatPresentation.Replying(awaited) },
    { expected: Option.some(10_000), presentation: ChatPresentation.Unavailable(replied) },
    { expected: Option.none(), presentation: ChatPresentation.UserUnknown(replied) },
  ])('$expected while the chat is $presentation._tag', ({ expected, presentation }) => {
    const wait = ChatPresentationPolicy.findNextRead(presentation)

    assert.deepStrictEqual(
      Option.map(wait, (duration) => Duration.toMillis(duration)),
      expected,
    )
  })
})

describe('ChatPresentationPolicy.isOpenToAsk', () => {
  it.each([
    { expected: false, presentation: ChatPresentation.Loading(none) },
    { expected: false, presentation: ChatPresentation.NotFound(replied) },
    { expected: true, presentation: ChatPresentation.Ready(replied) },
    { expected: false, presentation: ChatPresentation.Replying(awaited) },
    { expected: false, presentation: ChatPresentation.Unavailable(replied) },
    { expected: false, presentation: ChatPresentation.UserUnknown(replied) },
  ])('$expected while the chat is $presentation._tag', ({ expected, presentation }) => {
    assert.strictEqual(ChatPresentationPolicy.isOpenToAsk(presentation), expected)
  })
})

describe('ChatPresentationPolicy.hasForm', () => {
  it.each([
    { expected: true, name: 'a chat loading', presentation: ChatPresentation.Loading(none) },
    { expected: false, name: 'a chat never there', presentation: ChatPresentation.NotFound(none) },
    {
      expected: true,
      name: 'a chat gone since it was read',
      presentation: ChatPresentation.NotFound(replied),
    },
    { expected: true, name: 'a chat ready', presentation: ChatPresentation.Ready(replied) },
    { expected: true, name: 'a chat replying', presentation: ChatPresentation.Replying(awaited) },
    {
      expected: true,
      name: 'a chat unavailable',
      presentation: ChatPresentation.Unavailable(none),
    },
    { expected: true, name: 'a user unknown', presentation: ChatPresentation.UserUnknown(none) },
  ])('$expected for $name', ({ expected, presentation }) => {
    assert.strictEqual(ChatPresentationPolicy.hasForm(presentation), expected)
  })
})
