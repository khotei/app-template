import { Schema } from 'effect'

export class SchemaUnion {
  /**
   * The union with its tag's helpers added (`match`, `cases`, `guards`, `isAnyOf`,
   * `discriminants`), its own type kept whole: a `Model.Union` keeps its variant unions (`json`).
   *
   * WORKAROUND(no issue): `Schema.toTaggedUnion` types its answer from `Schema.Union` alone, so
   * piped on a `Model.Union` it drops the variant unions from the type, though they stay on the
   * value, and the api reads `json`. Remove once its answer keeps the type of the union it takes.
   */
  static readonly toTagged =
    <const Tag extends PropertyKey>(tag: Tag) =>
    <
      const Members extends ReadonlyArray<
        Schema.Constraint & { readonly Type: { readonly [K in Tag]: PropertyKey } }
      >,
      U extends Schema.Union<Members>,
    >(
      union: Schema.Union<Members> & U,
    ): Schema.toTaggedUnion<Tag, Members> & U =>
      Object.assign(union, Schema.toTaggedUnion(tag)(union))
}
