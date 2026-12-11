import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Option, pipe } from 'effect'

import { chatId, firstMessage, layerChatTest, owner } from '@app-template/application/chat/testing'
import type { MessageEntityWhere, RunEntitySelectWhere } from '@app-template/kernel/data'
import { recordLogs } from '@app-template/packages/testing'

import { AppQueueConsumers } from '#worker/queues/queue-consumers'

const buildRecord = (body: unknown) => ({ messageId: 'a', body: JSON.stringify(body) })

describe('AppQueueConsumers', () => {
  it.effect.each([
    {
      tag: 'ChatInitialized',
      queue: 'chat-initialized',
      store: 'messages',
      where: { id: firstMessage.id, chatId, userId: owner },
    },
    {
      tag: 'UserMessageCreated',
      queue: 'user-message-created',
      store: 'runs',
      where: { userMessageId: firstMessage.id, chatId, userId: owner },
    },
    {
      tag: 'MessageRetried',
      queue: 'message-retried',
      store: 'runs',
      where: { userMessageId: firstMessage.id, chatId, userId: owner },
    },
  ])(
    'runs a batch of $tag on the handler of its queue, $queue, which reads $store first',
    ({ tag, queue, store, where }) => {
      const reads: Array<readonly [string, MessageEntityWhere | RunEntitySelectWhere]> = []
      const { logs, layer: logger } = recordLogs()
      // Only the first read of each handler returns, empty: any other store call dies, which the
      // worker logs.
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
      })
      return Effect.gen(function* () {
        const record = buildRecord({ _tag: tag, chatId, userId: owner, messageId: firstMessage.id })

        const consumer = yield* pipe(AppQueueConsumers.get(queue), Effect.fromNullishOr)

        yield* consumer.consume({ Records: [record] })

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
