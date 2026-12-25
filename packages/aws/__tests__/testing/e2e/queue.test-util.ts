import { SQSService } from '@effect-aws/client-sqs'

import { Effect } from 'effect'

import { generateStage } from '#testing/aws/e2e/aws.test-util'

/**
 * A helper: a queue named `name`, of a stage no other test holds, on the e2e run's floci, over the
 * `SQSService` in context, deleted when the scope closes; its URL. `Attributes` holds what a case
 * needs otherwise than SQS sets it.
 */
export const createQueue = Effect.fnUntraced(function* (
  name: string,
  { Attributes }: { readonly Attributes?: { readonly VisibilityTimeout: string } } = {},
) {
  const sqs = yield* SQSService
  const { QueueUrl: url } = yield* Effect.acquireRelease(
    sqs.createQueue({ Attributes, QueueName: `${generateStage()}-${name}` }),
    ({ QueueUrl: created }) => sqs.deleteQueue({ QueueUrl: created }).pipe(Effect.orDie),
  )
  return yield* Effect.fromNullishOr(url)
})
