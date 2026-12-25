import { assert } from '@effect/vitest'
import { Array as Arr, Effect, Schema, SchemaIssue } from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'

/**
 * A helper: asserts that two values encode to the same form through `schema`; compare errors with
 * it.
 *
 * An `actual` of another class fails with the schema's encode error, not with a diff.
 *
 * WORKAROUND(no issue): Bun puts its own position keys on an `Error` once the JIT compiles the code
 * that builds it, so `Equal.equals` on two equal errors fails at random; the encoded forms hold
 * only the fields. It goes when Bun's errors compare by their fields.
 */
export const assertSchemaEquals = <S extends Schema.Encoder<unknown>>(
  schema: S,
  actual: unknown,
  expected: S['Type'],
) =>
  assert.deepStrictEqual(
    Schema.encodeUnknownSync(schema)(actual),
    Schema.encodeSync(schema)(expected),
  )

/**
 * A helper: the path of each issue of `error` when it is a `SchemaError`, else `error` itself,
 * so a failed comparison shows what came instead.
 */
export const issuePathsOf = (error: unknown): unknown =>
  Schema.isSchemaError(error)
    ? Arr.map(SchemaIssue.makeFormatterStandardSchemaV1()(error.issue).issues, ({ path }) => path)
    : error

/**
 * A helper: each issue of `error` when it is a `SchemaError`, its path with the message the
 * library writes for it, else `error` itself; the message names what the schema expected there.
 */
export const issuesOf = (error: unknown): unknown =>
  Schema.isSchemaError(error)
    ? SchemaIssue.makeFormatterStandardSchemaV1()(error.issue).issues
    : error

/**
 * A stub of a repository's `selectOne`: a read that finds `value`, as the row of `model` it
 * returns.
 */
export const encodeRow =
  <Model extends Schema.Constraint>(model: Model) =>
  (value: Model['Type']) =>
  () =>
    SchemaCodec.encode<Model['Type'], Model['Encoded'], Model['EncodingServices']>(model)(
      value,
    ).pipe(Effect.asSome)
