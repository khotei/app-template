import { Array as Arr, Effect, HashMap, Layer, Option, pipe, Ref, Stream, Struct } from 'effect'

import {
  type DownloadedFileEntity,
  type FileEntityWhere,
  FileObject,
} from '#kernel/data/file/file.entity'
import { FileRepository } from '#kernel/data/file/file.repository'

const withoutBlob = (file: DownloadedFileEntity) => Struct.omit(file, ['blob'])

/**
 * A `FileRepository` over a map, each file signed once as `memory:<key>`, with the files it
 * holds, by id, for a test to read. Copies what the repository's e2e proves of the store: a
 * missing id reads as none and is left out of a read of many, and a delete skips it.
 */
export function storeFiles() {
  const objects = Ref.makeUnsafe(HashMap.empty<string, DownloadedFileEntity>())

  const downloadMany = ({ id }: FileEntityWhere) =>
    Ref.get(objects).pipe(
      Effect.map((all) =>
        pipe(
          Arr.ensure(id),
          Arr.map((one) => HashMap.get(all, one)),
          Arr.getSomes,
        ),
      ),
    )
  const download = (where: FileEntityWhere) =>
    downloadMany(where).pipe(Effect.map((files) => Arr.head(files)))
  const layer = Layer.succeed(
    FileRepository,
    FileRepository.of({
      insert: (insert) =>
        Effect.gen(function* () {
          const blob = yield* Stream.mkUint8Array(insert.content)
          const url = new URL(`memory:${FileObject.buildKey(insert.id)}`)
          const file: DownloadedFileEntity = {
            ...Struct.pick(insert, ['id', 'mediaType', 'fileName']),
            url,
            blob,
          }
          yield* Ref.update(objects, (all) => HashMap.set(all, file.id, file))
          return blob.length
        }),
      selectOne: (where) =>
        download(where).pipe(Effect.map((found) => Option.map(found, (file) => withoutBlob(file)))),
      selectMany: (where) =>
        downloadMany(where).pipe(
          Effect.map((files) => Arr.map(files, (file) => withoutBlob(file))),
        ),
      download,
      delete: ({ id }) => Ref.update(objects, (all) => HashMap.removeMany(all, Arr.ensure(id))),
    }),
  )
  return { files: Ref.get(objects), layer }
}
