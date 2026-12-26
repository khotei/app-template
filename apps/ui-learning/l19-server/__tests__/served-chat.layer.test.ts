import { assert, describe, it } from '@effect/vitest'
import { Effect, Fiber } from 'effect'
import { HttpRouter, HttpServerRequest, HttpServerResponse } from 'effect/http'
import { TestClock } from 'effect/testing'
import { HtmlServer } from 'effect/ui/html'

import { ServedChatApp } from '#ui-learning/l19-server/served-chat.layer'

/*
 * The server without a port: the text it answers to a GET. The api's 400 ms pass on the test's
 * clock. The template is the page's own `index.html`, which Vite hands to `server/main.ts`.
 *
 * `Effect.forkChild` starts the answer beside the test, so that the clock can move meanwhile, and
 * `Fiber.join` waits for it: a promise you keep, and its `await`.
 */
const get = Effect.fnUntraced(function* (path: string) {
  const template = yield* Effect.promise(() =>
    Bun.file(new URL('../index.html', import.meta.url)).text(),
  )
  const app = yield* HttpRouter.toHttpEffect(
    ServedChatApp.layer({ document: (rendered) => HtmlServer.document(template, rendered) }),
  )
  const answering = yield* app.pipe(
    Effect.provideService(
      HttpServerRequest.HttpServerRequest,
      HttpServerRequest.fromWeb(new Request(`http://web.test${path}`)),
    ),
    Effect.forkChild,
  )
  yield* TestClock.adjust('400 millis')
  const response = yield* Fiber.join(answering)
  return yield* Effect.promise(() => HttpServerResponse.toWeb(response).text())
})

describe('ServedChatApp.layer', () => {
  it.effect('sends the chat in the first HTML', () =>
    Effect.gen(function* () {
      const html = yield* get('/l19-server')

      assert.match(html, /<main.*<article class="served-chat">.*<h1>Models<\/h1>.*<\/main>/)
      assert.match(html, /<main.*<p class="served-chat__ask">What is a Model\?<\/p>.*<\/main>/)
    }),
  )

  it.effect('sends the reply in the state, before anyone asks to see it', () =>
    Effect.gen(function* () {
      const html = yield* get('/l19-server')

      assert.notMatch(html, /<main.*All a component remembers.*<\/main>/)
      assert.match(html, /<script type="application\/json" id="state">.*All a component remembers/)
    }),
  )

  it.effect('leaves the list of chats to the browser', () =>
    Effect.gen(function* () {
      const html = yield* get('/l19-server')

      assert.match(html, /<main.*Loading the chats….*<\/main>/)
      assert.notMatch(html, /SearchChats/)
    }),
  )

  it.effect('answers the browser that asks for the list', () =>
    Effect.gen(function* () {
      const list = yield* get('/chats?title=')

      assert.deepStrictEqual(JSON.parse(list), [
        { id: 'c1', title: 'Models' },
        { id: 'c2', title: 'Commands' },
        { id: 'c3', title: 'Layers' },
      ])
    }),
  )
})
