import { S3Service } from '@effect-aws/client-s3'

import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Duration, Effect, Layer, Ref, Stream } from 'effect'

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
  describe('put', () => {
    it.effect('sends the file name in an inline disposition, percent-encoded as UTF-8', () => {
      const sent = Ref.makeUnsafe<ReadonlyArray<string | undefined>>([])
      // Dies once it has kept the header: no answer fits both of `putObject`'s overloads.
      const s3 = Layer.mock(S3Service, {
        putObject: ({ ContentDisposition }) =>
          Ref.update(sent, (all) => Arr.append(all, ContentDisposition)).pipe(
            Effect.andThen(Effect.die('put recorded')),
          ),
      })
      return Effect.gen(function* () {
        const files = yield* S3Bucket

        yield* files
          .put('k1', Stream.make(new Uint8Array(1)), {
            contentType: 'image/png',
            fileName: "отчёт (1)'s.png",
          })
          .pipe(Effect.exit)

        assert.deepStrictEqual(yield* Ref.get(sent), [
          "inline; filename*=UTF-8''%D0%BE%D1%82%D1%87%D1%91%D1%82%20%281%29%27s.png",
        ])
      }).pipe(Effect.provide(S3Bucket.layer({ bucket }).pipe(Layer.provide(s3))))
    })
  })

  describe('signUrl', () => {
    it.effect('signs a GET of the key for the lifetime given', () =>
      Effect.gen(function* () {
        const files = yield* S3Bucket

        const url = yield* files.signUrl('files/k1', Duration.minutes(5))

        assert.strictEqual(url.pathname, `/${bucket}/files/k1`)
        assert.strictEqual(url.searchParams.get('x-id'), 'GetObject')
        assert.strictEqual(url.searchParams.get('X-Amz-Date'), '19700101T000000Z')
        assert.strictEqual(url.searchParams.get('X-Amz-Expires'), '300')
        assert.match(url.searchParams.get('X-Amz-Signature') ?? '', /^[0-9a-f]{64}$/)
      }).pipe(
        Effect.provide(
          // The library's own client: it signs in memory, sending no request.
          S3Bucket.layer({ bucket }).pipe(
            Layer.provide(
              S3Service.layer({
                credentials: { accessKeyId: 'test', secretAccessKey: 'test' },
                endpoint: 'http://s3.test',
                forcePathStyle: true,
                region: 'us-east-1',
              }),
            ),
          ),
        ),
      ),
    )
  })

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

    it.effect('dies where S3 kept a key, with its errors as the cause', () => {
      const kept = [{ Code: 'AccessDenied', Key: 'k1' }]
      const s3 = Layer.mock(S3Service, {
        deleteObjects: () => Effect.succeed({ $metadata: {}, Errors: kept }),
      })
      return Effect.gen(function* () {
        const defect = yield* deleteMany(['k0', 'k1']).pipe(
          Effect.catchDefect((defect) => Effect.succeed(defect)),
        )

        assert.instanceOf(defect, Error)
        assert.strictEqual(defect.message, 'S3 kept keys asked to delete')
        assert.strictEqual(defect.cause, kept)
      }).pipe(Effect.provide(S3Bucket.layer({ bucket }).pipe(Layer.provide(s3))))
    })
  })
})
