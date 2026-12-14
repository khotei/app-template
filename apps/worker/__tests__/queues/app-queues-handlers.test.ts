import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer } from 'effect'

import { ReplyChatService, TitleChatService } from '@app-template/application/chat'
import { chatId, firstMessage, owner } from '@app-template/application/chat/testing'
import { recordLogs } from '@app-template/packages/testing'

import { AppQueueRoutes } from '#worker/queues/app-queues-handlers'

const buildRecord = (body: unknown) => ({ messageId: 'a', body: JSON.stringify(body) })

describe('AppQueueRoutes', () => {
  it.effect.each([
    {
      tag: 'ChatInitialized',
      service: 'title',
      where: { id: firstMessage.id, chatId, userId: owner },
    },
    {
      tag: 'UserMessageCreated',
      service: 'reply',
      where: { userMessageId: firstMessage.id, chatId, userId: owner },
    },
    {
      tag: 'MessageRetried',
      service: 'reply',
      where: { userMessageId: firstMessage.id, chatId, userId: owner },
    },
  ])(
    "runs a batch of $tag by its queue's handler alone, which asks the $service service",
    ({ tag, service, where }) => {
      const calls: Array<readonly [string, unknown]> = []
      const { logs, layer: logger } = recordLogs()
      const services = Layer.mergeAll(
        Layer.mock(ReplyChatService, {
          reply: (asked) => Effect.sync(() => void calls.push(['reply', asked])),
        }),
        Layer.mock(TitleChatService, {
          title: (asked) => Effect.sync(() => void calls.push(['title', asked])),
        }),
      )
      return Effect.gen(function* () {
        const record = buildRecord({ _tag: tag, chatId, userId: owner, messageId: firstMessage.id })

        // Every queue's handler gets the batch: only its own queue's decodes it and runs.
        yield* Effect.forEach(
          AppQueueRoutes.provide(services).map((handled) => handled),
          (handled) =>
            Effect.gen(function* () {
              const context = yield* Layer.build(handled.services)
              const consume = handled.buildConsume(context)
              yield* consume({ Records: [record] })
            }),
          { discard: true },
        )

        assert.deepStrictEqual(calls, [[service, where]])
        assert.isFalse(Arr.some(logs, ([, message]) => message === 'queue message failed'))
      }).pipe(Effect.provide(logger))
    },
  )
})
