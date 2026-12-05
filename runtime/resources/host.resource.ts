import { fileURLToPath } from 'node:url'

import { DEFAULT_LOCAL_ENDPOINT } from '@alchemy.run/aws/AuthProvider'
import { FLOCI_CA_PATH } from '@alchemy.run/aws/Local/Floci'
import { FLOCI_REGION } from '@alchemy.run/aws/Local/FlociServices'
import * as Command from 'alchemy/Command'
import { Effect } from 'effect'

import { anthropicApiKey, portBase } from '@app-template/kernel/config'
import { QueueUrl } from '@app-template/packages/aws/queue'

import { ChatQueue } from '#runtime/cloud/chat.queue'
import { Database } from '#runtime/resources/database.resource'
import { apiSettingsByKind } from '#runtime/settings/api.settings'
import { workerSettings } from '#runtime/settings/worker.settings'

/** The repository's root, where the api's and the worker's processes run their entries. */
const root = fileURLToPath(new URL('../..', import.meta.url))

/** The web's folder, where Vite reads its config. */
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

/** The command that runs an app's entry in `runtime/host/`, again on each save of its imports. */
const buildCommand = (app: string) => `bun --watch runtime/host/${app}.host.ts`

/**
 * The api, the web and the worker under `alchemy dev`, each a process on this machine, a
 * `Command.Dev`: the api and the worker over the stack's queue and database, the api on the
 * tree's port base, and the web Vite's dev server of `apps/web` on the port past it, which takes
 * the api's address as `API_PROXY_URL` and passes the page's `/api` on to it
 * (`apps/web/vite.config.ts`), so the browser reaches both on the web's one origin, as through
 * the Router on a deploy. Vite reads no `PORT`, so its command names the port, and `--strictPort`
 * fails it where the port is taken, as Alchemy does before it starts one. Outside dev a
 * `Command.Dev` starts nothing.
 */
export const HostApps = Effect.gen(function* () {
  const base = yield* portBase
  const chatQueue = yield* ChatQueue
  const databaseEnv = yield* Database.hostEnv

  const queueUrl = { [QueueUrl.buildKey(ChatQueue.LogicalId)]: chatQueue.queueUrl }
  const leaves = { ...flociClientEnv, ...queueUrl, ...databaseEnv }

  const api = yield* Command.Dev('api-host', {
    command: buildCommand('api'),
    cwd: root,
    port: base,
    env: { ...leaves, ...apiSettingsByKind.dev },
  })
  const webPort = base + 1
  const web = yield* Command.Dev('web-host', {
    command: `bun --bun vite --port ${webPort} --strictPort`,
    cwd: webRoot,
    port: webPort,
    env: { API_PROXY_URL: api.url },
  })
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
