import { Effect, Schema } from 'effect'
/*
 * WORKAROUND(vitejs/vite#23757): not from `effect/schema`, as the web's client reaches this file
 * and imports `effect/Schema` too: Rolldown renames one of two entries that differ by case alone,
 * and Vite's dependency bundling, which looks each up by its name, ends the dev server. It goes
 * when Vite reads the renamed entry.
 */
import * as Model from 'effect/schema/Model'

export class SchemaField {
  /**
   * A column a variant of a stored union never fills: always none in the model, `null` in the row
   * an insert writes and a read decodes, so a row that fills it under that variant fails to decode.
   * No update or json variant holds it. Unlike `Schema.Never`, which no value satisfies, it takes
   * that `null`.
   */
  static readonly Never = Schema.OptionFromNullOr(Schema.Never).pipe(
    // On the encoded side, which a row's decode reads; the library's own text is `never | null`.
    Schema.annotateEncoded({ expected: 'null, as this variant never fills the column' }),
    Schema.withConstructorDefault(Effect.succeedNone),
    Model.FieldOnly(['select', 'insert']),
  )
}
