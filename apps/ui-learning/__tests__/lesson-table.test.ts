import { assert, describe, it } from '@effect/vitest'
import { Option } from 'effect'

import { LessonTable } from '#ui-learning/lesson-table.util'

const lessons = { 'l01-loop': 'the loop', 'l02-command': 'the command' }

describe('LessonTable.pick', () => {
  it.each([
    { expected: Option.some('the loop'), name: 'the lesson of a folder', pathname: '/l01-loop' },
    {
      expected: Option.some('the loop'),
      name: 'the same lesson below its folder',
      pathname: '/l01-loop/chats/1',
    },
    {
      expected: Option.none(),
      name: 'no lesson at an unknown folder',
      pathname: '/no-such-lesson',
    },
    { expected: Option.none(), name: 'no lesson at the root', pathname: '/' },
  ])('picks $name', ({ expected, pathname }) => {
    assert.deepStrictEqual(LessonTable.pick(lessons, pathname), expected)
  })
})

describe('LessonTable.toLessonPath', () => {
  it.each([
    { expected: '/l02-command', name: 'the newest lesson for the root', pathname: '/' },
    { expected: '/l01-loop', name: 'any other path as it is', pathname: '/l01-loop' },
  ])('gives $name', ({ expected, pathname }) => {
    assert.strictEqual(LessonTable.toLessonPath(lessons, pathname), expected)
  })
})
