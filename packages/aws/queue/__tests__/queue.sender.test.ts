import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Ref, Schema } from 'effect'

import { QueueSender, type QueueSendRequest } from '#aws/queue/queue.sender'

const pingQueue = {
  name: 'pings',
  schema: Schema.Struct({ ping: Schema.String, count: Schema.NumberFromString }),
}

describe('QueueSender.make', () => {
  it.effect("hands its transport the definition's queue and the encoded body alone", () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<ReadonlyArray<readonly [string, QueueSendRequest]>>([])
      const sender = yield* QueueSender.make((queue, request) =>
        Ref.update(sent, Arr.append([queue, request] as const)),
      )

      yield* sender.send(pingQueue, { ping: 'ok', count: 2 }).pipe(Effect.withSpan('caller'))

      assert.deepStrictEqual(yield* Ref.get(sent), [
        ['pings', { MessageBody: '{"ping":"ok","count":"2"}' }],
      ])
    }),
  )
})
