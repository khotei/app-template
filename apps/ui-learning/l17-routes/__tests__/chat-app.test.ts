import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { Router } from 'effect/ui'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ChatApp } from '#ui-learning/l17-routes/chat-app'
import { ChatRoute } from '#ui-learning/l17-routes/chat-route'

const box = HtmlLocator.label('Message')

const search = HtmlLocator.role('textbox', { name: 'Search chats' })

/*
 * ⚛️ `<MemoryRouter initialEntries={[url]}>`. `Router.memory` is a Router without a browser: the
 *    test gives it an address, and stands in for the browser's part, a followed link and Back.
 */
const layerChatAppTest = (url: string) =>
  Layer.merge(Router.memory({ routes: ChatRoute, url }), TestHost.layer())

const playApp = HtmlPlay.make(ChatApp, Router.props(ChatRoute))

describe('ChatApp', () => {
  it.effect.each([
    { title: 'Chats', url: '/' },
    { title: 'Models', url: '/chats/c1' },
    { title: 'Commands', url: '/chats/c2' },
    { title: 'No such page', url: '/nope' },
  ])('gives the page at $url the title "$title"', ({ title, url }) =>
    Effect.gen(function* () {
      const play = yield* playApp

      assert.strictEqual(play.root.head().title, title)
    }).pipe(Effect.provide(layerChatAppTest(url))),
  )

  it.effect('lists every chat, each a link to its own address', () =>
    Effect.gen(function* () {
      const play = yield* playApp

      yield* play.expect(HtmlLocator.role('list')).toHaveText('ModelsCommandsLayers')
      yield* play.expect(HtmlLocator.role('listitem')).toHaveCount(3)
      yield* play
        .expect(HtmlLocator.role('link', { name: 'Models' }))
        .toHaveAttribute('href', '/chats/c1')
      yield* play
        .expect(HtmlLocator.role('link', { name: 'Layers' }))
        .toHaveAttribute('href', '/chats/c3')
    }).pipe(Effect.provide(layerChatAppTest('/'))),
  )

  it.effect('opens the chat that the address names, and marks its link', () =>
    Effect.gen(function* () {
      const play = yield* playApp

      yield* play.expect(HtmlLocator.role('heading')).toHaveText('Commands')
      yield* play.expect(Locator.attr('aria-current', 'page')).toHaveText('Commands')
    }).pipe(Effect.provide(layerChatAppTest('/chats/c2'))),
  )

  it.effect('links a chat to every chat and to the list', () =>
    Effect.gen(function* () {
      const play = yield* playApp

      yield* play
        .expect(HtmlLocator.role('navigation', { name: 'Chats' }))
        .toHaveText('ModelsCommandsLayers')
      yield* play
        .expect(HtmlLocator.role('link', { name: 'Models' }))
        .toHaveAttribute('href', '/chats/c1')
      yield* play
        .expect(HtmlLocator.role('link', { name: 'Layers' }))
        .toHaveAttribute('href', '/chats/c3')
      yield* play
        .expect(HtmlLocator.role('link', { name: 'All chats' }))
        .toHaveAttribute('href', '/')
    }).pipe(Effect.provide(layerChatAppTest('/chats/c2'))),
  )

  it.effect.each([{ url: '/nope' }, { url: '/chats/c9' }])(
    'says that no page has the address $url',
    ({ url }) =>
      Effect.gen(function* () {
        const play = yield* playApp

        yield* play.expect(Locator.text('No page has this address.')).toExist()
      }).pipe(Effect.provide(layerChatAppTest(url))),
  )

  it.effect('starts another chat with an empty draft', () =>
    Effect.gen(function* () {
      const router = yield* Router.Router
      const play = yield* playApp
      yield* play.type(box, 'Half a')

      yield* router.navigate('/chats/c2')

      yield* play.expect(HtmlLocator.role('heading')).toHaveText('Commands')
      yield* play.expect(box).toHaveValue('')
    }).pipe(Effect.provide(layerChatAppTest('/chats/c1'))),
  )

  it.effect('brings the draft of a chat back with Back', () =>
    Effect.gen(function* () {
      const router = yield* Router.Router
      const play = yield* playApp
      yield* play.type(box, 'Half a')
      yield* router.navigate('/chats/c2')
      yield* play.type(box, 'Another')

      yield* router.back

      yield* play.expect(box).toHaveValue('Half a')
    }).pipe(Effect.provide(layerChatAppTest('/chats/c1'))),
  )

  it.effect.each([
    { typed: 'lay', url: '/?title=lay' },
    { typed: ' LAY ', url: '/?title=+LAY+' },
  ])('finds "Layers" at $url, with "$typed" in the box', ({ typed, url }) =>
    Effect.gen(function* () {
      const play = yield* playApp

      yield* play.expect(search).toHaveValue(typed)
      yield* play.expect(HtmlLocator.role('list')).toHaveText('Layers')
    }).pipe(Effect.provide(layerChatAppTest(url))),
  )

  it.effect('writes the search into the address', () =>
    Effect.gen(function* () {
      const router = yield* Router.Router
      const play = yield* playApp

      yield* play.type(search, 'lay')

      assert.strictEqual(router.location().url, '/?title=lay')
      yield* play.expect(search).toHaveValue('lay')
      yield* play.expect(HtmlLocator.role('list')).toHaveText('Layers')
    }).pipe(Effect.provide(layerChatAppTest('/'))),
  )

  it.effect('adds nothing to the history while the user types', () =>
    Effect.gen(function* () {
      const router = yield* Router.Router
      const play = yield* playApp

      yield* play.type(search, 'lay')

      assert.strictEqual(router.location().index, 0)
    }).pipe(Effect.provide(layerChatAppTest('/'))),
  )
})
