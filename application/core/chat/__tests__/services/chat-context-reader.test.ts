import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Option, Ref, Schema } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { ChatKeyWhere } from '#chat/infra/data/chat.repository'
import type { MessageWhere } from '#chat/infra/data/message.repository'
import { ChatContextReader } from '#chat/services/chat-context-reader'
import { chat, chatId, firstMessage, owner } from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'

const where = { chatId, userId: owner }

const cut = Option.some({ compacted: 'A summary.', headMessageId: firstMessage.id })

/** The repositories a read meets, each read's where kept: the chat `found`, or none. */
function contextRepositories(found: Option.Option<Chat>) {
  const chatReads = Ref.makeUnsafe<ReadonlyArray<ChatKeyWhere>>([])
  const messageReads = Ref.makeUnsafe<ReadonlyArray<MessageWhere>>([])
  return {
    chatReads: Ref.get(chatReads),
    messageReads: Ref.get(messageReads),
    mocks: {
      chats: {
        getOne: (read: ChatKeyWhere) =>
          Ref.update(chatReads, (all) => Arr.append(all, read)).pipe(
            Effect.andThen(Effect.fromOption(found, () => new ChatNotFoundError({ id: read.id }))),
          ),
      },
      messages: {
        selectMany: (read: MessageWhere) =>
          Ref.update(messageReads, (all) => Arr.append(all, read)).pipe(Effect.as([firstMessage])),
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
      "reads the chat under its user, then the chat's messages, and answers them with its context, built into nothing: $name",
      ({ asked, read }) => {
        const repositories = contextRepositories(Option.some(asked))
        return Effect.gen(function* () {
          const contexts = yield* ChatContextReader

          const current = yield* contexts.read(where)

          assert.deepStrictEqual(current, { context: asked.context, messages: [firstMessage] })
          assert.deepStrictEqual(yield* repositories.chatReads, [{ id: chatId, userId: owner }])
          assert.deepStrictEqual(yield* repositories.messageReads, [read])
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
