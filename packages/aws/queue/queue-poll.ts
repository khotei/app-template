import { SQSService } from '@effect-aws/client-sqs'

import {
  Array as Arr,
  Cause,
  Effect,
  FiberSet,
  Option,
  pipe,
  Schedule,
  Schema,
  type Scope,
  Semaphore,
} from 'effect'

import { type SqsBatchResponse, SqsEvent } from '#aws/queue/sqs-event'

const decodeEvent = Schema.decodeUnknownEffect(SqsEvent)

/** A message as SQS's receive hands it, as far as the loop reads it. */
interface ReceivedMessage {
  readonly MessageId?: string | undefined
  readonly ReceiptHandle?: string | undefined
  readonly Body?: string | undefined
}

/** An entry of a batch call that SQS refused, as its response names it. */
interface RefusedEntry {
  readonly Id?: string | undefined
  readonly Code?: string | undefined
  readonly Message?: string | undefined
}

/**
 * A batch call's entries for `messages`, each named by its message's index in the batch, which
 * fits the entry id's limit (80 of `[A-Za-z0-9_-]`) whatever the message's id.
 */
const buildBatchEntries = (messages: ReadonlyArray<ReceivedMessage>) =>
  Arr.map(messages, ({ ReceiptHandle }, index) => ({ Id: String(index), ReceiptHandle }))

/**
 * Logs as a warning `message`, once per entry of a batch call's response that SQS refused, under
 * the id of the message the entry names, of `messages`, SQS's code and its reason.
 */
const logRefused = (
  message: string,
  messages: ReadonlyArray<ReceivedMessage>,
  { Failed = [] }: { readonly Failed?: ReadonlyArray<RefusedEntry> | undefined },
) =>
  Effect.forEach(
    Failed,
    ({ Id, Code, Message }) =>
      Effect.logWarning(message).pipe(
        Effect.annotateLogs({
          code: Code,
          queueMessageId: pipe(
            Arr.get(messages, Number(Id)),
            Option.map(({ MessageId }) => MessageId),
            Option.getOrUndefined,
          ),
          reason: Message,
        }),
      ),
    { discard: true },
  )

/** A queue's long poll in a process, as a Lambda's event source hands it batches. */
export class QueuePoll {
  /**
   * The batches a receive loop handles at once, up to 10 messages each: enough that a long reply
   * holds up neither a title nor another user's events in a process, few enough that a full queue
   * opens no more than 100 handlers at once. The loop receives no batch past them, so no message
   * waits unhandled while its visibility runs.
   */
  static readonly batchesInFlight = 10

  /**
   * How long a received batch stays hidden from other receives, in seconds: the loop hides it
   * again every `rehideEvery` while it is handled, so a process stopped mid-batch (a save under
   * `bun --watch`, which waits for no finalizer, or Ctrl-C) gives it back to the queue within this
   * time, not after the queue's own visibility, which a Lambda's minutes-long run needs.
   */
  static readonly visibilitySeconds = 30
  static readonly rehideEvery = '10 seconds'

  /** The receive's wait after a failure: doubling from half a second, at most five seconds. */
  static readonly receiveRetry = Schedule.min([
    Schedule.exponential('500 millis'),
    Schedule.spaced('5 seconds'),
  ])

