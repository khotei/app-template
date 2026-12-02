import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, Effect, Schema } from 'effect'

import { SqsEvent } from '#aws/queue/queue-worker'

const decodeEvent = Schema.decodeUnknownEffect(SqsEvent)

/**
 * A queue's receive loop, for a process no event source invokes: it hands a `QueueWorker`'s
 * `consume` each batch as a Lambda's event source does, by long polls of 1 s.
 */
export class QueueReceiver {
  /**
   * Runs `consume` on each batch of the queue at `queueUrl`, then deletes the batch's messages, as
   * `consume` acknowledges every record it ran, until a receive or delete fails.
   */
  static readonly poll = Effect.fnUntraced(
    function* <R>(queueUrl: string, consume: (event: SqsEvent) => Effect.Effect<void, never, R>) {
      const sqs = yield* SQSService

      const { Messages = [] } = yield* sqs.receiveMessage({
        QueueUrl: queueUrl,
        MaxNumberOfMessages: 10,
        WaitTimeSeconds: 1,
      })
      if (Arr.isReadonlyArrayEmpty(Messages)) return
      const event = yield* decodeEvent({
        Records: Arr.map(Messages, (message) => ({
          messageId: message.MessageId,
          body: message.Body,
        })),
      }).pipe(Effect.orDie)

      yield* consume(event)
      yield* sqs.deleteMessageBatch({
        QueueUrl: queueUrl,
        Entries: Arr.map(Messages, (message) => ({
          Id: message.MessageId,
          ReceiptHandle: message.ReceiptHandle,
        })),
      })
    },
    (receive) => Effect.forever(receive),
  )
}
