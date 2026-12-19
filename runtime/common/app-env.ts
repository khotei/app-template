import { DEFAULT_LOCAL_ENDPOINT } from '@alchemy.run/aws/AuthProvider'
import { FLOCI_REGION } from '@alchemy.run/aws/Local/FlociServices'
import { dotAlchemyDirectory } from 'alchemy/AlchemyContext'
import * as Output from 'alchemy/Output'
import * as Provider from 'alchemy/Provider'
import { Resource } from 'alchemy/Resource'
import { Stage } from 'alchemy/Stage'
import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  pipe,
  Record as Rec,
  Redacted,
} from 'effect'

import { AlchemyStage, AppEnv, appEnvFileName } from '@app-template/kernel/config'
import { type ConfigEntries, ConfigFields } from '@app-template/packages/config'
import { ConfigWriter } from '@app-template/packages/config/writer'

/** What the stack declared that a process of a tree's stage reaches. */
interface AppEnvSources {
  readonly databases: { readonly app: { readonly url: Output.Output<Redacted.Redacted<string>> } }
  readonly queues: ReadonlyArray<{ readonly name: string; readonly url: Output.Output<string> }>
}

/**
 * A dotenv file that `bun --env-file` reads, its owner's alone, as a value may be a password: its
 * path, the comment on its first line, and a value per key.
 */
export interface AppEnvFile
  extends Resource<
    'App.EnvFile',
    {
      readonly path: string
      readonly header: string
      readonly env: ConfigEntries
    },
    { path: string }
  > {}

/**
 * What the stack does with the settings of `.alchemy/app.env`: the ports a tree's processes listen
 * on, and the record of settings it hands them, in a `Command.Dev`'s environment and in the file,
 * a value per field of `AppEnv.written`.
 */
export class AppEnvResource {
  /**
   * The resource of an `AppEnvFile`, which `provider` writes on every apply and removes when the
   * stack no longer declares it, on a switch of shape or a destroy alike.
   */
  static readonly File = Resource<AppEnvFile>('App.EnvFile')

  /**
   * Writes an `AppEnvFile` whole, and removes it on delete; a file already gone is no failure.
   */
  static readonly provider = () =>
    Provider.effect(
      AppEnvResource.File,
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem

        return {
          // Every apply writes it, as the engine cannot see the file changed by hand or removed.
          diff: () => Effect.succeed({ action: 'update' } as const),
          reconcile: Effect.fn('AppEnvResource.provider.reconcile')(function* ({ news }) {
            yield* Effect.gen(function* () {
              const writer = yield* ConfigWriter
              yield* writer.write(news.env)
            }).pipe(
              Effect.provide(ConfigWriter.layer({ path: news.path, header: news.header })),
              Effect.provideService(FileSystem.FileSystem, fs),
            )
            return { path: news.path }
          }),
          delete: ({ output }) => fs.remove(output.path, { force: true }),
        }
      }),
    )

  /**
   * The ports of a tree's processes past its base: the api's on it, the web's next, then the api's
   * and the worker's inspectors, each fixed, so a debugger finds a process at one address across
   * its restarts and two trees' processes never meet on one port.
   */
  static readonly buildPorts = (base: number) => ({
    api: base,
    web: base + 1,
    apiInspector: base + 2,
    workersInspector: base + 3,
  })

  /**
   * Declares the `File` that holds the record of settings in `.alchemy/app.env`, written on every
   * apply and removed when a shape declares it no more, and returns the record, the ports, the
   * api's address and the file's path. The record holds the file's path, which a process logs at
   * its start, floci's address and region for the AWS SDK, credentials floci takes whatever they
   * are, the database's URL, each queue's URL by its name, and the ports and the address the web's Vite proxies
   * `/api` to.
   */
  static readonly write = Effect.fn('AppEnvResource.write')(function* ({
    databases,
    queues,
  }: AppEnvSources) {
    const stage = yield* Stage
    const base = yield* AlchemyStage.config.PORT_BASE
    const dotAlchemy = yield* dotAlchemyDirectory
    const { resolve } = yield* Path.Path

    const ports = AppEnvResource.buildPorts(base)
    const apiUrl = `http://localhost:${ports.api}`
    const path = resolve(dotAlchemy, appEnvFileName)
    const env = pipe(
      Output.all(databases.app.url, Output.all(...Arr.map(queues, ({ url }) => url))),
      Output.mapEffect(([DATABASE_URL, urls]: [Redacted.Redacted<string>, Array<string>]) =>
        ConfigFields.encode(AppEnv.written)({
          APP_ENV_FILE: Option.some(path),
          AWS_ENDPOINT_URL: DEFAULT_LOCAL_ENDPOINT,
          AWS_REGION: FLOCI_REGION,
          AWS_ACCESS_KEY_ID: 'test',
          // Floci takes any secret; a short or common word would have the redactor of Alchemy's
          // `Command` cut every word holding it out of the api's and the worker's output.
          AWS_SECRET_ACCESS_KEY: Redacted.make('floci-secret-access-key'),
          DATABASE_URL,
          QUEUE_URLS: Rec.fromEntries(
            Arr.zipWith(queues, urls, ({ name }, url) => [name, url] as const),
          ),
          PORT: ports.api,
          API_PROXY_URL: apiUrl,
          WEB_PORT: Option.some(ports.web),
        }),
      ),
    )

    yield* AppEnvResource.File('app-env-file', {
      path,
      header: `Written by the app stack of stage ${stage}; make app-start rewrites it, make reset removes it.`,
      env,
    })
    return { env, ports, apiUrl, path }
  })
}
