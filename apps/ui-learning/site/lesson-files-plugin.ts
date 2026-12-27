import { codeToTokensBase } from 'shiki'
import type { Plugin } from 'vite'

import { BunFileSystem } from '@effect/platform-bun'
import { Array as Arr, Effect, FileSystem, Option, Order, String as Str } from 'effect'

import { CodeText } from '#ui-learning/site/code-text'
import { lessonFilesPath, lessonFolder, savedEvent } from '#ui-learning/site/lesson-address'
import type { LessonFile } from '#ui-learning/site/lesson-files'

const languages = ['css', 'html', 'ts'] as const

type Language = (typeof languages)[number]

const colour = (text: string, lang: Language) =>
  Effect.map(
    Effect.promise(() => codeToTokensBase(text, { lang, theme: 'github-light-default' })),
    (lines) =>
      Arr.map(lines, (tokens) =>
        Arr.map(tokens, ({ color = '', content }) => ({ color, text: content })),
      ),
  )

const readFiles = Effect.fnUntraced(function* (folder: string) {
  const fs = yield* FileSystem.FileSystem
  const paths = Arr.sort(yield* fs.readDirectory(folder, { recursive: true }), Order.String)
  const files = yield* Effect.forEach(
    Arr.flatMap(paths, (path) =>
      Arr.map(
        Arr.filter(languages, (lang) => Str.endsWith(`.${lang}`)(path)),
        (lang) => ({ lang, path }),
      ),
    ),
    ({ lang, path }) =>
      fs.readFileString(`${folder}/${path}`).pipe(
        Effect.map((text) => Option.some({ lang, path, text })),
        // An editor that saves by a rename takes the file away for a moment after it was listed.
        Effect.catchReason('PlatformError', 'NotFound', () => Effect.succeedNone),
      ),
  )
  return Arr.getSomes(files)
})

const readLesson = Effect.fnUntraced(function* ({
  folder,
  root,
}: Record<'folder' | 'root', string>) {
  const texts = yield* readFiles(`${root}/${folder}`)
  const files = yield* Effect.forEach(texts, ({ lang, path, text }) =>
    Effect.map(colour(text, lang), (lines): LessonFile => ({ lines, path })),
  )
  const code = Arr.join(
    Arr.map(texts, ({ text }) => text),
    '\n',
  )
  return { files, sources: CodeText.buildSources(code) }
})

/**
 * Hands the site a lesson's files as they are on the disk, coloured, and tells it when one is saved.
 * Only a lesson's folder is answered, so no other file of the machine can be asked for.
 */
export const lessonFilesPlugin = (): Plugin => ({
  configureServer: ({ config, middlewares, watcher, ws }) => {
    middlewares.use(lessonFilesPath, (request, response, next) => {
      const folder = Option.fromNullishOr(request.url).pipe(
        Option.map((path) => Str.slice(1)(path)),
        Option.filter((name) => lessonFolder.test(name)),
      )
      if (Option.isNone(folder)) return next()
      readLesson({ folder: folder.value, root: config.root })
        .pipe(Effect.provide(BunFileSystem.layer), Effect.runPromise)
        .then(
          (code) => {
            response.end(JSON.stringify(code))
          },
          (error) => next(error),
        )
    })
    watcher.on('all', () => ws.send(savedEvent))
  },
  name: 'app-template:lesson-files',
})
