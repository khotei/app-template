import { HttpApi } from 'effect/http-api'

import { ChatHttp } from '#rest/chat/chat.http'
import { HealthHttp } from '#rest/health/health.http'
import { IdentityHttp } from '#rest/identity/identity.http'
import { IdentityMiddleware } from '#rest/identity/identity.middleware'
import { SchemaErrors } from '#rest/request/request.middleware'
import { UsageHttp } from '#rest/usage/usage.http'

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
