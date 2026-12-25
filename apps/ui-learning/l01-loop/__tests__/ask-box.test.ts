import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, Story, TestHost } from 'effect/ui/testing'

import { AskBoxCases } from '#testing/l01-loop/ask-box.test-fixture'
import { AskBox, AskBoxMessage } from '#ui-learning/l01-loop/ask-box'

describe('AskBox', () => {
  // ⚛️ No render and no `act`: a `Story` calls `update` with a message and shows the Model after it.
  it.effect('keeps what the user types', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(AskBox, {})

      story.send(AskBoxMessage.UpdatedText({ text: 'Hi' }))

      assert.deepStrictEqual(story.model, { asked: null, text: 'Hi' })
    }),
  )

  it.effect('moves the text into the ask and empties the box', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(AskBox, {})
      story.given({ asked: null, text: 'Hi' })

      story.send(AskBoxMessage.SubmittedAsk())

      assert.deepStrictEqual(story.model, { asked: 'Hi', text: '' })
    }),
  )

  it.effect('hands back the same Model for a blank ask', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(AskBox, {})
      const before = story.given({ asked: null, text: '   ' }).model

      story.send(AskBoxMessage.SubmittedAsk())

      assert.strictEqual(story.model, before)
    }),
  )

  /*
   * ⚛️ Testing Library's `render` and `userEvent.click`: the whole loop, handler and view included,
   *    on a host that needs no browser and no jsdom.
   */
  it.effect('shows the ask once the user clicks Ask', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(AskBoxCases.typed)

      yield* play.click(HtmlLocator.role('button', { name: 'Ask' }))

      yield* play.expect(Locator.text('You asked: What is a Model?')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
