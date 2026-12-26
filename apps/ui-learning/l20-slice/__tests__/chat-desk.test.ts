import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Number as Num, Ref } from 'effect'
import { HttpClient } from 'effect/http'
import { TestClock } from 'effect/testing'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Case, Locator, TestHost } from 'effect/ui/testing'

import { ChatDeskCases } from '#testing/l20-slice/chat-desk.test-fixture'
import { PageHttpClientLayer } from '#ui-learning/api/api.layer'
import { ChatDesk } from '#ui-learning/l20-slice/chat-desk'

const alert = HtmlLocator.role('alert')
const askButton = HtmlLocator.role('button', { name: 'Ask' })
const box = HtmlLocator.label('Message')
const chat = HtmlLocator.role('article')
const asked = Locator.text('Explain refs', { exact: true }).pipe(Locator.inside(chat))
const chats = {
  commands: HtmlLocator.role('button', { name: 'Commands' }),
  layers: HtmlLocator.role('button', { name: 'Layers' }),
  models: HtmlLocator.role('button', { name: 'Models' }),
}
const list = HtmlLocator.role('list', { name: 'Chats' })
const replying = Locator.text('The assistant is replying…').pipe(Locator.inside(chat))
const tryAgain = HtmlLocator.role('button', { name: 'Try again' })

// The page's own api, with a count of the calls sent to it, by a query or by any other way.
const layerCountedHttpClientTest = (calls: Ref.Ref<number>) =>
  Layer.effect(
    HttpClient.HttpClient,
    Effect.gen(function* () {
      const client = yield* HttpClient.HttpClient
      return HttpClient.transform(client, (answer) =>
        Effect.andThen(
          Ref.update(calls, (count) => Num.increment(count)),
          answer,
        ),
      )
    }),
  ).pipe(Layer.provide(PageHttpClientLayer))

// A chat picked, and its first read answered or lost. The api takes 400 ms for the list, and as
// long again for the chat.
const openedOn = Effect.fnUntraced(function* (
  desk: Case.Case<typeof ChatDesk>,
  picked: Locator.Locator,
) {
  const play = yield* HtmlPlay.fromCase(desk)
  yield* TestClock.adjust('400 millis')
  yield* play.click(picked)
  yield* TestClock.adjust('400 millis')
  return play
})

/*
 * Each test is `.fails` until you write what it asks for: it is green while it fails, and once it
 * passes the runner says "Expect test to fail". Take `.fails` off the one you work on.
 *
 * ⚛️ They click, type and read the page, and one counts the calls to the api. No test reads your
 *    Model, so a desk in one component and a desk in five pass alike.
 */
