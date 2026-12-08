import { DEFAULT_LOCAL_ENDPOINT } from '@alchemy.run/aws/AuthProvider'
import { FLOCI_REGION } from '@alchemy.run/aws/Local/FlociServices'
import { dotAlchemyDirectory } from 'alchemy/AlchemyContext'
import type { Input } from 'alchemy/Input'
import type { Output } from 'alchemy/Output'
import { Stage } from 'alchemy/Stage'
import { Effect, Path, type Redacted } from 'effect'

import { AppEnv, type AppEnvKey, portBase } from '@app-template/kernel/config'

import { EnvFile } from '#runtime/resources/env-file'

/** What the stack declared that a process of a tree's stage reaches. */
interface AppEnvSources {
  readonly databaseUrl: Output<Redacted.Redacted<string>>
  readonly queueUrl: Output<string>
}

/**
 * What the stack does with the settings `AppEnv` names: the ports a tree's processes listen on,
 * and the record of settings it hands them, in a `Command.Dev`'s environment and in
 * `.alchemy/app.env`. It extends no `AppEnv`: a key has one name, `AppEnv.<KEY>`, so one search
 * finds every use of it.
 */
export class AppEnvResource {
  /** The ports of a tree's processes past its base: the api's on it, the web's next. */
  static readonly buildPorts = (base: number) => ({ api: base, web: base + 1 })

  /**
   * Declares the `EnvFile` that holds the record of settings in `.alchemy/app.env`, written on
   * every apply and removed when a shape declares it no more, and returns the record, the ports,
   * the api's address and the file's path. The record holds floci's address and region for the
   * AWS SDK, credentials floci takes whatever they are, the database's URL, the chat's queue, and
   * the ports and the address the web's Vite proxies `/api` to.
   */
  static readonly write = Effect.fn('AppEnvResource.write')(function* ({
    databaseUrl,
    queueUrl,
  }: AppEnvSources) {
    const stage = yield* Stage
    const base = yield* portBase
    const dotAlchemy = yield* dotAlchemyDirectory
    const { resolve } = yield* Path.Path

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

    yield* EnvFile('app-env-file', {
      path,
      header: `Written by the app stack of stage ${stage}; make app-start rewrites it, make reset removes it.`,
      env,
    })
    return { env, ports, apiUrl, path }
  })
}
