import { Schema, Struct } from 'effect'

import {
  LlmUsageLimitFromUsd,
  NanousdFromUsd,
  UserLlmUsage,
} from '@app-template/application/usage/domain'

/**
 * A user's usage on the wire: the spend and the limit in dollars, as exact decimal strings, and
 * the totals' tokens without their raw cost. Its fields are listed, so a field `UserLlmUsage`
 * gains reaches the wire only when added here; the period and the totals are structs of their
 * fields, as a `Schema.Class` has no `json` and the model entry exports neither.
 */
export const ApiUserLlmUsage = Schema.Struct({
  limit: Schema.OptionFromNullOr(LlmUsageLimitFromUsd),
  period: Schema.Struct(UserLlmUsage.fields.period.fields),
  spentNanousd: NanousdFromUsd,
  totals: Schema.Struct(UserLlmUsage.fields.totals.fields).mapFields(Struct.omit(['costNanousd'])),
}).pipe(
  Schema.encodeKeys({ limit: 'limitUsd', spentNanousd: 'spentUsd' }),
  Schema.annotateEncoded({ identifier: 'ApiUserLlmUsage' }),
)
