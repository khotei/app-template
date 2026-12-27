import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer } from 'effect'
import { HttpClient, HttpClientRequest, HttpClientResponse } from 'effect/http'
import { Router } from 'effect/ui'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { nothingFound } from '#testing/site/lesson-page.test-fixture'
import { course, type Lesson } from '#ui-learning/site/course'
import { Site } from '#ui-learning/site/site'
import { SiteRoute } from '#ui-learning/site/site-route'

const heading = (name: string) => HtmlLocator.role('heading', { level: 1, name })
const link = (name: string) => HtmlLocator.role('link', { name })
const menu = HtmlLocator.role('menu')
const picked = HtmlLocator.role('menuitem', { name: /Behaviour without markup/ })
const steps = HtmlLocator.role('navigation', { name: 'Neighbouring lessons' })
const trigger = Locator.className('course-menu__trigger')

const loop = 'How does a click become a new screen without hooks?'

// Every lesson has the same two files here: what a page shows of them is `lesson-page.test.ts`'s.
const SameFilesTest = Layer.succeed(
  HttpClient.HttpClient,
  HttpClient.make((request) =>
    Effect.succeed(
      HttpClientResponse.fromWeb(
        request,
        Response.json({
          ...nothingFound,
          files: [
            { lines: [[{ color: '', text: 'a' }]], path: 'a.ts' },
            { lines: [[{ color: '', text: 'b' }]], path: 'b.ts' },
          ],
        }),
      ),
    ),
  ).pipe(HttpClient.mapRequest(HttpClientRequest.prependUrl('http://localhost'))),
)

const layerSiteTest = (url: string) =>
  Layer.mergeAll(Router.memory({ routes: SiteRoute, url }), SameFilesTest, TestHost.layer())

const opened = HtmlPlay.make(
  Site,
  Effect.map(Router.props(SiteRoute), ({ route }) => ({
    lessonOrigin: 'http://lesson.localhost',
    route,
  })),
)

