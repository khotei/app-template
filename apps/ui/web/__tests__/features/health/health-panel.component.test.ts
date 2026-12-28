import { describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { HttpClient, HttpClientResponse } from 'effect/http'
import { Component } from 'effect/ui'
import { HtmlLocator, HtmlPlay, HtmlScene } from 'effect/ui/html/testing'
import { TestHost } from 'effect/ui/testing'

import { ApiClient } from '@app-template/ui-kernel/api-client'
import { GetHealth } from '@app-template/ui/health/logic'

import { HealthPanelNoDeps } from '#health/health-panel.component'

const status = HtmlLocator.role('status')

const answerOk = () => Response.json({ status: 'ok' })
/** A 503, which the contract of the call does not declare. */
const answerDown = () => new Response('down', { status: 503 })

/** `GetHealth` over an api that gives the next of `answers` at each call, and is down after them. */
const answerHealthInTurn = (answers: ReadonlyArray<() => Response>) => {
  const rest = [...answers]

  return GetHealth.layer.pipe(
    Layer.provide(ApiClient.layer({ baseUrl: 'https://api.test' })),
    Layer.provide(
      Layer.succeed(
        HttpClient.HttpClient,
        HttpClient.make((request) =>
          Effect.sync(() => HttpClientResponse.fromWeb(request, (rest.shift() ?? answerDown)())),
        ),
      ),
    ),
  )
}

describe('HealthPanel', () => {
  it.effect('says it is checking, then the status the api answers', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(HealthPanelNoDeps, {})

      scene
        .expect(status)
        .toHaveText('API status: checking…')
        .loaded('health', { status: 'ok' })
        .expect(status)
        .toHaveText('API status: ok')
    }),
  )

  it.effect('says that an api answering with an error is unavailable', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(
        Component.provide(HealthPanelNoDeps, answerHealthInTurn([answerDown])),
        {},
      )

      yield* play.expect(status).toHaveText('API status: unavailable')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('asks the api again when the user comes back to the page', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(
        Component.provide(HealthPanelNoDeps, answerHealthInTurn([answerOk, answerDown])),
        {},
      )
      yield* play.expect(status).toHaveText('API status: ok')

      yield* TestHost.setVisible(false)
      yield* TestHost.setVisible(true)

      yield* play.expect(status).toHaveText('API status: unavailable')
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
