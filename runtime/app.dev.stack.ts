import { fileURLToPath } from 'node:url'

import * as AWS from '@alchemy.run/aws'
import { DEFAULT_LOCAL_ENDPOINT } from '@alchemy.run/aws/AuthProvider'
import { FLOCI_CA_PATH } from '@alchemy.run/aws/Local/Floci'
import { FLOCI_REGION } from '@alchemy.run/aws/Local/FlociServices'
import * as Alchemy from 'alchemy'
import * as Command from 'alchemy/Command'
import { Effect } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'
import { anthropicApiKey, portBase } from '@app-template/kernel/config'
import { QueueUrl } from '@app-template/packages/aws/queue'

import { apiSettingsByKind } from '#runtime/stack/api.settings'
import type { AppOutputs } from '#runtime/stack/app-outputs'
import { Attachments } from '#runtime/stack/attachments.bucket'
import { ChatQueue } from '#runtime/stack/chat.queue'
import { Database } from '#runtime/stack/database'
import { workerSettings } from '#runtime/stack/worker.settings'

/** A file or folder of the repository by its path from `runtime/`, as a command takes it. */
const buildPath = (fromRuntime: string) => fileURLToPath(new URL(fromRuntime, import.meta.url))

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
 * The apps on this machine, the stack of a tree's stage, its state in the tree's `.alchemy/`: the
 * stage's resources in floci and each app a process, a `Command.Dev`, which starts under
 * `alchemy dev` alone. The api and the worker run their entries (`stack/<app>.dev.ts`) under
 * `bun --watch`, at the repository's root, whose `.env` Bun reads, over the queue and the
 * database, the api on the tree's port base; the web is Vite's dev server of `apps/web` on the
 * port past it, which takes the api's address as `API_PROXY_URL` and passes the page's `/api` on
 * to it (`apps/web/vite.config.ts`), so the browser reaches both on the web's one origin, as
 * through the Router on a deploy. Vite reads no `PORT`, so its command names the port, and
 * `--strictPort` fails it where the port is taken, as Alchemy does before it starts one.
 *
 * The entries are named by path, never imported, and no `.prod` file is: `alchemy dev` plans the
 * stack again on a save of any file the stack loaded, and this one loads no app.
 */
export default Alchemy.Stack(
  ResourceName.project,
  { providers: AWS.providers(), state: Alchemy.localState() },
  Effect.gen(function* () {
    const base = yield* portBase
    const attachments = yield* Attachments
    const database = yield* Database
    const chatQueue = yield* ChatQueue

    const env = {
      ...flociClientEnv,
      ...(yield* Database.hostEnv),
      [QueueUrl.buildKey(ChatQueue.LogicalId)]: chatQueue.queueUrl,
    }
    const root = buildPath('..')

    const api = yield* Command.Dev('api-dev', {
      command: `bun --watch ${buildPath('./stack/api.dev.ts')}`,
      cwd: root,
      port: base,
      env: { ...env, ...apiSettingsByKind.dev },
    })
    const worker = yield* Command.Dev('worker-dev', {
      command: `bun --watch ${buildPath('./stack/worker.dev.ts')}`,
      cwd: root,
      env: { ...env, ...workerSettings, ANTHROPIC_API_KEY: yield* anthropicApiKey },
    })
    const webPort = base + 1
    const web = yield* Command.Dev('web-dev', {
      command: `bun --bun vite --port ${webPort} --strictPort`,
      cwd: buildPath('../apps/web'),
      port: webPort,
      env: { API_PROXY_URL: api.url },
    })

    return {
      webUrl: web.url,
      apiUrl: api.url,
      // A process has no name: the unit's logical id, which `alchemy dev` logs it under.
      worker: worker.LogicalId,
      queueUrl: chatQueue.queueUrl,
      bucketName: attachments.bucketName,
      databaseEndpoint: database.cluster.endpoint,
    } satisfies AppOutputs
  }),
)
