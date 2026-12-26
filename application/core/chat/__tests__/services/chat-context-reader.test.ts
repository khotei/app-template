import { assert, describe, it } from '@effect/vitest'
import { Effect, Option, Schema } from 'effect'
import { Spy } from 'effect/testing'

import { EntityOrder, type SelectOptionsOf } from '@app-template/kernel/data'
import { assertSchemaEquals, ranWith } from '@app-template/packages/testing'

import { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { ChatWhere } from '#chat/infra/data/chat.repository'
import type { MessagesWhere } from '#chat/infra/data/message.repository'
import { ChatContextReader } from '#chat/services/chat-context-reader'
import { chat, chatId, firstMessage, owner } from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'

const where = { id: chatId, userId: owner }

const cut = Option.some({ compacted: 'A summary.', headMessageId: firstMessage.id })

/** The repositories a read meets, each read's where kept: the chat `found`, or none. */
function contextRepositories(found: Option.Option<Chat>) {
  const getOne = Spy.effect((read: ChatWhere) =>
    Effect.fromOption(found, () => new ChatNotFoundError({ id: read.id })),
  )
  const select = Spy.effect(
    (_read: {
      readonly options: SelectOptionsOf<'messages'> | undefined
      readonly where: MessagesWhere
    }) => Effect.succeed([firstMessage]),
  )
  return {
    chatReads: ranWith(getOne),
    messageReads: ranWith(select),
    mocks: {
      chats: { getOne },
      messages: {
        select: (read: MessagesWhere, options?: SelectOptionsOf<'messages'>) =>
          select({ options, where: read }),
      },
    },
  }
}

// No write is mocked: a write the read makes dies, failing the case.
describe('ChatContextReader', () => {
  describe('read', () => {
    it.effect.each([
      {
        asked: chat,
        name: 'an uncut chat, every message',
        read: { chatId, userId: owner },
      },
      {
        asked: new Chat({ ...chat, context: cut }),
        name: 'a cut chat, those from the head its context stores',
        read: { chatId, id: { from: firstMessage.id }, userId: owner },
      },
    ])(
      "reads the chat under its user, then the chat's messages in creation order, and answers them with its context, built into nothing: $name",
      ({ asked, read }) => {
        const repositories = contextRepositories(Option.some(asked))
        return Effect.gen(function* () {
          const contexts = yield* ChatContextReader

          const current = yield* contexts.read(where)

          assert.deepStrictEqual(current, { context: asked.context, messages: [firstMessage] })
          assert.deepStrictEqual(yield* repositories.chatReads, [{ id: chatId, userId: owner }])
          assert.deepStrictEqual(yield* repositories.messageReads, [
            { options: { orderBy: EntityOrder.earliest }, where: read },
          ])
        }).pipe(Effect.provide(layerChatTest(repositories.mocks)))
      },
    )

    it.effect(
      'of a chat the database finds none of fails ChatNotFoundError, reading no message',
      () => {
        const repositories = contextRepositories(Option.none())
        return Effect.gen(function* () {
          const contexts = yield* ChatContextReader

          const error = yield* contexts.read(where).pipe(Effect.flip)

          assertSchemaEquals(
            Schema.Array(ChatNotFoundError),
            [error],
            [new ChatNotFoundError({ id: chatId })],
          )
          assert.deepStrictEqual(yield* repositories.messageReads, [])
        }).pipe(Effect.provide(layerChatTest(repositories.mocks)))
      },
    )
  })
})
