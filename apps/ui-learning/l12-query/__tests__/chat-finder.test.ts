import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { TestClock } from 'effect/testing'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ChatFinderCases } from '#testing/l12-query/chat-finder.test-fixture'

const alert = HtmlLocator.role('alert')
const box = HtmlLocator.label('Chat title')
const chat = HtmlLocator.role('article')
const commands = HtmlLocator.role('button', { name: 'Commands' })
const layers = HtmlLocator.role('button', { name: 'Layers' })
const models = HtmlLocator.role('button', { name: 'Models' })
const tryAgain = HtmlLocator.role('button', { name: 'Try again' })

/*
 * ⚛️ No `waitFor` and no fake server. Over the page's own api every case but two runs whole, and
 *    its 400 ms and the assistant's 20 seconds pass when the test's clock says so.
 */
const opened = Effect.gen(function* () {
  const play = yield* HtmlPlay.fromCase(ChatFinderCases.start)
  yield* TestClock.adjust('400 millis')
  return play
})

// Past the first read of a chat, which fails.
const openedOnModels = Effect.gen(function* () {
  const play = yield* opened
  yield* play.click(models)
  yield* play.click(tryAgain)
  yield* TestClock.adjust('400 millis')
  return play
})

describe('ChatFinder', () => {
  it.effect('says that it loads, then lists every chat', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatFinderCases.start)

      yield* play.expect(Locator.text('Loading the chats…')).toExist()

      yield* TestClock.adjust('400 millis')
      yield* play.expect(HtmlLocator.role('list')).toHaveText('ModelsCommandsLayers')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('searches once the typing stops', () =>
    Effect.gen(function* () {
      const play = yield* opened

      yield* play.type(box, 'l')
      yield* TestClock.adjust('299 millis')
      yield* play.type(box, 'la')
      yield* TestClock.adjust('299 millis')

      assert.strictEqual(play.root.fetches().length, 1)
      yield* TestClock.adjust('1 millis')
      assert.strictEqual(play.root.fetches().length, 2)
      yield* TestClock.adjust('400 millis')
      yield* play.expect(HtmlLocator.role('list')).toHaveText('Layers')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('keeps the old list, marked busy, until the new one is there', () =>
    Effect.gen(function* () {
      const play = yield* opened

      yield* play.type(box, 'la')

      yield* play.expect(HtmlLocator.role('list')).toHaveText('ModelsCommandsLayers')
      yield* play.expect(HtmlLocator.role('list')).toHaveAttribute('aria-busy', 'true')
      yield* TestClock.adjust('700 millis')
      yield* play.expect(HtmlLocator.role('list')).toHaveAttribute('aria-busy', 'false')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('answers a title typed again within a minute with no new request', () =>
    Effect.gen(function* () {
      const play = yield* opened
      yield* play.type(box, 'la')
      yield* TestClock.adjust('700 millis')
      const before = play.root.fetches().length

      yield* play.type(box, '')

      yield* play.expect(HtmlLocator.role('list')).toHaveText('ModelsCommandsLayers')
      assert.strictEqual(play.root.fetches().length, before)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('keeps the focus on a chat that the new list has too', () =>
    Effect.gen(function* () {
      const play = yield* opened
      yield* play.type(box, 'lay')
      yield* play.focus(layers)

      yield* TestClock.adjust('700 millis')

      yield* play.expect(HtmlLocator.role('list')).toHaveText('Layers')
      yield* play.expect(layers).toBeFocused()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says that no chat has the title in the box', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatFinderCases.nothing)

      yield* TestClock.adjust('400 millis')

      yield* play.expect(box).toHaveValue('zzz')
      yield* play.expect(Locator.text('No chat has this title.')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says that it searches, once the title that no chat has is changed', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatFinderCases.nothing)
      yield* TestClock.adjust('400 millis')

      yield* play.type(box, 'lay')

      yield* play.expect(Locator.text('Searching…')).toExist()
      yield* play.expect(Locator.text('No chat has this title.')).toBeAbsent()
      yield* TestClock.adjust('700 millis')
      yield* play.expect(HtmlLocator.role('list')).toHaveText('Layers')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says that the search failed', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatFinderCases.unavailable)

      yield* play.expect(alert).toHaveText('The search failed. Change the title to try again.')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('reads no chat before one is picked', () =>
    Effect.gen(function* () {
      const play = yield* opened

      yield* play.expect(Locator.text('Pick a chat to read it.')).toExist()
      assert.strictEqual(play.root.fetches().length, 1)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('marks the chat the user picks', () =>
    Effect.gen(function* () {
      const play = yield* opened

      yield* play.click(models)

      yield* play.expect(models).toHaveAttribute('aria-current', 'true')
      yield* play.expect(commands).toHaveAttribute('aria-current', 'false')
      yield* play.expect(layers).toHaveAttribute('aria-current', 'false')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says that a chat could not be read', () =>
    Effect.gen(function* () {
      const play = yield* opened

      yield* play.click(models)

      yield* play.expect(alert).toHaveText('This chat could not be read.Try again')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows the chat once the user tries again', () =>
    Effect.gen(function* () {
      const play = yield* opened
      yield* play.click(models)

      yield* play.click(tryAgain)

      yield* play.expect(alert).toHaveText('This chat could not be read.Trying again…')
      yield* TestClock.adjust('400 millis')
      yield* play.expect(alert).toBeAbsent()
      yield* play.expect(HtmlLocator.role('heading')).toHaveText('Models')
      yield* play.expect(chat).toHaveText(/What is a Model\?/)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('reads a chat that failed again once the user is back on the tab', () =>
    Effect.gen(function* () {
      const play = yield* opened
      yield* play.click(models)
      yield* TestHost.setVisible(false)

      yield* TestHost.setVisible(true)

      yield* play.expect(alert).toHaveText('This chat could not be read.Trying again…')
      yield* TestClock.adjust('400 millis')
      yield* play.expect(chat).toHaveText(/What is a Model\?/)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('takes the old chat away once another one is picked', () =>
    Effect.gen(function* () {
      const play = yield* openedOnModels

      yield* play.click(commands)

      yield* play.expect(chat).toBeAbsent()
      yield* play.expect(Locator.text('Loading the chat…')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows a chat read less than a minute ago with no new request', () =>
    Effect.gen(function* () {
      const play = yield* openedOnModels
      yield* play.click(commands)
      yield* TestClock.adjust('400 millis')
      const before = play.root.fetches().length

      yield* play.click(models)

      yield* play.expect(HtmlLocator.role('heading')).toHaveText('Models')
      assert.strictEqual(play.root.fetches().length, before)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows a chat read over a minute ago at once, and reads it again', () =>
    Effect.gen(function* () {
      const play = yield* openedOnModels
      yield* play.click(commands)
      yield* TestClock.adjust('2 minutes')
      const before = play.root.fetches().length

      yield* play.click(models)

      yield* play.expect(HtmlLocator.role('heading')).toHaveText('Models')
      assert.strictEqual(play.root.fetches().length, before + 1)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows the reply once it comes, and then stops asking', () =>
    Effect.gen(function* () {
      const play = yield* openedOnModels
      yield* play.click(layers)

      yield* TestClock.adjust('400 millis')
      yield* play.expect(chat).toHaveText(/The assistant is replying…$/)

      yield* TestClock.adjust('22 seconds')
      yield* play.expect(chat).toHaveText(/It says how a service is made/)
      const before = play.root.fetches().length
      yield* TestClock.adjust('10 seconds')
      assert.strictEqual(play.root.fetches().length, before)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('stops asking once a poll fails', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatFinderCases.cut)

      yield* TestClock.adjust('10 seconds')

      yield* play.expect(tryAgain).toExist()
      assert.strictEqual(play.root.fetches().length, 3)
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
