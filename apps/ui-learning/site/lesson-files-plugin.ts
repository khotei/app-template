import { codeToTokensBase } from 'shiki'
import type { Plugin } from 'vite'

import { BunFileSystem } from '@effect/platform-bun'
import {
  Array as Arr,
  Effect,
  FileSystem,
  Number as Num,
  Option,
  Order,
  String as Str,
} from 'effect'

import { type Citation, CodeText } from '#ui-learning/site/code-text'
import {
  lessonFilesPath,
  lessonFolder,
  libraryFolder,
  savedEvent,
} from '#ui-learning/site/lesson-address'
import type { Excerpt, LessonFile } from '#ui-learning/site/lesson-files'

const languages = ['css', 'html', 'ts'] as const

type Language = (typeof languages)[number]

const colour = (text: string, lang: Language) =>
  Effect.promise(() => codeToTokensBase(text, { lang, theme: 'github-light-default' })).pipe(
    Effect.flatMap((lines) =>
      Effect.forEach(lines, (tokens) =>
        Effect.forEach(tokens, ({ color, content }) =>
          Effect.map(Effect.fromNullishOr(color), (found) => ({ color: found, text: content })),
        ),
      ),
    ),
    // The theme gives every piece a colour, though Shiki's type lets one have none.
    Effect.orDie,
  )

/** The text of a folder's file. Fails where a link leads from its path to any other. */
const readInside = Effect.fnUntraced(function* (folder: string, path: string) {
  const fs = yield* FileSystem.FileSystem
  const root = yield* fs.realPath(folder)
  const file = yield* fs
    .realPath(`${folder}/${path}`)
    .pipe(Effect.filterOrFail((real) => real === `${root}/${path}`))
  return yield* fs.readFileString(file)
})

const readFiles = Effect.fnUntraced(function* (folder: string) {
  const fs = yield* FileSystem.FileSystem
  const names = yield* fs.readDirectory(folder, { recursive: true })
  const paths = Arr.sort(names, Order.String)
  const files = yield* Effect.forEach(
    Arr.flatMap(paths, (path) =>
      Arr.map(
        Arr.filter(languages, (lang) => Str.endsWith(`.${lang}`)(path)),
        (lang) => ({ lang, path }),
      ),
    ),
    ({ lang, path }) =>
      readInside(folder, path).pipe(
        Effect.map((text) => Option.some({ lang, path, text })),
        Effect.catchTag('NoSuchElementError', () => Effect.succeedNone),
        // An editor that saves by a rename takes the file away for a moment after it was listed.
        Effect.catchReason('PlatformError', 'NotFound', () => Effect.succeedNone),
      ),
  )
  return Arr.getSomes(files)
})

const findDeclaration = (lines: ReadonlyArray<string>, name: string) => {
  const find = (indent: string, kinds: string) => {
    const declaration = new RegExp(
      `^${indent}(?:export )?(?:declare )?(?:abstract )?(?:${kinds}) ${name}\\b`,
    )
    return Arr.findFirstIndex(lines, (line) => declaration.test(line))
  }
  // The file's own before one inside a function, and a value before the type of its name.
  return find('', 'class|const|function').pipe(
    Option.orElse(() => find('', 'interface|type')),
    Option.orElse(() => find(' +', 'class|const|function|interface|type')),
  )
}

const shownLines = 8

/** What a card shows of the library. Fails where the file, or the place in it, is not found. */
const readExcerpt = Effect.fnUntraced(function* (
  library: string,
  { caption, line, name, path }: Citation,
) {
  const text = yield* readInside(library, path)
  const source = Str.split(text, '\n')
  const cited = yield* Effect.fromOption(
    Option.orElse(line, () =>
      Option.flatMap(name, (declared) =>
        Option.map(findDeclaration(source, declared), (index) => Num.increment(index)),
      ),
    ),
  )
  // A line that is empty, or past the end once the library has moved on, has nothing to show.
  yield* Effect.fromOption(
    Option.filter(Arr.get(source, cited - 1), (line) => Str.isNonEmpty(line)),
  )
  // Two lines lead to a cited one, but not the end of a doc. A declaration leads itself.
  const before = Option.isSome(line) ? Arr.takeRight(Arr.take(source, cited - 1), 2) : []
  const lead = Arr.dropWhile(before, (text) => /^\s*\*/.test(text))
  const rest = Arr.takeWhile(Arr.drop(source, cited - 1), (text) => Str.isNonEmpty(text))
  const lines = yield* colour(Arr.join(Arr.take([...lead, ...rest], shownLines), '\n'), 'ts')
  return { caption, cited, first: cited - lead.length, lines, path } satisfies Excerpt
})

const readLesson = Effect.fnUntraced(function* ({
  folder,
  root,
}: Record<'folder' | 'root', string>) {
  const texts = yield* readFiles(`${root}/${folder}`)
  const files = yield* Effect.forEach(texts, ({ lang, path, text }) =>
    Effect.map(colour(text, lang), (lines): LessonFile => ({ lines, path })),
  )
  const [excerpts, unshown] = yield* Effect.partition(
    Arr.flatMap(texts, ({ text }) => CodeText.buildCitations(text)),
    (citation) =>
      readExcerpt(`${root}/../../repos/effect/${libraryFolder}`, citation).pipe(
        Effect.mapError(() => citation),
      ),
  )
  return {
    api: Arr.dedupe(Arr.flatMap(texts, ({ text }) => CodeText.buildApiFiles(text))),
    cases: Arr.flatMap(texts, ({ text }) => CodeText.buildCases(text)),
    excerpts,
    files,
    sources: CodeText.buildSources(unshown),
  }
})

/**
 * Hands the site a lesson's files as they are on the disk, coloured, with the lines of the library
 * they cite, and tells it when a file is saved. Only a lesson's folder is answered, a citation is a
 * path in the library alone, and a link out of either is not followed, so no other file of the
 * machine can be asked for.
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
