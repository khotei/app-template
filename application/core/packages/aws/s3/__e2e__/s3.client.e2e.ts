import { S3Service } from '@effect-aws/client-s3'

import { assert, describe, layer } from '@effect/vitest'
import { Array as Arr, Bytes, Deferred, Effect, Fiber, Option, Stream } from 'effect'

import { breakAfter, StreamBrokenError } from '@app-template/packages/testing'

import { S3Bucket } from '#aws/s3/s3.client'
import { generateStage } from '#testing/aws/e2e/aws.test-util'
import { layerS3BucketTest } from '#testing/aws/e2e/bucket.test-layer'

const mebibyte = 1024 * 1024
const partSize = 5 * mebibyte

/**
 * One bucket for the file's `layer` block, named as a stage is: its objects are its own, and it
 * goes with the block.
 */
const bucket = generateStage()

// Not `Arr.makeBy`: it returns at least one element, and the 0-byte case needs none.
const buildContent = (size: number): Uint8Array =>
  new Uint8Array(size).map((_, index) => index % 251)

/** Chunks of a mebibyte, as a request body arrives, so a part is cut from several of them. */
const splitIntoMebibytes = (bytes: Uint8Array): ReadonlyArray<Uint8Array> =>
  Arr.makeBy(Math.ceil(bytes.length / mebibyte), (index) =>
    bytes.subarray(index * mebibyte, (index + 1) * mebibyte),
  )

const octetStream = { contentType: 'application/octet-stream' } as const

/** None for an object written with one `PutObject`. */
const readPartCount = Effect.fnUntraced(function* (key: string) {
  const s3 = yield* S3Service
  const { ObjectParts } = yield* s3.getObjectAttributes({
    Bucket: bucket,
    Key: key,
    ObjectAttributes: ['ObjectParts'],
  })
  return Option.fromNullishOr(ObjectParts?.TotalPartsCount)
})

describe('S3Bucket', () => {
  layer(layerS3BucketTest(bucket), { timeout: '60 seconds' })((it) => {
    describe('put', () => {
      it.effect.each([
        { key: 'empty', name: '0 bytes', parts: Option.none(), size: 0 },
        { key: 'one-part', name: 'exactly 5 MiB', parts: Option.none(), size: partSize },
        { key: 'two-parts', name: '5 MiB + 1', parts: Option.some(2), size: partSize + 1 },
        { key: 'three-parts', name: '12 MiB', parts: Option.some(3), size: 12 * mebibyte },
      ])('stores $name, read back whole', ({ key, size, parts }) =>
        Effect.gen(function* () {
          const files = yield* S3Bucket
          const content = buildContent(size)

          const written = yield* files.put(
            key,
            Stream.fromIterable(splitIntoMebibytes(content)),
            octetStream,
          )
          const read = yield* files
            .download(key)
            .pipe(Effect.flatMap((found) => Effect.fromOption(found)))
          const stored = yield* readPartCount(key)

          assert.strictEqual(written, size)
          assert.deepStrictEqual(read.head, {
            contentType: 'application/octet-stream',
            fileName: Option.none(),
          })
          assert.isTrue(Bytes.Equivalence(read.blob, content))
          assert.deepStrictEqual(stored, parts)
        }),
      )

      /*
       * A part is sent once the part after it is cut, and a failure still emits the part being cut.
       * At 10 and 11 MiB the failure finds the multipart upload open; at 10 MiB it comes right after
       * a whole part, with no short one to send. At exactly 5 MiB one whole part is held and none
       * sent, so a put that took the failure for the end would store it alone.
       */
      it.effect.each([
        { key: 'broken-multipart', name: 'after a part is sent', size: 11 * mebibyte },
        { key: 'broken-two', name: 'after two whole parts', size: 2 * partSize },
        { key: 'broken-single', name: 'after one whole part', size: partSize },
      ])('fails on a stream that breaks $name, leaving no object', ({ key, size }) =>
        Effect.gen(function* () {
          const s3 = yield* S3Service
          const files = yield* S3Bucket
          const error = new StreamBrokenError()
          const content = breakAfter(splitIntoMebibytes(buildContent(size)), error)

          const failed = yield* files.put(key, content, octetStream).pipe(Effect.flip)
          const head = yield* files.head(key)
          const { Uploads } = yield* s3.listMultipartUploads({ Bucket: bucket, Prefix: key })

          assert.strictEqual(failed, error)
          assert.deepStrictEqual(head, Option.none())
          assert.deepStrictEqual(Uploads ?? [], [])
        }),
      )

      it.effect('interrupted mid-way leaves no object and no open upload', () =>
        Effect.gen(function* () {
          const s3 = yield* S3Service
          const files = yield* S3Bucket
          const key = 'interrupted'
          const reached = yield* Deferred.make<void>()
          const content = Stream.fromArray(splitIntoMebibytes(buildContent(11 * mebibyte))).pipe(
            Stream.concat(Stream.fromEffectDrain(Deferred.succeed(reached, undefined))),
            Stream.concat(Stream.never),
          )

          const put = yield* files.put(key, content, octetStream).pipe(Effect.forkChild)
          yield* Deferred.await(reached)
          const { Uploads: open } = yield* s3.listMultipartUploads({ Bucket: bucket, Prefix: key })
          yield* Fiber.interrupt(put)
          const head = yield* files.head(key)
          const { Uploads } = yield* s3.listMultipartUploads({ Bucket: bucket, Prefix: key })

          assert.lengthOf(open ?? [], 1)
          assert.deepStrictEqual(head, Option.none())
          assert.deepStrictEqual(Uploads ?? [], [])
        }),
      )
    })

    describe('deleteMany', () => {
      it.effect('removes the keys asked for, skips a missing one, and keeps the rest', () =>
        Effect.gen(function* () {
          const files = yield* S3Bucket
          const put = (key: string) => files.put(key, Stream.make(buildContent(1)), octetStream)
          yield* Effect.forEach(['drop-1', 'drop-2', 'keep'], (key) => put(key), {
            concurrency: 1,
            discard: true,
          })

          yield* files.deleteMany(['drop-1', 'drop-2', 'missing'])

          const heads = yield* Effect.forEach(
            ['drop-1', 'drop-2', 'keep'],
            (key) => files.head(key),
            { concurrency: 1 },
          )
          assert.deepStrictEqual(
            Arr.map(heads, (head) => Option.isSome(head)),
            [false, false, true],
          )
        }),
      )
    })

    describe('head', () => {
      it.effect.each([
        { fileName: Option.some('отчёт (1).png'), key: 'named', name: 'with a name' },
        { fileName: Option.some(''), key: 'empty-name', name: 'with an empty name' },
        { fileName: Option.none(), key: 'nameless', name: 'without a name' },
      ])('returns the media type and the file name of an object put $name', ({ key, fileName }) =>
        Effect.gen(function* () {
          const files = yield* S3Bucket
          const options = {
            contentType: 'image/png',
            ...Option.match(fileName, {
              onNone: () => ({}),
              onSome: (name) => ({ fileName: name }),
            }),
          }
          yield* files.put(key, Stream.make(buildContent(1)), options)

          const head = yield* files.head(key)

          assert.deepStrictEqual(head, Option.some({ contentType: 'image/png', fileName }))
        }),
      )

      it.effect('returns none for a missing key', () =>
        Effect.gen(function* () {
          const files = yield* S3Bucket

          assert.deepStrictEqual(yield* files.head('missing'), Option.none())
        }),
      )
    })
  })
})
