import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer } from 'effect'
import { TestClock } from 'effect/testing'
import { Router } from 'effect/ui'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ApiClientEvent, ApiClientEvents } from '@app-template/ui-kernel/api-client'
import {
  answerDown,
  answerJson,
  type ApiAnswer,
  apiUrl,
  scriptApi,
  unanswered,
} from '@app-template/ui-kernel/api-client/testing'
import {
  apiChat,
  apiFirstMessageAt,
  apiSecondMessage,
  apiSureMessage,
  chatId,
  firstQuestion,
  messagesPath,
  secondMessage,
} from '@app-template/ui/chat/testing'

import { Root } from '#app/bootstrap/root.component'
import { RootLayer } from '#app/bootstrap/root.layer'
import { Pages } from '#pages/pages.component'
import { PagesRoute } from '#pages/pages.route'

const chat = PagesRoute.Chat.href({ params: { chatId } })
const home = PagesRoute.Home.href()
const ask = `POST ${messagesPath}`
const reads = `GET ${messagesPath}`

/** What a browser gives the page opened at `url`: its address, and the api's in its settings. */
const buildBrowser = (url: string) =>
  Layer.merge(
    ConfigProvider.layer(ConfigProvider.fromUnknown({ VITE_API_URL: apiUrl })),
    Router.memory({ routes: PagesRoute, url }),
  ).pipe(Layer.provideMerge(TestHost.layer()))

const identity = { userId: '01980000-0000-7000-8000-000000000001' }
const answerRegistered = answerJson(identity, 201)
const answerKnown = answerJson(identity)
const answerUnknown = answerJson({ _tag: 'IdentityUnknownError' }, 401)
const answerStarted = answerJson([apiFirstMessageAt('started')])
const answerReplied = answerJson([apiFirstMessageAt('completed'), apiSureMessage])

const answerOk = answerJson({ status: 'ok' })

const status = HtmlLocator.role('status')
const alert = HtmlLocator.role('alert')
const field = HtmlLocator.role('textbox', { name: 'Message' })
const message = HtmlLocator.role('listitem')
const reply = HtmlLocator.role('article', { name: 'Reply' })
const send = HtmlLocator.role('button', { name: 'Send' })
/**
 * The notice while it is open. A closed one stays in the tree until its exit transition ends, which
 * no Play runs.
 */
const notice = HtmlLocator.role('alertdialog').pipe(
  Locator.and(Locator.not(Locator.attr('data-ending-style'))),
)

const list = { method: 'GET', url: `${apiUrl}/chats` }
const lost = ApiClientEvent.RequestFailed({ ...list, status: 503 })
const answered = ApiClientEvent.RequestSucceeded({ ...list, status: 200 })

/** The answers of an api that knows the user, its health answered by `health`. */
const knownUser = (...health: ReadonlyArray<ApiAnswer>) => ({
  'GET /health': health,
  'GET /identity': [answerKnown],
  'POST /identity': [answerRegistered],
})

/** The answers of an api that knows the user, a chat's messages read as `messages`. */
const knownChat = (...messages: ReadonlyArray<ApiAnswer>) => ({
  'GET /identity': [answerJson(identity)],
  'POST /identity': [answerRegistered],
  [reads]: messages,
})

/** The page's host, with the api's address, which the page's client reads. */
const WebHostTest = ConfigProvider.layer(ConfigProvider.fromUnknown({ VITE_API_URL: apiUrl })).pipe(
  Layer.provideMerge(TestHost.layer()),
)

