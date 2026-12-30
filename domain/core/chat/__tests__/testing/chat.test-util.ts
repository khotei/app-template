import { Effect, Option, type Schema } from 'effect'

import { encodeRow } from '@app-template/packages/testing'

/** A helper: the row of a `model`'s `value` as a read finds it, its columns overwritten by `columns`. */
export const rowOf =
  <Model extends Schema.ConstraintCodec<unknown, object>>(model: Model) =>
  (value: Model['Type'], columns: object = {}) =>
    encodeRow(model)(value)().pipe(
      Effect.map((row) => Option.map(row, (found) => ({ ...found, ...columns }))),
    )

/** A helper: the defect a decode dies with, read off as it is. */
export const defectOf = (decoded: Effect.Effect<unknown>) =>
  decoded.pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))
