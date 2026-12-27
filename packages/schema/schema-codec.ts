import { Effect, Schema } from 'effect'

/** A value coded through any codec, a failure a defect. */
export class SchemaCodec {
  static readonly encode = <A, I, R>(codec: Schema.ConstraintCodec<A, I, unknown, R>) => {
    const encode = Schema.encodeEffect(codec)
    return (value: A): Effect.Effect<I, never, R> => encode(value).pipe(Effect.orDie)
  }

  static readonly decode = <A, I, R>(codec: Schema.ConstraintCodec<A, I, R, unknown>) => {
    const decode = Schema.decodeEffect(codec)
    return (encoded: I): Effect.Effect<A, never, R> => decode(encoded).pipe(Effect.orDie)
  }
}
