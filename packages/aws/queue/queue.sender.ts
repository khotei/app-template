import type { Queue } from '@alchemy.run/aws/SQS/Queue'
import { SendMessage } from '@alchemy.run/aws/SQS/SendMessage'
import { SendMessageHttp } from '@alchemy.run/aws/SQS/SendMessageHttp'
import { SQSService } from '@effect-aws/client-sqs'
import { Config, Context, Effect, Layer, Record } from 'effect'

import { QueueError } from '#aws/queue/queue-error'

/**
 * Puts a message's body on a queue by the queue's name, whatever carries it there: every
 * `EventQueue` sends through it, and the host provides it (a Lambda over Alchemy's
 * `SQS.SendMessage`, a process or a test over the SQS client by the queues' URLs, a fake). A send
 * the queue refuses fails with its `QueueError`.
 */
export class QueueSender extends Context.Service<
  QueueSender,
  {
    readonly send: (queue: string, body: string) => Effect.Effect<void, QueueError>
  }
>()('@app-template/packages/aws/queue/QueueSender') {
  /**
   * The sender over the `SQSService` in context, each queue's URL by the queue's name; a send to
   * a name `queueUrls` lacks fails with a `QueueError`.
   */
  static readonly layerSqs = (queueUrls: Record.ReadonlyRecord<string, string>) =>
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

  /** `layerSqs` over the queues' URLs that `queueUrls` reads, each by its queue's name. */
  static readonly layerSqsConfig = (
    queueUrls: Record.ReadonlyRecord<string, Config.Config<string>>,
  ) => Config.all(queueUrls).pipe(Effect.map(QueueSender.layerSqs), Layer.unwrap)

  /**
   * The sender over Alchemy's `SQS.SendMessage`, each queue by its name: `queues` maps a name to
   * the effect that declares its queue. The binding, once per queue as the layer is built, grants
   * the host `sqs:SendMessage` on that queue and reads its URL where the host runs. A send to a
   * name `queues` lacks fails with a `QueueError`: nothing ties the names an app sends to the
   * record at compile time.
   */
  static readonly layerSqsBinding = <R>(
    queues: Record.ReadonlyRecord<string, Effect.Effect<Queue, never, R>>,
  ) =>
    Layer.effect(
      QueueSender,
      Effect.gen(function* () {
        const sendMessages = yield* Effect.all(Record.map(queues, (queue) => SendMessage(queue)))

        const send = (queue: string, MessageBody: string) =>
          Record.get(sendMessages, queue).pipe(
            Effect.fromOption(() => `no queue bound under the name ${queue}`),
            Effect.flatMap((sendMessage) => sendMessage({ MessageBody })),
            Effect.asVoid,
            Effect.mapError((cause) => new QueueError({ cause })),
          )
        return { send }
      }),
    ).pipe(Layer.provide(SendMessageHttp))
}
