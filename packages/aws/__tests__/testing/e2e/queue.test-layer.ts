import { SQSService } from '@effect-aws/client-sqs'
import { type Array as Arr, ConfigProvider, Effect, Layer, Record } from 'effect'

import { QueueUrl } from '#aws/queue/queue-url'
import { generateStage } from '#testing/aws/e2e/aws.test-util'

/** A queue of a stage of its own on the e2e run's floci, deleted with the scope; its URL. */
const createQueue = Effect.fnUntraced(function* (stage: string, name: string) {
  const sqs = yield* SQSService
  const { QueueUrl: url } = yield* Effect.acquireRelease(
    sqs.createQueue({ QueueName: `${stage}-${name}` }),
    ({ QueueUrl: created }) => sqs.deleteQueue({ QueueUrl: created }).pipe(Effect.orDie),
  )
  return [QueueUrl.buildKey(name), yield* Effect.fromNullishOr(url)] as const
})

/**
 * A queue named `name` for each of `names`, of a stage no other test holds, deleted when the
 * layer's scope closes, over the `SQSService` in context; each URL is added to the settings under
 * the variable a process reads it by, as the stack sets it.
 */
export const layerQueueUrlsTest = (names: Arr.NonEmptyReadonlyArray<string>) =>
  Layer.unwrap(
    Effect.gen(function* () {
      const stage = generateStage()
      const urls = yield* Effect.forEach(names, (name) => createQueue(stage, name))
      return ConfigProvider.layerAdd(ConfigProvider.fromUnknown(Record.fromEntries(urls)))
    }),
  )
