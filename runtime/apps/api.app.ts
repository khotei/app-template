import { Deferred, Effect, Layer, Option } from 'effect'
import { HttpEffect, HttpMiddleware, HttpRouter, type HttpServerResponse } from 'effect/http'

import * as Lambda from '@alchemy.run/aws/Lambda'
import * as Http from 'alchemy/Http'

import { ApiApp, SecureCookie, WebOrigin } from '@app-template/api'
import type { StageKind } from '@app-template/kernel/config'
import { DatabaseClient } from '@app-template/kernel/data'
import { AppQueues } from '@app-template/queues'

import { apiDeadline } from '#runtime/apps/api-deadline'
import { CurrentStage } from '#runtime/common/current-stage'
import { Database } from '#runtime/resources/database.resource'
import { SQSQueue } from '#runtime/templates/sqs-queue.template'

/** Whether the cookie is `Secure`, by the stage's kind: a deploy serves HTTPS, Vite's dev http. */
const secureCookieByKind = { deploy: true, dev: false } as const satisfies Record<
  StageKind,
  boolean
>

/**
 * The api on a Lambda, over `ApiApp.layer`, never `layerProcess`, which reads the settings the
 * stack owns at the plan: the chat's messages' queues and the database through their bindings, which
 * declare them, grant this Lambda their use and read their addresses where it runs, and the HTTP
 * platform a router needs and a Lambda's server lacks (`alchemy/Http`).
 */
const ApiAppLambda = ApiApp.layer.pipe(
  Layer.provide([
    AppQueues.queues.layerSendFromBinding((queue) => SQSQueue(queue)),
    DatabaseClient.layerClientFromAurora(Database),
    Http.Platform,
    Layer.effect(SecureCookie, CurrentStage.pick(secureCookieByKind)),
    Layer.succeed(WebOrigin, Option.none()),
  ]),
)

/**
 * Runs `handler` as a request root, so each response it ends in passes the handlers appended to it
 * (the identity's cookie, `HttpApiBuilder.securitySetCookie`, and `ApiRoutesLayer`'s `no-store`).
 *
 * WORKAROUND(alchemy-run/alchemy#4092): Alchemy beta.88 serves a Function URL on the bare effect,
 * which skips them (alchemy-run/alchemy#4079). Delete at the release that carries the fix.
 *
 * On an unhandled failure `toHandled` sends the failure's response, then fails with its cause,
 * which `HttpMiddleware.logger` inside `handler` has logged.
 */
const runAsRequestRoot = Effect.fnUntraced(function* <E, R>(
  handler: Effect.Effect<HttpServerResponse.HttpServerResponse, E, R>,
) {
  const sent = yield* Deferred.make<HttpServerResponse.HttpServerResponse>()
  // Interruptible, so the invocation's deadline still ends it: `toHandled` masks interrupts.
  yield* HttpEffect.toHandled(handler.pipe(Effect.interruptible), (_, response) =>
    Deferred.succeed(sent, response),
  ).pipe(Effect.ignoreCause)
  return yield* Deferred.await(sent)
})

/**
 * The Lambda that serves the api's routes on its Function URL, under `make app-start MODE=stack` in
 * floci and on a deploy on AWS alike. At 128 MB, Lambda's default, its init is killed (floci: exit
 * 137). Its props are an Effect for the database's `lambdaEnv`, which orders its update after the
 * migrations.
 *
 * WORKAROUND(alchemy-run/alchemy#3753): a `Function`, not a `WebFunction`, as Alchemy's bundle
 * leaves `@aws-sdk/*` out, which a Web Function's runtime does not provide; a `WebFunction` once
 * its bundle carries them.
 */
export default class ApiFunction extends Lambda.Function<ApiFunction>()(
  'api',
  Effect.gen(function* () {
    const { lambdaEnv } = yield* Database
    return {
      env: lambdaEnv,
      // Public: the api checks its callers itself.
      functionUrl: true,
      main: import.meta.url,
      memorySize: 256,
      timeout: apiDeadline,
    }
  }),
  Effect.gen(function* () {
    const routes = yield* HttpRouter.toHttpEffect(ApiAppLambda)
    // The log line per response `HttpRouter.serve` adds by default, which a bare handler lacks.
    return { fetch: HttpMiddleware.logger(routes).pipe(runAsRequestRoot) }
  }),
) {}
