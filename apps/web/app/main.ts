import { Effect } from 'effect'

import { healthPanelId, hydrateHealthPanel } from '#web/features/health/health-panel'
import { ApiClient } from '#web/shared/api.client'

const panel = document.getElementById(healthPanelId)
if (panel === null) throw new Error(`#${healthPanelId} is missing from the server-rendered page`)

hydrateHealthPanel(panel).pipe(Effect.provide(ApiClient.layer), Effect.runFork)
