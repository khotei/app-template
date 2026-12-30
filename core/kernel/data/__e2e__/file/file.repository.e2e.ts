import { S3Service } from '@effect-aws/client-s3'
import { inject } from 'vitest'

import { assert, describe, layer } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Option, Stream, Struct } from 'effect'

import { generateStage, layerS3BucketTest } from '@app-template/core-packages/aws/testing/e2e'
import { png } from '@app-template/packages/testing'

import { FileRepository } from '#kernel/data/file/file.repository'

const fileId = (n: number) => `0192d4e0-7b3a-7c00-8000-${String(n).padStart(12, '0')}`

const unknownId = '0192d4e0-7b3a-7c00-8000-000000000029'

const file = (id: string) => ({
  content: Stream.make(png),
  fileName: 'отчёт (1).png',
  id,
  mediaType: 'image/png',
})

// One bucket for the file's `layer` block: each test writes an id of its own.
const bucket = generateStage()

describe('FileRepository', () => {
  layer(FileRepository.layer.pipe(Layer.provideMerge(layerS3BucketTest(bucket))), {
    timeout: '60 seconds',
  })((it) => {
    describe('insert', () => {
      it.effect(
        'stores the file under files/<id> with its media type and returns its byte count',
        () =>
          Effect.gen(function* () {
            const files = yield* FileRepository
            const s3 = yield* S3Service
            const id = fileId(1)

            const size = yield* files.insert(file(id))

            const head = yield* s3.headObject({
              Bucket: bucket,
              Key: `files/${id}`,
            })
            assert.strictEqual(size, png.length)
            assert.strictEqual(head.ContentType, 'image/png')
          }),
      )
    })

    describe('selectOne', () => {
      it.effect("signs a URL of files/<id> at the endpoint's host, for five minutes", () =>
        Effect.gen(function* () {
          const files = yield* FileRepository
          const id = fileId(4)
          yield* files.insert(file(id))

          const { url } = yield* files
            .selectOne({ id })
            .pipe(Effect.flatMap((found) => Effect.fromOption(found)))

          assert.strictEqual(url.host, new URL(inject('awsEndpoint')).host)
          assert.isTrue(url.pathname.endsWith(`/files/${id}`))
          assert.strictEqual(url.searchParams.get('X-Amz-Expires'), '300')
        }),
      )
    })

    describe('selectMany', () => {
      it.effect(
        'returns the stored files in the order asked with their media type and file name, leaving out a missing id',
        () =>
          Effect.gen(function* () {
            const files = yield* FileRepository
            const first = fileId(9)
            const second = fileId(7)
            yield* files.insert(file(second))
            yield* files.insert(file(first))

            const found = yield* files.selectMany({ id: [first, unknownId, second] })

            assert.deepStrictEqual(
              Arr.map(found, (stored) => Struct.omit(stored, ['url'])),
              [
                { fileName: 'отчёт (1).png', id: first, mediaType: 'image/png' },
                { fileName: 'отчёт (1).png', id: second, mediaType: 'image/png' },
              ],
            )
          }),
      )
    })

    describe('download', () => {
      it.effect('returns the file with its bytes, and none for a missing id', () =>
        Effect.gen(function* () {
          const files = yield* FileRepository
          const id = fileId(8)
          yield* files.insert(file(id))

          const found = yield* files
            .download({ id })
            .pipe(Effect.flatMap((found) => Effect.fromOption(found)))
          const missing = yield* files.download({ id: unknownId })

          assert.deepStrictEqual(Struct.omit(found, ['url']), {
            blob: png,
            fileName: 'отчёт (1).png',
            id,
            mediaType: 'image/png',
          })
          assert.deepStrictEqual(missing, Option.none())
        }),
      )
    })

    describe('delete', () => {
      it.effect('removes every file it names and skips a missing id', () =>
        Effect.gen(function* () {
          const files = yield* FileRepository
          const first = fileId(5)
          const second = fileId(6)
          yield* files.insert(file(first))
          yield* files.insert(file(second))

          yield* files.delete({ id: [first, second, unknownId] })

          const found = yield* Effect.all(
            [files.selectOne({ id: first }), files.selectOne({ id: second })],
            { concurrency: 1 },
          )
          assert.deepStrictEqual(found, [Option.none(), Option.none()])
        }),
      )
    })
  })
})
