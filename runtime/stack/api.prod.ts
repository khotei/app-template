import * as AWS from '@alchemy.run/aws'
import * as Http from 'alchemy/Http'
import { Duration, Effect, Layer, Option } from 'effect'
import { HttpMiddleware, HttpRouter } from 'effect/http'

import { ApiApp } from '@app-template/api'

import { runtimeOnly } from '#runtime/resources/runtime-only'

/**
 * The init of the api's Lambda: `ApiApp` over the HTTP platform a router needs and a Lambda's
 * server lacks (`alchemy/Http`), its layers built once per environment on its scope by
 * `toHttpEffect`, served as one `fetch`.
 */
const ApiProd = Effect.gen(function* () {
  const routes = yield* HttpRouter.toHttpEffect(ApiApp.pipe(Layer.provide(Http.Platform))).pipe(
    // The pool refuses a malformed `DATABASE_URL` as it is built, which an init types as no failure.
    Effect.catchTag('SqlError', Effect.die),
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
