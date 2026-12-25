import {
  Config,
  Effect,
  Predicate,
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

  /**
   * One `Config` per field, at its key, so a reader reads only the settings it takes.
   *
   * WORKAROUND(no issue): `Rec.map` widens a generic record's keys to `string` and gives them all
   * one value type, so the cast asserts each field's key and the type its `Config` reads. It goes
   * when `Rec.map` keeps the keys.
   */
  static readonly build = <F extends ConfigFieldsOf>(schema: Schema.Struct<F>) =>
    Rec.map(schema.fields, (field, key) => Config.schema(field, key)) as unknown as {
      readonly [K in keyof F]: Config.Config<F[K]['Type']>
    }

  /** Each field's key, for a text that names it. */
  static readonly buildKeys = <K extends string>({
    fields,
  }: {
    readonly fields: Readonly<Record<K, ConfigField>>
  }): Readonly<Record<K, string>> => Rec.map(fields, (_, key) => key)

  /**
   * The entries a whole value of the declaration writes. A value its codecs refuse is a defect: it
   * has the declaration's type, so the refusal is a bug no caller settles.
   */
  static readonly encode = <F extends ConfigFieldsOf>(schema: Schema.Struct<F>) => {
    const encodeValue = SchemaCodec.encode(schema)
    /*
     * WORKAROUND(no issue): `Rec.filter` widens a generic record's keys to `string` and gives them
     * all one value type, so the cast asserts each field's key and its encoded type: the values
     * keep theirs. It goes when a filter over a generic record keeps each key with its own value
     * type.
     */
    return (value: Schema.Struct<F>['Type']): Effect.Effect<ConfigEntriesOf<F>> =>
      encodeValue(value).pipe(
        Effect.map(
          (encoded) =>
            Rec.filter(encoded, (setting) =>
              Predicate.isNotUndefined(setting),
            ) as ConfigEntriesOf<F>,
        ),
      )
  }
}
