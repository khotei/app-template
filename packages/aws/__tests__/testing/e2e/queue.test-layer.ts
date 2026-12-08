import { SQSService } from '@effect-aws/client-sqs'
import { Effect, Layer, Record } from 'effect'

import { QueueSender } from '#aws/queue/queue.sender'
import { QueueError } from '#aws/queue/queue-error'

/**
 * The `QueueSender` to a test's own queues, each URL by the queue's name, over the `SQSService` in
 * context; a send to a queue it does not hold fails with a `QueueError`.
 */
export const layerQueueSenderTest = (queueUrls: Record.ReadonlyRecord<string, string>) =>
  Layer.effect(
    QueueSender,
    Effect.gen(function* () {
      const sqs = yield* SQSService
      const send = (queue: string, MessageBody: string) =>
        Record.get(queueUrls, queue).pipe(
          Effect.fromOption,
          Effect.flatMap((QueueUrl) => sqs.sendMessage({ QueueUrl, MessageBody })),
          Effect.asVoid,
          Effect.mapError((cause) => new QueueError({ cause })),
        )
      return { send }
    }),
  )
