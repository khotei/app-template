import { assert, describe, it } from '@effect/vitest'
import { AsyncResult } from 'effect/reactivity'

import { IdentityUnknownError } from '#api-client'
import { invalidError, unreachedError } from '#api-client/testing'
import {
  OlderMessagesPresentation,
  OlderMessagesPresentationPolicy,
} from '#chat/presentation/older-messages-presentation.logic'
import type { ListOlderMessages } from '#chat/queries/list-older-messages.query'
import { chatNotFoundError, messagePage, repliedMessages } from '#chat/testing'

const none = { messages: [] }
const replied = { messages: repliedMessages }
const { items } = messagePage(repliedMessages)

const failures: ReadonlyArray<{
  readonly error: typeof ListOlderMessages.error.Type
  readonly name: string
  readonly tag: 'Failed' | 'Invalid' | 'NotFound' | 'UserUnknown'
}> = [
  { error: unreachedError, name: 'an api not reached', tag: 'Failed' },
  { error: invalidError, name: 'a refused request', tag: 'Invalid' },
  { error: chatNotFoundError, name: 'a chat not found', tag: 'NotFound' },
  { error: new IdentityUnknownError(), name: 'a user unknown', tag: 'UserUnknown' },
]

describe('OlderMessagesPresentationPolicy.build', () => {
  it.each([
    {
      name: 'pages nobody asked for yet',
      presentation: OlderMessagesPresentation.Available(none),
      result: AsyncResult.initial(),
    },
    {
      name: 'a first page being read',
      presentation: OlderMessagesPresentation.Loading(none),
      result: AsyncResult.initial(true),
    },
    {
      name: 'a first page read again after it failed',
      presentation: OlderMessagesPresentation.Loading(none),
      result: AsyncResult.fail(unreachedError, { waiting: true }),
    },
    {
      name: 'a page before others',
      presentation: OlderMessagesPresentation.Available(replied),
      result: AsyncResult.success({ items, more: { _tag: 'Available' as const } }),
    },
    {
      name: 'a next page being read',
      presentation: OlderMessagesPresentation.Loading(replied),
      result: AsyncResult.success({ items, more: { _tag: 'Loading' as const } }),
    },
    {
      name: 'the last page',
      presentation: OlderMessagesPresentation.Ended(replied),
      result: AsyncResult.success({ items, more: { _tag: 'End' as const } }),
    },
  ])('shows $presentation._tag for $name', ({ presentation, result }) => {
    assert.deepStrictEqual(OlderMessagesPresentationPolicy.build(result), presentation)
  })

  it.each(failures)('shows $tag for $name as the first page is read', ({ error, tag }) => {
    assert.deepStrictEqual(
      OlderMessagesPresentationPolicy.build(AsyncResult.fail(error)),
      OlderMessagesPresentation[tag](none),
    )
  })

  it.each(failures)('shows $tag for $name as a next page is read', ({ error, tag }) => {
    assert.deepStrictEqual(
      OlderMessagesPresentationPolicy.build(
        AsyncResult.success({ items, more: { _tag: 'Failed', error } }),
      ),
      OlderMessagesPresentation[tag](replied),
    )
  })
})
