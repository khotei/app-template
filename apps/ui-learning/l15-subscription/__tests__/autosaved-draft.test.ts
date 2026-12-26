import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Ref } from 'effect'
import { TestClock } from 'effect/testing'
import { Component } from 'effect/ui'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, Story, TestHost } from 'effect/ui/testing'

import { AutosavedDraftCases } from '#testing/l15-subscription/autosaved-draft.test-fixture'
import {
  AutosavedDraftMessage,
  AutosavedDraftNoDeps,
  SaveDraft,
} from '#ui-learning/l15-subscription/autosaved-draft'

const box = HtmlLocator.label('Message')

/** Inside the section, so that a test also sees the class the CSS finds it by. */
const status = HtmlLocator.role('status').pipe(Locator.inside(Locator.className('autosaved-draft')))

/**
 * The draft on the page, over a save that writes down each text it is told and takes 3 seconds.
 *
 * ⚛️ A mocked module. The double is another body for the same `SaveDraft`, so its `mode` holds here
 *    too. A `Ref` is a variable that Effects read and change, here a new one for each test.
 *    `Effect.andThen` runs one Effect after another.
 */
const playRecorded = Effect.gen(function* () {
  const saves = yield* Ref.make<ReadonlyArray<string>>([])
  const SaveDraftTest = SaveDraft.toLayer(({ text }) =>
    Ref.update(saves, (texts) => Arr.append(texts, text)).pipe(
      Effect.andThen(Effect.sleep('3 seconds')),
      Effect.as(AutosavedDraftMessage.SucceededSaveDraft({ text })),
    ),
  )
  const play = yield* HtmlPlay.make(Component.provide(AutosavedDraftNoDeps, SaveDraftTest), {})
  return { play, saves }
})

describe('AutosavedDraft', () => {
  // ⚛️ No fake timers: the timer is an `Effect.sleep`, so the second lesson's `TestClock` moves it.
  it.effect('saves once, two seconds after the last key', () =>
    Effect.gen(function* () {
      const { play, saves } = yield* playRecorded
      yield* play.type(box, 'H')
      yield* TestClock.adjust('1 second')
      yield* play.type(box, 'Hi')

      yield* TestClock.adjust('1999 millis')
      const justBefore = yield* Ref.get(saves)
      yield* TestClock.adjust('1 millis')

      assert.deepStrictEqual(justBefore, [])
      assert.deepStrictEqual(yield* Ref.get(saves), ['Hi'])
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // ⚛️ A `Story` runs no Stream either. It lists the keys of those that would run.
  it.effect('lists a timer for the draft while it is unsaved', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(AutosavedDraftNoDeps, {})

      story.send(AutosavedDraftMessage.UpdatedDraft({ text: 'Hi' }))

      assert.include(story.subscriptions, 'autosave:"Hi"')
    }),
  )

  it.effect('runs no timer once the text is as it was saved', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(AutosavedDraftNoDeps, {})
      story.given({ draft: 'Hi!', saved: 'Hi' })

      story.send(AutosavedDraftMessage.UpdatedDraft({ text: 'Hi' }))

      assert.deepStrictEqual(story.subscriptions, [])
    }),
  )

  it.effect('starts a save only once the one before it has ended', () =>
    Effect.gen(function* () {
      const { play, saves } = yield* playRecorded
      yield* play.type(box, 'Hi')
      yield* TestClock.adjust('2 seconds')
      yield* play.type(box, 'Hi!')

      yield* TestClock.adjust('2999 millis')
      const justBefore = yield* Ref.get(saves)
      yield* TestClock.adjust('1 millis')

      assert.deepStrictEqual(justBefore, ['Hi'])
      assert.deepStrictEqual(yield* Ref.get(saves), ['Hi', 'Hi!'])
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('saves what was typed while a save ran', () =>
    Effect.gen(function* () {
      const { play, saves } = yield* playRecorded
      yield* play.type(box, 'Hi')
      yield* TestClock.adjust('4 seconds')
      yield* play.type(box, 'Hi!')

      yield* TestClock.adjust('2 seconds')

      assert.deepStrictEqual(yield* Ref.get(saves), ['Hi', 'Hi!'])
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('calls an empty draft saved', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(AutosavedDraftCases.empty)

      yield* play.expect(box).toHaveValue('')
      yield* play.expect(status).toHaveText('Saved')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says whether the draft is saved', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(AutosavedDraftCases.empty)

      yield* play.type(box, 'Hi')

      yield* play.expect(status).toHaveText('Not saved yet')
      yield* TestClock.adjust('2 seconds')
      yield* play.expect(status).toHaveText('Saving…')
      yield* TestClock.adjust('2999 millis')
      yield* play.expect(status).toHaveText('Saving…')
      yield* TestClock.adjust('1 millis')
      yield* play.expect(status).toHaveText('Saved')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect("shows the Model's draft in the box", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(AutosavedDraftCases.unsaved)

      yield* play.expect(box).toHaveValue('Hi')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // What a save of the lesson's file does to the page: the Model comes back, and no timer with it.
  it.effect('saves an unsaved draft it starts with', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(AutosavedDraftCases.unsaved)

      yield* TestClock.adjust('5 seconds')

      assert.deepStrictEqual(play.root.model(), { draft: 'Hi', saved: 'Hi' })
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
