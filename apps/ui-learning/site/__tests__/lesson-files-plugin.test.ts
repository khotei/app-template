import { createServer } from 'vite'

import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import { Effect, FileSystem, Schema } from 'effect'

import { savedEvent } from '#ui-learning/site/lesson-address'
import { type CodeLines, LessonCode } from '#ui-learning/site/lesson-files'
import { lessonFilesPlugin } from '#ui-learning/site/lesson-files-plugin'

const decodeCode = Schema.decodeEffect(Schema.fromJsonString(LessonCode))

const toText = (lines: CodeLines) =>
  lines.map((tokens) => tokens.map(({ text }) => text).join('')).join('\n')

const view = `/**
 * A doc.
 */
export const attr = (name: string) => {
  const make = 1
  if (name === '') return
  // On.
  return make
}

const makeStream = 2

const make = 3

namespace Element {
  export const reset = 4
}

export interface Slot {}

export const Slot = 5

export type Name = string
`

/** A dev server with the plugin alone, over a folder that holds one lesson and one other folder. */
const served = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const repository = yield* fs.makeTempDirectoryScoped()
  const root = `${repository}/apps/ui-learning`
  const library = `${repository}/repos/effect/packages/effect/src/ui`
  yield* fs.makeDirectory(library, { recursive: true })
  yield* fs.writeFileString(`${library}/View.ts`, view)
  yield* fs.makeDirectory(`${root}/l01-loop/__tests__`, { recursive: true })
  yield* fs.writeFileString(`${root}/l01-loop/ask-box.ts`, 'the component')
  yield* fs.writeFileString(`${root}/l01-loop/ask-box.css`, 'the look')
  yield* fs.writeFileString(`${root}/l01-loop/index.html`, 'the page')
  yield* fs.writeFileString(`${root}/l01-loop/notes.md`, 'no code')
  yield* fs.writeFileString(`${root}/l01-loop/__tests__/ask-box.test.ts`, 'the test')
  yield* fs.makeDirectory(`${root}/api/l02-copy`, { recursive: true })
  yield* fs.writeFileString(`${root}/api/l02-copy/chat.ts`, 'the api')
  const vite = yield* Effect.acquireRelease(
    Effect.promise(async () => {
      const server = await createServer({
        configFile: false,
        logLevel: 'silent',
        optimizeDeps: { noDiscovery: true },
        plugins: [lessonFilesPlugin()],
        root,
        server: { port: 0, watch: null, ws: false },
      })
      return server.listen()
    }),
    (server) => Effect.promise(() => server.close()),
  )
  const get = (path: string) =>
    Effect.promise(async () => {
      const response = await fetch(`${vite.resolvedUrls?.local[0]}__lesson-files/${path}`)
      return { status: response.status, text: await response.text() }
    })
  return { get, library, root, vite }
})

