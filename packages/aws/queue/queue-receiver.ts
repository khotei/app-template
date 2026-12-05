import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, Effect, Schema } from 'effect'

import { QueueUrl } from '#aws/queue/queue-url'
import { type QueueWorker, type SqsBatchResponse, SqsEvent } from '#aws/queue/queue-worker'

const decodeEvent = Schema.decodeUnknownEffect(SqsEvent)

/**
 * A queue's receive loop, for a process no event source invokes: it hands a `QueueWorker`'s
 * `consume` each batch as a Lambda's event source does, by long polls of 1 s.
 */
export class QueueReceiver {
  /**
   * Runs `consume` on each batch of the queue at `queueUrl`, then deletes the batch's messages but
   * those it reports failed, which the queue delivers again after their visibility, until a
   * receive or delete fails.
   */
  static readonly poll = Effect.fnUntraced(
    function* <R>(
      queueUrl: string,
      consume: (event: SqsEvent) => Effect.Effect<SqsBatchResponse, never, R>,
    ) {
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

      const { batchItemFailures } = yield* consume(event)
      const failed = Arr.map(batchItemFailures, ({ itemIdentifier }) => itemIdentifier)
      const done = Arr.filter(Messages, ({ MessageId }) => !Arr.contains(failed, MessageId))
      // SQS refuses a delete of no entries.
      if (Arr.isReadonlyArrayEmpty(done)) return
      yield* sqs.deleteMessageBatch({
        QueueUrl: queueUrl,
        Entries: Arr.map(done, (message) => ({
          Id: message.MessageId,
          ReceiptHandle: message.ReceiptHandle,
        })),
      })
    },
    (receive) => Effect.forever(receive),
  )

  /**
   * The `poll` of `worker` on its queue at the URL its setting holds (`QueueUrl.buildConfig`),
   * which a process the stack runs outside its Lambdas is given. The URL is read at once and the
   * poll returned unrun, so a caller that forks the poll fails on a missing setting first, not in
   * the fork.
   */
  static readonly pollQueueOf = <Name extends string, R>(worker: QueueWorker<Name, R>) =>
    QueueUrl.buildConfig(worker.queue).pipe(
      Effect.map((url) => QueueReceiver.poll(url, (event) => worker.consume(event))),
    )
}
