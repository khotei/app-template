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

import { WorkerHandlers } from '#worker/layer'

const buildRecord = (queue: string, body: unknown) => ({
  messageId: 'a',
  body: JSON.stringify(body),
  eventSourceARN: `arn:aws:sqs:us-east-1:000000000000:${queue}`,
  messageAttributes: {},
})

describe('WorkerHandlers', () => {
  it.effect.each([
    {
      queue: 'chat-initialized' as const,
      store: 'messages',
      where: { id: firstMessage.id, chatId, userId: owner },
    },
    {
      queue: 'user-message-created' as const,
      store: 'runs',
      where: { userMessageId: firstMessage.id, chatId, userId: owner },
    },
    {
      queue: 'message-retried' as const,
      store: 'runs',
      where: { userMessageId: firstMessage.id, chatId, userId: owner },
    },
  ])(
    'runs a batch of $queue on its handler, which reads $store first by the event',
    ({ queue, store, where }) => {
      const reads: Array<readonly [string, MessageEntityWhere | RunEntitySelectWhere]> = []
      const { logs, layer: logger } = recordLogs()
      // Only the first read of each handler returns, empty: any other store call dies, which the
      // consumer logs.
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
        logger,
      )
      const handlersLayer = WorkerHandlers.layer.pipe(Layer.provide(stores))
      return Effect.gen(function* () {
        const handlers = yield* WorkerHandlers
        const record = buildRecord(queue, { chatId, userId: owner, messageId: firstMessage.id })

        const response = yield* handlers[queue]({ Records: [record] })

        assert.deepStrictEqual(response, { batchItemFailures: [] })
        assert.deepStrictEqual(
          Arr.map(reads, ([read]) => read),
          [store],
        )
        assert.deepInclude(reads[0]?.[1], where)
        assert.isFalse(Arr.some(logs, ([, message]) => message === 'queue message failed'))
      }).pipe(Effect.provide(handlersLayer))
    },
  )
})
