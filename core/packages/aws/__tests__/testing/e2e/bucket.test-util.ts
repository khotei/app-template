import { S3Service } from '@effect-aws/client-s3'

import { Effect } from 'effect'

/**
 * A helper: deletes a test's bucket on floci, which outlives the run, with the objects it holds: S3
 * refuses a bucket that is not empty. A test's bucket holds far fewer than the first page's 1,000
 * keys.
 */
export const deleteBucket = Effect.fnUntraced(function* (bucket: string) {
  const s3 = yield* S3Service
  const { Contents = [] } = yield* s3.listObjectsV2({ Bucket: bucket })
  yield* Effect.forEach(Contents, ({ Key }) => s3.deleteObject({ Bucket: bucket, Key }), {
    concurrency: 1,
    discard: true,
  })
  yield* s3.deleteBucket({ Bucket: bucket })
})
