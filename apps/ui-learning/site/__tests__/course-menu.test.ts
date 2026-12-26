import { describe, it } from '@effect/vitest'
import { Array as Arr, Effect } from 'effect'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { CourseMenuCases } from '#testing/site/course-menu.test-fixture'
import { course, type Lesson } from '#ui-learning/site/course'

const command = HtmlLocator.role('menuitem', { name: /Work that ends/ })
const headless = HtmlLocator.role('menuitem', { name: /Behaviour without markup/ })
const menu = HtmlLocator.role('menu')
const question = Locator.className('course-menu__question')
const trigger = Locator.className('course-menu__trigger')

describe('CourseMenu', () => {
  it.effect('names the lesson of the page on its button and marks it in the list', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(CourseMenuCases.onLesson)

      yield* play.expect(trigger).toHaveText('6. Behaviour without markup')
      yield* play.expect(headless).toHaveAttribute('aria-current', 'page')
      yield* play.expect(Locator.attr('aria-current', 'page')).toHaveCount(1)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('links every lesson, in its group, by its own page', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(CourseMenuCases.onLesson)

      const lessons = Arr.flatMap(course, (group): ReadonlyArray<Lesson> => group.lessons)
      yield* play.expect(HtmlLocator.role('menuitem')).toHaveCount(lessons.length)
      yield* play
        .expect(HtmlLocator.role('group', { name: 'Data' }))
        .toHaveText('Data12Server data13A write14A form')
      yield* play.expect(command).toHaveAttribute('href', '/lessons/l02-command')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says the question of the lesson the arrows are on, and none before', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(CourseMenuCases.start)
      yield* play.click(trigger)
      yield* play.expect(question).toHaveText('')

      yield* play.keydown(menu, 'ArrowDown')
      yield* play.keydown(menu, 'ArrowDown')

      yield* play.expect(question).toHaveText('Where does the await go?')
      yield* play.expect(question).toHaveAttribute('id', 'course-menu-question')
      yield* play.expect(command).toHaveAttribute('aria-describedby', 'course-menu-question')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('closes on Escape', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(CourseMenuCases.onLesson)
      yield* play.expect(trigger).toHaveAttribute('aria-expanded', 'true')

      yield* play.keydown(menu, 'Escape')

      yield* play.expect(trigger).toHaveAttribute('aria-expanded', 'false')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('closes once a lesson is picked', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(CourseMenuCases.onLesson)
      yield* play.expect(trigger).toHaveAttribute('aria-expanded', 'true')

      yield* play.click(command)

      yield* play.expect(trigger).toHaveAttribute('aria-expanded', 'false')
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
