import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Option } from 'effect'

import {
  ChatInitializedQueue,
  MessageRetriedQueue,
  UserMessageCreatedQueue,
} from '@app-template/application/chat'
import { chatId, firstMessage, layerChatTest, owner } from '@app-template/application/chat/testing'
import type { MessageEntityWhere, RunEntitySelectWhere } from '@app-template/kernel/data'
import { readListener } from '@app-template/packages/aws/queue/testing'
import { recordLogs } from '@app-template/packages/testing'

import { ChatQueueHandlers } from '#worker/queues/chat/chat-queue.handlers'

const buildRecord = (body: unknown) => ({ messageId: 'a', body: JSON.stringify(body) })

describe('ChatQueueHandlers', () => {
  it.effect.each([
    {
      tag: 'ChatInitialized',
      queue: ChatInitializedQueue,
      store: 'messages',
      where: { id: firstMessage.id, chatId, userId: owner },
    },
    {
      tag: 'UserMessageCreated',
      queue: UserMessageCreatedQueue,
      store: 'runs',
      where: { userMessageId: firstMessage.id, chatId, userId: owner },
    },
    {
      tag: 'MessageRetried',
      queue: MessageRetriedQueue,
      store: 'runs',
      where: { userMessageId: firstMessage.id, chatId, userId: owner },
    },
  ])(
    'runs a batch of $tag on the listener of its queue, which reads $store first',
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

        const consume = yield* readListener(queue)

        yield* consume({ Records: [record] })

        assert.deepStrictEqual(
          Arr.map(reads, ([read]) => read),
          [store],
        )
        assert.deepInclude(reads[0]?.[1], where)
        assert.isFalse(Arr.some(logs, ([, message]) => message === 'queue message failed'))
      }).pipe(Effect.provide([ChatQueueHandlers.pipe(Layer.provide(services)), logger]))
    },
  )
})
