import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { DEFAULT_LOCAL_ENDPOINT } from '@alchemy.run/aws/AuthProvider'
import { FLOCI_REGION } from '@alchemy.run/aws/Local/FlociServices'
import { dotAlchemyDirectory } from 'alchemy/AlchemyContext'
import * as Command from 'alchemy/Command'
import type { Input } from 'alchemy/Input'
import type { Output } from 'alchemy/Output'
import { Stage } from 'alchemy/Stage'
import { Effect, type Redacted } from 'effect'

import { AppEnv, type AppEnvKey, portBase } from '@app-template/kernel/config'

/**
 * The writer's folder, the Exec's `cwd`: it spawns the writer by name, never imports it, so a save
 * of it plans nothing.
 */
const writerFolder = fileURLToPath(new URL('.', import.meta.url))

/** What the stack declared that a process of a tree's stage reaches. */
interface AppEnvSources {
  readonly databaseUrl: Output<Redacted.Redacted<string>>
  readonly queueUrl: Output<string>
}

/**
 * What the stack does with the settings `AppEnv` names: the ports a tree's processes listen on,
 * and the record of settings it hands them, in a `Command.Dev`'s environment and in
 * `.alchemy/app.env`.
 */
export class AppEnvResource extends AppEnv {
  /** The ports of a tree's processes past its base: the api's on it, the web's next. */
  static readonly buildPorts = (base: number) => ({ api: base, web: base + 1 })

  /**
   * Declares the `Command.Exec` that writes the record of settings to `.alchemy/app.env` on every
   * apply (`memo: false`), the values resolved, a `Redacted` one unwrapped as the writer is
   * spawned, and returns the record, the ports, the api's address and the file's path. Its delete
   * leaves the file: whoever runs the stack without it removes it. The record holds floci's
   * address and region for the AWS SDK, credentials floci takes whatever they are, the database's
   * URL, the chat's queue, and the ports and the address the web's Vite proxies `/api` to.
   *
   * WORKAROUND(no issue): Alchemy splits a command on whitespace (`Command.ts`'s
   * `split(/(\s+)/)`), so the writer runs by its name from its folder and takes the file's path
   * by its environment, as a tree's folder may hold a space; it goes when a command takes an
   * argument list.
   */
  static readonly write = Effect.fn('AppEnvResource.write')(function* ({
    databaseUrl,
    queueUrl,
  }: AppEnvSources) {
    const stage = yield* Stage
    const base = yield* portBase
    const dotAlchemy = yield* dotAlchemyDirectory

    const ports = AppEnvResource.buildPorts(base)
    const apiUrl = `http://localhost:${ports.api}`
    const path = resolve(dotAlchemy, AppEnv.fileName)
    const env = {
      [AppEnv.AWS_ENDPOINT_URL.key]: DEFAULT_LOCAL_ENDPOINT,
      [AppEnv.AWS_REGION.key]: FLOCI_REGION,
      [AppEnv.AWS_ACCESS_KEY_ID.key]: 'test',
      [AppEnv.AWS_SECRET_ACCESS_KEY.key]: 'test',
      [AppEnv.DATABASE_URL.key]: databaseUrl,
      [AppEnv.CHAT_EVENTS_QUEUE_URL.key]: queueUrl,
      [AppEnv.PORT.key]: `${ports.api}`,
      [AppEnv.API_PROXY_URL.key]: apiUrl,
      [AppEnv.WEB_PORT.key]: `${ports.web}`,
    } satisfies Record<AppEnvKey, Input<string | Redacted.Redacted<string>>>

    yield* Command.Exec('app-env', {
      command: ['bun', 'app-env.main.ts', stage, ...Object.keys(env)].join(' '),
      cwd: writerFolder,
      memo: false,
      env: { ...env, APP_ENV_PATH: path },
    })
    return { env, ports, apiUrl, path }
  })
}
