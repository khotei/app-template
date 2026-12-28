import { Schema } from 'effect'
import { HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from 'effect/http-api'

import { ApiIdentity } from '#rest-api/identity/identity-api.model'
import { IdentityMiddleware } from '#rest-api/identity/identity.middleware'

/**
 * `IdentityMiddleware` guards `get` alone: `recognise` reads the cookie itself, so it can answer
 * an unknown or missing secret with a new user, where the middleware would refuse it. It requires a
 * header no form can send: a form another site posts carries no cookie, and the answer's would
 * replace the visitor's user, whose chats no one could reach again.
 */
export class IdentityHttp extends HttpApiGroup.make('identity').add(
  HttpApiEndpoint.post('recognise', '/identity', {
    headers: { 'x-requested-with': Schema.Literal('fetch') },
    success: ApiIdentity.pipe(HttpApiSchema.status(201)),
  }),
  HttpApiEndpoint.get('get', '/identity', { success: ApiIdentity }).middleware(IdentityMiddleware),
) {}
