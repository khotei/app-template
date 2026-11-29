import * as AWS from '@alchemy.run/aws'
import * as SQL from '@alchemy.run/sql/Postgres'
import { Effect, Redacted } from 'effect'
import { HttpServerRequest } from 'effect/http/HttpServerRequest'
import * as HttpServerResponse from 'effect/http/HttpServerResponse'

import { Db } from './db.ts'
import { HostProcess } from './host.ts'

export class Api extends HostProcess<Api>()('Api') {}

const now = () => performance.now()
const ms = (from: number) => Math.round((now() - from) * 10) / 10

export default Api.make(
  {},
  Effect.gen(function* () {
    const db = yield* Db
    // Two bindings to one instance: `postgres` runs CREATE DATABASE (a template must have no
    // session), `app` is the migrated database the clones copy.
    const admin = yield* AWS.RDS.Connect(db, { database: 'postgres' })
    const app = yield* AWS.RDS.Connect(db, { database: 'app' })
    const adminSql = yield* SQL.Postgres({
      url: Effect.map(admin, (info) => info.url),
      maxConnections: 10,
    })
    const appSql = yield* SQL.Postgres({ url: Effect.map(app, (info) => info.url) })
    // A clone's URL: the admin's, with the clone's database name.
    const onDatabase = (database: string) =>
      SQL.Postgres({
        url: Effect.map(admin, (info) => {
          const target = new URL(Redacted.value(info.url))
          target.pathname = `/${database}`
          return Redacted.make(target.href)
        }),
      })

    return {
      fetch: Effect.gen(function* () {
        const request = yield* HttpServerRequest
        const url = new URL(request.originalUrl, 'http://host')
        if (url.pathname === '/info') {
          const { password: _, url: __, refreshPassword: ___, ...info } = yield* app
          const [row] = yield* appSql<{ version: string; tables: string }>`
            select version(), (select string_agg(tablename, ',' order by tablename) from pg_tables where schemaname = 'public') as tables`
          return yield* HttpServerResponse.json({ info, ...row })
        }
        if (request.method === 'POST' && url.pathname === '/clone') {
          const n = Number(url.searchParams.get('n') ?? 10)
          const names = Array.from({ length: n }, (_, k) => `clone_${process.pid}_${k}`)
          const t0 = now()
          const each = yield* Effect.forEach(
            names,
            (name) =>
              Effect.gen(function* () {
                const t = now()
                yield* adminSql.unsafe(`CREATE DATABASE ${name} TEMPLATE app`)
                return ms(t)
              }),
            { concurrency: 'unbounded' },
          )
          const totalMs = ms(t0)
          const [first] = yield* adminSql<{
            n: string
          }>`select count(*)::text as n from pg_database where datname like ${`clone_${process.pid}_%`}`
          const tablesInFirst = yield* Effect.scoped(
            Effect.gen(function* () {
              const sql = yield* onDatabase(names[0]!)
              const rows = yield* sql<{
                n: string
              }>`select count(*)::text as n from pg_tables where schemaname = 'public'`
              return rows[0]!.n
            }),
          )
          const t1 = now()
          yield* Effect.forEach(
            names,
            (name) => adminSql.unsafe(`DROP DATABASE ${name} WITH (FORCE)`),
            { concurrency: 'unbounded' },
          )
          return yield* HttpServerResponse.json({
            n,
            totalMs,
            eachMs: each,
            cloned: Number(first!.n),
            tablesInFirst: Number(tablesInFirst),
            dropAllMs: ms(t1),
          })
        }
        return yield* HttpServerResponse.json({ error: 'not found' }, { status: 404 })
      }).pipe(Effect.orDie),
    }
  }).pipe(Effect.provide(AWS.RDS.ConnectHttp)),
)
