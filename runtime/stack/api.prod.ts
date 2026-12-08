import * as AWS from '@alchemy.run/aws'
import * as SQL from '@alchemy.run/sql/Postgres'
import * as Http from 'alchemy/Http'
import { Duration, Effect, Layer, Option } from 'effect'
import { HttpMiddleware, HttpRouter } from 'effect/http'

import { ApiApp } from '@app-template/api'
import { databaseUrl } from '@app-template/kernel/config'

import { runtimeOnly } from '#runtime/resources/runtime-only'

/**
 * The init of the api's Lambda: `ApiApp` over a pool per invocation on `DATABASE_URL` and the
 * HTTP platform a router needs and a Lambda's server lacks (`alchemy/Http`), its layers built once
 * per environment on its scope by `toHttpEffect`, served as one `fetch`. Alchemy's pool opens on an
 * invocation's first statement and closes as it settles, so a frozen Lambda holds no socket and the
 * database can pause; a connection waits up to 45 s for one that wakes.
 */
const ApiProd = Effect.gen(function* () {
  const routes = yield* HttpRouter.toHttpEffect(
    ApiApp.pipe(
      Layer.provide([
        SQL.PostgresLayer({
          url: databaseUrl,
          connectTimeout: Duration.seconds(45),
        }),
        Http.Platform,
      ]),
    ),
  )
  // The log line per response `HttpRouter.serve` adds by default, which a bare handler lacks.
  return { fetch: HttpMiddleware.logger(routes) }
})

/**
 * The Lambda that serves the api's routes on its Function URL. A `Function`, not a `WebFunction`:
 * Alchemy's bundle leaves `@aws-sdk/*` out, which a Web Function's runtime does not provide
 * (alchemy-run/alchemy#3753). A request is cut at `timeout`, past the 45 s its connection may
 * wait for a database that wakes; at 128 MB, Lambda's default, its init is killed (floci: exit
 * 137).
 */
export default class ApiFunction extends AWS.Lambda.Function<ApiFunction>()(
  'api',
  {
    main: import.meta.url,
    // Public: the api checks its callers itself.
    functionUrl: true,
    memorySize: 256,
    timeout: Duration.seconds(60),
  },
  // Nothing at the plan: the stack binds the api's environment (`app.prod.stack.ts`).
  runtimeOnly(ApiProd).pipe(Effect.map(Option.getOrUndefined)),
) {}