  /**
   * Runs `consume` on each batch of the queue at `queueUrl`, then deletes the batch's messages but
   * those it reports failed, which it hands back for the queue's own visibility, as a Lambda's
   * event source does; a batch whose delete fails comes back after `visibilitySeconds`, as does a
   * message whose delete SQS refuses. The delete follows once the hide for the queue's visibility
   * has settled, a failed one included, and nothing hides the batch again meanwhile; the messages a
   * failed one was for come back after `visibilitySeconds` too. A failed receive is logged and
   * tried again after `receiveRetry`, a failed delete or such a hide logged, and each message SQS
   * refuses to delete or to hide for the queue's visibility logged with SQS's reason; a refusal to
   * hide a batch again while it is handled is not logged, as the final hide or the batch's
   * redelivery shows it. A refused read of the queue's visibility, or one with no visibility, is a
   * defect. It receives the next batch while earlier ones are handled, up to `batchesInFlight`; its
   * end interrupts those still running.
   */
  static readonly poll = Effect.fnUntraced(function* <R>(
    queueUrl: string,
    consume: (event: SqsEvent) => Effect.Effect<SqsBatchResponse, never, R>,
  ): Effect.fn.Return<void, never, R | SQSService | Scope.Scope> {
    const sqs = yield* SQSService
    const inFlight = yield* Semaphore.make(QueuePoll.batchesInFlight)
    /* SQS's refusal to read the queue, or an answer with no visibility, is a defect: no caller
       settles it, and the process ends. */
    const { Attributes } = yield* sqs
      .getQueueAttributes({ AttributeNames: ['VisibilityTimeout'], QueueUrl: queueUrl })
      .pipe(Effect.orDie)
    const visibility = Option.fromUndefinedOr(Attributes?.VisibilityTimeout)
    if (Option.isNone(visibility)) {
      return yield* Effect.die(`${queueUrl} reported no VisibilityTimeout`)
    }
    const queueVisibility = Number(visibility.value)

    const hide = (Messages: ReadonlyArray<ReceivedMessage>, seconds: number) =>
      sqs.changeMessageVisibilityBatch({
        Entries: pipe(
          Messages,
          buildBatchEntries,
          Arr.map((entry) => ({ ...entry, VisibilityTimeout: seconds })),
        ),
        QueueUrl: queueUrl,
      })

    const handleBatch = Effect.fnUntraced(function* (Messages: ReadonlyArray<ReceivedMessage>) {
      const event = yield* decodeEvent({
        Records: Arr.map(Messages, (message) => ({
          body: message.Body,
          messageId: message.MessageId,
        })),
      }).pipe(Effect.orDie)
      const keepHidden = hide(Messages, QueuePoll.visibilitySeconds).pipe(
        Effect.ignore,
        Effect.delay(QueuePoll.rehideEvery),
        Effect.forever,
      )

      const { batchItemFailures } = yield* consume(event).pipe(Effect.raceFirst(keepHidden))
      const failed = Arr.map(batchItemFailures, ({ itemIdentifier }) => itemIdentifier)
      const isFailed = ({ MessageId }: ReceivedMessage) => Arr.contains(failed, MessageId)
      const retried = Arr.filter(Messages, (message) => isFailed(message))
      const done = Arr.filter(Messages, (message) => !isFailed(message))
      // SQS refuses a batch call of no entries.
      if (Arr.isReadonlyArrayNonEmpty(retried)) {
        yield* hide(retried, queueVisibility).pipe(
          Effect.tap((response) => logRefused('message not hidden', retried, response)),
          Effect.ignore({ log: 'Warn', message: 'messages not hidden' }),
        )
      }
      if (Arr.isReadonlyArrayEmpty(done)) return
      yield* sqs
        .deleteMessageBatch({ Entries: buildBatchEntries(done), QueueUrl: queueUrl })
        .pipe(Effect.tap((response) => logRefused('message not deleted', done, response)))
    })

    const handling = yield* FiberSet.make<void, never>()
    const receive = Effect.gen(function* () {
      yield* inFlight.take(1)
      const { Messages = [] } = yield* sqs
        .receiveMessage({
          MaxNumberOfMessages: 10,
          QueueUrl: queueUrl,
          VisibilityTimeout: QueuePoll.visibilitySeconds,
          WaitTimeSeconds: 1,
        })
        .pipe(
          Effect.tapError((error) => Effect.logWarning('Receiving again', Cause.fail(error))),
          Effect.retry(QueuePoll.receiveRetry),
          // The retry never ends, so no failure is left: the type keeps SQS's, which this drops.
          Effect.orDie,
        )
      if (Arr.isReadonlyArrayEmpty(Messages)) return yield* inFlight.release(1)
      yield* FiberSet.run(
        handling,
        handleBatch(Messages).pipe(
          Effect.ignore({ log: 'Warn', message: 'The queue delivers the batch again' }),
          Effect.ensuring(inFlight.release(1)),
        ),
      )
    })

    return yield* Effect.forever(receive).pipe(Effect.raceFirst(FiberSet.join(handling)))
  }, Effect.scoped)
}
