import { Schema } from 'effect'

export const RunStatus = Schema.Literals(['queued', 'started', 'completed', 'failed'])
export type RunStatus = typeof RunStatus.Type
