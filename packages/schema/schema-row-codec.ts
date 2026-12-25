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

/** A model that decodes the row `I` into `A`. */
type ReadableModel<A, I, R> = Model.Any & Schema.ConstraintCodec<A, I, R, unknown>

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
      const row = yield* SchemaCodec.encode<
        Variant['Type'],
        Variant['Encoded'],
        Variant['EncodingServices']
      >(variant)(set)
      return { row, set }
    },
    Effect.mapError((issue) => new Schema.SchemaError(issue)),
    Effect.orDie,
  )

/** What an update writes of its variant's value or row `A`: the keys its input holds, and `K`. */
type Written<A, K> = Types.Simplify<Partial<A> & Pick<A, Extract<K, keyof A>>>

/**
 * Of an update's value, keeps the keys `input` holds and the `renewed` ones, whatever the input:
 * the list is built once, for the value and its row alike.
 *
 * WORKAROUND(no issue): `Struct.pick` types what it keeps by the literal keys it is given, and tsc
 * knows no key of a model's variant left generic, so that type is asserted. It goes when a pick by
 * keys known at run time alone can be typed.
 */
const keepWritten = <K extends string>(input: object, renewed: ReadonlyArray<K>) => {
  const written: ReadonlyArray<string> = [...Struct.keys(input), ...renewed]
  return <A extends object>(value: A) => {
    const kept = pipe(
      value,
      Struct.keys,
      Arr.filter((key) => Arr.contains(written, key)),
    )
    return Struct.pick(value, kept) as Written<A, K>
  }
}

/**
 * How a repository codes a model's rows: a read's row decodes into the model, a new record encodes
 * as its row, an update's value is made by its variant with its row. A row that does not decode, or
 * a value a variant refuses, dies.
 */
export class SchemaRowCodec {
  /** Decodes the row of a read of one, none when the database found none. */
  static readonly decodeOne = <A, I, R>(
    model: ReadableModel<A, I, R>,
  ): ((row: Option.Option<I>) => Effect.Effect<Option.Option<A>, never, R>) =>
    SchemaCodec.decode(Schema.Option(model))

  static readonly decodeMany = <A, I, R>(
    model: ReadableModel<A, I, R>,
  ): ((rows: ReadonlyArray<I>) => Effect.Effect<ReadonlyArray<A>, never, R>) =>
    SchemaCodec.decode(Schema.Array(model))

  /**
   * Decodes the row of a read of one into a union of variants, or a model that nests one, which
   * no row's type matches: the caller's own type checks the row, then the decode checks it.
   */
  static readonly decodeUnknownOne =
    <A>(model: Schema.Top & { readonly DecodingServices: never; readonly Type: A }) =>
    (row: Option.Option<unknown>): Effect.Effect<Option.Option<A>> =>
      Schema.decodeUnknownEffect(Schema.Option(model))(row).pipe(Effect.orDie)

  static readonly decodeUnknownMany =
    <A>(model: Schema.Top & { readonly DecodingServices: never; readonly Type: A }) =>
    (rows: ReadonlyArray<unknown>): Effect.Effect<ReadonlyArray<A>> =>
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

  /**
   * Makes an update through the update variant: `set` and `row` hold the fields the input holds
   * and the keys the variant renews (`updatedAt`), moved to now, so a field left out keeps its
   * column, where the variant's default would reset it.
   *
   * `A`, `I` and `RS` are the variant's own, never named by a caller: read off `M` in the answer's
   * type, they would let a body that answers the value as the row compile.
   */
  static readonly makeUpdate = <
    M extends UpdatableModel,
    A extends object = M['update']['Type'],
    I extends object = M['update']['Encoded'],
    RS = M['update']['EncodingServices'],
  >(
    model: M & {
      readonly update: Schema.ConstraintCodec<NoInfer<A>, NoInfer<I>, unknown, NoInfer<RS>>
    },
  ) => {
    const make = makeRowWith(model.update)
    const renewed = buildRenewedKeys(model)
    return Effect.fnUntraced(function* (
      input: Omit<M['update']['~type.make.in'], Renewed<M>> & {
        readonly [K in Renewed<M>]?: unknown
      },
    ): Effect.fn.Return<
      { readonly row: Written<I, Renewed<M>>; readonly set: Written<A, Renewed<M>> },
      never,
      RS
    > {
      const { set, row } = yield* make(Struct.omit(input, renewed))
      const keep = keepWritten(input, renewed)
      return { row: keep(row), set: keep(set) }
    })
  }
}
