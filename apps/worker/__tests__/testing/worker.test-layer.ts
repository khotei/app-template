import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, Effect, Layer, pipe, Record, Schema } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'
import { awsConfig } from '@app-template/kernel/config'
import { SqsEvent } from '@app-template/packages/aws/queue'

import { queueWorkers, WorkerApp } from '#worker/layer'

type Worker = (typeof queueWorkers)[keyof typeof queueWorkers]

const decodeEvent = Schema.decodeUnknownEffect(SqsEvent)

/**
 * One receive of the queue as an SQS event source runs it: `consume` on the batch, if any, then a
 * delete of each message, as `consume` acknowledges every record it ran.
 */
const receiveBatch = Effect.fnUntraced(function* (
  queueUrl: string | undefined,
  consume: Worker['consume'],
) {
  const sqs = yield* SQSService

  const { Messages = [] } = yield* sqs.receiveMessage({
    QueueUrl: queueUrl,
    MaxNumberOfMessages: 10,
    WaitTimeSeconds: 1,
  })
  if (Arr.isReadonlyArrayEmpty(Messages)) return
  const event = yield* decodeEvent({
    Records: Arr.map(Messages, (message) => ({ messageId: message.MessageId, body: message.Body })),
  }).pipe(Effect.orDie)

  yield* consume(event)
  yield* sqs.deleteMessageBatch({
    QueueUrl: queueUrl,
    Entries: Arr.map(Messages, (message) => ({
      Id: message.MessageId,
      ReceiptHandle: message.ReceiptHandle,
    })),
  })
})

/** Runs the worker on each batch of its queue in the stage, for as long as its scope lasts. */
const pollQueue = Effect.fnUntraced(function* (worker: Worker) {
  const sqs = yield* SQSService
  const { stage } = yield* awsConfig

  const { QueueUrl } = yield* sqs.getQueueUrl({
    QueueName: ResourceName.build(stage, worker.queue),
  })
  yield* receiveBatch(QueueUrl, worker.consume).pipe(
    Effect.forever,
    Effect.orDie,
    Effect.forkScoped,
  )
})

/**
 * Each queue's `QueueWorker` fed by a receive loop on its queue of the configured stage, as the
 * event source feeds its Lambda, over `WorkerApp`, leaving its leaves to the e2e stand: the
 * database's client, the assistant and the SQS client.
 */
export const WorkerTest = Layer.effectDiscard(
  pipe(Record.values(queueWorkers), Effect.forEach(pollQueue, { discard: true })),
).pipe(Layer.provide(WorkerApp))