describe('Pages', () => {
  describe('recognition', () => {
    it.effect(
      'draws a spinner, and calls nothing more, while the api is asked for the user',
      () => {
        const { calls, fetch } = scriptApi({ 'POST /identity': [unanswered] })
        return Effect.gen(function* () {
          const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

          yield* play.expect(HtmlLocator.role('status', { name: 'Loading…' })).toHaveCount(1)

          assert.deepStrictEqual(yield* calls, ['POST /identity'])
        }).pipe(Effect.provide([WebHostTest, fetch]))
      },
    )

    it.effect(
      'says in place of the page, and in no notice, that the browser kept no cookie',
      () => {
        const { calls, fetch } = scriptApi({
          'GET /identity': [answerUnknown],
          'POST /identity': [answerRegistered],
        })
        return Effect.gen(function* () {
          const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

          yield* play
            .expect(alert)
            .toHaveText(
              'Your browser blocks cookies. Allow them for this site, then reload the page.',
            )
          yield* play.expect(notice).toBeAbsent()
          yield* play.expect(HtmlLocator.role('button')).toBeAbsent()
          assert.deepStrictEqual(yield* calls, ['POST /identity', 'GET /identity'])
        }).pipe(Effect.provide([WebHostTest, fetch]))
      },
    )

    it.effect('draws the page once a user not recognised is, by another try', () => {
      const { fetch } = scriptApi({
        ...knownUser(answerOk),
        'POST /identity': [answerJson({}, 400), answerRegistered],
      })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })
        yield* play.expect(alert).toHaveText('The app could not load. Try again in a minute.')

        yield* play.click(HtmlLocator.role('button', { name: 'Try again' }))

        yield* play.expect(status).toHaveText('API status: ok')
        yield* play.expect(alert).toBeAbsent()
      }).pipe(Effect.provide([WebHostTest, fetch]))
    })

    it.effect('says in an alert that the recognition itself broke', () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

        yield* play.expect(alert).toHaveText('The app could not load. Try again in a minute.')
        yield* play.expect(HtmlLocator.role('button', { name: 'Try again' })).toHaveCount(1)
      }).pipe(
        // A call no answer is scripted for is a defect, in place of a bug of the recognition.
        Effect.provide([WebHostTest, scriptApi({}).fetch]),
      ),
    )
  })

  describe('the notice of a lost api', () => {
    it.effect('goes by itself after 5 s, and is back at the next loss', () => {
      const { fetch } = scriptApi(knownUser(answerDown, answerDown))
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })
        yield* play.expect(notice).toHaveCount(1)
        yield* TestClock.adjust('5 seconds')
        yield* play.expect(notice).toBeAbsent()

        // The panel asks the api again as its user comes back.
        yield* TestHost.setVisible(false)
        yield* TestHost.setVisible(true)

        yield* play.expect(notice).toHaveCount(1)
      }).pipe(Effect.provide([WebHostTest, fetch]))
    })

    it.effect('stays closed as another request is answered, and is back at the next loss', () => {
      const { fetch } = scriptApi(knownUser(answerOk))
      return Effect.gen(function* () {
        const events = yield* ApiClientEvents
        const play = yield* HtmlPlay.make(Pages, { route: PagesRoute.Home() })
        yield* events.publish(lost)
        yield* events.publish({ ...lost, url: `${apiUrl}/usage` })

        yield* play.click(HtmlLocator.role('button', { name: 'Dismiss' }))
        yield* events.publish(answered)
        yield* play.expect(notice).toBeAbsent()
        yield* events.publish(lost)

        yield* play.expect(notice).toHaveCount(1)
      }).pipe(Effect.provide([RootLayer.pipe(Layer.provideMerge(WebHostTest)), fetch]))
    })
  })

  describe('the page', () => {
    it.effect('makes its calls once the api knows the user', () => {
      const { calls, fetch } = scriptApi(knownUser(answerOk))
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

        yield* play.expect(status).toHaveText('API status: ok')
        yield* play.expect(notice).toBeAbsent()
        assert.deepStrictEqual(yield* calls, ['POST /identity', 'GET /identity', 'GET /health'])
      }).pipe(Effect.provide([WebHostTest, fetch]))
    })

    it.effect('says in an alert that the health check itself broke', () => {
      // No answer scripted for the check is a defect, in place of a bug of it.
      const { fetch } = scriptApi(knownUser())
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, { route: PagesRoute.Home() })

        yield* play.expect(alert).toHaveText('API status unknown: the check itself failed.')
      }).pipe(Effect.provide([WebHostTest, fetch]))
    })
  })

  describe('a chat', () => {
    it.effect.fails('opens at its own address as a question makes it, and its reply comes', () => {
      const { calls, fetch } = scriptApi({
        ...knownChat(answerStarted, answerReplied),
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
      }).pipe(Effect.provide([buildBrowser(home), fetch]))
    })

    it.effect.fails('takes a draft, and no ask, while its reply is to come', () => {
      const { calls, fetch } = scriptApi(knownChat(answerStarted, answerReplied))
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, secondMessage.text)

        yield* play.expect(send).toHaveAttribute('aria-disabled', 'true')
        yield* play.keydown(field, 'Enter')
        yield* TestClock.adjust('2 seconds')

        yield* play.expect(send).toHaveAttribute('aria-disabled', false)
        yield* play.expect(field).toHaveValue(secondMessage.text)
        assert.deepStrictEqual((yield* calls).slice(2), [reads, reads])
      }).pipe(Effect.provide([buildBrowser(chat), fetch]))
    })

    it.effect.fails(
      'keeps on the page a question the api took, while the read after it fails',
      () => {
        const { calls, fetch } = scriptApi({
          ...knownChat(answerReplied, answerDown),
          [ask]: [answerJson(apiSecondMessage, 202)],
        })
        return Effect.gen(function* () {
          const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
          yield* play.type(field, secondMessage.text)

          yield* play.click(send)
          yield* play.expect(message).toHaveCount(3)
          yield* play.expect(Locator.text('Thinking')).toHaveCount(1)
          yield* TestClock.adjust('2 seconds')

          yield* play.expect(alert).toHaveText('The messages could not be read. Checking again.')
          yield* play.expect(message).toHaveCount(3)
          yield* play.expect(field).toHaveValue('')
          assert.deepStrictEqual((yield* calls).slice(2), [reads, ask, reads])
        }).pipe(Effect.provide([buildBrowser(chat), fetch]))
      },
    )

    it.effect.fails('is read at once after an ask whose answer was lost, which it may hold', () => {
      const { calls, fetch } = scriptApi({
        ...knownChat(
          answerReplied,
          answerJson([apiFirstMessageAt('completed'), apiSureMessage, apiSecondMessage]),
        ),
        [ask]: [answerDown],
      })
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
        yield* play.type(field, secondMessage.text)

        yield* play.click(send)

        yield* play.expect(message).toHaveCount(3)
        yield* play.expect(Locator.text('Your message may have been sent.')).toHaveCount(1)
        assert.deepStrictEqual((yield* calls).slice(2), [reads, ask, reads])
      }).pipe(Effect.provide([buildBrowser(chat), fetch]))
    })

    it.effect.fails('that is not found leads to a new one, the user recognised once', () => {
      const { calls, fetch } = scriptApi(
        knownChat(answerJson({ _tag: 'ChatNotFoundError', id: chatId }, 404)),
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
      }).pipe(Effect.provide([buildBrowser(chat), fetch]))
    })

    it.effect.fails(
      'of a user the api lost keeps the draft, says so for good and calls no more',
      () => {
        const { calls, fetch } = scriptApi({
          ...knownChat(answerReplied, answerUnknown),
          [ask]: [answerUnknown],
        })
        return Effect.gen(function* () {
          const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))
          yield* play.type(field, 'And then?')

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
          assert.deepStrictEqual((yield* calls).slice(3), [ask, reads])
        }).pipe(Effect.provide([buildBrowser(chat), fetch]))
      },
    )

    it.effect.fails('broken by a bug says so in its place', () => {
      // No answer scripted for the read is a defect, in place of a bug of the chat.
      const { fetch } = scriptApi(knownChat())
      return Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Root, Router.props(PagesRoute))

        yield* play.expect(alert).toHaveText('The chat broke. Reload the page.')
      }).pipe(Effect.provide([buildBrowser(chat), fetch]))
    })

    it.effect.fails('left in the middle of an ask gives the draft back by Back', () => {
      const { fetch } = scriptApi({ ...knownChat(answerReplied), 'POST /chats': [unanswered] })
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
      }).pipe(Effect.provide([buildBrowser(home), fetch]))
    })
  })
})
