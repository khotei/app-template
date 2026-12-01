import type { Array as Arr } from 'effect'
import { Cause, Effect, Schema } from 'effect'

import { type QueueDefinition, QueueMessage } from '#aws/queue/queue-definition'

const SqsRecord = Schema.Struct({ messageId: Schema.String, body: Schema.String })

type SqsRecord = typeof SqsRecord.Type

/** The event an SQS event source mapping invokes a function with, as far as the consumer reads it. */
export const SqsEvent = Schema.Struct({ Records: Schema.Array(SqsRecord) })

export type SqsEvent = typeof SqsEvent.Type

/** How the worker runs a queue's handlers on the records SQS invokes it with. */
export class QueueConsumer {
  /**
   * Runs every handler on each record's message and succeeds, which acknowledges every record, so
   * a redelivery, after the process died under one, runs every handler again.
   */
  static consume<
    A,
    I,
    H extends Arr.NonEmptyReadonlyArray<(message: A) => Effect.Effect<unknown, never, unknown>>,
  >(
    definition: QueueDefinition<Schema.Codec<A, I>>,
    handlers: H,
  ): (event: SqsEvent) => Effect.Effect<void, never, Effect.Services<ReturnType<H[number]>>>
  // One `R` infers only the first handler's services; the signature above takes their union.
  static consume<A, I, R>(
    definition: QueueDefinition<Schema.Codec<A, I>>,
    handlers: Arr.NonEmptyReadonlyArray<(message: A) => Effect.Effect<unknown, never, R>>,
  ): (event: SqsEvent) => Effect.Effect<void, never, R> {
    const decode = Schema.decodeEffect(QueueMessage.buildCodec(definition))

    const runHandlers = (message: A) =>
      Effect.forEach(
        handlers,
        (handle) =>
          handle(message).pipe(
            Effect.tapCause((cause) => Effect.logError('queue message failed', cause)),
            Effect.exit,
          ),
        { concurrency: 'unbounded', discard: true },
      )

    const run = (record: SqsRecord) =>
      decode(record.body).pipe(
        Effect.matchEffect({
          onFailure: (error) => Effect.logError('queue message does not decode', Cause.fail(error)),
          onSuccess: runHandlers,
        }),
        Effect.annotateLogs({ queueMessageId: record.messageId }),
      )

    return (event) =>
      Effect.forEach(event.Records, run, { concurrency: 'unbounded', discard: true })
  }
}
