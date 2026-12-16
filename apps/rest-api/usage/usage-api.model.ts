import { Schema, Struct } from 'effect'

import {
  LlmUsageLimitFromUsd,
  NanousdFromUsd,
  UserLlmUsage,
} from '@app-template/application/usage/domain'

/**
 * A user's usage on the wire: the spend and the limit in dollars, as exact decimal strings, and
 * the totals' tokens without their raw cost, which `spentUsd` caps. The period and the totals are
 * structs of their fields, as a `Schema.Class` has no `json` and the model entry exports neither.
 */
export const ApiUserLlmUsage = Schema.Struct(UserLlmUsage.fields)
  .mapFields((fields) =>
    Struct.assign(fields, {
      period: Schema.Struct(UserLlmUsage.fields.period.fields),
      totals: Schema.Struct(UserLlmUsage.fields.totals.fields).mapFields(
        Struct.omit(['costNanousd']),
      ),
      spentNanousd: NanousdFromUsd,
      limit: Schema.OptionFromNullOr(LlmUsageLimitFromUsd),
    }),
  )
  .pipe(
    Schema.encodeKeys({ spentNanousd: 'spentUsd', limit: 'limitUsd' }),
    Schema.annotateEncoded({ identifier: 'ApiUserLlmUsage' }),
  )
