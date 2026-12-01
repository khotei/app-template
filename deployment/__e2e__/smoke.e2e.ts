import { basename } from 'node:path'

import * as AWS from '@alchemy.run/aws'
import * as Test from '@alchemy.run/test/Vitest'
import { assert } from '@effect/vitest'
import { Effect, Ref, Schedule, Schema } from 'effect'
import { type Cookies, HttpClient, HttpClientRequest, HttpIncomingMessage } from 'effect/http'

import { scriptedAnswers } from '#deployment/__tests__/testing/e2e/chat-assistant.test-fake'
import SmokeStack from '#deployment/alchemy.smoke'

const { test, beforeAll, afterAll, deploy, destroy } = Test.make({
  providers: AWS.providers(),
  dev: true,
  // The user's and the tree's test stage, as the e2e run's setup names it.
  stage: `test_${process.env.USER}_${basename(process.cwd())}`,
})

// A first deploy bundles four Lambdas and makes a database instance, past the default 120 s.
const stack = beforeAll(deploy(SmokeStack), { timeout: 300_000 })

// The stack stays up between local runs, as the docs advise; CI destroys it.
afterAll.skipIf(!process.env.CI)(destroy(SmokeStack))

const Chat = Schema.Struct({ id: Schema.String })
const Messages = Schema.Array(Schema.Struct({ author: Schema.String, text: Schema.String }))

test(
  'a message posted to the deployed api is answered by the deployed worker',
  Effect.gen(function* () {
    const { apiUrl } = yield* stack
    // A browser's cookie jar, which keeps the identity the api sets.
    const http = HttpClient.withCookiesRef(
      HttpClient.filterStatusOk(yield* HttpClient.HttpClient),
      yield* Ref.make<ReadonlyArray<Cookies.Cookie>>([]),
    )
    const send = (request: HttpClientRequest.HttpClientRequest) =>
      http.execute(HttpClientRequest.prependUrl(request, apiUrl))

    // The first request rides out the api's cold start.
    yield* Test.getWhenReady(`${apiUrl}/health`)
    yield* send(HttpClientRequest.post('/identity'))
    const chat = yield* send(HttpClientRequest.post('/chats')).pipe(
      Effect.flatMap(HttpIncomingMessage.schemaBodyJson(Chat)),
    )
    yield* send(
      HttpClientRequest.post(`/chats/${chat.id}/messages`).pipe(
        HttpClientRequest.bodyJsonUnsafe({ text: 'Hello' }),
      ),
    )
    const messages = yield* send(HttpClientRequest.get(`/chats/${chat.id}/messages`)).pipe(
      Effect.flatMap(HttpIncomingMessage.schemaBodyJson(Messages)),
      Effect.repeat({
        schedule: Schedule.spaced('500 millis'),
        until: (listed) => listed.length === 2,
        times: 60,
      }),
    )

    assert.deepStrictEqual(messages, [
      { author: 'user', text: 'Hello' },
      { author: 'assistant', text: scriptedAnswers.reply.text },
    ])
  }),
  60_000,
)
