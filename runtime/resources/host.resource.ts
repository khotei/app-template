import { fileURLToPath } from 'node:url'

import { DEFAULT_LOCAL_ENDPOINT } from '@alchemy.run/aws/AuthProvider'
import { FLOCI_CA_PATH } from '@alchemy.run/aws/Local/Floci'
import { FLOCI_REGION, flociServices } from '@alchemy.run/aws/Local/FlociServices'
import * as secretsManager from '@distilled.cloud/aws/secrets-manager'
import * as Command from 'alchemy/Command'
import * as Output from 'alchemy/Output'
import { Effect, pipe, Record, Redacted } from 'effect'

import { anthropicApiKey, portBase } from '@app-template/kernel/config'
import { QueueUrl } from '@app-template/packages/aws/queue'

import { Database, databaseName, decodeMasterUser } from '#runtime/resources/database.resource'
import { Queues } from '#runtime/resources/queue.resource'
import { WebDev } from '#runtime/resources/web.resource'
import { apiSettings } from '#runtime/settings/api.settings'
import { workerSettings } from '#runtime/settings/worker.settings'

/** The repository's root, where the api's and the worker's processes run their entries. */
const root = fileURLToPath(new URL('../..', import.meta.url))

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

/**
 * The database's settings for a process, its master user read from its secret in floci when the
 * stack plans: a process holds no binding to read it, and Alchemy's `GetSecretValue` cannot run at
 * plan time, as its client reads the secret's ARN from a runtime context.
 */
const DatabaseEnv = Effect.gen(function* () {
  const { cluster, secret } = yield* Database

  const masterUser = secret.secretArn.pipe(
    Output.mapEffect(
      Effect.fnUntraced(
        function* (secretId) {
          const { SecretString } = yield* secretsManager.getSecretValue({ SecretId: secretId })
          return yield* decodeMasterUser(SecretString)
        },
        Effect.provide(flociServices()),
        Effect.orDie,
      ),
    ),
  )

  return {
    DATABASE_HOST: cluster.endpoint,
    DATABASE_PORT: Output.map(cluster.port, String),
    DATABASE_NAME: databaseName,
    DATABASE_USER: Output.map(masterUser, ({ username }) => username),
    DATABASE_PASSWORD: Output.map(masterUser, ({ password }) => Redacted.make(password)),
  }
})

/** The command that runs an app's entry in `runtime/host/`, again on each save of its imports. */
const buildCommand = (app: string) => `bun --watch runtime/host/${app}.host.ts`

/**
 * The api, the web and the worker under `alchemy dev`, each on this machine over the stack's
 * queues and database: the api and the worker a process, the api on the tree's port base, and the
 * web Vite's dev server (`WebDev`), which passes the page's `/api` on to the api. Outside dev a
 * `Command.Dev` starts nothing, while `WebDev` declares a site of its own (a bucket, a
 * distribution, a Web Function): only `make deploy`, which asks for `cloud`, keeps a deploy off it.
 */
export const HostApps = Effect.gen(function* () {
  const base = yield* portBase
  const queues = yield* Effect.all(Queues)
  const databaseEnv = yield* DatabaseEnv

  const queueUrls = pipe(
    queues,
    Record.mapEntries((queue, name) => [QueueUrl.buildKey(name), queue.queueUrl]),
  )
  const leaves = { ...flociClientEnv, ...queueUrls, ...databaseEnv }

  const api = yield* Command.Dev('api-host', {
    command: buildCommand('api'),
    cwd: root,
    port: base,
    env: { ...leaves, ...apiSettings },
  })
  // Cast: `Command.Dev` types its `url` `string | undefined`, though one given a `port` names it.
  const web = yield* WebDev(api.url.as<string>())
  yield* Command.Dev('worker-host', {
    command: buildCommand('worker'),
    cwd: root,
    env: { ...leaves, ...workerSettings, ANTHROPIC_API_KEY: yield* anthropicApiKey },
  })

  return { url: web.url }
})
