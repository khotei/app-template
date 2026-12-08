import * as SQS from '@alchemy.run/aws/SQS'
import { Effect, Layer, Record } from 'effect'

import { QueueError, QueueSender } from '@app-template/packages/aws/queue'

/**
 * The `QueueSender` over Alchemy's `SQS.SendMessage`, each queue by its name: `queues` maps a name
 * to the effect that declares its queue. The binding, once per queue as the layer is built, grants
 * the host `sqs:SendMessage` on that queue and reads its URL where the host runs. A send to a name
 * `queues` lacks fails with a `QueueError`: nothing ties the names an app sends to the record at
 * compile time.
 */
export const layerQueueSender = <R>(
  queues: Record.ReadonlyRecord<string, Effect.Effect<SQS.Queue, never, R>>,
) =>
  Layer.effect(
    QueueSender,
    Effect.gen(function* () {
      const sendMessages = yield* Effect.all(Record.map(queues, (queue) => SQS.SendMessage(queue)))

      const send = (queue: string, MessageBody: string) =>
        Record.get(sendMessages, queue).pipe(
          Effect.fromOption(() => `no queue bound under the name ${queue}`),
          Effect.flatMap((sendMessage) => sendMessage({ MessageBody })),
          Effect.asVoid,
          Effect.mapError((cause) => new QueueError({ cause })),
        )
      return { send }
    }),
  ).pipe(Layer.provide(SQS.SendMessageHttp))
