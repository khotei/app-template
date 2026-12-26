import type { Plugin } from 'vite'

import { BunFileSystem } from '@effect/platform-bun'
import { Array as Arr, Effect, FileSystem, Option, Order, String as Str } from 'effect'

import { lessonFilesPath, lessonFolder, savedEvent } from '#ui-learning/site/lesson-address'
import type { LessonFile } from '#ui-learning/site/lesson-files'

const readFiles = Effect.fnUntraced(function* ({
  folder,
  root,
}: Record<'folder' | 'root', string>) {
  const fs = yield* FileSystem.FileSystem
  const paths = yield* fs.readDirectory(`${root}/${folder}`, { recursive: true })
  const files = yield* Effect.forEach(
    Arr.sort(
      Arr.filter(paths, (path) => /\.(css|html|ts)$/.test(path)),
      Order.String,
    ),
    (path) =>
      fs.readFileString(`${root}/${folder}/${path}`).pipe(
        Effect.map((text) => Option.some<LessonFile>({ path, text })),
        // An editor that saves by a rename takes the file away for a moment after it was listed.
        Effect.catchReason('PlatformError', 'NotFound', () => Effect.succeedNone),
      ),
  )
  return Arr.getSomes(files)
})

/**
 * Hands the site a lesson's files as they are on the disk, and tells it when one is saved. Only a
 * lesson's folder is answered, so no other file of the machine can be asked for.
 */
export const lessonFilesPlugin = (): Plugin => ({
  configureServer: ({ config, middlewares, watcher, ws }) => {
    middlewares.use(lessonFilesPath, (request, response, next) => {
      const folder = Option.fromNullishOr(request.url).pipe(
        Option.map((path) => Str.slice(1)(path)),
        Option.filter((name) => lessonFolder.test(name)),
      )
      if (Option.isNone(folder)) return next()
      readFiles({ folder: folder.value, root: config.root })
        .pipe(Effect.provide(BunFileSystem.layer), Effect.runPromise)
        .then(
          (files) => {
            response.end(JSON.stringify(files))
          },
          (error) => next(error),
        )
    })
    watcher.on('all', () => ws.send(savedEvent))
  },
  name: 'app-template:lesson-files',
})
