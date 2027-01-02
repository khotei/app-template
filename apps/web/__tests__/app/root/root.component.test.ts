import { fileURLToPath } from 'node:url'

import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import {
  Array as Arr,
  ConfigProvider,
  Effect,
  FileSystem,
  Layer,
  Option,
  Order,
  Schema,
} from 'effect'
import { HttpRouter, HttpServerRequest, HttpServerResponse } from 'effect/http'
import { TestClock } from 'effect/testing'
import { Router } from 'effect/ui'
import { HtmlServer } from 'effect/ui/html'
import { layerHttp } from 'effect/ui/html/HtmlServerHttp'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ChatId, ChatNotFoundError } from '@app-template/domain/chat'
import { chatId } from '@app-template/domain/chat/testing'
import { ApiClientEvent, ApiClientEvents, IdentityUnknownError } from '@app-template/ui/api-client'
import {
  answerBroken,
  answerDown,
  answerJson,
  type ApiAnswer,
  apiUrl,
  scriptApi,
  unanswered,
} from '@app-template/ui/api-client/testing'
import {
  answerPageAt,
  apiChat,
  apiFirstMessageAt,
  apiSecondMessage,
  apiSureMessage,
  apiTitledChatAt,
  chatNotFoundError,
  firstQuestion,
  messagesPath,
  secondQuestion,
} from '@app-template/ui/chat/testing'
import { answerRegistered, knownIdentityAnswers } from '@app-template/ui/identity/testing'

import { Root, RootNoDeps } from '#app/root/root.component'
import { RootLayer } from '#app/root/root.layer'
import { PagesRoute } from '#pages/pages.route'

const documentPath = fileURLToPath(new URL('../../../index.html', import.meta.url))

const chat = PagesRoute.Chat.href({ params: { chatId } })
const anotherChatId = ChatId.make('01980000-0000-7000-8000-0000000000ff')
const anotherChat = PagesRoute.Chat.href({ params: { chatId: anotherChatId } })
const home = PagesRoute.Home.href()
const ask = `POST ${messagesPath}`
const reads = `GET ${messagesPath}`
const anotherReads = `GET /chats/${anotherChatId}/messages`

/** The api's address, in the page's settings. */
const WebConfigTest = ConfigProvider.layer(ConfigProvider.fromUnknown({ VITE_API_URL: apiUrl }))

/** A browser that opens `url`, its `fetch` the script's, the api's address in the page's settings. */
const layerBrowserTest = (url: string, fetch: ReturnType<typeof scriptApi>['fetch']) =>
  Layer.mergeAll(WebConfigTest, Router.memory({ routes: PagesRoute, url }), fetch).pipe(
    Layer.provideMerge(TestHost.layer()),
  )

const answerUnknown = answerJson(
  Schema.encodeSync(IdentityUnknownError)(new IdentityUnknownError()),
  401,
)
const answerStarted = answerJson([apiFirstMessageAt('started')])
const answerReplied = answerJson([apiFirstMessageAt('completed'), apiSureMessage])
const answerNoChats = answerJson({ items: [], nextCursor: null })

/** The answers of an api that knows the user, the chat's messages read as `messages`. */
const knownUser = (...messages: ReadonlyArray<ApiAnswer>) => ({
  ...knownIdentityAnswers,
  [reads]: messages,
})

/** What the side panel asks for beside every page, however often: a user with no chats. */
const panelAnswers = {
  'GET /chats': Arr.replicate(answerNoChats, 9),
}

/**
 * An api that gives `answers`, and the side panel its own, so that no request of the panel is of
 * concern to a case about a page: `calls` leaves the panel's out.
 */
const scriptPage = (answers: Parameters<typeof scriptApi>[0]) => {
  const { calls, fetch } = scriptApi({ ...panelAnswers, ...answers })
  return {
    calls: Effect.map(calls, (sent) => Arr.filter(sent, (call) => !(call in panelAnswers))),
    fetch,
  }
}

const main = HtmlLocator.role('main')
const alert = HtmlLocator.role('alert').pipe(Locator.inside(main))
const field = HtmlLocator.role('textbox', { name: 'Message' })
const message = HtmlLocator.role('listitem')
const reply = HtmlLocator.role('article', { name: 'Reply' })
const send = HtmlLocator.role('button', { name: 'Send' })

/** Every notice in the tree, a closed one whose exit has not ended included. */
const anyNotice = HtmlLocator.role('alertdialog')

/**
 * The notices while they are open. A closed one stays in the tree until its exit transition ends,
 * which no Play runs.
 */
const notice = anyNotice.pipe(Locator.and(Locator.not(Locator.attr('data-ending-style'))))

