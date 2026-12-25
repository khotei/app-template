import { Array as Arr, Context, Effect, Layer, Option, type Types } from 'effect'

import { credentials, DatabaseClient, users, Where } from '@app-template/kernel/data'
import { DbQuery } from '@app-template/packages/db'
import { type InsertOf, SchemaRowCodec } from '@app-template/packages/schema'

import { User, type UserCredential, UserNotFoundError } from '#user/domain/user/user.model'

/** A user an insert stores, whole, as no read fills any of it. */
export type UserInsert = InsertOf<typeof User>

/** A credential an insert stores, with the user who holds it. */
export type UserCredentialInsert = Types.Simplify<UserCredential & { readonly userId: User['id'] }>

/** The user that holds the credential `credentials` names, the relation's name in the database. */
export interface UserWhere {
  readonly credentials: UserCredential
}

export class UserRepository extends Context.Service<
  UserRepository,
  {
    /**
     * Stores the user, or each of a list in one statement, and returns what it was handed. A user is
     * never stored without its credential: its caller commits both in one transaction.
     */
    readonly insert: {
      <U extends UserInsert>(user: U): Effect.Effect<U>
      <U extends UserInsert>(users: ReadonlyArray<U>): Effect.Effect<ReadonlyArray<U>>
    }
    /**
     * Stores the credential; dies when a user holds it already, or when no row holds its user. It
     * returns nothing, as a span keeps what its effect returns.
     */
    readonly insertCredential: (credential: UserCredentialInsert) => Effect.Effect<void>
    /** The user that holds the credential `where` names. */
    readonly getOne: (where: UserWhere) => Effect.Effect<User, UserNotFoundError>
  }
>()('@app-template/application/generic/user/infra/data/UserRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient

    return {
      getOne: Effect.fn('UserRepository.getOne')(function* (where) {
        const row = yield* db.query.users
          .findFirst({ where: Where.encode(where) })
          .pipe(DbQuery.orDie)
        const found = yield* SchemaRowCodec.decodeOne(User)(Option.fromUndefinedOr(row))
        return yield* Effect.fromOption(found, () => new UserNotFoundError())
      }),
      insert: Effect.fn('UserRepository.insert')(function* <
        G extends ReadonlyArray<UserInsert> | UserInsert,
      >(given: G): Effect.fn.Return<G> {
        const rows = yield* Effect.forEach(
          Arr.ensure(given),
          (user) => SchemaRowCodec.encodeInsert(User)(user),
          { concurrency: 1 },
        )

        if (Arr.isReadonlyArrayNonEmpty(rows)) {
          yield* db.insert(users).values(rows).pipe(DbQuery.orDie)
        }
        return given
      }),
      insertCredential: Effect.fn('UserRepository.insertCredential')(
        (credential) => db.insert(credentials).values(credential),
        DbQuery.orDie,
        Effect.asVoid,
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
