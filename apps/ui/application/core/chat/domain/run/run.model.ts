import { Schema } from 'effect'

export const RunStatus = Schema.Literals(['queued', 'started', 'completed', 'failed', 'cancelled'])
export type RunStatus = typeof RunStatus.Type
