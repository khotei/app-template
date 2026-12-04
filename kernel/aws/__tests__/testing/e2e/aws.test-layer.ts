import { ConfigProvider, Effect, Layer } from 'effect'
import { inject } from 'vitest'

import { S3Bucket } from '@app-template/packages/aws/s3'
import {
  e2eRegion,
  generateStage,
  S3ClientTest,
  SqsClientTest,
} from '@app-template/packages/aws/testing/e2e'

import { resources } from '#kernel/aws/resources/resources'
import { ResourceName } from '#kernel/aws/resources/resources-naming'
import { deprovision, provision } from '#testing/aws/e2e/provision.test-util'

/**
 * A stage of its own per test on the e2e run's floci, its bucket provisioned fresh and deleted
 * when the layer's scope closes; a queue a test needs is its own (`layerQueueUrlsTest`).
 * Publishes the SDK clients too, the stage's bucket over them, and the settings that name the
 * stage and floci.
 */
export const AwsTest = Layer.unwrap(
  Effect.gen(function* () {
    const stage = generateStage()
    yield* Effect.acquireRelease(provision(resources, stage), () =>
      deprovision(resources, stage).pipe(Effect.orDie),
    )
    const bucket = ResourceName.build(stage, resources.buckets.attachments.name)
    return S3Bucket.layer({ bucket }).pipe(
      Layer.provideMerge(
        ConfigProvider.layer(
          ConfigProvider.fromUnknown({
            AWS_REGION: e2eRegion,
            AWS_ENDPOINT_URL: inject('awsEndpoint'),
            RESOURCE_STAGE: stage,
          }),
        ),
      ),
    )
  }),
).pipe(Layer.provideMerge([SqsClientTest, S3ClientTest]))
