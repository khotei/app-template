import { BunHttpServer } from '@effect/platform-bun'
import { Config, Effect, Layer, UndefinedOr } from 'effect'
import { Cookies, HttpRouter } from 'effect/http'

import { UserChatController } from '@app-template/application/chat'
import { owner } from '@app-template/application/chat/testing'
import { IdentityAuthenticator } from '@app-template/application/identity'
import { IdentityClaims, IdentityUnknownError } from '@app-template/application/identity/domain'
import { layerApiClientTest } from '@app-template/application/public/rest-api/testing'
import { UserLlmUsageCalculator } from '@app-template/application/usage'

import { ApiLeavesLayer, ApiRoutesLayer, ApiServicesLayer } from '#api/api.layer'
import { SecureCookie } from '#api/identity/identity.handler'
import { layerWebCors } from '#api/request/request-middleware.layer'

/** `app` served on an ephemeral TCP port, with an `HttpClient` in context that targets it. */
const serveTest = <A, E, R>(app: Layer.Layer<A, E, R>) =>
  HttpRouter.serve(app).pipe(Layer.provideMerge(BunHttpServer.layerTest))

/**
 * A helper: the api on an ephemeral TCP port over Postgres's repositories, its cookie not
 * `Secure`, leaving the database's client and the `Queue` to the e2e stand that runs it beside the
 * worker.
 */
export const ApiServerTest = serveTest(
  ApiRoutesLayer.pipe(
    Layer.provide(ApiServicesLayer),
    Layer.provide(ApiLeavesLayer),
    Layer.provide(Layer.succeed(SecureCookie, false)),
  ),
)

/** What each service the api's routes read answers in a case, as `Layer.mock` takes it; a method left out dies. */
export interface ApiServiceMocks {
  readonly identity?: Layer.PartialEffectful<IdentityAuthenticator['Service']>
  readonly userChats?: Layer.PartialEffectful<UserChatController['Service']>
  readonly calculator?: Layer.PartialEffectful<UserLlmUsageCalculator['Service']>
}

/**
 * A helper: the api on an ephemeral TCP port, its routes over `Layer.mock` of each service they
 * read, the page on the api's origin unless `webOrigin` names another, its cookie not `Secure`
 * unless `secureCookie`. Its `HttpClient` targets that TCP port.
 *
 * A real server, not `HttpApiTest`: its client takes no cookie jar, and a defect is no response
 * there.
 */
export const layerApiServerTest = (
  { identity = {}, userChats = {}, calculator = {} }: ApiServiceMocks = {},
  {
    secureCookie = false,
    webOrigin,
  }: { readonly secureCookie?: boolean; readonly webOrigin?: string } = {},
) =>
  serveTest(
    Layer.mergeAll(
      ApiRoutesLayer,
      UndefinedOr.match(webOrigin, {
        onDefined: (origin) => layerWebCors(Config.succeed(origin)),
        onUndefined: () => Layer.empty,
      }),
    ).pipe(Layer.provide(Layer.succeed(SecureCookie, secureCookie))),
  ).pipe(
    Layer.provide([
      Layer.mock(IdentityAuthenticator, identity),
      Layer.mock(UserChatController, userChats),
      Layer.mock(UserLlmUsageCalculator, calculator),
    ]),
  )

/** A fixture: the cookie of a browser recognised before as `owner`, whom `recognised` finds. */
export const ownerCookie = Cookies.fromSetCookie(
  'user_secret=q3Jx0V8m2bZ9yT_4kW-1sN7uP5oA6dLcE0fG8hI2jK4',
)

/** A stub of `IdentityAuthenticator`: it authenticates any secret as `owner`. */
export const recognised = {
  authenticate: () => Effect.succeed(new IdentityClaims({ userId: owner })),
} satisfies ApiServiceMocks['identity']

/** A stub of `IdentityAuthenticator`: it knows no secret. */
export const unrecognised = {
  authenticate: () => Effect.fail(new IdentityUnknownError()),
} satisfies ApiServiceMocks['identity']

/**
 * A test client: one browser, starting from `cookies`, on an api of the test's own over `mocks`.
 */
export const layerApiTest = (mocks: ApiServiceMocks = {}, cookies = Cookies.empty) =>
  layerApiClientTest('', cookies).pipe(Layer.provideMerge(layerApiServerTest(mocks)))
