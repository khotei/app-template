import { assert, describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ChatSwitcherCases } from '#testing/l10-big-component/chat-switcher.test-fixture'

const box = HtmlLocator.label('Message')

const search = HtmlLocator.role('textbox', { name: 'Search chats' })

const send = HtmlLocator.role('button', { name: 'Send' })

const chats = {
  commands: HtmlLocator.role('button', { name: 'Commands' }),
  layers: HtmlLocator.role('button', { name: 'Layers' }),
  models: HtmlLocator.role('button', { name: 'Models' }),
}

/*
 * The whole component with its real editors, as in the third lesson. No fragment and no slice has a
 * test of its own: they are how the component is written, and a test sees what it does.
 */
describe('ChatSwitcher', () => {
  it.effect('starts with three chats and asks for a pick', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSwitcherCases.start)

      yield* play.expect(HtmlLocator.role('listitem')).toHaveCount(3)
      yield* play.expect(Locator.text('Pick a chat.')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('marks the open chat in the list, and no other', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSwitcherCases.start)

      yield* play.click(chats.layers)

      yield* play.expect(Locator.attr('aria-current', 'true')).toHaveText('Layers')
      yield* play.expect(HtmlLocator.role('heading')).toHaveText('Layers')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('keeps the draft of a chat while another one is open', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSwitcherCases.open)
      yield* play.type(box, 'Half a')
      yield* play.click(chats.layers)

      yield* play.click(chats.commands)

      yield* play.expect(box).toHaveValue('Half a')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('gives each chat a draft of its own', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSwitcherCases.open)
      yield* play.type(box, 'Half a')

      yield* play.click(chats.layers)

      yield* play.expect(box).toHaveValue('')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // A list that is scrolled up keeps its place in the element, which this host does not scroll.
  it.effect('draws another chat with elements of its own', () =>
    Effect.gen(function* () {
      const section = Locator.className('chat-switcher__chat')
      const play = yield* HtmlPlay.fromCase(ChatSwitcherCases.open)
      const before = play.root.get(section)

      yield* play.click(chats.layers)

      assert.notStrictEqual(play.root.get(section), before)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('puts a message at the end of the chat it was written in', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSwitcherCases.open)
      yield* play.click(chats.layers)
      yield* play.type(box, 'What is a Layer?')
      yield* play.click(send)
      yield* play.type(box, 'And a Scope?')

      yield* play.click(send)

      assert.deepStrictEqual(play.root.model(), {
        chats: [
          { id: 'c1', messages: [], title: 'Models' },
          { id: 'c2', messages: ['What is a Command?'], title: 'Commands' },
          { id: 'c3', messages: ['What is a Layer?', 'And a Scope?'], title: 'Layers' },
        ],
        open: Option.some('c3'),
        search: '',
      })
      yield* play.expect(Locator.text('And a Scope?')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.each([{ text: 'lay' }, { text: ' LAY ' }])('finds "Layers" by "$text"', ({ text }) =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSwitcherCases.start)

      yield* play.type(search, text)

      yield* play.expect(chats.layers).toExist()
      yield* play.expect(chats.models).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('keeps the search when the user opens a chat', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSwitcherCases.start)
      yield* play.type(search, 'lay')

      yield* play.click(chats.layers)

      yield* play.expect(search).toHaveValue('lay')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('empties the search once the user sends a message', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSwitcherCases.open)
      yield* play.type(search, 'com')
      yield* play.type(box, 'And a Layer?')

      yield* play.click(send)

      yield* play.expect(search).toHaveValue('')
      yield* play.expect(chats.models).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('empties the search once the user clicks Clear', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSwitcherCases.start)
      yield* play.type(search, 'lay')

      yield* play.click(HtmlLocator.role('button', { name: 'Clear' }))

      yield* play.expect(search).toHaveValue('')
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
