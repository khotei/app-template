import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { TestClock } from 'effect/testing'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ChatAsksCases } from '#testing/l13-write/chat-asks.test-fixture'

const box = HtmlLocator.label('Message')
const askButton = HtmlLocator.role('button', { name: 'Ask' })
const alert = HtmlLocator.role('alert')
const list = HtmlLocator.role('list').pipe(Locator.inside(Locator.className('chat-asks')))
const sending = HtmlLocator.role('status')

/*
 * ⚛️ No mocked server: `live` runs the api's own handlers, and their 400 ms are the `TestClock`'s.
 *    The chat is there after the first 400.
 */
const opened = Effect.gen(function* () {
  const play = yield* HtmlPlay.fromCase(ChatAsksCases.live)
  yield* TestClock.adjust('400 millis')
  return play
})

describe('ChatAsks', () => {
  it.effect('offers the box once the chat is loaded', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatAsksCases.live)
      yield* play.expect(Locator.text('Loading the chat…')).toExist()
      yield* play.expect(box).toBeAbsent()

      yield* TestClock.adjust('400 millis')

      yield* play.expect(list).toHaveText('What is a Model?')
      yield* play.expect(box).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('reads the chat once, however often the user comes back to the page', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatAsksCases.sending)
      yield* play.expect(list).toExist()

      yield* TestHost.setVisible(false)
      yield* TestClock.adjust('1 hour')
      yield* TestHost.setVisible(true)

      yield* play.expect(list).toExist()
      assert.strictEqual(play.root.fetches().length, 1)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says that the chat could not be loaded, and reads it once the user tries again', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatAsksCases.unloaded)
      yield* play.expect(alert).toHaveText('The chat could not be loaded.Try again')

      yield* play.click(HtmlLocator.role('button', { name: 'Try again' }))

      yield* play.expect(list).toHaveText('What is a Layer?')
      yield* play.expect(alert).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows the ask at once', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatAsksCases.sending)
      yield* play.type(box, ' Hi ')

      yield* play.click(askButton)

      yield* play.expect(list).toHaveText('What is a Layer?Hi')
      yield* play.expect(sending).toHaveText('Sending…')
      yield* play.expect(box).toHaveValue('')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows both of two asks sent in a hurry', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatAsksCases.sending)
      yield* play.type(box, 'first')
      yield* play.click(askButton)
      yield* play.type(box, 'second')

      yield* play.click(askButton)

      yield* play.expect(list).toHaveText('What is a Layer?firstsecond')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('sends no blank ask', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatAsksCases.sending)
      yield* play.type(box, '  ')

      yield* play.click(askButton)

      yield* play.expect(sending).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('keeps the ask the api takes', () =>
    Effect.gen(function* () {
      const play = yield* opened
      yield* play.type(box, 'Hi')

      yield* play.click(askButton)
      // The answer to the ask, then the chat read again: `settle` lets that read start in between.
      yield* TestClock.adjust('400 millis')
      yield* TestHost.settle
      yield* TestClock.adjust('400 millis')

      yield* play.expect(sending).toBeAbsent()
      yield* play.expect(alert).toBeAbsent()
      yield* play.expect(list).toHaveText('What is a Model?Hi')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('takes back the ask the api refuses, and says why', () =>
    Effect.gen(function* () {
      const play = yield* opened
      yield* play.type(box, 'Hi')
      yield* play.click(askButton)
      yield* play.type(box, 'again')
      yield* play.click(askButton)
      yield* play.expect(list).toHaveText('What is a Model?Hiagain')

      yield* TestClock.adjust('400 millis')

      yield* play.expect(list).toHaveText('What is a Model?Hi')
      yield* play
        .expect(alert)
        .toHaveText('The assistant is still answering, and did not take "again"')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says that something went wrong when the call is lost', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatAsksCases.unclear)

      yield* play.click(askButton)

      yield* play
        .expect(alert)
        .toHaveText('Something went wrong while sending "What is a Command?"')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('takes the refusal away once the user asks again', () =>
    Effect.gen(function* () {
      const play = yield* opened
      yield* play.type(box, 'first')
      yield* play.click(askButton)
      yield* play.type(box, 'second')
      yield* play.click(askButton)
      yield* TestClock.adjust('400 millis')
      yield* play.expect(alert).toExist()
      yield* play.type(box, 'third')

      yield* play.click(askButton)

      yield* play.expect(alert).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
