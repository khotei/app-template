import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Option } from 'effect'

import { chatId, firstMessage, layerChatTest, owner } from '@app-template/application/chat/testing'
import {
  LlmUsageRepository,
  type MessageEntityWhere,
  type RunEntitySelectWhere,
} from '@app-template/kernel/data'
import { recordLogs } from '@app-template/packages/testing'

import { AppQueueHandlers } from '#worker/queues/app-queues-handlers'

const buildRecord = (body: unknown) => ({ messageId: 'a', body: JSON.stringify(body) })

describe('AppQueueHandlers', () => {
  it.effect.each([
    {
      tag: 'ChatInitialized',
      store: 'messages',
      where: { id: firstMessage.id, chatId, userId: owner },
    },
    {
      tag: 'UserMessageCreated',
      store: 'runs',
      where: { userMessageId: firstMessage.id, chatId, userId: owner },
    },
    {
      tag: 'MessageRetried',
      store: 'runs',
      where: { userMessageId: firstMessage.id, chatId, userId: owner },
    },
  ])(
    "runs a batch of $tag by its queue's handler alone, which reads $store first",
    ({ tag, store, where }) => {
      const reads: Array<readonly [string, MessageEntityWhere | RunEntitySelectWhere]> = []
      const { logs, layer: logger } = recordLogs()
      // Only the first read of each handler returns, empty: any other store call dies, which the
      // worker logs; the usages' repository, which the chain's meter reaches, is never called.
      const services = layerChatTest({
        messages: {
          selectOne: (read) =>
            Effect.sync(() => {
              reads.push(['messages', read])
            }).pipe(Effect.as(Option.none())),
        },
        runs: {
          selectOne: (read) =>
            Effect.sync(() => {
              reads.push(['runs', read])
            }).pipe(Effect.as(Option.none())),
        },
      }).pipe(Layer.merge(Layer.mock(LlmUsageRepository, {})))
      return Effect.gen(function* () {
        const record = buildRecord({ _tag: tag, chatId, userId: owner, messageId: firstMessage.id })

        // Every queue's handler gets the batch: only its own queue's decodes it and runs.
        yield* Effect.forEach(
          AppQueueHandlers.provide(services).map((handled) => handled),
          (handled) =>
            Effect.gen(function* () {
              const context = yield* Layer.build(handled.services)
              const consume = handled.buildConsume(context)
              yield* consume({ Records: [record] })
            }),
          { discard: true },
        )

        assert.deepStrictEqual(
          Arr.map(reads, ([read]) => read),
          [store],
        )
        assert.deepInclude(reads[0]?.[1], where)
        assert.isFalse(Arr.some(logs, ([, message]) => message === 'queue message failed'))
      }).pipe(Effect.provide(logger))
    },
  )
})
