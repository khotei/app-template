import { Context } from 'effect'
import { HttpApiMiddleware, HttpApiSecurity } from 'effect/http-api'

import { type IdentityClaims, IdentityUnknownError } from '@app-template/domain/identity'

/** The key under which `IdentityMiddleware` provides the request's claims to the handlers. */
export class Identity extends Context.Service<Identity, IdentityClaims>()(
  '@app-template/api/rest/identity/Identity',
) {}

export class IdentityMiddleware extends HttpApiMiddleware.Service<
  IdentityMiddleware,
  { provides: Identity }
>()('@app-template/api/rest/identity/IdentityMiddleware', {
  error: IdentityUnknownError,
  security: { cookie: HttpApiSecurity.apiKey({ in: 'cookie', key: 'user_secret' }) },
}) {}
