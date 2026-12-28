import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Logger } from 'effect'
import { HttpClient, HttpClientResponse } from 'effect/http'
import { Query, Renderer } from 'effect/ui'

import { ApiClient } from '@app-template/ui-kernel/api'

import { AuthenticateUser } from '#identity/commands/authenticate-user.command'

const identity = { userId: '01980000-0000-7000-8000-000000000001' }

/** An api whose user is registered, and whose browser keeps no cookie: the read is refused. */
const answerWithoutCookie = (method: string) =>
  method === 'POST'
    ? Response.json(identity, { status: 201 })
    : Response.json({ _tag: 'IdentityUnknownError' }, { status: 401 })

/** The Command over an api that answers each call by its method, and what the runtime hands one. */
const AuthenticateUserTest = AuthenticateUser.layer.pipe(
  Layer.provide(ApiClient.layer({ baseUrl: 'https://api.test' })),
  Layer.provide(
    Layer.succeed(
      HttpClient.HttpClient,
      HttpClient.make((request) =>
        Effect.sync(() => HttpClientResponse.fromWeb(request, answerWithoutCookie(request.method))),
      ),
    ),
  ),
  Layer.merge(Query.layer()),
  Layer.merge(Layer.mock(Renderer.Refs, {})),
)

describe('AuthenticateUser', () => {
  it.effect('ends well when the user is refused, and logs one warning', () => {
    const lines: Array<{ level: string; message: unknown }> = []
    const logger = Logger.make<unknown, void>(({ logLevel: level, message }) => {
      lines.push({ level, message })
    })
    return Effect.gen(function* () {
      const authenticate = yield* AuthenticateUser

      yield* authenticate({})

      assert.deepStrictEqual(lines, [{ level: 'Warn', message: ['user not authenticated'] }])
    }).pipe(Effect.provide([AuthenticateUserTest, Logger.layer([logger])]))
  })
})