describe('lessonFilesPlugin', () => {
  it.effect('answers with the code of a lesson, by the paths from its folder', () =>
    Effect.gen(function* () {
      const { get } = yield* served

      const { text } = yield* get('l01-loop')

      const { files } = yield* decodeCode(text)
      assert.deepStrictEqual(
        files.map(({ lines, path }) => ({ path, text: toText(lines) })),
        [
          { path: '__tests__/ask-box.test.ts', text: 'the test' },
          { path: 'ask-box.css', text: 'the look' },
          { path: 'ask-box.ts', text: 'the component' },
          { path: 'index.html', text: 'the page' },
        ],
      )
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )

  it.effect.each([
    { file: 'ask-box.ts', piece: { color: '#CF222E', text: 'const' }, text: 'const a = 1' },
    { file: 'ask-box.css', piece: { color: '#CF222E', text: 'px' }, text: 'a { top: 1px }' },
    { file: 'index.html', piece: { color: '#59636E', text: '<!-- a -->' }, text: '<!-- a -->' },
  ])('colours $file by its own language', ({ file, piece, text }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { get, root } = yield* served
      yield* fs.writeFileString(`${root}/l01-loop/${file}`, text)

      const answer = yield* get('l01-loop')

      const { files } = yield* decodeCode(answer.text)
      const pieces = files.filter(({ path }) => path === file).flatMap(({ lines }) => lines.flat())
      assert.deepInclude(pieces, piece)
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )

  it.effect.each([
    {
      cited: '`ui/View.ts:1`',
      expected: { cited: 1, first: 1, last: '  return make' },
      name: 'the first line, which none leads to',
    },
    {
      cited: '`ui/View.ts:2`',
      expected: { cited: 2, first: 1, last: '  return make' },
      name: 'the second line, from the one before it',
    },
    {
      cited: '`ui/View.ts:6`',
      expected: { cited: 6, first: 4, last: '}' },
      name: 'a line, from two lines before it',
    },
    {
      cited: '`ui/View.ts:4`',
      expected: { cited: 4, first: 4, last: '}' },
      name: 'a line, without the end of the doc before it',
    },
    {
      cited: '`ui/View.ts › make`',
      expected: { cited: 13, first: 13, last: 'const make = 3' },
      name: "a name, from the file's own declaration of it",
    },
    {
      cited: '`ui/View.ts › Slot`',
      expected: { cited: 21, first: 21, last: 'export const Slot = 5' },
      name: 'a value, not at the type of its name',
    },
    {
      cited: '`ui/View.ts › Name`',
      expected: { cited: 23, first: 23, last: 'export type Name = string' },
      name: 'a type that no value shares its name with',
    },
    {
      cited: '`ui/View.ts › reset`',
      expected: { cited: 16, first: 16, last: '}' },
      name: 'a name that is declared inside another',
    },
  ])('shows the source at $name', ({ cited: citation, expected }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { get, root } = yield* served
      yield* fs.writeFileString(`${root}/l01-loop/ask-box.ts`, `// It stops: ${citation}.`)

      const { text } = yield* get('l01-loop')

      const { excerpts, sources } = yield* decodeCode(text)
      assert.deepStrictEqual(
        excerpts.map(({ caption, cited, first, lines }) => ({
          caption,
          cited,
          first,
          last: toText(lines).split('\n').at(-1),
        })),
        [{ caption: `It stops: ${citation}.`, ...expected }],
      )
      assert.deepStrictEqual(sources, [])
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )

  it.effect.each([
    { length: 8, name: 'all eight of a source that has no more' },
    { length: 9, name: 'eight of a source that has nine' },
  ])('shows $name', ({ length }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { get, root } = yield* served
      const long = Array.from({ length }, (_, index) => `f(${index + 1})`).join('\n')
      yield* fs.writeFileString(`${root}/../../repos/effect/packages/effect/src/ui/View.ts`, long)
      yield* fs.writeFileString(`${root}/l01-loop/ask-box.ts`, '// It stops: `ui/View.ts:3`.')

      const { text } = yield* get('l01-loop')

      const { excerpts } = yield* decodeCode(text)
      assert.deepStrictEqual(
        excerpts.map(({ lines }) => toText(lines).split('\n')),
        [['f(1)', 'f(2)', 'f(3)', 'f(4)', 'f(5)', 'f(6)', 'f(7)', 'f(8)']],
      )
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )

  it.effect.each([
    { cited: '`ui/Gone.ts:3`', source: { names: [], path: 'ui/Gone.ts' } },
    { cited: '`ui/View.ts › gone`', source: { names: ['gone'], path: 'ui/View.ts' } },
    { cited: '`ui/View.ts › Slot.key`', source: { names: ['Slot.key'], path: 'ui/View.ts' } },
    { cited: '`ui/View.ts`', source: { names: [], path: 'ui/View.ts' } },
    { cited: '`ui/View.ts:0`', source: { names: [], path: 'ui/View.ts' } },
    { cited: '`ui/View.ts:10`', source: { names: [], path: 'ui/View.ts' } },
    { cited: '`ui/View.ts:99`', source: { names: [], path: 'ui/View.ts' } },
    { cited: '`ui/Linked.ts:1`', source: { names: [], path: 'ui/Linked.ts' } },
  ])('keeps a citation it shows no line of as a source: $cited', ({ cited, source }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { get, library, root } = yield* served
      yield* fs.writeFileString(`${root}/l01-loop/ask-box.ts`, `// It stops: ${cited}.`)
      yield* fs.symlink(`${root}/api/l02-copy/chat.ts`, `${library}/Linked.ts`)

      const { text } = yield* get('l01-loop')

      const { excerpts, sources } = yield* decodeCode(text)
      assert.deepStrictEqual({ excerpts, sources }, { excerpts: [], sources: [source] })
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )

  it.effect('names a file of the api once, whichever files of the lesson import it', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { get, root } = yield* served
      const text = "import { ChatId } from '#ui-learning/api/chat.model'"
      yield* fs.writeFileString(`${root}/l01-loop/ask-box.ts`, text)
      yield* fs.writeFileString(`${root}/l01-loop/__tests__/ask-box.test.ts`, text)

      const answer = yield* get('l01-loop')

      const { api } = yield* decodeCode(answer.text)
      assert.deepStrictEqual(api, ['api/chat.model.ts'])
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )

  it.effect("names the workbench's cases that a fixture of the lesson makes", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { get, root } = yield* served
      const text = 'export const A = Case.make(AskBox, { empty: {} })\n'
      yield* fs.writeFileString(`${root}/l01-loop/__tests__/ask-box.test-fixture.ts`, text)

      const answer = yield* get('l01-loop')

      const { cases } = yield* decodeCode(answer.text)
      assert.deepStrictEqual(cases, ['AskBox/empty'])
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )

  it.effect.each([
    { link: 'chat.ts', name: 'a file', target: 'api/l02-copy/chat.ts' },
    { link: 'copy', name: 'the files of a folder', target: 'api/l02-copy' },
  ])('leaves out $name that a link reaches outside the lesson', ({ link, target }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { get, root } = yield* served
      yield* fs.symlink(`${root}/${target}`, `${root}/l01-loop/${link}`)

      const { text } = yield* get('l01-loop')

      const { files } = yield* decodeCode(text)
      assert.deepStrictEqual(
        files.map(({ path }) => path),
        ['__tests__/ask-box.test.ts', 'ask-box.css', 'ask-box.ts', 'index.html'],
      )
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )

  it.effect('leaves out a file that is gone once it is read', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { get, root } = yield* served
      yield* fs.symlink(`${root}/nowhere.ts`, `${root}/l01-loop/chat.ts`)

      const { text } = yield* get('l01-loop')

      const { files } = yield* decodeCode(text)
      assert.deepStrictEqual(
        files.map(({ path }) => path),
        ['__tests__/ask-box.test.ts', 'ask-box.css', 'ask-box.ts', 'index.html'],
      )
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )

  it.effect('fails for a lesson that has no folder', () =>
    Effect.gen(function* () {
      const { get } = yield* served

      const { status } = yield* get('l20-slice')

      assert.strictEqual(status, 500)
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )

  it.effect.each(['api', 'api/l02-copy', 'l01-loop/__tests__'])(
    'reads nothing for a path that is no lesson: %s',
    (path) =>
      Effect.gen(function* () {
        const { get } = yield* served

        const { text } = yield* get(path)

        assert.notInclude(text, '"path"')
      }).pipe(Effect.provide(BunFileSystem.layer)),
  )

  it.effect('tells the page of each save', () =>
    Effect.gen(function* () {
      const { vite } = yield* served
      const sent: Array<unknown> = []
      vite.ws.send = (...args: ReadonlyArray<unknown>) => {
        sent.push(...args)
      }

      vite.watcher.emit('all', 'change', 'l01-loop/ask-box.ts')

      assert.deepStrictEqual(sent, [savedEvent])
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )
})
