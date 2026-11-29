// Does the app's driver, @effect/sql-pg, reach the right instance when several share 5432?
// floci picks the instance by the TLS server name, so this connects to each stage's endpoint
// with the ssl shapes the app could pass and prints which server answered.
// Usage: bun effect-pg.ts <tree dir>…
import { readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

import { PgClient } from '@effect/sql-pg'
import * as Effect from 'effect/Effect'
import * as Redacted from 'effect/Redacted'
import { SqlClient } from 'effect/sql/SqlClient'

const ca = readFileSync(join(homedir(), '.floci/ca.pem'), 'utf8')
const shapes = {
  'ssl {ca}': { ca },
  'ssl true': true,
  'no ssl': false,
} as const

for (const tree of process.argv.slice(2)) {
  const stateDir = join(tree, '.alchemy/state/ProbeL17')
  const [stage] = readdirSync(stateDir)
  const host = JSON.parse(readFileSync(join(stateDir, stage!, 'Db.json'), 'utf8')).attr
    .endpointAddress as string
  for (const [name, ssl] of Object.entries(shapes)) {
    const query = Effect.gen(function* () {
      const sql = yield* SqlClient
      const rows = yield* sql<{ server: string; tags: string }>`
        select inet_server_addr()::text as server, (select string_agg(tag, ',') from probe_owner) as tags`
      return `server ${rows[0]!.server}, rows ${rows[0]!.tags}`
    }).pipe(
      Effect.provide(
        PgClient.layer({
          host,
          port: 5432,
          database: 'app',
          username: 'app_admin',
          password: Redacted.make('probe-l17-password'),
          ssl,
          connectTimeout: '5 seconds',
        }),
      ),
      Effect.catchCause((cause) => Effect.succeed(`FAIL ${String(cause).match(/(self[- ]signed[^"\n]*|names none[^.]*|unable to [^"\n]*|certificate[^"\n]*)/i)?.[0] ?? String(cause).slice(0, 200)}`)),
    )
    console.log(`${stage} ${name}: ${await Effect.runPromise(query)}`)
  }
}
