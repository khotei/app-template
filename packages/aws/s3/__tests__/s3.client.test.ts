import { S3Service } from '@effect-aws/client-s3'

import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Ref } from 'effect'

import { S3Bucket } from '#aws/s3/s3.client'

const bucket = 'files'

const keys = Arr.makeBy(1001, (index) => `k${index}`)

const toObjects = (some: ReadonlyArray<string>) => Arr.map(some, (Key) => ({ Key }))

/** A recorder standing in for S3Service: each `DeleteObjects` input asked, in `asked`. */
const layerS3DeletesTest = (asked: Ref.Ref<ReadonlyArray<unknown>>) =>
  Layer.mock(S3Service, {
    deleteObjects: (input) =>
      Ref.update(asked, (all) => Arr.append(all, input)).pipe(Effect.as({ $metadata: {} })),
  })

const deleteMany = Effect.fnUntraced(function* (deleted: ReadonlyArray<string>) {
  const files = yield* S3Bucket
  yield* files.deleteMany(deleted)
})

describe('S3Bucket', () => {
  describe('deleteMany', () => {
    it.effect.each([
      { deleted: [], name: 'no key in none', requests: [] },
      {
        deleted: Arr.take(keys, 1000),
        name: '1000 keys in one request',
        requests: [
          { Bucket: bucket, Delete: { Objects: toObjects(Arr.take(keys, 1000)), Quiet: true } },
        ],
      },
      {
        deleted: keys,
        name: '1001 keys in two, the last alone',
        requests: [
          { Bucket: bucket, Delete: { Objects: toObjects(Arr.take(keys, 1000)), Quiet: true } },
          { Bucket: bucket, Delete: { Objects: [{ Key: 'k1000' }], Quiet: true } },
        ],
      },
    ])('asks to delete $name', ({ deleted, requests }) =>
      Effect.gen(function* () {
        const asked = yield* Ref.make<ReadonlyArray<unknown>>([])

        yield* deleteMany(deleted).pipe(
          Effect.provide(S3Bucket.layer({ bucket }).pipe(Layer.provide(layerS3DeletesTest(asked)))),
        )

        assert.deepStrictEqual(yield* Ref.get(asked), requests)
      }),
    )
  })
})
