import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, ConfigProvider, Effect, Layer, Option } from 'effect'

import { ChatAssistant } from '@app-template/application/chat'
import { chatId, firstMessage, owner } from '@app-template/application/chat/testing'
import {
  ChatRepository,
  type MessageEntityWhere,
  MessageRepository,
  type RunEntitySelectWhere,
  RunRepository,
} from '@app-template/kernel/data'
import { TransactionTest } from '@app-template/packages/db/testing'
import { recordLogs } from '@app-template/packages/testing'

import { queueWorkers, WorkerServices } from '#worker/layer'

const buildRecord = (body: unknown) => ({ messageId: 'a', body: JSON.stringify(body) })

describe('queueWorkers', () => {
  it.effect.each([
    {
      queue: 'chatInitialized' as const,
      store: 'messages',
      where: { id: firstMessage.id, chatId, userId: owner },
    },
    {
      queue: 'userMessageCreated' as const,
      store: 'runs',
      where: { userMessageId: firstMessage.id, chatId, userId: owner },
    },
    {
      queue: 'messageRetried' as const,
      store: 'runs',
      where: { userMessageId: firstMessage.id, chatId, userId: owner },
    },
  ])(
    'runs a batch of $queue on its handler, which reads $store first by the event',
    ({ queue, store, where }) => {
      const reads: Array<readonly [string, MessageEntityWhere | RunEntitySelectWhere]> = []
      const { logs, layer: logger } = recordLogs()
      // Only the first read of each handler returns, empty: any other store call dies, which the
      // worker logs.
      const stores = Layer.mergeAll(
        Layer.mock(MessageRepository, {
          selectOne: (read) =>
            Effect.sync(() => {
              reads.push(['messages', read])
            }).pipe(Effect.as(Option.none())),
        }),
        Layer.mock(RunRepository, {
          selectOne: (read) =>
            Effect.sync(() => {
              reads.push(['runs', read])
            }).pipe(Effect.as(Option.none())),
        }),
        Layer.mock(ChatRepository, {}),
        Layer.mock(ChatAssistant, {}),
        TransactionTest,
        ConfigProvider.layer(
          ConfigProvider.fromUnknown({ LLM_CHAT_CONTEXT_TOKENS_LIMIT: 1_000_000 }),
        ),
      )
      const services = WorkerServices.pipe(Layer.provide(stores))
      return Effect.gen(function* () {
        const record = buildRecord({ chatId, userId: owner, messageId: firstMessage.id })

        yield* queueWorkers[queue].consume({ Records: [record] })

        assert.deepStrictEqual(
          Arr.map(reads, ([read]) => read),
          [store],
        )
        assert.deepInclude(reads[0]?.[1], where)
        assert.isFalse(Arr.some(logs, ([, message]) => message === 'queue message failed'))
      }).pipe(Effect.provide([services, logger]))
    },
  )
})
