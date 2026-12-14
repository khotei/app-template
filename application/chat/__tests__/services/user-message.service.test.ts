import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { assertSchemaEquals, encodeRow } from '@app-template/packages/testing'

import type { ChatEntitySelectWhere } from '#chat/data/chat.entity'
import type { MessageEntityWhere } from '#chat/data/message.entity'
import { Chat, ChatNotFoundError } from '#chat/domain/chat.model'
import { Message } from '#chat/domain/message.model'
import { UserMessageService } from '#chat/services/user-message.service'
import { chat, firstMessage, owner } from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'

describe('UserMessageService', () => {
  it.effect("getMany reads the user's chat for its owner, then the chat's messages", () => {
    const wheres: Array<ChatEntitySelectWhere | MessageEntityWhere> = []
    const record = (where: ChatEntitySelectWhere | MessageEntityWhere) =>
      Effect.sync(() => void wheres.push(where))
    return Effect.gen(function* () {
      const userMessages = yield* UserMessageService

      yield* userMessages.getMany({ chatId: chat.id, userId: owner })

      assert.deepStrictEqual(wheres, [{ id: chat.id, userId: owner }, { chatId: chat.id }])
    }).pipe(
      Effect.provide(
        layerChatTest({
          chats: {
            selectOne: (where) => record(where).pipe(Effect.andThen(encodeRow(Chat)(chat))),
          },
          messages: { selectMany: (where) => record(where).pipe(Effect.as([])) },
        }),
      ),
    )
  })

  it.effect("getMany of another user's chat is ChatNotFoundError, reading no message", () =>
    Effect.gen(function* () {
      const userMessages = yield* UserMessageService

      const error = yield* userMessages
        .getMany({ chatId: chat.id, userId: owner })
        .pipe(Effect.flip)

      assertSchemaEquals(ChatNotFoundError, error, new ChatNotFoundError({ id: chat.id }))
    }).pipe(Effect.provide(layerChatTest({ chats: { selectOne: () => Effect.succeedNone } }))),
  )

  it.effect(
    'getOne with a whole message as its where reads it by its id, chat and owner alone',
    () => {
      const wheres: Array<MessageEntityWhere> = []
      return Effect.gen(function* () {
        const userMessages = yield* UserMessageService

        yield* userMessages.getOne(firstMessage)

        assert.deepStrictEqual(wheres, [{ id: firstMessage.id, chatId: chat.id, userId: owner }])
      }).pipe(
        Effect.provide(
          layerChatTest({
            messages: {
              selectOne: (where) =>
                Effect.sync(() => void wheres.push(where)).pipe(
                  Effect.andThen(encodeRow(Message)(firstMessage)),
                ),
            },
          }),
        ),
      )
    },
  )
})
