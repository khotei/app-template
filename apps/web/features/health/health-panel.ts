import { Effect, Layer, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Component, Query } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { ClassName } from '@app-template/packages/ui'

import { ApiClient } from '#web/shared/api.client'

const getHealth = Effect.gen(function* () {
  const api = yield* ApiClient
  return yield* api.health.get()
})

const failureMessages = {
  RequestInvalidError: 'API status unknown: the api refused the health check.',
  HttpClientError: 'API unavailable: it could not be reached or answered with an error.',
  SchemaError: 'API status unknown: the api answered in an unexpected shape.',
} as const satisfies Record<Effect.Error<typeof getHealth>['_tag'], string>

/** The api's health status, or the text that says why it is unknown; asked once per page. */
class GetHealth extends Query.Service<GetHealth>()(
  '@app-template/apps/web/features/health/GetHealth',
  {
    success: Schema.String,
    error: Schema.String,
    staleTime: 'Infinity',
  },
) {
  static readonly layer = this.toLayer(() =>
    getHealth.pipe(
      Effect.map((health) => health.status),
      Effect.mapError((error) => failureMessages[error._tag]),
    ),
  )
}

/** The panel's text while the browser has not heard from the api, as the server renders it. */
export const checkingText = 'API status: checking…'

const HealthPanelNoDeps = Html.component({
  name: 'HealthPanel',
  model: Schema.Struct({}),
  message: Schema.Never,
  queries: { health: { query: GetHealth, args: () => ({}) } },
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    AsyncResult.matchWithError(h.queries.health, {
      onInitial: () => h.p.attr('class', 'health').children(checkingText),
      onError: (message) =>
        h.p.attr('class', ClassName.join('health', 'health--down')).children(message),
      onDefect: () =>
        h.p
          .attr('class', ClassName.join('health', 'health--down'))
          .children(failureMessages.HttpClientError),
      onSuccess: ({ value }) =>
        h.p.attr('class', ClassName.join('health', 'health--ok')).children(`API status: ${value}`),
    }),
})

/**
 * The api's health, asked by the browser only: the server never builds the api's client, so it
 * renders the panel's fallback and the browser builds the panel fresh.
 */
export const HealthPanel = Component.provide(
  HealthPanelNoDeps,
  GetHealth.layer.pipe(Layer.provide(ApiClient.layer)),
  { server: false },
)