describe('ChatDesk', () => {
  // STEP 1
  it.effect.fails('says that it loads, then lists every chat', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatDeskCases.live)

      yield* play.expect(Locator.text('Loading the chats…')).toExist()

      yield* TestClock.adjust('400 millis')
      yield* play.expect(list).toHaveText('ModelsCommandsLayers')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.fails('lists the chats once the user tries again', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatDeskCases.listLost)
      yield* play.expect(alert).toExist()

      yield* play.click(tryAgain)
      yield* TestClock.adjust('400 millis')

      yield* play.expect(alert).toBeAbsent()
      yield* play.expect(list).toHaveText('ModelsCommandsLayers')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // STEP 2
  it.effect.fails('opens the chat the user picks, and marks it', () =>
    Effect.gen(function* () {
      const play = yield* openedOn(ChatDeskCases.live, chats.models)

      yield* play.expect(Locator.attr('aria-current', 'true')).toHaveText('Models')
      yield* play
        .expect(HtmlLocator.role('heading').pipe(Locator.inside(chat)))
        .toHaveText('Models')
      yield* play.expect(chat).toHaveText(/What is a Model\?.*All a component remembers/)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.fails('takes the old chat away once another one is picked', () =>
    Effect.gen(function* () {
      const play = yield* openedOn(ChatDeskCases.live, chats.models)

      yield* play.click(chats.commands)

      yield* play.expect(chat).toBeAbsent()
      yield* play.expect(Locator.attr('aria-current', 'true')).toHaveText('Commands')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.fails('shows a chat that could not be read once the user tries again', () =>
    Effect.gen(function* () {
      const play = yield* openedOn(ChatDeskCases.chatLost, chats.models)
      yield* play.expect(alert).toExist()

      yield* play.click(tryAgain)
      yield* TestClock.adjust('400 millis')

      yield* play.expect(alert).toBeAbsent()
      yield* play.expect(chat).toHaveText(/What is a Model\?/)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // STEP 3
  it.effect.fails('shows the reply once it comes, and then stops asking', () =>
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)
      const { counted } = Case.make(ChatDesk, {
        counted: { layer: layerCountedHttpClientTest(calls) },
      })
      const play = yield* openedOn(counted, chats.layers)
      yield* play.expect(replying).toExist()

      // The assistant needs 20 seconds for this one, counted from the load.
      yield* TestClock.adjust('22 seconds')

      yield* play.expect(chat).toHaveText(/It says how a service is made/)
      const before = yield* Ref.get(calls)
      yield* TestClock.adjust('10 seconds')
      assert.strictEqual(yield* Ref.get(calls), before)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // STEP 4
  it.effect.fails('shows the ask at once, in the open chat', () =>
    Effect.gen(function* () {
      const play = yield* openedOn(ChatDeskCases.live, chats.commands)
      yield* play.type(box, 'Explain refs')

      yield* play.click(askButton)

      yield* play.expect(asked).toExist()
      yield* play.expect(replying).toExist()
      yield* play.expect(box).toHaveValue('')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.fails('shows the reply to an ask', () =>
    Effect.gen(function* () {
      const play = yield* openedOn(ChatDeskCases.live, chats.commands)
      yield* play.type(box, ' Explain refs ')

      yield* play.click(askButton)
      // The assistant needs 3 seconds, and the api 400 ms for each call around them.
      yield* TestClock.adjust('6 seconds')

      yield* play.expect(chat).toHaveText(/A reply to "Explain refs"/)
      yield* play.expect(replying).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.fails('sends no blank ask', () =>
    Effect.gen(function* () {
      const play = yield* openedOn(ChatDeskCases.live, chats.models)
      yield* play.type(box, '  ')

      yield* play.click(askButton)

      yield* play.expect(replying).toBeAbsent()
      yield* play.expect(alert).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // STEP 5
  it.effect.fails('takes back the ask the api refuses, and says which', () =>
    Effect.gen(function* () {
      const play = yield* openedOn(ChatDeskCases.live, chats.layers)
      yield* play.type(box, 'Explain refs')
      yield* play.click(askButton)
      yield* play.expect(asked).toExist()

      yield* TestClock.adjust('400 millis')

      yield* play.expect(asked).toBeAbsent()
      yield* play.expect(alert).toHaveText(/still answering.*"Explain refs"/)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.fails('says which ask was lost on the way', () =>
    Effect.gen(function* () {
      const play = yield* openedOn(ChatDeskCases.askLost, chats.models)
      yield* play.type(box, 'Explain refs')

      yield* play.click(askButton)

      yield* play.expect(alert).toHaveText(/^(?!.*still answering).*"Explain refs"/)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.fails('takes the failure away once the user asks again', () =>
    Effect.gen(function* () {
      const play = yield* openedOn(ChatDeskCases.askLost, chats.models)
      yield* play.type(box, 'Explain refs')
      yield* play.click(askButton)
      yield* play.expect(alert).toExist()
      yield* play.type(box, 'Explain refs')

      yield* play.click(askButton)

      yield* play.expect(alert).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // STEP 6
  it.effect.fails('starts another chat with an empty box', () =>
    Effect.gen(function* () {
      const play = yield* openedOn(ChatDeskCases.live, chats.models)
      yield* play.type(box, 'Explain refs')

      yield* play.click(chats.commands)
      yield* TestClock.adjust('400 millis')

      yield* play.expect(box).toHaveValue('')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.fails('shows no refusal in another chat', () =>
    Effect.gen(function* () {
      const play = yield* openedOn(ChatDeskCases.live, chats.layers)
      yield* play.type(box, 'Explain refs')

      yield* play.click(askButton)
      yield* play.click(chats.models)
      yield* TestClock.adjust('400 millis')

      yield* play.expect(chat).toHaveText(/What is a Model\?/)
      yield* play.expect(alert).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.fails('keeps a refusal for when the user comes back to its chat', () =>
    Effect.gen(function* () {
      const play = yield* openedOn(ChatDeskCases.live, chats.layers)
      yield* play.type(box, 'Explain refs')

      yield* play.click(askButton)
      yield* play.click(chats.models)
      yield* TestClock.adjust('400 millis')
      yield* play.click(chats.layers)

      yield* play.expect(alert).toHaveText(/still answering.*"Explain refs"/)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.fails('keeps an ask while the user asks in another chat', () =>
    Effect.gen(function* () {
      // "Models" is read first, so that its box is there at once.
      const play = yield* openedOn(ChatDeskCases.live, chats.models)
      yield* play.click(chats.commands)
      yield* TestClock.adjust('400 millis')
      yield* play.type(box, 'Explain refs')

      yield* play.click(askButton)
      yield* play.click(chats.models)
      yield* play.expect(asked).toBeAbsent()
      yield* play.type(box, 'Explain views')
      yield* play.click(askButton)
      yield* TestClock.adjust('6 seconds')

      yield* play.expect(chat).toHaveText(/A reply to "Explain views"/)
      yield* play.click(chats.commands)
      yield* TestClock.adjust('2 seconds')
      yield* play.expect(chat).toHaveText(/A reply to "Explain refs"/)
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
