import {
  Config,
  Effect,
  Option,
  pipe,
  Record as Rec,
  type Redacted,
  Schema,
  SchemaTransformation,
} from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'

/** A setting's codec: what an environment holds of it is one string, a secret, or nothing. */
export type ConfigField = Schema.Codec<unknown, Redacted.Redacted<string> | string | undefined>

/** A declaration's fields, each named by the key an environment holds it under. */
export type ConfigFieldsOf = { readonly [key: string]: ConfigField }

/** The keys a value of `F` writes, each its encoded text; a field encoded to nothing writes none. */
export type ConfigEntriesOf<F extends ConfigFieldsOf> = {
  readonly [K in keyof F]?: Exclude<Schema.Codec.Encoded<F[K]>, undefined>
}

export type ConfigEntries = { readonly [key: string]: Redacted.Redacted<string> | string }

/**
 * Settings declared once, as a struct whose fields are named by their keys: read by one `Config`
 * per field, as Effect's `Config.schema` reads one, and written by the entries a whole value
 * encodes to.
 */
export class ConfigFields {
  /** A port, 1 to 65535, as `Config.Port` reads one; `Schema.Port` would take 0. */
  static readonly Port = Schema.String.check(Schema.isStringFinite()).pipe(
    Schema.decodeTo(
      Schema.Int.check(Schema.isBetween({ maximum: 65535, minimum: 1 })),
      SchemaTransformation.numberFromString,
    ),
  )

  /** One `Config` per field, at its key, so a reader reads only the settings it takes. */
  static readonly build = <F extends ConfigFieldsOf>(schema: Schema.Struct<F>) =>
    Rec.map(schema.fields, (field, key) => Config.schema(field, key)) as unknown as {
      readonly [K in keyof F]: Config.Config<F[K]['Type']>
    }

  /** Each field's key, for a text that names it. */
  static readonly buildKeys = <F extends ConfigFieldsOf>(schema: Schema.Struct<F>) =>
    Rec.map(schema.fields, (_, key) => key) as { readonly [K in keyof F]: K }

  /**
   * The entries a whole value of the declaration writes. A value its codecs refuse is a defect: it
   * has the declaration's type, so the refusal is a bug no caller settles.
   */
  static readonly encode = <F extends ConfigFieldsOf>(schema: Schema.Struct<F>) => {
    const encodeValue = SchemaCodec.encode(schema)
    // The keys `Rec` widens to `string` are restored; the values keep their encoded types.
    return (value: Schema.Struct<F>['Type']): Effect.Effect<ConfigEntriesOf<F>> =>
      encodeValue(value).pipe(
        Effect.map(
          (encoded) =>
            pipe(
              encoded as Readonly<Record<string, unknown>>,
              Rec.map((setting) => Option.fromUndefinedOr(setting)),
              Rec.getSomes,
            ) as ConfigEntriesOf<F>,
        ),
      )
  }
}
