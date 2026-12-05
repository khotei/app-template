import { fileURLToPath } from 'node:url'

import { DEFAULT_LOCAL_ENDPOINT } from '@alchemy.run/aws/AuthProvider'
import { FLOCI_CA_PATH } from '@alchemy.run/aws/Local/Floci'
import { FLOCI_REGION } from '@alchemy.run/aws/Local/FlociServices'
import * as Command from 'alchemy/Command'
import * as Output from 'alchemy/Output'
import { Effect } from 'effect'

import { anthropicApiKey, portBase } from '@app-template/kernel/config'
import { QueueUrl } from '@app-template/packages/aws/queue'

import { ChatQueue } from '#runtime/cloud/chat.queue'
import { Database, databaseName, localMasterUser } from '#runtime/resources/database.resource'
import { WebDev } from '#runtime/resources/web.resource'
import { apiSettingsByKind } from '#runtime/settings/api.settings'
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
 * The database's settings for a process: the cluster's address, the database's name and the fixed
 * master user the cluster has on floci. The address also reads the writer, which applies the
 * migrations as it is made: Alchemy starts a `Command.Dev` once every resource its props read is
 * ready, and the cluster alone is ready seconds before its writer on a fresh stage, where a
 * process started then finds no table.
 */
const DatabaseEnv = Effect.gen(function* () {
  const { cluster, writer } = yield* Database

  return {
    DATABASE_HOST: Output.all(cluster.endpoint, writer.migrationsHashes).pipe(
      Output.map(([endpoint]) => endpoint),
    ),
    DATABASE_PORT: Output.map(cluster.port, (port) => String(port)),
    DATABASE_NAME: databaseName,
    DATABASE_USER: localMasterUser.username,
    DATABASE_PASSWORD: localMasterUser.password,
  }
})

/** The command that runs an app's entry in `runtime/host/`, again on each save of its imports. */
const buildCommand = (app: string) => `bun --watch runtime/host/${app}.host.ts`

/**
 * The api, the web and the worker under `alchemy dev`, each on this machine over the stack's
 * queue and database: the api and the worker a process, the api on the tree's port base, and the
 * web Vite's dev server (`WebDev`) on the port past it, which passes the page's `/api` on to the
 * api. The stack runs them on a tree's stage alone, which `make deploy` refuses: outside dev a
 * `Command.Dev` starts nothing, while `WebDev` would declare a site of its own (a bucket, a
 * distribution, a Web Function).
 */
export const HostApps = Effect.gen(function* () {
  const base = yield* portBase
  const chatQueue = yield* ChatQueue
  const databaseEnv = yield* DatabaseEnv

  const queueUrl = { [QueueUrl.buildKey(ChatQueue.LogicalId)]: chatQueue.queueUrl }
  const leaves = { ...flociClientEnv, ...queueUrl, ...databaseEnv }

  const api = yield* Command.Dev('api-host', {
    command: buildCommand('api'),
    cwd: root,
    port: base,
    env: { ...leaves, ...apiSettingsByKind.dev },
  })
  const web = yield* WebDev({ apiUrl: api.url, port: base + 1 })
  const worker = yield* Command.Dev('worker-host', {
    command: buildCommand('worker'),
    cwd: root,
    env: { ...leaves, ...workerSettings, ANTHROPIC_API_KEY: yield* anthropicApiKey },
  })

  return {
    webUrl: web.url,
    apiUrl: api.url,
    // A process has no name: the unit's logical id, which `alchemy dev` logs it under.
    worker: worker.LogicalId,
    queueUrl: chatQueue.queueUrl,
  }
})
