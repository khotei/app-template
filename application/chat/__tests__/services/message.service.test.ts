import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Ref } from 'effect'

import type { MessageEntityWhere } from '@app-template/kernel/data'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { Message, MessageNotFoundError } from '#chat/domain/message.model'
import { MessageService } from '#chat/services/message.service'
import { chat, firstMessage, owner } from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { rowOf } from '#testing/chat/chat-repository.test-fake'

const where = { id: firstMessage.id, chatId: chat.id, userId: owner }

describe('MessageService', () => {
  it.effect('getOne reads a message only under the user its where names', () => {
    const filters = Ref.makeUnsafe<ReadonlyArray<MessageEntityWhere>>([])
    return Effect.gen(function* () {
      const service = yield* MessageService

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
                Effect.andThen(rowOf(Message)(firstMessage)),
              ),
          },
        }),
      ),
    )
  })

  it.effect('getOne of a message the store finds none of is MessageNotFoundError', () =>
    Effect.gen(function* () {
      const service = yield* MessageService

      const error = yield* service.getOne(where).pipe(Effect.flip)

      assertSchemaEquals(MessageNotFoundError, error, new MessageNotFoundError({ id: where.id }))
    }).pipe(Effect.provide(layerChatTest({ messages: { selectOne: () => Effect.succeedNone } }))),
  )
})
