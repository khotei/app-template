import { Effect, Schema } from 'effect'

/** A value coded through any codec, a failure a defect. */
export class SchemaCodec {
  static readonly encode = <Codec extends Schema.Constraint>(codec: Codec) => {
    const encode = Schema.encodeEffect(codec)
    return (value: Codec['Type']) => encode(value).pipe(Effect.orDie)
  }

  static readonly decode = <Codec extends Schema.Constraint>(codec: Codec) => {
    const decode = Schema.decodeEffect(codec)
    return (encoded: Codec['Encoded']) => decode(encoded).pipe(Effect.orDie)
  }
}
