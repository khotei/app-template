import { BunCrypto, BunHttpServer } from '@effect/platform-bun'
import { Clock, Context, DateTime, Effect, Layer, Option, Ref } from 'effect'
import { Cookies, HttpClient, HttpRouter } from 'effect/http'
import { HttpApiClient } from 'effect/http-api'

import {
  AskChatService,
  ChatService,
  MessageService,
  RunService,
} from '@app-template/application/chat'
import { chatQueues, owner } from '@app-template/application/chat/testing'
import { Api } from '@app-template/application/http-api'
import { IdentityService } from '@app-template/application/identity'
import { AskChatUseCase } from '@app-template/application/use-cases'
import { UserService } from '@app-template/application/user'
import {
  ChatRepository,
  MessageRepository,
  RunRepository,
  UserRepository,
} from '@app-template/kernel/data'
import { recordMessages } from '@app-template/packages/aws/queue/testing'
import { Transaction } from '@app-template/packages/db'
import { epoch } from '@app-template/packages/testing'

import { ApiLeavesLayer, ApiRoutesLayer, ApiServicesLayer } from '#api/api.layer'
import { SecureCookie } from '#api/identity/identity.handler'

/** `app` served on an ephemeral TCP port, with an `HttpClient` in context that targets it. */
const serveTest = <A, E, R>(app: Layer.Layer<A, E, R>) =>
  HttpRouter.serve(app).pipe(Layer.provideMerge(BunHttpServer.layerTest))

/**
 * The api on an ephemeral TCP port over Postgres's repositories, its cookie not `Secure`, leaving
 * the database's client and the `Queue` to the e2e stand that runs it beside the worker.
 */
export const ApiServerTest = serveTest(
  ApiRoutesLayer.pipe(
    Layer.provide(ApiServicesLayer),
    Layer.provide(ApiLeavesLayer),
    Layer.provide(Layer.succeed(SecureCookie, false)),
  ),
)

/** The api's own client, decoding into the domain's models and errors, for its tests and the e2e. */
export class ApiClient extends Context.Service<ApiClient, HttpApiClient.ForApi<typeof Api>>()(
  '@app-template/apps/api/__tests__/testing/ApiClient',
) {
  static readonly layer = (baseUrl: string): Layer.Layer<ApiClient, never, HttpClient.HttpClient> =>
    Layer.effect(this, HttpApiClient.make(Api, { baseUrl }))
}

/** The host `BunHttpServer.layerTest` serves on; a cookie is scoped to a host, whatever its TCP port. */
const testServerUrl = 'http://127.0.0.1'

/**
 * An `ApiClient` on `baseUrl` with a cookie jar of its own that starts from `cookies`, set by the
 * test server's host, as a browser's would, over the `HttpClient` in context; the `HttpClient` it
 * puts in context sends through the same jar.
 */
export const layerApiClient = (baseUrl = '', cookies = Cookies.empty) =>
  ApiClient.layer(baseUrl).pipe(
    Layer.provideMerge(
      Layer.effect(
        HttpClient.HttpClient,
        Effect.gen(function* () {
          const http = yield* HttpClient.HttpClient

          const now = yield* Clock.currentTimeMillis
          const jar = yield* Ref.make(Cookies.mergeIntoArray([], testServerUrl, cookies, now))
          return HttpClient.withCookiesRef(http, jar)
        }),
      ),
    ),
  )

/** Another user's browser on the same api: an `ApiClient` with a cookie jar of its own. */
export class StrangerApiClient extends Context.Service<
  StrangerApiClient,
  HttpApiClient.ForApi<typeof Api>
>()('@app-template/apps/api/__tests__/testing/StrangerApiClient') {
  static readonly layer = (
    baseUrl: string,
  ): Layer.Layer<StrangerApiClient, never, HttpClient.HttpClient> =>
    Layer.effect(
      this,
      Effect.gen(function* () {
        return yield* ApiClient
      }),
    ).pipe(Layer.provide(layerApiClient(baseUrl)))
}

/** What each repository returns in a case, as `Layer.mock` takes it; a method left out dies. */
export interface ApiRepositoryMocks {
  readonly users?: Layer.PartialEffectful<UserRepository['Service']>
  readonly chats?: Layer.PartialEffectful<ChatRepository['Service']>
  readonly messages?: Layer.PartialEffectful<MessageRepository['Service']>
  readonly runs?: Layer.PartialEffectful<RunRepository['Service']>
}

/**
 * The api on an ephemeral TCP port, its routes over the services they read, each by its
 * `layerNoDeps`, those over `mocks`, the
 * identity transaction and a queue that only records, its cookie not `Secure` unless
 * `secureCookie`. Its `HttpClient` targets that TCP port.
 *
 * A real server, not `HttpApiTest`: its client takes no cookie jar, and a defect is no response
 * there.
 */
export const layerApiServerTest = (
  { users = {}, chats = {}, messages = {}, runs = {} }: ApiRepositoryMocks = {},
  { secureCookie = false }: { readonly secureCookie?: boolean } = {},
) =>
  serveTest(ApiRoutesLayer.pipe(Layer.provide(Layer.succeed(SecureCookie, secureCookie)))).pipe(
    Layer.provide(
      Layer.mergeAll(AskChatUseCase.layerNoDeps, IdentityService.layerNoDeps).pipe(
        Layer.provideMerge(AskChatService.layerNoDeps),
        Layer.provideMerge(
          Layer.mergeAll(
            ChatService.layerNoDeps,
            MessageService.layerNoDeps,
            RunService.layerNoDeps,
          ),
        ),
        Layer.provideMerge(UserService.layerNoDeps),
      ),
    ),
    Layer.provide([
      Layer.mock(UserRepository, users),
      Layer.mock(ChatRepository, chats),
      Layer.mock(MessageRepository, messages),
      Layer.mock(RunRepository, runs),
      Transaction.layerTest,
      recordMessages(chatQueues).layer,
      BunCrypto.layer,
    ]),
  )

/** The cookie of a browser that signed in before, as `owner`, whom `signedIn` finds. */
export const ownerCookie = Cookies.fromSetCookie(
  'user_secret=q3Jx0V8m2bZ9yT_4kW-1sN7uP5oA6dLcE0fG8hI2jK4',
)

/** A `UserRepository` that finds `owner` by any credential. */
export const signedIn = {
  selectOne: () => Effect.succeed(Option.some({ id: owner, createdAt: DateTime.toDateUtc(epoch) })),
} satisfies ApiRepositoryMocks['users']

/** One browser, starting from `cookies`, on an api of the test's own over `mocks`. */
export const layerApiTest = (mocks: ApiRepositoryMocks = {}, cookies = Cookies.empty) =>
  layerApiClient('', cookies).pipe(Layer.provideMerge(layerApiServerTest(mocks)))
