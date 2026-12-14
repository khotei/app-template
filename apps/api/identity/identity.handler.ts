import { Context, Duration, Effect, Layer } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import { Api, Identity, IdentityMiddleware } from '@app-template/application/http-api'
import { IdentityService } from '@app-template/application/identity'
import { UserService } from '@app-template/application/user'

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
    const identityService = yield* IdentityService
    const secureCookie = yield* SecureCookie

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
).pipe(Layer.provide(IdentityService.layerNoDeps), Layer.provide(UserService.layerNoDeps))
