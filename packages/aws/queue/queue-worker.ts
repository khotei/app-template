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

/** A queue's message, told apart from the queue's other messages by its `_tag`. */
type TaggedMessage = { readonly _tag: string }

/** The handlers of one message, by their ids. */
type Handlers<A> = Record<string, (message: A) => Effect.Effect<unknown, unknown, unknown>>

/** A queue's handlers, by the tag of the message each runs on. */
type HandlersByTag<A extends TaggedMessage> = {
  readonly [Tag in A['_tag']]: Handlers<Extract<A, { readonly _tag: Tag }>>
}

/**
 * `handlers` as given, with `never` at a tag the queue's messages lack and at a tag of no handler,
 * which would acknowledge its every message unrun: either fails typecheck.
 */
type ExactHandlers<A extends TaggedMessage, H> = H & {
  readonly [Tag in keyof H]: Tag extends A['_tag']
    ? keyof H[Tag] extends never
      ? never
      : unknown
    : never
}

/** The services every handler of `H` reads. */
type HandlersServices<H> = {
  [Tag in keyof H]: {
    [Id in keyof H[Tag]]: H[Tag][Id] extends (message: never) => infer E
      ? Effect.Services<E>
      : never
  }[keyof H[Tag]]
}[keyof H]

/** A queue's handlers, by the tags of its messages, each run on every message of its tag. */
export class QueueWorker<Name extends string, R> {
  private constructor(
    /** The name of the queue it reads. */
    readonly queue: Name,
    /**
     * Runs the handlers of each record's message's tag and reports each record whose body does not
     * decode or one of whose handlers failed, so its redelivery runs every handler again.
     */
    readonly consume: (event: SqsEvent) => Effect.Effect<SqsBatchResponse, never, R>,
  ) {}

  /**
   * The worker of the queue `message` is defined on, with handlers for each tag of its messages;
   * its logs carry the queue's name as `queue`, a message's tag as `event`, a handler's id as
   * `handler`.
   */
  static make<Name extends string, A extends TaggedMessage, I, const H extends HandlersByTag<A>>(
    message: QueueMessageClass<Name, A, I>,
    handlers: ExactHandlers<A, H>,
  ): QueueWorker<Name, HandlersServices<H>>
  // One `R` infers only the first handler's services; the signature above takes their union.
  static make<Name extends string, A extends TaggedMessage, I, R>(
    message: QueueMessageClass<Name, A, I>,
    // By any tag: a schema whose tag is a wider type decodes one the handlers lack.
    handlers: Record<string, Record<string, (message: A) => Effect.Effect<unknown, unknown, R>>>,
  ): QueueWorker<Name, R> {
    const decode = Schema.decodeEffect(QueueMessage.buildCodec(message.queue))
    const handlersByTag = Record.map(handlers, (byId) => Record.toEntries(byId))

    // A defect becomes a failure, so the message's other handlers run to their end.
    const runHandlers = (body: A) =>
      Record.get(handlersByTag, body._tag).pipe(
        Effect.fromOption,
        Effect.tapError(() => Effect.logError('queue message has no handler')),
        Effect.flatMap((handlersById) =>
          Effect.validate(
            handlersById,
            ([id, handle]) =>
              handle(body).pipe(
                Effect.tapCause((cause) => Effect.logError('queue message failed', cause)),
                Effect.sandbox,
                Effect.annotateLogs({ handler: id }),
              ),
            { concurrency: 'unbounded', discard: true },
          ),
        ),
        Effect.annotateLogs({ event: body._tag }),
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
