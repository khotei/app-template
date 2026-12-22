import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Ref } from 'effect'

import { assertSchemaEquals, encodeRow } from '@app-template/packages/testing'

import { Message, MessageNotFoundError } from '#chat/domain/message/message.model'
import type { MessageEntityWhere } from '#chat/infra/data/message.entity'
import { MessageStore } from '#chat/services/message/message-store.service'
import { chat, firstMessage, owner } from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'

const where = { chatId: chat.id, id: firstMessage.id, userId: owner }

describe('MessageStore', () => {
  describe('getOne', () => {
    it.effect('reads a message only under the user its where names', () => {
      const filters = Ref.makeUnsafe<ReadonlyArray<MessageEntityWhere>>([])
      return Effect.gen(function* () {
        const service = yield* MessageStore

        yield* service.getOne(where)

        assert.deepStrictEqual(
          Arr.map(yield* Ref.get(filters), ({ userId }) => userId),
          [owner],
        )
      }).pipe(
        Effect.provide(
          layerChatTest({
            messages: {
              selectOne: (read) =>
                Ref.update(filters, (all) => Arr.append(all, read)).pipe(
                  Effect.andThen(encodeRow(Message)(firstMessage)),
                ),
            },
          }),
        ),
      )
    })

    it.effect('of a message the database finds none of is MessageNotFoundError', () =>
      Effect.gen(function* () {
        const service = yield* MessageStore

        const error = yield* service.getOne(where).pipe(Effect.flip)

        assertSchemaEquals(MessageNotFoundError, error, new MessageNotFoundError({ id: where.id }))
      }).pipe(Effect.provide(layerChatTest({ messages: { selectOne: () => Effect.succeedNone } }))),
    )
  })
})
