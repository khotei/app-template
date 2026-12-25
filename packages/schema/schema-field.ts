import { Effect, Schema } from 'effect'
import { Model } from 'effect/schema'

export class SchemaField {
  /**
   * A column a variant of a stored union never fills: always none in the model, `null` in the row
   * an insert writes and a read decodes, so a row that fills it under that variant fails to decode.
   * No update or json variant holds it. Unlike `Schema.Never`, which no value satisfies, it takes
   * that `null`.
   */
  static readonly Never = Schema.OptionFromNullOr(Schema.Never).pipe(
    Schema.withConstructorDefault(Effect.succeedNone),
    Model.FieldOnly(['select', 'insert']),
  )
}
