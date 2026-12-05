import { Config, Duration, Effect } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import { Api, Identity, IdentityMiddleware } from '@app-template/application/http-api'
import { IdentityService } from '@app-template/application/identity'

const cookieMaxAge = Duration.days(365)

/**
 * The identity's handlers, its cookie `Secure` when `SECURE_COOKIE` is true, as it is where the api
 * is served over HTTPS; read, with no default, as the handlers are built.
 */
export const IdentityHandler = HttpApiBuilder.group(
  Api,
  'identity',
  Effect.fnUntraced(function* (handlers) {
    const identityService = yield* IdentityService
    const secureCookie = yield* Config.Boolean('SECURE_COOKIE')

    return handlers.handleAll({
      recognise: Effect.fn('IdentityHandler.recognise')(function* () {
        const presented = yield* HttpApiBuilder.securityDecode(IdentityMiddleware.security.cookie)
        const { claims, secret } = yield* identityService.recognise(presented)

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