const panelButton = HtmlLocator.role('button', { name: /^(Open|Close) the chat list$/ }).pipe(
  Locator.inside(HtmlLocator.role('navigation', { name: 'Chats' })),
)
const lisbonRow = HtmlLocator.role('link', { name: 'Weekend in Lisbon' })
const noChats = Locator.text('No chats yet')
const listBroken = Locator.text('The chat list broke. Reload the page.')
const newChat = HtmlLocator.role('link', { name: 'New chat' })
const tip = Locator.text('New chat').pipe(Locator.and(Locator.attr('data-open')))

/** The panel of a phone while it is open: a closed one stays in the tree as a closed notice does. */
const drawer = HtmlLocator.role('dialog', { name: 'Chats' }).pipe(
  Locator.and(Locator.not(Locator.attr('data-ending-style'))),
)
const drawerButton = HtmlLocator.role('button', { name: 'Open the chat list' }).pipe(
  Locator.inside(main),
)

const list = { method: 'GET', url: `${apiUrl}${messagesPath}` }
const lost = ApiClientEvent.RequestFailed({ ...list, status: Option.none() })

/** `routes`' handler: one app for every request it answers. */
const serveRoutes = <E>(routes: Layer.Layer<never, E, HttpRouter.HttpRouter>) =>
  Effect.map(
    HttpRouter.toHttpEffect(routes),
    (app) => (request: Request) =>
      app.pipe(
        Effect.provideService(
          HttpServerRequest.HttpServerRequest,
          HttpServerRequest.fromWeb(request),
        ),
        Effect.map((response) => HttpServerResponse.toWeb(response)),
      ),
  )

