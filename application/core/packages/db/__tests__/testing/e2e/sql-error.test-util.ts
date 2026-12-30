import type { EffectDrizzleQueryError } from 'drizzle-orm/effect-core/errors'

import { Effect } from 'effect'

import { DbQuery } from '#db/db-query'

/** A helper: succeeds with the `SqlError` a statement fails with, so a test reads its `reason`. */
export const flipSqlError = <A, R>(self: Effect.Effect<A, EffectDrizzleQueryError, R>) =>
  self.pipe(
    Effect.catchTag('EffectDrizzleQueryError', (error) => DbQuery.unwrapError(error)),
    Effect.flip,
  )
