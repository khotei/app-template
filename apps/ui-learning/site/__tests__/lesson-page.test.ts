import { describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { TestClock } from 'effect/testing'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { LessonPageCases } from '#testing/site/lesson-page.test-fixture'

const code = HtmlLocator.role('tabpanel')
const files = HtmlLocator.role('tablist', { name: 'Files' })
const frame = Locator.tag('iframe')
const references = Locator.className('references')

const link = (name: string) => HtmlLocator.role('link', { name })

describe('LessonPage', () => {
  it.effect('opens on the main file, with its neighbours next and the tests last', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play.expect(files).toHaveText('chat-row.tschat-list.tschat-row.test.ts')
      yield* play
        .expect(code)
        .toHaveText("import { Html } from 'effect/ui/html' // `ui/View.ts › Child`")
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows the file the user picks', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play.click(HtmlLocator.role('tab', { name: 'chat-list.ts' }))

      yield* play.expect(code).toHaveText('// STEP 4')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows the file the arrows reach', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play.keydown(HtmlLocator.role('tab', { name: 'chat-row.ts' }), 'ArrowRight')

      yield* play.expect(code).toHaveText('// STEP 4')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('keeps the answer behind its summary', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play
        .expect(Locator.tag('details'))
        .toHaveText(/^Show the answerA child is a component with its own Model/)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('goes back to the main file once the picked one is gone', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.renamed)
      yield* play.expect(code).toHaveText('// STEP 4')

      yield* TestClock.adjust('1 second')

      yield* play
        .expect(code)
        .toHaveText("import { Html } from 'effect/ui/html' // `ui/View.ts › Child`")
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('runs the lesson at its own address, in a frame named after it', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play.expect(frame).toHaveAttribute('src', 'http://lesson.localhost/l03-children')
      yield* play.expect(frame).toHaveAttribute('title', 'Children, live')
      yield* play
        .expect(link('Open the lesson alone, with the devtools'))
        .toHaveAttribute('href', '/l03-children')
      yield* play.expect(link('Open the workbench')).toHaveAttribute('href', '/__workbench/')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('gives the commands that edit and test the lesson', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play
        .expect(Locator.tag('dl'))
        .toHaveText(
          'Editnvim apps/ui-learning/l03-children/chat-row.tsTestbun --bun vitest run --project unit apps/ui-learning/l03-children',
        )
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('links the guide, the examples, and what the code cites with its API page', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      const effect = 'https://github.com/Effect-TS/effect/blob/effect@4.2.1'
      yield* play
        .expect(link('02_composition/10_children.ts'))
        .toHaveAttribute('href', `${effect}/ai-docs/src/90_ui/02_composition/10_children.ts`)
      yield* play.expect(link('counters')).toHaveAttribute('href', `${effect}/examples/ui/counters`)
      yield* play
        .expect(link('ui/View.ts'))
        .toHaveAttribute('href', `${effect}/packages/effect/src/ui/View.ts`)
      yield* play
        .expect(link('ui/View'))
        .toHaveAttribute('href', 'https://effect.website/docs/v4/api/effect/ui/View')
      yield* play
        .expect(references)
        .toHaveText(
          [
            'Read on',
            'The guiderepos/effect/ai-docs/src/90_ui/',
            '02_composition/10_children.ts05_state/10_who-owns-the-state.ts',
            'Example appsrepos/effect/examples/ui/counters',
            'The library, where the lesson cites itrepos/effect/packages/effect/src/ui/View.tsChild',
            'API pageseffect.websiteui/View',
          ].join(''),
        )
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says how to run a lesson that has a server of its own, and runs none', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.ownServer)

      yield* play
        .expect(Locator.tag('dl'))
        .toHaveText(
          'Editnvim apps/ui-learning/l21-next/next.tsTestbun --bun vitest run --project unit apps/ui-learning/l21-nextRunmake next',
        )
      yield* play
        .expect(Locator.className('lesson__note'))
        .toHaveText(
          'This lesson has a server of its own, so it is not live here. Run the command above, then open /l21-next at the address it prints.',
        )
      yield* play.expect(frame).toBeAbsent()
      yield* play.expect(link('Open the lesson alone, with the devtools')).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('heads no group of references that is empty', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.ownServer)

      yield* play.expect(HtmlLocator.role('heading', { level: 3 })).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.each([
    { name: 'while it waits', opened: LessonPageCases.loading, text: 'Reading the files…' },
    {
      name: 'once they are refused',
      opened: LessonPageCases.unavailable,
      text: 'The files cannot be read. Run make ui-learning-dev, then reload the page.',
    },
  ])('says where the files are $name', ({ opened, text }) =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(opened)

      yield* play.expect(Locator.text(text)).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
