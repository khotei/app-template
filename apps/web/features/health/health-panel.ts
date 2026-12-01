import { Effect } from 'effect'

import { ClassName } from '@app-template/packages/ui'

import { ApiClient } from '#web/shared/api.client'

const getHealth = Effect.gen(function* () {
  const api = yield* ApiClient
  return yield* api.health.healthGet()
})

const failureMessages = {
  RequestInvalidError: 'API status unknown: the api refused the health check.',
  HttpClientError: 'API unavailable: it could not be reached or answered with an error.',
  SchemaError: 'API status unknown: the api answered in an unexpected shape.',
} as const satisfies Record<Effect.Error<typeof getHealth>['_tag'], string>

/** The panel's id, by which the client finds the one the server rendered. */
export const healthPanelId = 'health'

/** The panel as the server renders it, before the browser asks the api. */
export const renderHealthPanel = (): string =>
  `<p id="${healthPanelId}" class="health">API status: checking…</p>`

/** Shows on the server-rendered `panel` what the api's health check answers. */
export const hydrateHealthPanel = Effect.fn('hydrateHealthPanel')(function* (panel: HTMLElement) {
  const view = yield* getHealth.pipe(
    Effect.match({
      onSuccess: (health) => ({ modifier: 'health--ok', text: `API status: ${health.status}` }),
      onFailure: (error) => ({ modifier: 'health--down', text: failureMessages[error._tag] }),
    }),
  )
  panel.className = ClassName.join('health', view.modifier)
  panel.textContent = view.text
})
