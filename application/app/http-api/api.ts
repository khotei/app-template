import { HttpApi } from 'effect/http-api'

import { ChatHttp } from '#app/http-api/chat/chat.http'
import { HealthHttp } from '#app/http-api/health/health.http'
import { IdentityHttp } from '#app/http-api/identity/identity.http'
import { IdentityMiddleware } from '#app/http-api/identity/identity.middleware'
import { SchemaErrors } from '#app/http-api/request/request.middleware'

/**
 * A middleware reaches only the groups added before it: a group whose every endpoint needs the
 * identity joins the first `add`; one that needs it on some endpoints puts
 * `.middleware(IdentityMiddleware)` on those.
 */
export class Api extends HttpApi.make('app-template')
  .add(ChatHttp)
  .middleware(IdentityMiddleware)
  .add(HealthHttp, IdentityHttp)
  .middleware(SchemaErrors)
  .annotate(HttpApi.ParseOptions, { errors: 'all' }) {}
