import { Schema } from 'effect'

import { Run } from '@app-template/domain/chat'

export const RunStatus = Schema.Literals(Run.discriminants)
export type RunStatus = typeof RunStatus.Type
