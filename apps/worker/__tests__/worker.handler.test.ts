import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Option } from 'effect'

import { chatId, firstMessage, layerChatTest, owner } from '@app-template/application/chat/testing'
import type { MessageEntityWhere, RunEntitySelectWhere } from '@app-template/kernel/data'
import { recordLogs } from '@app-template/packages/testing'

import { WorkerHandlers } from '#worker/worker.handler'

const buildRecord = (body: unknown) => ({ messageId: 'a', body: JSON.stringify(body) })

describe('WorkerHandlers.queues', () => {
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
        const record = buildRecord({ chatId, userId: owner, messageId: firstMessage.id })

        yield* WorkerHandlers.queues[queue].consume({ Records: [record] })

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
