import { Context, type Schema } from 'effect'
import { HttpApiMiddleware, HttpApiSecurity } from 'effect/http-api'

import {
  type IdentityClaims,
  IdentityUnknownError,
} from '@app-template/application/identity/domain'

import type { RequestInvalidError } from '#rest-api/request/request-api.model'

/** The key under which `IdentityMiddleware` provides the request's claims to the handlers. */
export class Identity extends Context.Service<Identity, IdentityClaims>()(
  '@app-template/application/public/rest-api/identity/Identity',
) {}

/**
 * `requiredForClient`: a client says what it does before a guarded call, or does not compile. Its
 * `clientError` is what the call of `recognise` it may send first ends in.
 */
export class IdentityMiddleware extends HttpApiMiddleware.Service<
  IdentityMiddleware,
  { clientError: RequestInvalidError | Schema.SchemaError; provides: Identity }
>()('@app-template/application/public/rest-api/identity/IdentityMiddleware', {
  error: IdentityUnknownError,
  requiredForClient: true,
  security: { cookie: HttpApiSecurity.apiKey({ in: 'cookie', key: 'user_secret' }) },
}) {}
