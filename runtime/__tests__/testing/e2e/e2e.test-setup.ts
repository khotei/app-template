import * as AWS from '@alchemy.run/aws'
import { DEFAULT_FLOCI_PORT } from '@alchemy.run/aws/Local/Floci'
import * as Core from '@alchemy.run/test/Core'
import { PgClient } from '@effect/sql-pg'
import { Effect, Option, Redacted } from 'effect'
import type { TestProject } from 'vitest/node'

import { treeStage } from '@app-template/kernel/config'
import { migrationsFolder } from '@app-template/kernel/data'
// The clients' module, whose `ProvidedContext` declares the `awsEndpoint` this setup provides.
import type {} from '@app-template/packages/aws/testing/e2e'
import { DbMigration } from '@app-template/packages/db'
import { templateDatabase } from '@app-template/packages/db/testing/e2e'

import E2eStack, { e2eMasterUser } from '#runtime/e2e.stack'
import { Database } from '#runtime/resources/database.resource'

/** The master user's URL of a database on the cluster; floci serves its Postgres over TLS. */
function buildDatabaseUrl(address: string, port: number, database: string) {
  const url = new URL(`postgres://${address}:${port}/${database}?sslmode=require`)
  url.username = e2eMasterUser.username
  url.password = Redacted.value(e2eMasterUser.password)
  return url.href
}

// The CA floci signs with reaches only the processes started after the deploy (the tests'),
// through `NODE_EXTRA_CA_CERTS` (`aws/src/Local/Floci.ts:209-219`), not this one.
const onDatabase = (address: string, port: number, database: string) =>
  PgClient.layer({
    url: Redacted.make(buildDatabaseUrl(address, port, database)),
    ssl: { rejectUnauthorized: false },
  })

/** Drops the template the last run left, then migrates a new one, which each test copies. */
const rebuildTemplate = Effect.fn('rebuildTemplate')(
  function* (address: string, port: number) {
    const admin = yield* PgClient.PgClient
    const previous = yield* admin`SELECT 1 FROM pg_database WHERE datname = ${templateDatabase}`
    if (previous.length > 0) {
      // Postgres refuses to drop a template database.
      yield* admin.unsafe(`ALTER DATABASE ${templateDatabase} IS_TEMPLATE false`)
      yield* admin.unsafe(`DROP DATABASE ${templateDatabase} WITH (FORCE)`)
    }
    yield* admin.unsafe(`CREATE DATABASE ${templateDatabase}`)
    // The provide closes the migration's pool here: `CREATE DATABASE … TEMPLATE` refuses a
    // template that still has a session.
    yield* DbMigration.apply(migrationsFolder).pipe(
      Effect.provide(onDatabase(address, port, templateDatabase)),
    )
    yield* admin.unsafe(`ALTER DATABASE ${templateDatabase} IS_TEMPLATE true`)
  },
  (effect, address, port) =>
    Effect.provide(effect, onDatabase(address, port, Database.databaseName)),
)

/** The gateway of the floci the deploy starts, where each test makes its own queues and bucket. */
const awsEndpoint = `http://localhost:${DEFAULT_FLOCI_PORT}`

/**
 * The e2e run's database and AWS: deploys the e2e stack's cluster to the tree's stage in floci,
 * where it stays up between runs, rebuilds the template on it and hands each test file the master
 * user's URL and floci's endpoint.
 */
export default async function setup(project: TestProject) {
  const databaseUrl = await Effect.gen(function* () {
    const stage = yield* treeStage
    const options: Core.MakeOptions = {
      providers: AWS.providers(),
      // Its providers target floci; no `Command.Dev` needs the sidecar.
      dev: true,
      sidecar: false,
      // The tree's stage, which `make test-e2e` passes and repairs; absent, Alchemy's `test_<user>`.
      ...Option.match(stage, { onNone: () => ({}), onSome: (stage) => ({ stage }) }),
    }
    const outputs = yield* Core.toEffect(Core.deploy(options, E2eStack), options)
    const address = yield* Effect.fromNullishOr(outputs.endpointAddress)
    const port = yield* Effect.fromNullishOr(outputs.endpointPort)
    yield* rebuildTemplate(address, port)
    return buildDatabaseUrl(address, port, Database.databaseName)
  }).pipe(Effect.runPromise)
  project.provide('databaseUrl', databaseUrl)
  project.provide('awsEndpoint', awsEndpoint)
}
