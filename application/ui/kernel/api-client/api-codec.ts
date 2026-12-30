import { Effect, Schema } from 'effect'

/**
 * How a repository reads a model from the api's answer, as the backend's reads one from a row: the
 * fields the model lacks go, inside its variants too. The client has decoded the answer already, so
 * a value that does not fit is a defect.
 */
export class ApiCodec {
  static readonly decodeOne = <S extends Schema.Constraint>(model: S) => {
    const decode = Schema.decodeEffect(Schema.toType(model))
    return (answer: S['Type']): Effect.Effect<S['Type']> => decode(answer).pipe(Effect.orDie)
  }

  static readonly decodeMany = <S extends Schema.Constraint>(model: S) =>
    ApiCodec.decodeOne(Schema.Array(model))
}
