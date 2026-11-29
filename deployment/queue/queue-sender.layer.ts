import * as AWS from '@alchemy.run/aws'
import { Effect, Layer, pipe, Record } from 'effect'

import type { QueueName } from '@app-template/kernel/aws'
import { QueueError, QueueSender } from '@app-template/packages/aws/queue'

import { Queues } from '#deployment/queue/queue.resource'

/**
 * `QueueSender` over an `SQS.SendMessage` binding per queue of the inventory, which grants the
 * process the send; a definition of no queue there is a defect.
 */
export const QueueSenderFromBindings = Layer.effect(
  QueueSender,
  Effect.gen(function* () {
    const queues = yield* Effect.all(Queues)
    const senders = yield* pipe(
      queues,
      Record.map((queue) => AWS.SQS.SendMessage(queue)),
      Effect.all,
    )
    // A definition names its queue by any string; the binding's own send, typed as it is.
    const sendersByName: Record<string, (typeof senders)[QueueName]> = senders

    return yield* QueueSender.make((queue, request) =>
      Record.get(sendersByName, queue).pipe(
        Effect.fromOption,
        Effect.orDie,
        Effect.flatMap((sendMessage) => sendMessage(request)),
        Effect.mapError((cause) => new QueueError({ cause })),
      ),
    )
  }),
).pipe(Layer.provide(AWS.SQS.SendMessageHttp))
