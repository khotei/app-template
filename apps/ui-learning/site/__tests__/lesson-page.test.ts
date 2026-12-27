import { describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { TestClock } from 'effect/testing'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { LessonPageCases } from '#testing/site/lesson-page.test-fixture'

const cases = HtmlLocator.role('combobox', { name: 'Shown' })
const code = HtmlLocator.role('tabpanel')
const files = HtmlLocator.role('tablist', { name: 'Files' })
const frame = Locator.tag('iframe')
const references = Locator.className('references')

const link = (name: string) => HtmlLocator.role('link', { name })

describe('LessonPage', () => {
  it.effect('opens on the main file, its neighbours next, code before looks, the tests last', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play.expect(files).toHaveText('chat-row.tschat-list.tschat-list.csschat-row.test.ts')
      yield* play.expect(code).toHaveText('/* * STEP 1. The row: one line. */')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('gives each piece of the code its colour', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play
        .expect(Locator.text(' * STEP 1. The row: one line.'))
        .toHaveAttribute('style', 'color:#59636e')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('leads to the line of each step', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play.expect(link('1. The row')).toHaveAttribute('href', '#line-2')
      yield* play.expect(Locator.attr('id', 'line-2')).toHaveText('* STEP 1. The row: one line.')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows the file the user picks', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play.click(HtmlLocator.role('tab', { name: 'chat-list.ts' }))

      yield* play.expect(code).toHaveText('// the list')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows the file the arrows reach', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play.keydown(HtmlLocator.role('tab', { name: 'chat-row.ts' }), 'ArrowRight')

      yield* play.expect(code).toHaveText('// the list')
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
      yield* play.expect(code).toHaveText('// the list')

      yield* TestClock.adjust('1 second')

      yield* play.expect(code).toHaveText('/* * STEP 1. The row: one line. */')
      yield* play
        .expect(Locator.tag('dl'))
        .toHaveText(/^Editnvim apps\/ui-learning\/l03-children\/chat-row\.ts/)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('runs the lesson at its own address, in a frame, and opens it alone in a new tab', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play.expect(frame).toHaveAttribute('src', 'http://lesson.localhost/l03-children')
      yield* play.expect(frame).toHaveAttribute('title', 'Children, live')
      const alone = link('Open the lesson alone, with the devtools')
      yield* play.expect(alone).toHaveAttribute('href', '/l03-children')
      yield* play.expect(alone).toHaveAttribute('target', '_blank')
      const workbench = link('Open the workbench')
      yield* play.expect(workbench).toHaveAttribute('href', '/__workbench/')
      yield* play.expect(workbench).toHaveAttribute('target', '_blank')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows a case of the workbench in place of the lesson, and the lesson again', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play.change(cases, 'ChatRow/renaming')
      yield* play
        .expect(frame)
        .toHaveAttribute('src', 'http://lesson.localhost/__workbench/ChatRow/renaming')
      yield* play.change(cases, '')

      yield* play.expect(frame).toHaveAttribute('src', 'http://lesson.localhost/l03-children')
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

  it.effect('edits the file the user picked', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play.click(HtmlLocator.role('tab', { name: 'chat-list.ts' }))

      yield* play
        .expect(Locator.tag('dl'))
        .toHaveText(/^Editnvim apps\/ui-learning\/l03-children\/chat-list\.ts/)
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
        .expect(link('ui/View.ts:562'))
        .toHaveAttribute('href', `${effect}/packages/effect/src/ui/View.ts#L562`)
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
            '05_state/20_resetting-a-draft.ts',
            'Example appsrepos/effect/examples/ui/counters',
            'The library, where the lesson cites itrepos/effect/packages/effect/src/ui/View.tsChild',
            'API pageseffect.websiteui/View',
            'The library’s source, where the lesson speaks of itrepos/effect/packages/effect/src/',
            'Equal props, ui/internal/kernel.ts:1770, and ui/View.ts:562.',
            'ui/internal/kernel.ts:1770export const pairs ui/View.ts:562): void => { if',
          ].join(''),
        )
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('numbers the lines of a source from the first one it shows', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(LessonPageCases.live)

      yield* play.expect(Locator.attr('style', '--first:561')).toHaveText('): void => { if')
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
      yield* play.expect(cases).toBeAbsent()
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
      text: 'The files cannot be read. Check that make ui-learning-dev runs: the next save shows them again.',
    },
  ])('says where the files are $name', ({ opened, text }) =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(opened)

      yield* play.expect(Locator.text(text)).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
