import { HttpApi } from 'effect/http-api'

import { ChatHttp } from '#rest-api/chat/chat.http'
import { HealthHttp } from '#rest-api/health/health.http'
import { IdentityHttp } from '#rest-api/identity/identity.http'
import { IdentityMiddleware } from '#rest-api/identity/identity.middleware'
import { SchemaErrors } from '#rest-api/request/request.middleware'
import { UsageHttp } from '#rest-api/usage/usage.http'

/**
 * A middleware reaches only the groups added before it: a group whose every endpoint needs the
 * identity joins the first `add`; one that needs it on some endpoints puts
 * `.middleware(IdentityMiddleware)` on those.
 */
export class Api extends HttpApi.make('app-template')
  .add(ChatHttp, UsageHttp)
  .middleware(IdentityMiddleware)
  .add(HealthHttp, IdentityHttp)
  .middleware(SchemaErrors)
  .annotate(HttpApi.ParseOptions, { errors: 'all' }) {}
