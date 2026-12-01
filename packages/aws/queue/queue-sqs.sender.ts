import { SQSService } from '@effect-aws/client-sqs'
import { type Context, Effect, Layer } from 'effect'

import { QueueClient } from '#aws/queue/queue.client'
import { QueueSender, type QueueSenderKey } from '#aws/queue/queue.sender'
import { QueueError } from '#aws/queue/queue-error'

/**
 * A module's queue sender over SQS, by the queue's URL. Apart from `QueueSender`, so a bundle that
 * sends through a binding carries no AWS SDK, which a Lambda runtime may lack.
 */
export class SqsQueueSender {
  /** `key`'s service over SQS, to the queue named `queue`, by its URL. */
  static readonly layer = <Key extends QueueSenderKey>(
    key: Key & Context.Key<unknown, QueueSender<never>>,
    queue: string,
  ): Layer.Layer<Context.Service.Identifier<Key>, never, SQSService> =>
    Layer.effect(
      key,
      Effect.gen(function* () {
        const sqs = yield* SQSService
        const client = yield* QueueClient

        return QueueSender.make(key.queue, (request) =>
          client
            .getUrl(queue)
            .pipe(
              Effect.flatMap((QueueUrl) =>
                sqs
                  .sendMessage({ QueueUrl, ...request })
                  .pipe(Effect.mapError((cause) => new QueueError({ cause }))),
              ),
            ),
        )
      }),
    ).pipe(Layer.provide(QueueClient.layer))
}
