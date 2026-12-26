import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Option, Schema, String as Str } from 'effect'

import { Course, course, Lesson } from '#ui-learning/site/course'
import { effectTag } from '#ui-learning/site/references'

const app = `${import.meta.dirname}/../..`
const repo = `${app}/../..`

const lessons = Arr.flatMap(course, (group): ReadonlyArray<Lesson> => group.lessons)

const mainFiles = Arr.map(lessons, ({ folder, main, question, title }) => ({
  file: `${folder}/${main}`,
  question,
  title,
}))

const references = Arr.flatMap(lessons, ({ examples, folder, guide }) => [
  ...Arr.map(examples, (path) => ({ folder, path: `examples/ui/${path}` })),
  ...Arr.map(guide, (path) => ({ folder, path: `ai-docs/src/90_ui/${path}` })),
])

const ownServers = Arr.flatMap(lessons, ({ folder, ownServer }) =>
  ownServer === undefined ? [] : [{ folder, target: Str.replace('make ', '')(ownServer) }],
)

describe('course', () => {
  it('holds lessons as their schema wants them', () => {
    assert.deepStrictEqual(Schema.decodeUnknownSync(Schema.Array(Lesson))(lessons), lessons)
  })

  it.each(mainFiles)(
    'has the title and the question that $file opens with',
    async ({ file, question, title }) => {
      const code = await Bun.file(`${app}/${file}`).text()

      const line = Option.getOrThrow(
        Arr.findFirst(Str.split(code, '\n'), (row) => Str.startsWith(` * ${title}: `)(row)),
      )
      assert.strictEqual(
        line.replaceAll('`', '').replaceAll("'", '’').toLowerCase(),
        ` * ${title}: ${question}`.toLowerCase(),
      )
    },
  )

  it.each(references)('finds $path of $folder in repos/effect', async ({ path }) => {
    const { exitCode } = await Bun.$`test -e ${repo}/repos/effect/${path}`.nothrow().quiet()

    assert.strictEqual(exitCode, 0)
  })

  it.each(ownServers)('finds the target $target of $folder in the Makefile', async ({ target }) => {
    const makefile = await Bun.file(`${repo}/Makefile`).text()

    assert.include(makefile, `\n${target}:`)
  })

  it('links the release that the project pins', async () => {
    const root = await Bun.file(`${repo}/package.json`).text()

    assert.include(root, `"effect": "${Str.replace('effect@', '')(effectTag)}"`)
  })
})

describe('Course.getNumber', () => {
  it('counts the lessons from 1, in the order the course lists them', () => {
    assert.deepStrictEqual(
      Arr.map(lessons, (lesson) => Course.getNumber(lesson)),
      Arr.range(1, lessons.length),
    )
  })
})

describe('Course.getNeighbours', () => {
  it.each([
    { folder: 'l01-loop', next: Option.some('l02-command'), previous: Option.none() },
    {
      folder: 'l04-view-functions',
      next: Option.some('l05-slots'),
      previous: Option.some('l03-children'),
    },
  ])('gives the lessons around $folder, past the ends of its group', (row) => {
    const neighbours = Course.getNeighbours(Option.getOrThrow(Course.find(row.folder)))

    assert.deepStrictEqual(
      Option.map(neighbours.previous, (lesson) => lesson.folder),
      row.previous,
    )
    assert.deepStrictEqual(
      Option.map(neighbours.next, (lesson) => lesson.folder),
      row.next,
    )
  })

  it('gives no next one to the last', () => {
    const neighbours = Course.getNeighbours(Option.getOrThrow(Arr.last(lessons)))

    assert.isTrue(Option.isNone(neighbours.next))
  })
})
