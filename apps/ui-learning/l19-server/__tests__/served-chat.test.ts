// @vitest-environment happy-dom
import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer } from 'effect'
import { TestClock } from 'effect/testing'
import { Router } from 'effect/ui'
import { HtmlLocator, HtmlPlay, ssr } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ApiClientTest, ServedChatCases } from '#testing/l19-server/served-chat.test-fixture'
import { SearchChats, ServedChat, ServedChatRoute } from '#ui-learning/l19-server/served-chat'

const hideReply = HtmlLocator.role('button', { name: 'Hide the reply' })
const showReply = HtmlLocator.role('button', { name: 'Show the reply' })

/*
 * ⚛️ `renderToString`, `hydrateRoot` and a spy on `console.error`. `ssr` draws the page as the
 *    server does, adopts it in a new document as the browser does, and fails where the two
 *    disagree: a node drawn again, a Model that differs, a query asked twice. It needs a DOM, which
 *    the first line of this file asks for.
 *
 * What each side brings to the page: its address, and a client of the api.
 */
const BothSidesTest = Layer.merge(
  Router.memory({ routes: ServedChatRoute, url: '/l19-server' }),
  ApiClientTest,
).pipe(Layer.provideMerge(TestHost.layer()))

describe('ServedChat', () => {
  it.effect('adopts the page that the server drew', () =>
    Effect.gen(function* () {
      const page = yield* ssr(ServedChat, Router.props(ServedChatRoute))

      assert.deepStrictEqual(page.adopted, ['/ServedChat'])
    }).pipe(Effect.provide(BothSidesTest)),
  )

  it.effect('asks in the browser for the list alone', () =>
    Effect.gen(function* () {
      const page = yield* ssr(ServedChat, Router.props(ServedChatRoute))

      assert.deepStrictEqual(
        Arr.map(page.root.fetches(), ({ query }) => query),
        [SearchChats.key],
      )
      yield* TestClock.adjust('400 millis')
      const items = Arr.fromIterable(page.container.querySelectorAll('ul li'))
      assert.deepStrictEqual(
        Arr.map(items, (item) => item.textContent),
        ['Models', 'Commands', 'Layers'],
      )
    }).pipe(Effect.provide(BothSidesTest)),
  )

  it.effect('answers a click on the button that the server drew', () =>
    Effect.gen(function* () {
      const page = yield* ssr(ServedChat, Router.props(ServedChatRoute))

      page.container.querySelector('button')?.click()
      yield* TestHost.settle

      assert.include(page.container.textContent, 'All a component remembers, as one value.')
    }).pipe(Effect.provide(BothSidesTest)),
  )

  it.effect('shows the reply', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ServedChatCases.start)
      yield* TestClock.adjust('400 millis')

      yield* play.click(showReply)

      yield* play.expect(hideReply).toHaveAttribute('aria-expanded', 'true')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('hides the reply again', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ServedChatCases.start)
      yield* TestClock.adjust('400 millis')
      yield* play.click(showReply)

      yield* play.click(hideReply)

      yield* play.expect(showReply).toHaveAttribute('aria-expanded', 'false')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says that the chat and the list load', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ServedChatCases.start)

      yield* play.expect(Locator.text('Loading the chat…')).toExist()
      yield* play.expect(Locator.text('Loading the chats…')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says that the chat and the list could not be read', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ServedChatCases.unavailable)

      yield* play
        .expect(Locator.text('This chat could not be read.'))
        .toHaveAttribute('role', 'alert')
      yield* play
        .expect(Locator.text('The chats could not be read.'))
        .toHaveAttribute('role', 'alert')
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
