import { Schema } from 'effect'

/** The event an SQS event source mapping invokes a function with, as far as the worker reads it. */
export const SqsEvent = Schema.Struct({
  Records: Schema.Array(Schema.Struct({ messageId: Schema.String, body: Schema.String })),
})

export type SqsEvent = typeof SqsEvent.Type

/**
 * The partial-batch response an SQS event source mapping reads: the records it lists are
 * redelivered after their visibility, and dead-lettered after the queue's `maxReceiveCount`; the
 * others are acknowledged.
 */
export interface SqsBatchResponse {
  readonly batchItemFailures: Array<{ readonly itemIdentifier: string }>
}
