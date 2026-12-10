import type { Queue as SqsQueue } from '@alchemy.run/aws/SQS/Queue'
import { consumeQueueMessages } from '@alchemy.run/aws/SQS/QueueEventSource'
import { SendMessage } from '@alchemy.run/aws/SQS/SendMessage'
import { SendMessageHttp } from '@alchemy.run/aws/SQS/SendMessageHttp'
import { SQSService } from '@effect-aws/client-sqs'
import {
  Array as Arr,
  type Config,
  Context,
  Effect,
  FiberSet,
  Layer,
  Option,
  Predicate,
  pipe,
  Record,
  Schedule,
  Schema,
  Semaphore,
} from 'effect'

import { QueueError } from '#aws/queue/queue-error'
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
const logRefused =
  (message: string, messages: ReadonlyArray<ReceivedMessage>) =>
  ({ Failed = [] }: { readonly Failed?: ReadonlyArray<RefusedEntry> | undefined }) =>
    Effect.forEach(
      Failed,
      ({ Id, Code, Message }) =>
        Effect.logWarning(message).pipe(
          Effect.annotateLogs({
            queueMessageId: pipe(
              Arr.get(messages, Number(Id)),
              Option.map(({ MessageId }) => MessageId),
              Option.getOrUndefined,
            ),
            code: Code,
            reason: Message,
          }),
        ),
      { discard: true },
    )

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
 * The queue at the level of raw bodies, by its name, its two sides in order. Its send side is the
 * service's `send`, which the host provides (`layerFromUrls`, `layerFromConfig`: a process or a
 * test over the SQS client by the queues' URLs; `layerFromBinding`: a Lambda over Alchemy's
 * `SQS.SendMessage`; a fake); a send the queue refuses fails with its `QueueError`. Its receive
 * side hands `consume` each batch: a process's, which no event source invokes, by a loop of long
 * polls of 1 s (`poll`), a Lambda's by its event source (`subscribe`). `MessageQueue` holds the
 * same two sides for typed messages, over this one.
 */
export class Queue extends Context.Service<
  Queue,
  {
    readonly send: (queue: string, body: string) => Effect.Effect<void, QueueError>
  }
>()('@app-template/packages/aws/queue/Queue') {
  /**
   * The sender over the `SQSService` in context, each queue's URL by the queue's name; a send to
   * a name `queueUrls` lacks fails with a `QueueError`.
   */
  static readonly layerFromUrls = (queueUrls: Record.ReadonlyRecord<string, string>) =>
    Layer.effect(
      Queue,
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

  /** `layerFromUrls` over the record of queues' URLs that `queueUrls` reads, by queue name. */
  static readonly layerFromConfig = (
    queueUrls: Config.Config<Record.ReadonlyRecord<string, string>>,
  ) => queueUrls.pipe(Effect.map(Queue.layerFromUrls), Layer.unwrap)

  /**
   * The sender over Alchemy's `SQS.SendMessage`, each queue by its name: `queues` maps a name to
   * the effect that declares its queue. The binding, once per queue as the layer is built, grants
   * the host `sqs:SendMessage` on that queue and reads its URL where the host runs. A send to a
   * name `queues` lacks fails with a `QueueError`: nothing ties the names an app sends to the
   * record at compile time.
   */
  static readonly layerFromBinding = <R>(
    queues: Record.ReadonlyRecord<string, Effect.Effect<SqsQueue, never, R>>,
  ) =>
    Layer.effect(
      Queue,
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

  /**
   * The SQS client a process sends and polls over, which reads its address, region and
   * credentials from the environment. It provides `SQSService`, not a `Queue`: it sits here so
   * floci's workaround lives once, beside the queue's code that reads the client.
   *
   * WORKAROUND(no issue): floci's queue URLs are https and its endpoint http, so the client sends
   * to the endpoint, not the URL's host; it goes when floci's URLs name its endpoint.
   */
  static readonly layerClient = SQSService.layer({ useQueueUrlAsEndpoint: false })

  /**
   * Runs `consume` on each batch of the queue at `queueUrl`, then deletes the batch's messages but
   * those it reports failed, which it hands back for the queue's own visibility, as a Lambda's
   * event source does; a batch whose delete fails comes back after `visibilitySeconds`, as does a
   * message whose delete SQS refuses. A failed receive is logged and tried again after
   * `receiveRetry`, a failed delete logged, and each message SQS refuses to delete or to hide for
   * the queue's visibility logged with SQS's reason; a refusal to hide a batch again while it is
   * handled is not logged, as the final hide or the batch's redelivery shows it. It receives the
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
        Entries: pipe(
          Messages,
          buildBatchEntries,
          Arr.map((entry) => ({ ...entry, VisibilityTimeout: seconds })),
        ),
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
      if (Arr.isReadonlyArrayNonEmpty(retried)) {
        yield* hide(retried, queueVisibility).pipe(
          Effect.tap(logRefused('message not hidden', retried)),
        )
      }
      if (Arr.isReadonlyArrayEmpty(done)) return
      yield* sqs
        .deleteMessageBatch({ QueueUrl: queueUrl, Entries: buildBatchEntries(done) })
        .pipe(Effect.tap(logRefused('message not deleted', done)))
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

  /**
   * Runs `consume` on each batch of up to `batchSize` messages that the event source of the queue
   * `queue` declares delivers, which its host provides (a Lambda's `Lambda.QueueEventSource`): the
   * binding maps the queue to the host and grants its receive, and the queue deletes a batch's
   * messages but those `consume` reports failed.
   */
  static readonly subscribe = <R, RQueue>(
    queue: Effect.Effect<SqsQueue, never, RQueue>,
    consume: (event: SqsEvent) => Effect.Effect<SqsBatchResponse, never, R>,
    { batchSize }: { readonly batchSize: number },
  ) => consumeQueueMessages(queue, { batchSize }, consume)
}
