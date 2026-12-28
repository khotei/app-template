import { AsyncResult } from 'effect/reactivity'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { HealthText } from '@app-template/ui/health/domain'
import { GetHealth, HealthPanelLogic } from '@app-template/ui/health/logic'

/** The api's health as one line of text, a status a screen reader says when it changes. */
export const HealthPanelNoDeps = Html.component(HealthPanelLogic).make({
  view: (h) =>
    h.p
      .attr('role', 'status')
      .class('text-lead text-muted-foreground')
      .children(
        AsyncResult.matchWithError(h.queries.health, {
          onDefect: () => HealthText.broken,
          onError: () => HealthText.unavailable,
          onInitial: () => HealthText.checking,
          onSuccess: ({ value }) => HealthText.buildStatus(value),
        }),
      ),
})

/**
 * The api's health, asked by the browser only: the server renders the panel as still checking,
 * without waiting for the api, and the browser builds the panel fresh.
 */
export const HealthPanel = Component.provide(HealthPanelNoDeps, GetHealth.layer, { server: false })