describe('Root', () => {
  describe('recognition', () => {
    it.effect(
      'draws a spinner, and calls nothing more, while the api is asked for the user',
      () => {
        const { calls, fetch } = scriptApi({ ...panelAnswers, 'POST /identity': [unanswered] })
        return Effect.gen(function* () {
          const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))

          yield* play.expect(HtmlLocator.role('status', { name: 'Loading…' })).toHaveCount(1)

          assert.deepStrictEqual(yield* calls, ['POST /identity'])
        }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
      },
    )

    it.effect(
      'says in place of the page, and in no notice, that the browser kept no cookie',
      () => {
        const { calls, fetch } = scriptApi({
          ...panelAnswers,
          'GET /identity': [answerUnknown],
          'POST /identity': [answerRegistered],
        })
        return Effect.gen(function* () {
          const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))

          yield* play
            .expect(alert)
            .toHaveText(
              'Your browser blocks cookies. Allow them for this site, then reload the page.',
            )

          yield* play.expect(notice).toBeAbsent()
          yield* play.expect(HtmlLocator.role('button', { name: 'Try again' })).toBeAbsent()
          assert.deepStrictEqual(yield* calls, ['POST /identity', 'GET /identity'])
        }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
      },
    )

    it.effect('says in place of the page, and in no notice, that the api is lost', () => {
      const { fetch } = scriptPage({ 'POST /identity': [answerDown] })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))

        yield* play.expect(alert).toHaveText('The app could not load. Try again in a minute.')

        yield* play.expect(notice).toBeAbsent()
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('draws the page once a user not recognised is, by another try', () => {
      const { fetch } = scriptPage({
        ...knownUser(answerReplied),
        'POST /identity': [answerJson({}, 400), answerRegistered],
      })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.expect(alert).toHaveText('The app could not load. Try again in a minute.')

        yield* play.click(HtmlLocator.role('button', { name: 'Try again' }))

        yield* play.expect(reply).toHaveCount(1)
        yield* play.expect(alert).toBeAbsent()
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('is asked for anew by a page opened again, which its history brings back', () => {
      const { calls, fetch } = scriptApi({
        ...panelAnswers,
        ...knownUser(answerReplied),
        'POST /identity': [answerRegistered, unanswered],
      })
      return Effect.gen(function* () {
        const router = yield* Router.Router
        yield* Effect.scoped(
          Effect.gen(function* () {
            const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
            yield* play.expect(reply).toHaveCount(1)
            yield* router.navigate(home)
            yield* play.expect(field).toHaveCount(1)
          }),
        )
        yield* router.back

        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))

        yield* play.expect(HtmlLocator.role('status', { name: 'Loading…' })).toHaveCount(1)
        yield* play.expect(field).toBeAbsent()
        // The page and the panel read at once, in no order of concern here.
        assert.deepStrictEqual(Arr.sort(yield* calls, Order.String), [
          'GET /chats',
          reads,
          'GET /identity',
          'POST /identity',
          'POST /identity',
        ])
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('draws the page by another try after the recognition itself broke', () => {
      const { calls, fetch } = scriptPage({
        ...knownUser(answerReplied),
        'POST /identity': [answerBroken('a bug'), answerRegistered],
      })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.expect(alert).toHaveText('The app could not load. Try again in a minute.')

        yield* play.click(HtmlLocator.role('button', { name: 'Try again' }))

        yield* play.expect(reply).toHaveCount(1)
        assert.deepStrictEqual(yield* calls, [
          'POST /identity',
          'POST /identity',
          'GET /identity',
          reads,
        ])
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('is asked for once more by another try, where the page alone waits for it', () => {
      // The panel of the home page is a rail, which draws no list.
      const { calls, fetch } = scriptApi({
        ...knownIdentityAnswers,
        'POST /identity': [answerBroken('a bug'), answerRegistered],
      })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.expect(alert).toHaveText('The app could not load. Try again in a minute.')

        yield* play.click(HtmlLocator.role('button', { name: 'Try again' }))

        yield* play.expect(field).toHaveCount(1)
        assert.deepStrictEqual(yield* calls, ['POST /identity', 'POST /identity', 'GET /identity'])
      }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
    })

    it.effect('says in an alert that the recognition itself broke', () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))

        yield* play.expect(alert).toHaveText('The app could not load. Try again in a minute.')
        yield* play.expect(HtmlLocator.role('button', { name: 'Try again' })).toHaveCount(1)
      }).pipe(
        // A call no answer is scripted for is a defect, in place of a bug of the recognition.
        Effect.provide(layerBrowserTest(chat, scriptPage({}).fetch)),
      ),
    )
  })

  describe('the side panel', () => {
    it.effect('names New chat in a tip while it is a rail, and in none while it is open', () => {
      const { fetch } = scriptPage(knownUser(answerReplied))
      return Effect.gen(function* () {
        const router = yield* Router.Router
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))

        yield* play.focus(newChat)
        yield* play.expect(tip).toHaveCount(1)
        yield* router.navigate(chat)
        yield* play.focus(newChat)

        yield* play.expect(tip).toBeAbsent()
      }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
    })

    it.effect('shows no tip left from before it was open, once it is narrowed', () => {
      const { fetch } = scriptPage(knownUser(answerReplied))
      return Effect.gen(function* () {
        const router = yield* Router.Router
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.focus(newChat)
        yield* play.expect(tip).toHaveCount(1)
        yield* router.navigate(chat)

        yield* play.click(panelButton)

        yield* play.expect(panelButton).toHaveAttribute('aria-expanded', 'false')
        yield* play.expect(tip).toBeAbsent()
      }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
    })

    it.effect('stays a rail in a chat for a user who narrowed it on the home page', () => {
      const { fetch } = scriptPage(knownUser(answerReplied))
      return Effect.gen(function* () {
        const router = yield* Router.Router
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.click(panelButton)
        yield* play.click(panelButton)

        yield* router.navigate(chat)

        yield* play.expect(reply).toHaveCount(1)
        yield* play.expect(panelButton).toHaveAttribute('aria-expanded', 'false')
      }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
    })

    it.effect('opens over the page on a phone', () => {
      const { fetch } = scriptPage(knownUser())
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.expect(drawer).toBeAbsent()

        yield* play.click(drawerButton)

        yield* play.expect(drawer).toHaveCount(1)
      }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
    })

    it.effect('of a phone closes by its own button', () => {
      const { fetch } = scriptPage(knownUser())
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.click(drawerButton)

        yield* play.click(
          HtmlLocator.role('button', { name: 'Close the chat list' }).pipe(Locator.inside(drawer)),
        )

        yield* play.expect(drawer).toBeAbsent()
      }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
    })

    it.effect('of a phone closes by New chat on the home page, the draft kept', () => {
      const { fetch } = scriptPage(knownUser())
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, firstQuestion)
        yield* play.click(drawerButton)

        yield* play.click(newChat.pipe(Locator.inside(drawer)))

        yield* play.expect(drawer).toBeAbsent()
        yield* play.expect(field).toHaveValue(firstQuestion)
      }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
    })

    it.effect('of a phone closes by the row of the chat that is open', () => {
      const { fetch } = scriptPage({
        ...knownUser(answerReplied),
        'GET /chats': [answerPageAt('completed')],
      })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.click(drawerButton)

        yield* play.click(lisbonRow.pipe(Locator.inside(drawer)))

        yield* play.expect(drawer).toBeAbsent()
        yield* play.expect(reply).toHaveCount(1)
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('of a phone closes as one chat gives way to another', () => {
      const { fetch } = scriptPage({
        ...knownUser(answerReplied),
        [anotherReads]: [answerReplied],
      })
      return Effect.gen(function* () {
        const router = yield* Router.Router
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.click(drawerButton)
        yield* play.expect(drawer).toHaveCount(1)

        yield* router.navigate(anotherChat)

        yield* play.expect(drawer).toBeAbsent()
        yield* play.expect(reply).toHaveCount(1)
        yield* play.expect(alert).toBeAbsent()
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('of a phone closes as Back changes the page under it', () => {
      const { fetch } = scriptPage(knownUser(answerReplied))
      return Effect.gen(function* () {
        const router = yield* Router.Router
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* router.navigate(chat)
        yield* play.click(drawerButton)
        yield* play.expect(drawer).toHaveCount(1)

        yield* router.back

        yield* play.expect(drawer).toBeAbsent()
      }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
    })
  })

  describe('the list of chats', () => {
    it.effect('is drawn by another try after the recognition itself broke', () => {
      const { calls, fetch } = scriptApi({
        ...panelAnswers,
        ...knownUser(answerReplied),
        'POST /identity': [answerBroken('a bug'), answerRegistered],
      })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.expect(listBroken).toHaveCount(1)

        yield* play.click(HtmlLocator.role('button', { name: 'Try again' }))

        yield* play.expect(noChats).toHaveCount(1)
        yield* play.expect(listBroken).toBeAbsent()
        assert.deepStrictEqual(Arr.sort(yield* calls, Order.String), [
          'GET /chats',
          reads,
          'GET /identity',
          'POST /identity',
          'POST /identity',
        ])
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('is one read for the panel and the drawer, after one recognition for all', () => {
      const { calls, fetch } = scriptApi({ ...panelAnswers, ...knownUser(answerReplied) })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.expect(noChats).toHaveCount(1)

        yield* play.click(drawerButton)

        yield* play.expect(noChats).toHaveCount(2)
        assert.deepStrictEqual(Arr.sort(yield* calls, Order.String), [
          'GET /chats',
          reads,
          'GET /identity',
          'POST /identity',
        ])
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('broken by a bug says so in its place, beside the page', () => {
      // No answer scripted for the list is a defect, in place of a bug of the list.
      const { fetch } = scriptApi(knownUser(answerReplied))
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))

        yield* play.expect(listBroken).toHaveCount(1)
        yield* play.expect(reply).toHaveCount(1)
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('holds a chat as a question makes it, marked until its reply is there', () => {
      const { fetch } = scriptApi({
        ...knownUser(answerStarted, answerReplied),
        'GET /chats': [answerJson({ items: [apiChat], nextCursor: null })],
        [`GET /chats/${chatId}`]: [answerJson(apiChat), answerJson(apiTitledChatAt('completed'))],
        'POST /chats': [answerJson(apiChat, 201)],
      })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, firstQuestion)

        yield* play.click(send)
        yield* play
          .expect(HtmlLocator.role('link', { name: /^The assistant is replying\s*Untitled chat$/ }))
          .toHaveAttribute('aria-current', 'page')
        yield* TestClock.adjust('2 seconds')

        yield* play.expect(lisbonRow).toHaveAttribute('aria-current', 'page')
      }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
    })
  })

  describe('the notice of a lost api', () => {
    it.effect('goes by itself after 5 s, and is back at the next loss', () => {
      const { fetch } = scriptPage(knownUser(answerDown, answerDown))
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))

        yield* play.expect(notice).toHaveCount(1)
        yield* TestClock.adjust('5 seconds')
        yield* play.expect(notice).toBeAbsent()
        yield* TestClock.adjust('5 seconds')

        yield* play.expect(notice).toHaveCount(1)
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('stands 5 s from the last loss', () => {
      const { fetch } = scriptPage(knownUser())
      return Effect.gen(function* () {
        const events = yield* ApiClientEvents
        const play = yield* HtmlPlay.make(RootNoDeps, Router.props(PagesRoute))
        yield* events.publish(lost)
        yield* play.expect(notice).toHaveCount(1)
        yield* TestClock.adjust('3 seconds')

        yield* events.publish(lost)
        yield* TestHost.settle
        yield* TestClock.adjust('4 seconds')
        yield* play.expect(notice).toHaveCount(1)
        yield* TestClock.adjust('1 second')

        yield* play.expect(notice).toBeAbsent()
      }).pipe(Effect.provide(RootLayer.pipe(Layer.provideMerge(layerBrowserTest(home, fetch)))))
    })

    it.effect('is one through a loss at every second, and goes 5 s after the last', () => {
      const { fetch } = scriptPage(knownUser())
      return Effect.gen(function* () {
        const events = yield* ApiClientEvents
        const play = yield* HtmlPlay.make(RootNoDeps, Router.props(PagesRoute))

        yield* Effect.forEach(
          [Option.none(), Option.some(500), Option.some(503), Option.none(), Option.some(503)],
          (status) =>
            events
              .publish({ ...lost, status })
              .pipe(
                Effect.andThen(play.expect(anyNotice).toHaveCount(1)),
                Effect.andThen(TestClock.adjust('1 second')),
              ),
          { concurrency: 1 },
        )

        yield* TestClock.adjust('3 seconds')
        yield* play.expect(notice).toHaveCount(1)
        yield* TestClock.adjust('1 second')
        yield* play.expect(notice).toBeAbsent()
      }).pipe(Effect.provide(RootLayer.pipe(Layer.provideMerge(layerBrowserTest(home, fetch)))))
    })

    it.effect('is one for two losses, and is back at the next one once it is closed', () => {
      const { fetch } = scriptPage(knownUser())
      return Effect.gen(function* () {
        const events = yield* ApiClientEvents
        const play = yield* HtmlPlay.make(RootNoDeps, Router.props(PagesRoute))
        yield* events.publish(lost)
        yield* events.publish({ ...lost, url: `${apiUrl}/usage` })
        yield* play.expect(notice).toHaveCount(1)

        yield* play.click(HtmlLocator.role('button', { name: 'Dismiss' }))
        yield* play.expect(notice).toBeAbsent()
        yield* events.publish(lost)

        yield* play.expect(notice).toHaveCount(1)
      }).pipe(Effect.provide(RootLayer.pipe(Layer.provideMerge(layerBrowserTest(home, fetch)))))
    })
  })

  describe('the notice of a user the api knows no more', () => {
    it.effect('is one for several refused calls, and stands beside the one of a lost api', () => {
      const { fetch } = scriptPage(knownUser())
      const unknown = { ...lost, status: Option.some(401) }
      return Effect.gen(function* () {
        const events = yield* ApiClientEvents
        const play = yield* HtmlPlay.make(RootNoDeps, Router.props(PagesRoute))
        yield* play.expect(field).toHaveCount(1)

        yield* Effect.forEach([unknown, unknown, unknown], events.publish, { concurrency: 1 })
        yield* play.expect(anyNotice).toHaveCount(1)
        yield* events.publish(lost)
        yield* play.expect(anyNotice).toHaveCount(2)
        yield* TestClock.adjust('5 seconds')

        yield* play.expect(notice).toHaveText(/^The app no longer recognises you/)
      }).pipe(Effect.provide(RootLayer.pipe(Layer.provideMerge(layerBrowserTest(home, fetch)))))
    })
  })

  it.effect('greets on the home page, and says there that the assistant can be wrong', () => {
    const { fetch } = scriptPage(knownUser())
    return Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))

      yield* play
        .expect(HtmlLocator.role('heading', { name: /^Bring the hard question/ }))
        .toHaveCount(1)
      yield* play
        .expect(Locator.text('The assistant can be wrong. Check what matters.'))
        .toHaveCount(1)
    }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
  })

  it.effect("names the home page in the browser's tab, and a chat by the app alone", () => {
    const { fetch } = scriptPage(knownUser(answerReplied))
    return Effect.gen(function* () {
      const router = yield* Router.Router
      const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
      yield* play.expect(field).toHaveCount(1)
      assert.strictEqual(play.root.head().title, 'New chat · App Template')

      yield* router.navigate(chat)
      yield* play.expect(reply).toHaveCount(1)

      assert.strictEqual(play.root.head().title, 'App Template')
    }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
  })

  describe('a chat', () => {
    it.effect('opens at its own address as a question makes it, and its reply comes', () => {
      const { calls, fetch } = scriptPage({
        ...knownUser(answerStarted, answerReplied),
        'POST /chats': [answerJson(apiChat, 201)],
      })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, firstQuestion)

        yield* play.click(send)
        yield* play.expect(Locator.text('Thinking')).toHaveCount(1)
        yield* TestClock.adjust('2 seconds')

        yield* play.expect(reply).toHaveText('Sure.')
        yield* play.expect(notice).toBeAbsent()
        assert.deepStrictEqual(yield* calls, [
          'POST /identity',
          'GET /identity',
          'POST /chats',
          reads,
          reads,
        ])
      }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
    })

    it.effect('is read every 2 s while its reply is to come, and no more once it is there', () => {
      const { calls, fetch } = scriptPage(knownUser(answerStarted, answerStarted, answerReplied))
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        const countReads = Effect.map(calls, (sent) => Arr.countBy(sent, (call) => call === reads))
        yield* play.expect(Locator.text('Thinking')).toHaveCount(1)

        yield* TestClock.adjust(1999)
        yield* TestHost.settle
        const early = yield* countReads
        yield* TestClock.adjust(1)
        yield* TestHost.settle
        const second = yield* countReads
        yield* TestClock.adjust('2 seconds')
        yield* play.expect(reply).toHaveCount(1)
        yield* TestClock.adjust('10 minutes')
        yield* TestHost.settle

        assert.deepStrictEqual(
          { early, last: yield* countReads, second },
          { early: 1, last: 3, second: 2 },
        )
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('is not read again while a read is under way', () => {
      const { calls, fetch } = scriptPage(knownUser(answerStarted, unanswered))
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.expect(Locator.text('Thinking')).toHaveCount(1)
        yield* TestClock.adjust('2 seconds')

        yield* TestClock.adjust('10 minutes')

        yield* play.expect(Locator.text('Thinking')).toHaveCount(1)
        assert.deepStrictEqual(Arr.drop(yield* calls, 2), [reads, reads])
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('takes a draft, and no ask, while its reply is to come', () => {
      const { calls, fetch } = scriptPage(knownUser(answerStarted, answerReplied))
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, secondQuestion)

        yield* play.expect(send).toHaveAttribute('aria-disabled', 'true')
        yield* play.keydown(field, 'Enter')
        yield* TestClock.adjust('2 seconds')

        yield* play.expect(send).toHaveAttribute('aria-disabled', false)
        yield* play.expect(field).toHaveValue(secondQuestion)
        assert.deepStrictEqual(Arr.drop(yield* calls, 2), [reads, reads])
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('keeps on the page a question the api took, while the read after it fails', () => {
      const { calls, fetch } = scriptPage({
        ...knownUser(answerReplied, answerDown),
        [ask]: [answerJson(apiSecondMessage, 202)],
      })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, secondQuestion)

        yield* play.click(send)
        yield* play.expect(message).toHaveCount(3)
        yield* play.expect(Locator.text('Thinking')).toHaveCount(1)
        yield* TestClock.adjust('2 seconds')

        yield* play.expect(alert).toHaveText('The messages could not be read. Checking again.')
        yield* play.expect(message).toHaveCount(3)
        yield* play.expect(field).toHaveValue('')
        assert.deepStrictEqual(Arr.drop(yield* calls, 2), [reads, ask, reads])
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('is read at once after an ask whose answer was lost, which it may hold', () => {
      const { calls, fetch } = scriptPage({
        ...knownUser(
          answerReplied,
          answerJson([apiFirstMessageAt('completed'), apiSureMessage, apiSecondMessage]),
        ),
        [ask]: [answerDown],
      })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, secondQuestion)

        yield* play.click(send)

        yield* play.expect(message).toHaveCount(3)
        yield* play.expect(Locator.text('Your message may have been sent.')).toHaveCount(1)
        assert.deepStrictEqual(Arr.drop(yield* calls, 2), [reads, ask, reads])
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('draws a spinner over its form while its messages are read', () => {
      const { fetch } = scriptPage(knownUser(unanswered))
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))

        yield* play.expect(field).toHaveCount(1)

        yield* play.expect(HtmlLocator.role('status', { name: 'Loading…' })).toHaveCount(1)
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('that is not found leads to a new one, the user recognised once', () => {
      const { calls, fetch } = scriptPage(
        knownUser(answerJson(Schema.encodeSync(ChatNotFoundError)(chatNotFoundError), 404)),
      )
      return Effect.gen(function* () {
        const router = yield* Router.Router
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.expect(alert).toHaveText('Chat not found.')
        yield* play.expect(field).toBeAbsent()
        yield* play
          .expect(HtmlLocator.role('link', { name: 'Start a new chat' }))
          .toHaveAttribute('href', home)

        yield* router.navigate(home)

        yield* play.expect(alert).toBeAbsent()
        yield* play.expect(field).toHaveCount(1)
        assert.deepStrictEqual(yield* calls, ['POST /identity', 'GET /identity', reads])
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('of a user the api lost keeps the draft, says so for good and calls no more', () => {
      const { calls, fetch } = scriptApi({
        ...knownUser(answerReplied, answerUnknown),
        'GET /chats': [answerNoChats, answerUnknown],
        [ask]: [answerUnknown],
      })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, 'And then?')
        const opened = Arr.length(yield* calls)

        yield* play.click(send)
        yield* TestClock.adjust('10 minutes')

        yield* play
          .expect(notice)
          .toHaveText(
            /^The app no longer recognises you, and your chats are out of reach. Reload the page./,
          )
        yield* play.expect(field).toHaveValue('And then?')
        yield* play.expect(send).toHaveAttribute('aria-disabled', 'true')
        yield* play.expect(reply).toHaveCount(1)
        // After the ask's 401 the list is read once and the messages once, in no order of concern here.
        assert.deepStrictEqual(Arr.sort(Arr.drop(yield* calls, opened), Order.String), [
          'GET /chats',
          reads,
          ask,
        ])
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('broken by a bug says so in its place', () => {
      // No answer scripted for the read is a defect, in place of a bug of the chat.
      const { fetch } = scriptPage(knownUser())
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))

        yield* play.expect(alert).toHaveText('The chat broke. Reload the page.')
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('left in the middle of an ask gives the draft back by Back', () => {
      const { fetch } = scriptPage({ ...knownUser(answerReplied), 'POST /chats': [unanswered] })
      return Effect.gen(function* () {
        const router = yield* Router.Router
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, firstQuestion)
        yield* play.click(send)

        yield* router.navigate(chat)
        yield* play.expect(field).toHaveValue('')
        yield* router.back

        yield* play.expect(field).toHaveValue(firstQuestion)
        yield* play.expect(Locator.text('Your message may have been sent.')).toHaveCount(1)
      }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
    })
  })

  describe('a form left and come back to by a link', () => {
    it.effect('holds the draft of its own chat', () => {
      const { fetch } = scriptPage({
        ...knownUser(answerReplied, answerReplied),
        [anotherReads]: [answerReplied, answerReplied],
      })
      return Effect.gen(function* () {
        const router = yield* Router.Router
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, firstQuestion)
        yield* router.navigate(anotherChat)
        yield* play.expect(field).toHaveValue('')
        yield* play.type(field, secondQuestion)

        yield* router.navigate(chat)
        yield* play.expect(field).toHaveValue(firstQuestion)
        yield* router.navigate(anotherChat)

        yield* play.expect(field).toHaveValue(secondQuestion)
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('holds the draft of the home page', () => {
      const { fetch } = scriptPage(knownUser(answerReplied))
      return Effect.gen(function* () {
        const router = yield* Router.Router
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, firstQuestion)
        yield* router.navigate(chat)
        yield* play.expect(field).toHaveValue('')

        yield* router.navigate(home)

        yield* play.expect(field).toHaveValue(firstQuestion)
      }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
    })

    it.effect('says of a question not answered yet that it may have been sent', () => {
      const { fetch } = scriptPage({
        ...knownUser(...Arr.replicate(answerReplied, 3)),
        [anotherReads]: [answerReplied],
        [ask]: [unanswered],
      })
      return Effect.gen(function* () {
        const router = yield* Router.Router
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, secondQuestion)
        yield* play.click(send)
        yield* router.navigate(anotherChat)
        yield* play.expect(field).toHaveValue('')

        yield* router.navigate(chat)

        yield* play.expect(field).toHaveValue(secondQuestion)
        yield* play.expect(Locator.text('Your message may have been sent.')).toHaveCount(1)
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('is empty on the home page once its question made a chat', () => {
      const { fetch } = scriptPage({
        ...knownUser(answerReplied),
        'POST /chats': [answerJson(apiChat, 201)],
      })
      return Effect.gen(function* () {
        const router = yield* Router.Router
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, firstQuestion)
        yield* play.click(send)
        yield* play.expect(reply).toHaveCount(1)

        yield* router.navigate(home)

        yield* play
          .expect(HtmlLocator.role('heading', { name: /^Bring the hard question/ }))
          .toHaveCount(1)
        yield* play.expect(field).toHaveValue('')
      }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
    })
  })

  describe('Back to an older visit of a chat', () => {
    it.effect('shows the draft as it was last typed', () => {
      const { fetch } = scriptPage({
        ...knownUser(answerReplied, answerReplied, answerReplied),
        [anotherReads]: [answerReplied, answerReplied],
      })
      return Effect.gen(function* () {
        const router = yield* Router.Router
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, firstQuestion)
        yield* router.navigate(anotherChat)
        yield* router.navigate(chat)
        yield* play.type(field, secondQuestion)

        yield* router.back
        yield* play.expect(field).toHaveValue('')
        yield* router.back

        yield* play.expect(field).toHaveValue(secondQuestion)
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })

    it.effect('brings back no question the api took since', () => {
      const { fetch } = scriptPage({
        ...knownUser(answerReplied, answerReplied, answerReplied, answerReplied),
        [anotherReads]: [answerReplied, answerReplied],
        [ask]: [answerJson(apiSecondMessage, 202)],
      })
      return Effect.gen(function* () {
        const router = yield* Router.Router
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, secondQuestion)
        yield* router.navigate(anotherChat)
        yield* router.navigate(chat)
        yield* play.type(field, secondQuestion)
        yield* play.click(send)
        yield* play.expect(field).toHaveValue('')

        yield* router.back
        yield* play.expect(field).toHaveCount(1)
        yield* router.back

        yield* play.expect(field).toHaveValue('')
      }).pipe(Effect.provide(layerBrowserTest(chat, fetch)))
    })
  })

  it.effect('opened again shows no draft of before, which may be of another user', () => {
    const { fetch } = scriptPage({
      ...knownUser(answerReplied, answerReplied),
      'GET /identity': Arr.flatten(Arr.replicate(knownIdentityAnswers['GET /identity'], 2)),
      'POST /identity': [answerRegistered, answerRegistered],
    })
    return Effect.gen(function* () {
      const router = yield* Router.Router
      yield* Effect.scoped(
        Effect.gen(function* () {
          const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
          yield* play.type(field, firstQuestion)
          yield* router.navigate(chat)
          yield* play.expect(reply).toHaveCount(1)
        }),
      )
      yield* router.back

      const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))

      yield* play.expect(field).toHaveValue('')
    }).pipe(Effect.provide(layerBrowserTest(home, fetch)))
  })

  describe('on the server', () => {
    it.effect("fills the page into the web's document, under the ids the browser looks up", () =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const template = yield* fs.readFileString(documentPath)
        const answer = yield* serveRoutes(
          layerHttp(Root, {
            document: (rendered) => HtmlServer.document(template, rendered),
            routes: PagesRoute,
          }),
        )

        const response = yield* answer(new Request('http://web.test/'))
        const html = yield* Effect.promise(() => response.text())

        assert.strictEqual(response.status, 200)
        assert.match(
          html,
          new RegExp(
            `<div id="root"[^>]*>.*<nav[^>]* aria-label="Chats".*<main.*role="status" aria-label="Loading…".*</main>`,
          ),
        )
        assert.deepStrictEqual(html.match(/(?<=<title[^>]*>).*?(?=<\/title>)/g), ['App Template'])
        // No query settled on the server: the page's calls are left to the browser.
        assert.match(
          html,
          new RegExp(
            `<script type="application/json" id="state">\\{.*"~query":\\{\\}.*\\}</script></body>`,
          ),
        )
      }).pipe(Effect.provide([BunFileSystem.layer, WebConfigTest])),
    )

    it.effect.each([
      { address: home, name: 'the home page' },
      { address: chat, name: 'a chat beside the open panel' },
    ])('renders $name without a call of the api', ({ address }) => {
      const { calls, fetch } = scriptApi({})
      return Effect.gen(function* () {
        const answer = yield* serveRoutes(
          layerHttp(Root, { document: (rendered) => rendered.html, routes: PagesRoute }),
        )

        const response = yield* answer(new Request(`http://web.test${address}`))

        const html = yield* Effect.promise(() => response.text())
        assert.deepStrictEqual(yield* calls, [])
        assert.include(html, 'aria-label="Loading…"')
        assert.notInclude(html, 'role="alert"')
      }).pipe(Effect.provide([WebConfigTest, fetch]))
    })

    it.effect("opens a chat's address with a spinner beside the open panel", () =>
      Effect.gen(function* () {
        const answer = yield* serveRoutes(
          layerHttp(Root, { document: (rendered) => rendered.html, routes: PagesRoute }),
        )

        const response = yield* answer(new Request(`http://web.test/chats/${chatId}`))

        const html = yield* Effect.promise(() => response.text())
        assert.strictEqual(response.status, 200)
        assert.include(html, 'aria-label="Loading…"')
        assert.match(html, /<nav[^>]* aria-label="Chats".*<button[^>]* aria-expanded="true"/)
      }).pipe(Effect.provide(WebConfigTest)),
    )

    it.effect('answers 404 at the address of a chat whose id is none', () =>
      Effect.gen(function* () {
        const answer = yield* serveRoutes(
          layerHttp(Root, { document: (rendered) => rendered.html, routes: PagesRoute }),
        )

        const response = yield* answer(new Request('http://web.test/chats/abc'))

        assert.strictEqual(response.status, 404)
      }).pipe(Effect.provide(WebConfigTest)),
    )
  })
})
