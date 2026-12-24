import {
  Array as Arr,
  type Brand,
  Effect,
  type Option,
  pipe,
  Predicate,
  Record as Rec,
  Schema,
  Struct,
  type Types,
} from 'effect'
import type { Model } from 'effect/schema'

import { SchemaCodec } from '#schema/schema-codec'
import type { InsertOf } from '#schema/schema-model'

/** A model, or a union of them, whose insert variant encodes with no service. */
interface WritableModel {
  readonly insert: Schema.Top & { readonly EncodingServices: never }
}

/** A model whose update variant is a struct, as a `Model.Class`'s is. */
type UpdatableModel = Model.Any & {
  readonly update: Schema.Top & {
    readonly fields: Schema.Struct.Fields
    readonly Type: object
    readonly Encoded: object
  }
}

/**
 * The keys the update variant fills itself: `Model.DateTimeUpdate*`, typed `Override`, of a field
 * the select variant holds too.
 */
type Renewed<M extends UpdatableModel> = {
  [K in keyof M['update']['fields']]: K extends keyof M['fields']
    ? M['update']['fields'][K]['Type'] extends Brand.Brand<'Override'>
      ? K
      : never
    : never
}[keyof M['update']['fields']]

/**
 * Whether a field is `Overrideable`: a default over a decode to its type branded `Override`. A
 * brand leaves the AST as it is, so the brand is read off the schemas `Overrideable` composes.
 */
const isOverrideable = (field: Schema.Constraint | undefined) =>
  Predicate.hasProperty(field, 'schema') &&
  Predicate.hasProperty(field.schema, 'to') &&
  Predicate.hasProperty(field.schema.to, 'identifier') &&
  field.schema.to.identifier === 'Override'

/** The same keys at run time, by the same rule: a select field the update variant overrides. */
const buildRenewedKeys = <M extends UpdatableModel>(model: M) =>
  pipe(
    model.update.fields,
    Struct.keys,
    Arr.filter(
      (key): key is Extract<Renewed<M>, string> =>
        Rec.has(model.fields, key) && isOverrideable(model.update.fields[key]),
    ),
  )

/**
 * Makes a value through `variant`'s constructor, its defaults applied, and encodes its row. A
 * value the variant refuses dies as a `Schema.SchemaError`, whose message is the issue's text.
 */
const makeRowWith = <Variant extends Schema.Top>(variant: Variant) =>
  Effect.fnUntraced(
    function* (input: Variant['~type.make.in']) {
      const set = yield* variant.makeEffect(input)
      const row = yield* SchemaCodec.encode(variant)(set)
      return { row, set }
    },
    Effect.mapError((issue) => new Schema.SchemaError(issue)),
    Effect.orDie,
  )

/**
 * Of an update's value, keeps the keys `input` holds and the `renewed` ones, whatever the input:
 * the list is built once, for the value and its row alike. The type of a model's variant left
 * generic names none of its keys, so the type of what is kept is asserted.
 */
const keepWritten = <K extends string>(input: object, renewed: ReadonlyArray<K>) => {
  const written: ReadonlyArray<string> = [...Struct.keys(input), ...renewed]
  return <A extends object>(value: A) => {
    const kept = pipe(
      value,
      Struct.keys,
      Arr.filter((key) => Arr.contains(written, key)),
    )
    return Struct.pick(value, kept) as Types.Simplify<Partial<A> & Pick<A, Extract<K, keyof A>>>
  }
}

/**
 * How a service codes a model's rows: a read's row decodes into the model, a write's value is
 * made by a variant with its row. A row that does not decode, or a value a variant refuses, dies.
 */
export class SchemaRowCodec {
  /** Decodes the row of a read of one, none when the database found none. */
  static readonly decodeOne = <M extends Model.Any>(model: M) =>
    SchemaCodec.decode(Schema.Option(model))

  static readonly decodeMany = <M extends Model.Any>(model: M) =>
    SchemaCodec.decode(Schema.Array(model))

  /**
   * Decodes the row of a read of one into a union of variants, or a model that nests one, which
   * no row's type matches: the caller's own type checks the row, then the decode checks it.
   */
  static readonly decodeUnknownOne =
    <S extends Schema.Top & { readonly DecodingServices: never }>(model: S) =>
    (row: Option.Option<unknown>): Effect.Effect<Option.Option<S['Type']>> =>
      Schema.decodeUnknownEffect(Schema.Option(model))(row).pipe(Effect.orDie)

  static readonly decodeUnknownMany =
    <S extends Schema.Top & { readonly DecodingServices: never }>(model: S) =>
    (rows: ReadonlyArray<unknown>): Effect.Effect<ReadonlyArray<S['Type']>> =>
      Schema.decodeUnknownEffect(Schema.Array(model))(rows).pipe(Effect.orDie)

  /**
   * Encodes a new record as its row, `model`'s columns alone: a relation it holds is left out. A
   * record the insert variant refuses dies.
   */
  static readonly encodeInsert = <M extends WritableModel>(model: M) => {
    // Unchecked here, as the variant's type brands each time it generates and a record's is plain.
    const encode = Schema.encodeUnknownEffect(model.insert)
    return (record: InsertOf<M>): Effect.Effect<M['insert']['Encoded']> =>
      encode(record).pipe(Effect.orDie)
  }

  /** Makes a new record through the insert variant, its id and times its defaults: `{ set, row }`. */
  static readonly makeInsert = <M extends Model.Any>(model: M) =>
    makeRowWith<M['insert']>(model.insert)

  /**
   * Makes an update through the update variant: `set` and `row` hold the fields the input holds
   * and the keys the variant renews (`updatedAt`), moved to now, so a field left out keeps its
   * column, where the variant's default would reset it.
   */
  static readonly makeUpdate = <M extends UpdatableModel>(model: M) => {
    const make = makeRowWith<M['update']>(model.update)
    const renewed = buildRenewedKeys(model)
    return Effect.fnUntraced(function* (
      input: Omit<M['update']['~type.make.in'], Renewed<M>> & {
        readonly [K in Renewed<M>]?: unknown
      },
    ) {
      const { set, row } = yield* make(Struct.omit(input, renewed))
      const keep = keepWritten(input, renewed)
      return { row: keep(row), set: keep(set) }
    })
  }
}
