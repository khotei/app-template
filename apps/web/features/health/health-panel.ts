import { Layer, Match, Schema } from 'effect'
import type { HttpApiClientError } from 'effect/http-api'
import { AsyncResult } from 'effect/reactivity'
import { Component, UiHttpApi } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { ClassName } from '@app-template/packages/ui'

import { ApiClient } from '#web/shared/api.client'
import { Api } from '#web/shared/api.generated'

/** The api's health, asked once per page. */
class GetHealth extends UiHttpApi.QueryService<GetHealth>()(
  '@app-template/apps/web/features/health/GetHealth',
  { api: Api, client: ApiClient, endpoint: 'get', group: 'health', staleTime: 'Infinity' },
) {}

const unavailableText = 'API unavailable: it could not be reached or answered with an error.'

const clientFailureTexts = {
  DecodeError: unavailableText,
  EmptyBodyError: unavailableText,
  EncodeError: unavailableText,
  InvalidUrlError: unavailableText,
  SchemaError: 'API status unknown: the api answered in an unexpected shape.',
  StatusCodeError: unavailableText,
  TransportError: unavailableText,
} as const satisfies Record<HttpApiClientError.HttpApiClientError['kind'], string>

/** The panel's text while the browser has not heard from the api, as the server renders it. */
export const checkingText = 'API status: checking…'

const HealthPanelNoDeps = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'HealthPanel',
  queries: { health: { args: () => ({}), query: GetHealth } },
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    AsyncResult.builder(h.queries.health)
      .onInitial(() => h.p.attr('class', 'health').children(checkingText))
      .onError((error) =>
        h.p.attr('class', ClassName.join('health', 'health--down')).children(
          Match.valueTags(error, {
            HttpApiClientError: (failure) => clientFailureTexts[failure.kind],
            RequestInvalidError: () => 'API status unknown: the api refused the health check.',
          }),
        ),
      )
      .onSuccess((health) =>
        h.p
          .attr('class', ClassName.join('health', 'health--ok'))
          .children(`API status: ${health.status}`),
      )
      .render(),
})

/**
 * The api's health, asked by the browser only: the server never builds the api's client, so it
 * renders the panel as still checking and the browser builds the panel fresh.
 */
export const HealthPanel = Component.provide(
  HealthPanelNoDeps,
  GetHealth.layer.pipe(Layer.provide(ApiClient.layer)),
  { server: false },
)
