import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import * as AWS from '@alchemy.run/aws'
import { PgClient } from '@effect/sql-pg'
import * as Alchemy from 'alchemy'
import * as Effect from 'effect/Effect'
import * as Redacted from 'effect/Redacted'

import { DbMigration } from '@app-template/packages/db'

/** The repo's drizzle-kit history (kernel/data/migrations), the one `make migrate` applies. */
export const migrationsFolder = fileURLToPath(
  new URL('../../../kernel/data/migrations', import.meta.url),
)

/**
 * How the schema reaches the instance, from `L16_MIGRATE`:
 * `prop` the RDS `migrations` prop (aws/src/RDS/DBInstance.ts:325), `action` our drizzle
 * migrator (`DbMigration.apply`, the one `make migrate` runs) as an `Alchemy.Action`, `none` no
 * schema, the baseline both are measured against.
 */
export const mode = (process.env.L16_MIGRATE ?? 'prop') as 'prop' | 'action' | 'none'

// A fixed master password, so our migrator needs no Secrets Manager read; a probe value only.
const masterUsername = 'app_admin'
const masterPassword = 'probe-l17-password'

// The app's inventory (kernel/aws/resources/resources.ts): three queues, each with a dead-letter
// queue, and one bucket with its abort-incomplete-uploads rule.
const queues = ['UserMessageCreated', 'ChatInitialized', 'MessageRetried'] as const
const tenMinutes = '600 seconds'

/** The folder's content hash: the Action's input, so a new migration file reruns it. */
const hashFolder = (folder: string) => {
  const hash = createHash('sha256')
  for (const entry of readdirSync(folder, { recursive: true, withFileTypes: true }).sort()) {
    if (entry.isFile()) hash.update(readFileSync(join(entry.parentPath, entry.name)))
  }
  return hash.digest('hex')
}

const Migrate = Alchemy.Action(
  'Probe.Migrate17',
  Effect.fn(function* (input: { host: string; port: number; folderHash: string }) {
    const started = performance.now()
    yield* DbMigration.apply(migrationsFolder).pipe(
      Effect.provide(
        PgClient.layer({
          host: input.host,
          port: input.port,
          database: 'app',
          username: masterUsername,
          password: Redacted.make(masterPassword),
        }),
      ),
    )
    const ms = Math.round(performance.now() - started)
    yield* Effect.logInfo(
      `[Migrate] drizzle migrator applied ${input.folderHash.slice(0, 8)} in ${ms} ms`,
    )
    return { appliedMs: ms }
  }),
)

export const Resources = Effect.gen(function* () {
  const queueUrls: Record<string, unknown> = {}
  for (const name of queues) {
    const deadLetter = yield* AWS.SQS.Queue(`${name}Dlq`, {})
    const queue = yield* AWS.SQS.Queue(name, {
      receiveMessageWaitTime: '20 seconds',
      visibilityTimeout: tenMinutes,
      redrivePolicy: { deadLetterTargetArn: deadLetter.queueArn, maxReceiveCount: 3 },
    })
    queueUrls[name] = queue.queueUrl
  }
  const attachments = yield* AWS.S3.Bucket('Attachments', {
    forceDestroy: true,
    lifecycleRules: [
      {
        ID: 'abort-incomplete-uploads',
        Status: 'Enabled',
        Filter: { Prefix: '' },
        AbortIncompleteMultipartUpload: { DaysAfterInitiation: 1 },
      },
    ],
  })
  const db = yield* AWS.RDS.DBInstance('Db', {
    engine: 'postgres',
    engineVersion: '18',
    dbInstanceClass: 'db.t4g.micro',
    allocatedStorage: 20,
    dbName: 'app',
    masterUsername,
    masterUserPassword: Redacted.make(masterPassword),
    publiclyAccessible: true,
    ...(mode === 'prop'
      ? { migrations: migrationsFolder, migrationsTransport: 'direct' as const }
      : {}),
  })
  const migrated =
    mode === 'action'
      ? yield* Migrate({
          host: db.endpointAddress,
          port: db.endpointPort,
          folderHash: hashFolder(migrationsFolder),
        })
      : undefined
  return {
    mode,
    queueUrls,
    bucketName: attachments.bucketName,
    endpointAddress: db.endpointAddress,
    endpointPort: db.endpointPort,
    ...(migrated ? { migrated } : {}),
  }
})
