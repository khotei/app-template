import { Array as Arr, DateTime, Match, Option, Predicate, Struct, UndefinedOr } from 'effect'

/** The values from `from` to `to`, each included; a bound left out bounds nothing. */
export type WhereRange<A> = { readonly from?: A; readonly to?: A }

/** What a where may ask of a field of `A`: the value itself, any of a list, or a range. */
export type WhereValue<A> = A | ReadonlyArray<A> | WhereRange<A>

type EncodedWhereBound<A> = A extends DateTime.DateTime ? Date : A

type EncodedWhereValue<Value> =
  // `Struct.lambda` types the encoder's own result by this over `unknown`, which its match returns.
  unknown extends Value
    ? Value
    : // An optional key's `undefined` stays itself, not a range of no bounds.
      Value extends undefined
      ? Value
      : Value extends Option.Option<infer A>
        ? A | { isNull: true }
        : Value extends DateTime.DateTime
          ? Date
          : Value extends ReadonlyArray<infer A>
            ? { in: Array<A> }
            : [keyof Value] extends ['from' | 'to']
              ? // Mapped over the range's own keys, so a bound it requires stays required.
                {
                  [K in keyof Value as K extends 'from' ? 'gte' : 'lte']: EncodedWhereBound<
                    Value[K]
                  >
                }
              : Value

interface EncodeWhereValue extends Struct.Lambda {
  <Value>(value: Value): EncodedWhereValue<Value>
  readonly '~lambda.out': EncodedWhereValue<this['~lambda.in']>
}

const isWhereRange = Predicate.and(
  (value: unknown) => Predicate.isObject(value),
  (value: unknown) => Predicate.hasProperty(value, 'from') || Predicate.hasProperty(value, 'to'),
)

// Drizzle's filter on a timestamp takes a `Date`, which a model's `DateTime` is not.
const encodeWhereBound = (bound: unknown) =>
  DateTime.isDateTime(bound) ? DateTime.toDateUtc(bound) : bound

const encodeWhereValue = Struct.lambda<EncodeWhereValue>((value) =>
  Match.value(value).pipe(
    Match.when(
      (value: unknown) => Option.isOption(value),
      (option) => Option.getOrElse(option, () => ({ isNull: true })),
    ),
    Match.when(
      (value: unknown) => DateTime.isDateTime(value),
      (dateTime) => DateTime.toDateUtc(dateTime),
    ),
    Match.when(
      (value: unknown) => Arr.isArray(value),
      (values) => ({ in: Arr.copy(values) }),
    ),
    Match.when(
      (value: unknown) => isWhereRange(value),
      ({ from, to }) => ({
        ...UndefinedOr.map(from, (gte) => ({ gte: encodeWhereBound(gte) })),
        ...UndefinedOr.map(to, (lte) => ({ lte: encodeWhereBound(lte) })),
      }),
    ),
    Match.orElse((other) => other),
  ),
)

/** A repository's `where`, model values alone, as the filter object Drizzle takes. */
export class Where {
  /**
   * `where` as the filter object Drizzle takes: an `Option` of none is a column that is
   * null, a `DateTime` its `Date`, alone or as a bound, a list any of its values, a `WhereRange`
   * the values between its bounds, any other value itself.
   */
  static readonly encode = <TWhere extends object>(where: TWhere) =>
    Struct.map(where, encodeWhereValue)
}
