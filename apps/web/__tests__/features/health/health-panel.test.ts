import { describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { HttpClient, HttpClientResponse } from 'effect/http'
import { Component } from 'effect/ui'
import { HtmlLocator, HtmlPlay, HtmlScene } from 'effect/ui/html/testing'
import { TestHost } from 'effect/ui/testing'

import { GetHealth } from '@app-template/frontend/health/logic'
import { ApiClient, ApiError } from '@app-template/frontend/kernel/api'

import { HealthPanelNoDeps } from '#web/features/health/health-panel'

const status = HtmlLocator.role('status')

/** An api that answers every call with a 503, which its contract does not declare. */
const DownApiClientTest = ApiClient.layer({ baseUrl: 'https://api.test' }).pipe(
  Layer.provide(
    Layer.succeed(
      HttpClient.HttpClient,
      HttpClient.make((request) =>
        Effect.succeed(HttpClientResponse.fromWeb(request, new Response('down', { status: 503 }))),
      ),
    ),
  ),
)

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

  it.effect.each<{ reason: ApiError['reason']; text: string }>([
    { reason: 'refused', text: 'API status unknown: the api refused the health check.' },
    {
      reason: 'unavailable',
      text: 'API unavailable: it could not be reached or answered with an error.',
    },
    {
      reason: 'unexpected',
      text: 'API status unknown: the api answered in an unexpected shape.',
    },
  ])('says a check that failed as $reason', ({ reason, text }) =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(HealthPanelNoDeps, {})

      scene
        .loadFailed('health', new ApiError({ message: '', reason }))
        .expect(status)
        .toHaveText(text)
    }),
  )

  it.effect('says that an api answering with an error is unavailable', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(
        Component.provide(
          HealthPanelNoDeps,
          GetHealth.layer.pipe(Layer.provide(DownApiClientTest)),
        ),
        {},
      )

      yield* play
        .expect(status)
        .toHaveText('API unavailable: it could not be reached or answered with an error.')
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
