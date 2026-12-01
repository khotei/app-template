import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Ref, Schema } from 'effect'

import { QueueSender, type QueueSendRequest } from '#aws/queue/queue.sender'

const pingQueue = {
  name: 'pings',
  schema: Schema.Struct({ ping: Schema.String, count: Schema.NumberFromString }),
}

describe('QueueSender.make', () => {
  it.effect("sends each message encoded by its definition's schema, through its transport", () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<ReadonlyArray<QueueSendRequest>>([])
      const sender = QueueSender.make(pingQueue, (request) => Ref.update(sent, Arr.append(request)))

      yield* sender.send({ ping: 'ok', count: 2 })

      assert.deepStrictEqual(yield* Ref.get(sent), [{ MessageBody: '{"ping":"ok","count":"2"}' }])
    }),
  )
})
