import { Context, Duration, Effect } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import { IdentityAuthenticator } from '@app-template/application/identity'

import { Api } from '#api/api.http'
import { Identity, IdentityMiddleware } from '#api/identity/identity.middleware'

const cookieMaxAge = Duration.days(365)

/**
 * Whether the identity's cookie is `Secure`: it is, but where the page is served over http, a
 * tree's stage under `make app-start`, whose roots (a process, a Lambda in floci) provide `false`.
 */
export const SecureCookie = Context.Reference<boolean>(
  '@app-template/apps/api/identity/SecureCookie',
  { defaultValue: () => true },
)

/** The identity's handlers, its cookie `Secure` as `SecureCookie` says. */
export const IdentityHandler = HttpApiBuilder.group(
  Api,
  'identity',
  Effect.fnUntraced(function* (handlers) {
    const authenticator = yield* IdentityAuthenticator
    const secureCookie = yield* SecureCookie

    return handlers.handleAll({
      recognise: Effect.fn('IdentityHandler.recognise')(function* () {
        const presented = yield* HttpApiBuilder.securityDecode(IdentityMiddleware.security.cookie)
        const { claims, secret } = yield* authenticator.recognise(presented)

        yield* HttpApiBuilder.securitySetCookie(IdentityMiddleware.security.cookie, secret, {
          httpOnly: true,
          sameSite: 'lax',
          maxAge: cookieMaxAge,
          secure: secureCookie,
        })
        return claims
      }),
      get: Effect.fn('IdentityHandler.get')(function* () {
        return yield* Identity
      }),
    })
  }),
)
