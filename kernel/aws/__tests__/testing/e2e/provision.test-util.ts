import { S3Service } from '@effect-aws/client-s3'
import { Effect, pipe, Record as Rec } from 'effect'

import type { Resources } from '@app-template/packages/aws'
import { deleteBucket } from '@app-template/packages/aws/testing/e2e'

import { ResourceName } from '#kernel/aws/resources/resources-naming'

type BucketResource = Resources['buckets'][string]

// A bucket this account holds already is the one asked for: CreateBucket never updates one.
const provisionBucket = (stage: string) =>
  Effect.fnUntraced(function* (bucket: BucketResource) {
    const s3 = yield* S3Service
    return yield* s3
      .createBucket({ Bucket: ResourceName.build(stage, bucket.name) })
      .pipe(Effect.catchTag('BucketAlreadyOwnedByYou', () => Effect.void))
  })

/**
 * Creates each bucket of the inventory named for `stage` by `ResourceName.build`, without
 * lifecycle rules; reruns change nothing.
 */
export const provision = Effect.fn('provision')(({ buckets }: Resources, stage: string) =>
  pipe(buckets, Rec.values, Effect.forEach(provisionBucket(stage), { discard: true })),
)

const deprovisionBucket = (stage: string) => (bucket: BucketResource) =>
  deleteBucket(ResourceName.build(stage, bucket.name))

/**
 * Deletes what `provision` made for `stage`, each bucket with its objects: floci outlives the
 * run, so a stage left behind stays in it.
 */
export const deprovision = Effect.fn('deprovision')(({ buckets }: Resources, stage: string) =>
  pipe(buckets, Rec.values, Effect.forEach(deprovisionBucket(stage), { discard: true })),
)
