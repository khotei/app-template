import * as Lambda from '@alchemy.run/aws/Lambda'
import * as Http from 'alchemy/Http'
import { Stage } from 'alchemy/Stage'
import { Deferred, Duration, Effect, Layer } from 'effect'
import { HttpEffect, HttpMiddleware, HttpRouter, type HttpServerResponse } from 'effect/http'

import { ApiApp, SecureCookie } from '@app-template/api'
import { ChatEventQueue } from '@app-template/application/chat'
import { AlchemyStage, type StageKind } from '@app-template/kernel/config'
import { Database } from '@app-template/kernel/data'
import { QueueSender } from '@app-template/packages/aws/queue'

import { ChatQueue } from '#runtime/resources/chat-queue.resource'
import { DatabaseAurora } from '#runtime/resources/database-aurora.resource'

/** Whether the cookie is `Secure`, by the stage's kind: a deploy serves HTTPS, Vite's dev http. */
const secureCookieByKind = { deploy: true, dev: false } as const satisfies Record<
  StageKind,
  boolean
>

const SecureCookieByStage = Layer.effect(
  SecureCookie,
  Effect.gen(function* () {
    const stage = yield* Stage
    return secureCookieByKind[AlchemyStage.buildKind(stage)]
  }),
)

/**
 * The api on a Lambda, over `ApiApp.layer`, never `layerProcess`, which reads the settings the
 * stack owns at the plan: the chat's queue and the database through their bindings, which
 * declare them, grant this Lambda their use and read their addresses where it runs, and the HTTP
 * platform a router needs and a Lambda's server lacks (`alchemy/Http`).
 */
const ApiAppLambda = ApiApp.layer.pipe(
  Layer.provide([
    QueueSender.layerSqsBinding({ [ChatEventQueue.queue.name]: ChatQueue }),
    Database.layerClientFromAurora(DatabaseAurora, {
      databaseName: DatabaseAurora.databaseName,
      ssl: DatabaseAurora.ssl,
    }),
    Http.Platform,
    SecureCookieByStage,
  ]),
)

/**
 * Runs `handler` as a request root, so each response it ends in passes the handlers appended to it
 * (the identity's cookie, `HttpApiBuilder.securitySetCookie`).
 *
 * WORKAROUND(alchemy-run/alchemy#4092): Alchemy beta.88 serves a Function URL on the bare effect,
 * which skips them (alchemy-run/alchemy#4079). Delete at the release that carries the fix.
 *
 * On an unhandled failure `toHandled` sends the failure's response, then fails with its cause,
 * which `HttpMiddleware.logger` inside `handler` has logged.
 */
const runAsRequestRoot = <E, R>(
  handler: Effect.Effect<HttpServerResponse.HttpServerResponse, E, R>,
) =>
  Effect.gen(function* () {
    const sent = yield* Deferred.make<HttpServerResponse.HttpServerResponse>()
    // Interruptible, so the invocation's deadline still ends it: `toHandled` masks interrupts.
    yield* HttpEffect.toHandled(handler.pipe(Effect.interruptible), (_, response) =>
      Deferred.succeed(sent, response),
    ).pipe(Effect.ignoreCause)
    return yield* Deferred.await(sent)
  })

/**
 * The Lambda that serves the api's routes on its Function URL, under `make app-start MODE=stack` in
 * floci and on a deploy on AWS alike. A request is cut at `timeout`, past the 45 s its connection may wait for a database that wakes; at
 * 128 MB, Lambda's default, its init is killed (floci: exit 137). Its props are an Effect for the
 * database's `lambdaEnv`, which orders its update after the migrations.
 */
// WORKAROUND(alchemy-run/alchemy#3753): a `Function`, not a `WebFunction`, as Alchemy's bundle
// leaves `@aws-sdk/*` out, which a Web Function's runtime does not provide; a `WebFunction` once
// its bundle carries them.
export default class ApiFunction extends Lambda.Function<ApiFunction>()(
  'api',
  Effect.gen(function* () {
    const { lambdaEnv } = yield* DatabaseAurora
    return {
      main: import.meta.url,
      // Public: the api checks its callers itself.
      functionUrl: true,
      memorySize: 256,
      timeout: Duration.seconds(60),
      env: lambdaEnv,
    }
  }),
  Effect.gen(function* () {
    const routes = yield* HttpRouter.toHttpEffect(ApiAppLambda)
    // The log line per response `HttpRouter.serve` adds by default, which a bare handler lacks.
    return { fetch: HttpMiddleware.logger(routes).pipe(runAsRequestRoot) }
  }),
) {}
