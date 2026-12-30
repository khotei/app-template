import { S3Service } from '@effect-aws/client-s3'

import { Effect, Layer } from 'effect'

import { S3Bucket } from '#aws/s3/s3.client'
import { S3ClientTest } from '#testing/aws/e2e/aws.test-layer'
import { deleteBucket } from '#testing/aws/e2e/bucket.test-util'

/**
 * A test client: `S3Bucket` over a bucket named `bucket` on the e2e run's floci, created with the
 * layer and deleted, with its objects, when its scope closes; publishes the S3 client too. Name it
 * by `generateStage()`, so its objects are the test's own.
 */
export const layerS3BucketTest = (bucket: string) =>
  S3Bucket.layer({ bucket }).pipe(
    Layer.provide(
      Layer.effectDiscard(
        Effect.gen(function* () {
          const s3 = yield* S3Service
          yield* Effect.acquireRelease(s3.createBucket({ Bucket: bucket }), () =>
            deleteBucket(bucket).pipe(Effect.orDie),
          )
        }),
      ),
    ),
    Layer.provideMerge(S3ClientTest),
  )