describe('Site', () => {
  it.effect('starts with every question of the course', () =>
    Effect.gen(function* () {
      const play = yield* opened

      const lessons = Arr.flatMap(course, (group): ReadonlyArray<Lesson> => group.lessons)
      yield* play.expect(HtmlLocator.role('listitem')).toHaveCount(lessons.length)
      yield* play.expect(link(loop)).toHaveAttribute('href', '/lessons/l01-loop')
      yield* play
        .expect(Locator.className('start__lead'))
        .toHaveText(/^Each lesson answers one\. Use it live/)
      yield* play.expect(link('Begin with the loop')).toHaveAttribute('href', '/lessons/l01-loop')
      yield* play.expect(steps).toBeAbsent()
      assert.strictEqual(play.root.head().title, 'Learning effect/ui')
    }).pipe(Effect.provide(layerSiteTest('/'))),
  )

  it.effect('has the name that index.html gives a lesson alone', () =>
    Effect.gen(function* () {
      const play = yield* opened

      const page = yield* Effect.promise(() =>
        Bun.file(`${import.meta.dirname}/../../index.html`).text(),
      )
      assert.include(page, `<title>${play.root.head().title}</title>`)
    }).pipe(Effect.provide(layerSiteTest('/'))),
  )

  it.effect('draws the course as its groups, one count over them all', () =>
    Effect.gen(function* () {
      const play = yield* opened

      yield* play.expect(heading('The questions a React developer asks of effect/ui')).toExist()
      yield* play.expect(HtmlLocator.role('heading', { level: 2 })).toHaveCount(4)
      yield* play.expect(HtmlLocator.role('heading', { level: 2, name: 'Data' })).toExist()
      yield* play
        .expect(Locator.attr('start', '12').pipe(Locator.inside(Locator.tag('section'))))
        .toHaveText(/^Who fetches.*Where do a field’s errors live\?A form/)
    }).pipe(Effect.provide(layerSiteTest('/'))),
  )

  it.effect('opens a lesson at its address, between its neighbours', () =>
    Effect.gen(function* () {
      const play = yield* opened

      yield* play.expect(heading('Where does the await go?')).toExist()
      yield* play.expect(steps).toHaveText('The loopChildren')
      yield* play.expect(link('effect/ui')).toHaveAttribute('href', '/')
      yield* play.expect(link('The loop')).toHaveAttribute('href', '/lessons/l01-loop')
      yield* play.expect(link('The loop')).toHaveAttribute('rel', 'prev')
      yield* play.expect(link('Children')).toHaveAttribute('href', '/lessons/l03-children')
      yield* play.expect(link('Children')).toHaveAttribute('rel', 'next')
      assert.strictEqual(play.root.head().title, 'Work that ends | Learning effect/ui')
    }).pipe(Effect.provide(layerSiteTest('/lessons/l02-command'))),
  )

  it.effect('follows the address to another lesson', () =>
    Effect.gen(function* () {
      const router = yield* Router.Router
      const play = yield* opened

      yield* router.navigate('/lessons/l01-loop')

      yield* play.expect(heading(loop)).toExist()
      yield* play.expect(trigger).toHaveText('1. The loop')
    }).pipe(Effect.provide(layerSiteTest('/lessons/l02-command'))),
  )

  it.effect('opens the lesson that Space picks in the menu', () =>
    Effect.gen(function* () {
      const play = yield* opened
      yield* play.click(trigger)

      yield* play.keydown(picked, ' ')
      yield* play.fire(picked, 'keyup', { key: ' ' })

      yield* play.expect(heading('What does Radix become?')).toExist()
      yield* play.expect(trigger).toHaveAttribute('aria-expanded', 'false')
    }).pipe(Effect.provide(layerSiteTest('/lessons/l02-command'))),
  )

  it.effect('takes a Space inside a typed title for a letter', () =>
    Effect.gen(function* () {
      const play = yield* opened
      yield* play.click(trigger)
      yield* play.keydown(menu, 'b')

      yield* play.keydown(picked, ' ')
      yield* play.fire(picked, 'keyup', { key: ' ' })

      yield* play.expect(heading('Where does the await go?')).toExist()
      yield* play.expect(trigger).toHaveAttribute('aria-expanded', 'true')
    }).pipe(Effect.provide(layerSiteTest('/lessons/l02-command'))),
  )

  it.effect('goes back to the lesson before', () =>
    Effect.gen(function* () {
      const router = yield* Router.Router
      const play = yield* opened
      yield* router.navigate('/lessons/l01-loop')
      yield* play.expect(heading(loop)).toExist()

      yield* router.back

      yield* play.expect(heading('Where does the await go?')).toExist()
      yield* play.expect(trigger).toHaveText('2. Work that ends')
    }).pipe(Effect.provide(layerSiteTest('/lessons/l02-command'))),
  )

  it.effect('opens the next lesson on its own first file', () =>
    Effect.gen(function* () {
      const router = yield* Router.Router
      const play = yield* opened
      yield* play.click(HtmlLocator.role('tab', { name: 'b.ts' }))
      yield* play.expect(HtmlLocator.role('tabpanel')).toHaveText('b')

      yield* router.navigate('/lessons/l03-children')

      yield* play.expect(HtmlLocator.role('tabpanel')).toHaveText('a')
    }).pipe(Effect.provide(layerSiteTest('/lessons/l02-command'))),
  )

  it.effect.each(['/lessons/l99-none', '/nowhere'])('says that no lesson is at %s', (url) =>
    Effect.gen(function* () {
      const play = yield* opened

      yield* play.expect(heading('No lesson has this address')).toExist()
      yield* play.expect(link('Every question of the course')).toHaveAttribute('href', '/')
      yield* play.expect(trigger).toHaveText('Lessons')
    }).pipe(Effect.provide(layerSiteTest(url))),
  )
})
