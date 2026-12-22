import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Ref } from 'effect'

import { assertSchemaEquals, encodeRow } from '@app-template/packages/testing'

import { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { Message, MessageNotFoundError } from '#chat/domain/message/message.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { type MessageEntityWhere, MessageRepository } from '#chat/infra/data/message.repository'
import { ChatRead } from '#chat/use-cases/chat-read'
import { chat, firstMessage, owner, unknownChatId } from '#testing/chat/chat.test-fixture'

const messageWhere = { chatId: chat.id, id: firstMessage.id, userId: owner }

const getChat = Effect.fnUntraced(function* (where: Parameters<typeof ChatRead.getChat>[1]) {
  const chats = yield* ChatRepository
  return yield* ChatRead.getChat(chats, where)
})

const getMessage = Effect.fnUntraced(function* (where: Parameters<typeof ChatRead.getMessage>[1]) {
  const messages = yield* MessageRepository
  return yield* ChatRead.getMessage(messages, where)
})

describe('ChatRead.getChat', () => {
  it.effect.fails('of a chat the database finds none of is ChatNotFoundError', () =>
    Effect.gen(function* () {
      const missing = yield* getChat({ id: unknownChatId, userId: owner }).pipe(Effect.flip)

      assertSchemaEquals(ChatNotFoundError, missing, new ChatNotFoundError({ id: unknownChatId }))
    }).pipe(Effect.provide(Layer.mock(ChatRepository, { selectOne: () => Effect.succeedNone }))),
  )
})

describe('ChatRead.getMessage', () => {
  it.effect.fails('reads a message only under the user its where names', () => {
    const filters = Ref.makeUnsafe<ReadonlyArray<MessageEntityWhere>>([])
    return Effect.gen(function* () {
      yield* getMessage(messageWhere)

      assert.deepStrictEqual(
        Arr.map(yield* Ref.get(filters), ({ userId }) => userId),
        [owner],
      )
    }).pipe(
      Effect.provide(
        Layer.mock(MessageRepository, {
          selectOne: (read) =>
            Ref.update(filters, (all) => Arr.append(all, read)).pipe(
              Effect.andThen(encodeRow(Message)(firstMessage)),
            ),
        }),
      ),
    )
  })

  it.effect.fails('of a message the database finds none of is MessageNotFoundError', () =>
    Effect.gen(function* () {
      const missing = yield* getMessage(messageWhere).pipe(Effect.flip)

      assertSchemaEquals(
        MessageNotFoundError,
        missing,
        new MessageNotFoundError({ id: messageWhere.id }),
      )
    }).pipe(Effect.provide(Layer.mock(MessageRepository, { selectOne: () => Effect.succeedNone }))),
  )
})
