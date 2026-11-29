import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Ref, Schema } from 'effect'

import { QueueSender, type QueueSendRequest } from '#aws/queue/queue.sender'

const pingQueue = {
  name: 'pings',
  schema: Schema.Struct({ ping: Schema.String, count: Schema.NumberFromString }),
}

describe('QueueSender.make', () => {
  it.effect("hands its transport the definition's queue, the encoded body and the trace", () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<ReadonlyArray<readonly [string, QueueSendRequest]>>([])
      const sender = yield* QueueSender.make((queue, request) =>
        Ref.update(sent, Arr.append([queue, request] as const)),
      )

      const traceId = yield* sender.send(pingQueue, { ping: 'ok', count: 2 }).pipe(
        Effect.andThen(Effect.currentSpan),
        Effect.map((span) => span.traceId),
        Effect.withSpan('caller'),
      )

      const sends = yield* Ref.get(sent)
      assert.deepStrictEqual(
        Arr.map(sends, ([queue, { MessageBody, MessageAttributes }]) => [
          queue,
          MessageBody,
          MessageAttributes.traceparent.DataType,
        ]),
        [['pings', '{"ping":"ok","count":"2"}', 'String']],
      )
      assert.match(
        sends[0]?.[1].MessageAttributes.traceparent.StringValue ?? '',
        new RegExp(`^00-${traceId}-[0-9a-f]{16}-01$`),
      )
    }),
  )
})
