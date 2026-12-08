import type { Queue } from '@alchemy.run/aws/SQS/Queue'
import { consumeQueueMessages } from '@alchemy.run/aws/SQS/QueueEventSource'
import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, Effect, FiberSet, Predicate, Schedule, Schema, Semaphore } from 'effect'

import { type SqsBatchResponse, SqsEvent } from '#aws/queue/queue.consumer'

const decodeEvent = Schema.decodeUnknownEffect(SqsEvent)

/** A message as SQS's receive hands it, as far as the loop reads it. */
interface ReceivedMessage {
  readonly MessageId?: string | undefined
  readonly ReceiptHandle?: string | undefined
  readonly Body?: string | undefined
}

/**
 * The batches a receive loop handles at once, up to 10 messages each: enough that a long reply
 * holds up neither a title nor another user's events in a process, few enough that a full queue
 * opens no more than 100 handlers at once. The loop receives no batch past them, so no message
 * waits unhandled while its visibility runs.
 */
const batchesInFlight = 10

/**
 * How long a received batch stays hidden from other receives, in seconds: the loop hides it again
 * every `rehideEvery` while it is handled, so a process stopped mid-batch (a save under
 * `bun --watch`, which waits for no finalizer, or Ctrl-C) gives it back to the queue within this
 * time, not after the queue's own visibility, which a Lambda's minutes-long run needs.
 */
const visibilitySeconds = 30
const rehideEvery = '10 seconds'

/** The receive's wait after a failure: doubling from half a second, at most five seconds. */
const receiveRetry = Schedule.min([
  Schedule.exponential('500 millis'),
  Schedule.spaced('5 seconds'),
])

/**
 * A queue's receive, which hands a `QueueConsumer`'s `consume` each batch: a Lambda's by its event
 * source, a process's, which no event source invokes, by a loop of long polls of 1 s.
 */
export class QueueReceiver {
  /**
   * Runs `consume` on each batch of up to `batchSize` messages that the event source of the queue
   * `queue` declares delivers, which its host provides (a Lambda's `Lambda.QueueEventSource`): the
   * binding maps the queue to the host and grants its receive, and the queue deletes a batch's
   * messages but those `consume` reports failed.
   */
  static readonly subscribe = <R, RQueue>(
    queue: Effect.Effect<Queue, never, RQueue>,
    consume: (event: SqsEvent) => Effect.Effect<SqsBatchResponse, never, R>,
    { batchSize }: { readonly batchSize: number },
  ) => consumeQueueMessages(queue, { batchSize }, consume)

  /**
   * Runs `consume` on each batch of the queue at `queueUrl`, then deletes the batch's messages but
   * those it reports failed, which it hands back for the queue's own visibility, as a Lambda's
   * event source does; a batch whose delete fails comes back after `visibilitySeconds`. A failed
   * receive is logged and tried again after `receiveRetry`, a failed delete logged. It receives the
   * next batch while earlier ones are handled, up to `batchesInFlight`; its end interrupts those
   * still running.
   */
  static readonly poll = Effect.fnUntraced(function* <R>(
    queueUrl: string,
    consume: (event: SqsEvent) => Effect.Effect<SqsBatchResponse, never, R>,
  ) {
    const sqs = yield* SQSService
    const inFlight = yield* Semaphore.make(batchesInFlight)
    const { Attributes } = yield* sqs.getQueueAttributes({
      QueueUrl: queueUrl,
      AttributeNames: ['VisibilityTimeout'],
    })
    const queueVisibility = Number(Attributes?.VisibilityTimeout ?? 0)

    const hide = (Messages: ReadonlyArray<ReceivedMessage>, seconds: number) =>
      sqs.changeMessageVisibilityBatch({
        QueueUrl: queueUrl,
        Entries: Arr.map(Messages, (message) => ({
          Id: message.MessageId,
          ReceiptHandle: message.ReceiptHandle,
          VisibilityTimeout: seconds,
        })),
      })

    const handleBatch = Effect.fnUntraced(function* (Messages: ReadonlyArray<ReceivedMessage>) {
      const event = yield* decodeEvent({
        Records: Arr.map(Messages, (message) => ({
          messageId: message.MessageId,
          body: message.Body,
        })),
      }).pipe(Effect.orDie)
      const keepHidden = hide(Messages, visibilitySeconds).pipe(
        Effect.ignore,
        Effect.delay(rehideEvery),
        Effect.forever,
      )

      const { batchItemFailures } = yield* consume(event).pipe(Effect.raceFirst(keepHidden))
      const failed = Arr.map(batchItemFailures, ({ itemIdentifier }) => itemIdentifier)
      const isFailed = ({ MessageId }: ReceivedMessage) => Arr.contains(failed, MessageId)
      const retried = Arr.filter(Messages, isFailed)
      const done = Arr.filter(Messages, Predicate.not(isFailed))
      // SQS refuses a batch call of no entries.
      if (Arr.isReadonlyArrayNonEmpty(retried)) yield* hide(retried, queueVisibility)
      if (Arr.isReadonlyArrayEmpty(done)) return
      yield* sqs.deleteMessageBatch({
        QueueUrl: queueUrl,
        Entries: Arr.map(done, (message) => ({
          Id: message.MessageId,
          ReceiptHandle: message.ReceiptHandle,
        })),
      })
    })

    const handling = yield* FiberSet.make<void>()
    const receive = Effect.gen(function* () {
      yield* inFlight.take(1)
      const { Messages = [] } = yield* sqs
        .receiveMessage({
          QueueUrl: queueUrl,
          MaxNumberOfMessages: 10,
          WaitTimeSeconds: 1,
          VisibilityTimeout: visibilitySeconds,
        })
        .pipe(
          Effect.tapError((error) => Effect.logWarning('Receiving again', error)),
          Effect.retry(receiveRetry),
        )
      if (Arr.isReadonlyArrayEmpty(Messages)) return yield* inFlight.release(1)
      yield* FiberSet.run(
        handling,
        handleBatch(Messages).pipe(
          Effect.tapError((error) =>
            Effect.logWarning('The queue delivers the batch again', error),
          ),
          Effect.ignore,
          Effect.ensuring(inFlight.release(1)),
        ),
      )
    })

    return yield* Effect.forever(receive).pipe(Effect.raceFirst(FiberSet.join(handling)))
  }, Effect.scoped)
}
