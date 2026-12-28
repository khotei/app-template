import { Schema } from 'effect'
import { Component } from 'effect/ui'

import { GetHealth } from '#health/queries/get-health.query'

/** The health panel without its view, which each interface adds. */
export const HealthPanelLogic = Component.define({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'HealthPanel',
  queries: { health: { args: () => ({}), query: GetHealth } },
}).logic({
  init: () => ({}),
  update: ($) => $.model,
})
