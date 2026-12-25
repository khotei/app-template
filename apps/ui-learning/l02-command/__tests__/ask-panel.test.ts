import { assert, describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'
import { TestClock } from 'effect/testing'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, Story, TestHost } from 'effect/ui/testing'

import { AskPanelCases } from '#testing/l02-command/ask-panel.test-fixture'
import {
  AskPanelMessage,
  AskPanelNoDeps,
  AskStatus,
  SendAsk,
  SuggestAsk,
} from '#ui-learning/l02-command/ask-panel'

const box = HtmlLocator.label('Message')
const askButton = HtmlLocator.role('button', { name: 'Ask' })

const idle = { status: AskStatus.Idle(), suggestion: Option.none(), text: '' }

describe('AskPanel', () => {
  /*
   * ⚛️ No mocked `fetch`: a `Story` runs no Command. It lists what `update` returned, and the test
   *    says how the work ended.
   * ⚠️ A story may not end with work pending, hence `resolve`.
   */
  it.effect('waits for a reply once the user submits', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(AskPanelNoDeps, {})
      story.given({ ...idle, suggestion: Option.some('What is a Command?'), text: ' Hi ' })

      story.send(AskPanelMessage.SubmittedAsk())

      assert.deepStrictEqual(story.model, { ...idle, status: AskStatus.Waiting({ ask: 'Hi' }) })
      story.expectExact(SendAsk.make({ ask: 'Hi' }))
      story.resolve(SendAsk, AskPanelMessage.SucceededSendAsk({ ask: 'Hi', reply: 'Hello' }))
    }),
  )

  it.effect('refuses a second ask while one waits', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(AskPanelNoDeps, {})
      const before = story.given({
        ...idle,
        status: AskStatus.Waiting({ ask: 'first' }),
        text: 'second',
      }).model

      story.send(AskPanelMessage.SubmittedAsk())

      assert.strictEqual(story.model, before)
      story.expectNone()
    }),
  )

  /*
   * ⚛️ No fake timers to install: `it.effect` starts a `TestClock` at 0, and the 2 seconds pass
   *    when the test says so.
   */
  it.effect('shows the reply once it comes', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(AskPanelCases.empty)
      yield* play.type(box, 'Hi')

      yield* play.click(askButton)

      yield* play.expect(Locator.text('Waiting for a reply to "Hi"')).toExist()
      yield* play.expect(askButton).toHaveAttribute('data-waiting')
      yield* TestClock.adjust('2 seconds')
      yield* play.expect(Locator.text('You asked: Hi')).toExist()
      yield* play.expect(Locator.text('A reply to "Hi"')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says that no reply came once the ask fails', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(AskPanelCases.empty)
      yield* play.type(box, 'please fail')

      yield* play.click(askButton)
      yield* TestClock.adjust('2 seconds')

      yield* play.expect(Locator.text('No reply to "please fail"')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('keeps the suggestion for the newest text, whichever ends last', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(AskPanelCases.empty)

      yield* play.type(box, 'H')
      yield* play.type(box, 'What is a C')
      yield* TestClock.adjust('2 seconds')

      yield* play.expect(Locator.text('Suggestion: What is a Command?')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('drops the suggestion still on its way once the user asks', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(AskPanelCases.empty)
      yield* play.type(box, 'What')

      yield* play.click(askButton)
      yield* TestClock.adjust('2 seconds')

      yield* play.expect(Locator.text('Suggestion:')).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('takes the old suggestion away once the text changes', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(AskPanelNoDeps, {})
      story.given({ ...idle, suggestion: Option.some('What is a Command?'), text: 'What' })

      story.send(AskPanelMessage.UpdatedText({ text: 'zzz' }))

      assert.deepStrictEqual(story.model, { ...idle, text: 'zzz' })
      story.resolve(SuggestAsk, AskPanelMessage.CompletedSuggestAsk({ suggestion: Option.none() }))
    }),
  )

  it.effect('suggests nothing for an empty box', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(AskPanelCases.empty)
      yield* play.type(box, 'What')

      yield* play.type(box, '')
      yield* TestClock.adjust('2 seconds')

      yield* play.expect(Locator.text('Suggestion:')).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // ⚛️ The page's save is one pure function of the Model, so the test calls it and saves no page.
  it('saves an ask that waits as one with no reply', () => {
    const { restore } = AskPanelNoDeps.definition
    const waiting = { ...idle, status: AskStatus.Waiting({ ask: 'Hi' }), text: 'next' }

    const saved = restore && restore(waiting, {})

    assert.deepStrictEqual(saved, {
      ...idle,
      status: AskStatus.Failed({ ask: 'Hi' }),
      text: 'next',
    })
  })
})
