import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, Effect, Layer, pipe, Record, Schema } from 'effect'

import { type QueueName, ResourceName } from '@app-template/kernel/aws'
import { awsConfig } from '@app-template/kernel/config'
import { SqsEvent } from '@app-template/packages/aws/queue'

import { WorkerApp, WorkerHandlers } from '#worker/layer'

type Consume = WorkerHandlers['Service'][QueueName]

const decodeEvent = Schema.decodeUnknownEffect(SqsEvent)

/**
 * One receive of the queue as Alchemy's loop runs it: `consume` on the batch, if any, then a
 * delete of each message its response leaves out of `batchItemFailures`.
 */
const receiveBatch = Effect.fnUntraced(function* (queueUrl: string | undefined, consume: Consume) {
  const sqs = yield* SQSService

  const { Messages = [] } = yield* sqs.receiveMessage({
    QueueUrl: queueUrl,
    MaxNumberOfMessages: 10,
    MessageAttributeNames: ['All'],
    WaitTimeSeconds: 1,
  })
  if (Arr.isReadonlyArrayEmpty(Messages)) return
  const event = yield* decodeEvent({
    Records: Arr.map(Messages, (message) => ({
      messageId: message.MessageId,
      body: message.Body,
      messageAttributes: Record.map(message.MessageAttributes ?? {}, (value) => ({
        stringValue: value.StringValue,
      })),
    })),
  }).pipe(Effect.orDie)

  const { batchItemFailures } = yield* consume(event)
  const failed = Arr.map(batchItemFailures, (failure) => failure.itemIdentifier)
  const settled = Arr.filter(Messages, ({ MessageId }) => !Arr.contains(failed, MessageId))
  if (Arr.isReadonlyArrayEmpty(settled)) return
  yield* sqs.deleteMessageBatch({
    QueueUrl: queueUrl,
    Entries: Arr.map(settled, (message) => ({
      Id: message.MessageId,
      ReceiptHandle: message.ReceiptHandle,
    })),
  })
})

/** Runs `consume` on each batch of the stage's queue `name`, for as long as its scope lasts. */
const pollQueue = Effect.fnUntraced(function* (name: QueueName, consume: Consume) {
  const sqs = yield* SQSService
  const { stage } = yield* awsConfig

  const { QueueUrl } = yield* sqs.getQueueUrl({ QueueName: ResourceName.build(stage, name) })
  yield* receiveBatch(QueueUrl, consume).pipe(Effect.forever, Effect.orDie, Effect.forkScoped)
})

/**
 * `WorkerApp` fed by a receive loop per queue of the configured stage, as Alchemy's loop feeds it
 * in a runtime, leaving its leaves to the e2e stand: the database's client, the assistant and the
 * SQS client.
 */
export const WorkerTest = Layer.effectDiscard(
  Effect.gen(function* () {
    const handlers = yield* WorkerHandlers
    yield* pipe(
      Record.toEntries(handlers),
      Effect.forEach(([name, consume]) => pollQueue(name, consume), { discard: true }),
    )
  }),
).pipe(Layer.provide(WorkerApp))
