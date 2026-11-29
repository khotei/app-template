import * as AWS from '@alchemy.run/aws'
import { SQSQueueEventSource } from '@alchemy.run/aws/Server/SQSQueueEventSource'
import { Array as Arr, Effect, Layer, Schema } from 'effect'

import { type SqsBatchResponse, SqsEvent } from '@app-template/packages/aws/queue'

/**
 * Alchemy's receive loop on a host process: it long-polls each queue a handler consumes and
 * deletes the messages a batch's response leaves out of its failures.
 */
export const QueueEventSourceFromBindings = SQSQueueEventSource.pipe(
  Layer.provide(Layer.mergeAll(AWS.SQS.ReceiveMessageHttp, AWS.SQS.DeleteMessageBatchHttp)),
)

const decodeEvent = Schema.decodeUnknownEffect(SqsEvent)

/** A queue's handler as Alchemy's loop calls it, with the batch as the consumer's event. */
export const buildMessagesHandler =
  (handle: (event: SqsEvent) => Effect.Effect<SqsBatchResponse>) =>
  (event: AWS.SQS.SQSEvent): Effect.Effect<AWS.SQS.SQSBatchResponse> =>
    decodeEvent(event).pipe(
      Effect.orDie,
      Effect.flatMap(handle),
      Effect.map(({ batchItemFailures }) => ({ batchItemFailures: Arr.copy(batchItemFailures) })),
    )
