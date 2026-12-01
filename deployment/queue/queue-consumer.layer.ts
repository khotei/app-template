import * as AWS from '@alchemy.run/aws'
import { SQSQueueEventSource } from '@alchemy.run/aws/Server/SQSQueueEventSource'
import { Layer } from 'effect'

/**
 * Alchemy's receive loop on a host process: it long-polls each queue a handler consumes and
 * deletes the messages a batch's response leaves out of its failures.
 */
export const QueueEventSourceFromBindings = SQSQueueEventSource.pipe(
  Layer.provide(Layer.mergeAll(AWS.SQS.ReceiveMessageHttp, AWS.SQS.DeleteMessageBatchHttp)),
)
