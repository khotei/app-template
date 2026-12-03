import { fileURLToPath } from 'node:url'

import { DEFAULT_LOCAL_ENDPOINT } from '@alchemy.run/aws/AuthProvider'
import { FLOCI_CA_PATH } from '@alchemy.run/aws/Local/Floci'
import { FLOCI_REGION, flociServices } from '@alchemy.run/aws/Local/FlociServices'
import * as secretsManager from '@distilled.cloud/aws/secrets-manager'
import * as Command from 'alchemy/Command'
import * as Output from 'alchemy/Output'
import { Effect, pipe, Record, Redacted, Schema } from 'effect'

import { anthropicApiKey, portBase } from '@app-template/kernel/config'
import { QueueUrl } from '@app-template/packages/aws/queue'

import { Database, databaseName } from '#runtime/resources/database.resource'
import { Queues } from '#runtime/resources/queue.resource'
import { apiSettings } from '#runtime/settings/api.settings'
import { workerSettings } from '#runtime/settings/worker.settings'

/** The repository's root, where the api's and the worker's processes run their entries. */
const root = fileURLToPath(new URL('../..', import.meta.url))

/** The web's folder, where `vite` reads its config. */
const webRoot = fileURLToPath(new URL('../../apps/web', import.meta.url))

/**
 * What a process reads to reach floci: Alchemy's own address and region for it, credentials,
 * which floci takes whatever they are (`@alchemy.run/aws/Local/FlociServices`), and floci's CA,
 * which its Postgres certificate chains to: `alchemy dev` does not hand it to a `Command.Dev`.
 */
const flociClientEnv = {
  AWS_ENDPOINT_URL: DEFAULT_LOCAL_ENDPOINT,
  AWS_REGION: FLOCI_REGION,
  AWS_ACCESS_KEY_ID: 'test',
  AWS_SECRET_ACCESS_KEY: 'test',
  NODE_EXTRA_CA_CERTS: FLOCI_CA_PATH,
} as const

/** The cluster's master user, as the JSON of its secret holds it. */
const MasterUser = Schema.fromJsonString(
  Schema.Struct({ username: Schema.String, password: Schema.String }),
)

/**
 * The database's URL for a process, with the master user its secret holds, read from floci when
 * the stack plans: a process holds no binding to read it, and Alchemy's `GetSecretValue` cannot
 * run at plan time, as its client reads the secret's ARN from a runtime context. The certificate
 * is verified, against floci's CA.
 */
const DatabaseUrl = Effect.gen(function* () {
  const { cluster, secret } = yield* Database

  return Output.all(cluster.endpoint, cluster.port, secret.secretArn).pipe(
    Output.mapEffect(
      Effect.fnUntraced(
        function* ([host, port, secretId]) {
          const { SecretString } = yield* secretsManager.getSecretValue({ SecretId: secretId })
          const { username, password } = yield* Schema.decodeUnknownEffect(MasterUser)(
            Redacted.isRedacted(SecretString) ? Redacted.value(SecretString) : SecretString,
          )

          const url = new URL(`postgresql://${host}:${port}/${databaseName}`)
          url.username = encodeURIComponent(username)
          url.password = encodeURIComponent(password)
          url.searchParams.set('sslmode', 'require')
          return Redacted.make(url.href)
        },
        Effect.provide(flociServices()),
        Effect.orDie,
      ),
    ),
  )
})

/** An app's port, by its offset from the tree's port base. */
const portOffset = { api: 0, web: 1 } as const

/** The command that runs an app's entry in `runtime/host/`, again on each save of its imports. */
const buildCommand = (app: string) => `bun --watch runtime/host/${app}.host.ts`

/**
 * The api, the web and the worker, each a process on this machine under `alchemy dev`, over the
 * stack's queues and database: the api and the web on ports from the tree's port base, the web
 * naming the api's URL, served by `vite`, which rebuilds and reloads its client on a save. A
 * deploy starts none of them, as `Command.Dev` runs in dev alone.
 */
export const HostApps = Effect.gen(function* () {
  const base = yield* portBase
  const queues = yield* Effect.all(Queues)
  const databaseUrl = yield* DatabaseUrl

  const queueUrls = pipe(
    queues,
    Record.mapEntries((queue, name) => [QueueUrl.buildKey(name), queue.queueUrl]),
  )
  const leaves = { ...flociClientEnv, ...queueUrls, DATABASE_URL: databaseUrl }

  const api = yield* Command.Dev('api-host', {
    command: buildCommand('api'),
    cwd: root,
    port: base + portOffset.api,
    env: { ...leaves, ...apiSettings },
  })
  const webPort = base + portOffset.web
  const web = yield* Command.Dev('web-host', {
    // On every address as the api is, and on this port or none, the one `url` names.
    command: `bun --bun vite --port ${webPort} --strictPort --host`,
    cwd: webRoot,
    port: webPort,
    env: { API_URL: api.url },
  })
  yield* Command.Dev('worker-host', {
    command: buildCommand('worker'),
    cwd: root,
    env: { ...leaves, ...workerSettings, ANTHROPIC_API_KEY: yield* anthropicApiKey },
  })

  return { webUrl: web.url, apiUrl: api.url }
})
