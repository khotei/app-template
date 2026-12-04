import { Cause, Effect, Record, Schema } from 'effect'

import { type QueueDefinition, QueueMessage } from '#aws/queue/queue-definition'

const SqsRecord = Schema.Struct({ messageId: Schema.String, body: Schema.String })

type SqsRecord = typeof SqsRecord.Type

/** The event an SQS event source mapping invokes a function with, as far as the worker reads it. */
export const SqsEvent = Schema.Struct({ Records: Schema.Array(SqsRecord) })

export type SqsEvent = typeof SqsEvent.Type

/**
 * The partial-batch response an SQS event source mapping reads: the records it lists are
 * redelivered after their visibility, and dead-lettered after the queue's `maxReceiveCount`; the
 * others are acknowledged.
 */
export interface SqsBatchResponse {
  readonly batchItemFailures: Array<{ readonly itemIdentifier: string }>
}

/** A message's definition on its queue, as an event or a job carries it. */
interface QueueMessageClass<Name extends string, A, I> {
  readonly queue: QueueDefinition<Schema.Codec<A, I>> & { readonly name: Name }
}

/** A queue's handlers, by their ids, which run on every message of the queue. */
export class QueueWorker<Name extends string, R> {
  private constructor(
    /** The name of the queue it reads. */
    readonly queue: Name,
    /**
     * Runs every handler on each record's message and reports each record whose body does not
     * decode or one of whose handlers failed, so its redelivery runs every handler again.
     */
    readonly consume: (event: SqsEvent) => Effect.Effect<SqsBatchResponse, never, R>,
  ) {}

  /**
   * The worker of the queue `message` is defined on; its logs carry the queue's name as `queue`, a
   * handler's its id as `handler`.
   */
  static make<
    Name extends string,
    A,
    I,
    H extends Record<string, (message: A) => Effect.Effect<unknown, unknown, unknown>>,
  >(
    message: QueueMessageClass<Name, A, I>,
    // An empty record would acknowledge every message unrun, so it does not typecheck.
    handlers: H & (keyof H extends never ? never : unknown),
  ): QueueWorker<Name, Effect.Services<ReturnType<H[keyof H]>>>
  // One `R` infers only the first handler's services; the signature above takes their union.
  static make<Name extends string, A, I, R>(
    message: QueueMessageClass<Name, A, I>,
    handlers: Record<string, (message: A) => Effect.Effect<unknown, unknown, R>>,
  ): QueueWorker<Name, R> {
    const decode = Schema.decodeEffect(QueueMessage.buildCodec(message.queue))
    const handlersById = Record.toEntries(handlers)

    // A defect becomes a failure, so the message's other handlers run to their end.
    const runHandlers = (body: A) =>
      Effect.validate(
        handlersById,
        ([id, handle]) =>
          handle(body).pipe(
            Effect.tapCause((cause) => Effect.logError('queue message failed', cause)),
            Effect.sandbox,
            Effect.annotateLogs({ handler: id }),
          ),
        { concurrency: 'unbounded', discard: true },
      )

    const run = (record: SqsRecord) =>
      decode(record.body).pipe(
        Effect.tapError((error) =>
          Effect.logError('queue message does not decode', Cause.fail(error)),
        ),
        Effect.flatMap((body) => runHandlers(body)),
        Effect.mapError(() => ({ itemIdentifier: record.messageId })),
        Effect.annotateLogs({ queueMessageId: record.messageId }),
      )

    return new QueueWorker(message.queue.name, (event) =>
      Effect.partition(event.Records, (record) => run(record), { concurrency: 'unbounded' }).pipe(
        Effect.map(([, batchItemFailures]) => ({ batchItemFailures })),
        Effect.annotateLogs({ queue: message.queue.name }),
      ),
    )
  }
}
