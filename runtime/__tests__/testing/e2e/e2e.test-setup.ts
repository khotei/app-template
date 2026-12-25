import type { TestProject } from 'vitest/node'

import { PgClient } from '@effect/sql-pg'
import { Effect, Option, Redacted } from 'effect'

import * as AWS from '@alchemy.run/aws'
import { DEFAULT_FLOCI_PORT } from '@alchemy.run/aws/Local/Floci'
import * as Core from '@alchemy.run/test/Core'

import { AlchemyStage } from '@app-template/kernel/config'
import { migrationsFolder } from '@app-template/kernel/data/migrations'
// The clients' module, whose `ProvidedContext` declares the `awsEndpoint` this setup provides.
import type {} from '@app-template/packages/aws/testing/e2e'
import { DbMigration } from '@app-template/packages/db'
import { templateDatabase } from '@app-template/packages/db/testing/e2e'

import E2eStack from '#runtime/app.e2e.stack'
import { Database } from '#runtime/resources/database.resource'

/**
 * The master user's URL of `database` on the cluster of `clusterUrl`, the stack's; floci serves its
 * Postgres over TLS.
 */
function buildDatabaseUrl(clusterUrl: Redacted.Redacted<string>, database: string) {
  const url = new URL(Redacted.value(clusterUrl))
  url.pathname = `/${database}`
  url.searchParams.set('sslmode', 'require')
  return url.href
}

/**
 * WORKAROUND(no issue): the certificate goes unchecked, as the CA floci signs with reaches only
 * the processes started after the deploy (the tests'), through `NODE_EXTRA_CA_CERTS`
 * (`aws/src/Local/Floci.ts:209-219`), not this one.
 */
const onDatabase = (clusterUrl: Redacted.Redacted<string>, database: string) =>
  PgClient.layer({
    ssl: { rejectUnauthorized: false },
    url: Redacted.make(buildDatabaseUrl(clusterUrl, database)),
  })

/** Drops the template the last run left, then migrates a new one, which each test copies. */
const rebuildTemplate = Effect.fnUntraced(
  function* (clusterUrl: Redacted.Redacted<string>) {
    const admin = yield* PgClient.PgClient
    const previous = yield* admin`SELECT 1 FROM pg_database WHERE datname = ${templateDatabase}`
    if (previous.length > 0) {
      // Postgres refuses to drop a template database.
      yield* admin.unsafe(`ALTER DATABASE ${templateDatabase} IS_TEMPLATE false`)
      yield* admin.unsafe(`DROP DATABASE ${templateDatabase} WITH (FORCE)`)
    }
    yield* admin.unsafe(`CREATE DATABASE ${templateDatabase}`)
    /*
     * The provide closes the migration's pool here: `CREATE DATABASE … TEMPLATE` refuses a
     * template that still has a session.
     */
    yield* DbMigration.apply(migrationsFolder).pipe(
      Effect.provide(onDatabase(clusterUrl, templateDatabase)),
    )
    yield* admin.unsafe(`ALTER DATABASE ${templateDatabase} IS_TEMPLATE true`)
  },
  (effect, clusterUrl) => Effect.provide(effect, onDatabase(clusterUrl, Database.databaseName)),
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
    const stage = yield* AlchemyStage.config.STAGE
    const options: Core.MakeOptions = {
      // Its providers target floci; no `Command.Dev` needs the sidecar.
      dev: true,
      providers: AWS.providers(),
      sidecar: false,
      // The tree's stage, which `make test-e2e` passes and repairs; absent, Alchemy's `test_<user>`.
      ...Option.match(stage, { onNone: () => ({}), onSome: (stage) => ({ stage }) }),
    }
    const outputs = yield* Core.toEffect(Core.deploy(options, E2eStack), options)
    yield* rebuildTemplate(outputs.url)
    return buildDatabaseUrl(outputs.url, Database.databaseName)
  }).pipe(Effect.runPromise)
  project.provide('databaseUrl', databaseUrl)
  project.provide('awsEndpoint', awsEndpoint)
}
