import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  pipe,
  Record as Rec,
  Redacted,
  Struct,
} from 'effect'

import { DEFAULT_LOCAL_ENDPOINT } from '@alchemy.run/aws/AuthProvider'
import { FLOCI_REGION } from '@alchemy.run/aws/Local/FlociServices'
import { dotAlchemyDirectory } from 'alchemy/AlchemyContext'
import * as Output from 'alchemy/Output'
import * as Provider from 'alchemy/Provider'
import { Resource } from 'alchemy/Resource'
import { Stage } from 'alchemy/Stage'

import { AlchemyStage, AppEnv, appEnvFileName } from '@app-template/kernel/config'
import { type ConfigEntries, ConfigFields } from '@app-template/packages/config'
import { ConfigWriter } from '@app-template/packages/config/writer'
import { UiEnv } from '@app-template/ui-packages/config'

/** What the stack declared that a process of a tree's stage reaches. */
interface AppEnvSources {
  readonly databases: { readonly app: { readonly url: Output.Output<Redacted.Redacted<string>> } }
  readonly queues: ReadonlyArray<{ readonly name: string; readonly url: Output.Output<string> }>
}

/**
 * A dotenv file that `bun --env-file` reads, its owner's alone, as a value may be a password: its
 * path, the comment on its first line, and a value per key.
 */
export interface AppEnvFile extends Resource<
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
 * a value per field of `written`.
 */
export class AppEnvResource {
  /** What the stack writes: the processes' settings, all but the operator's, and the web's. */
  static readonly written = AppEnv.written.mapFields(Struct.assign(UiEnv.schema.fields))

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
          delete: ({ output }) => fs.remove(output.path, { force: true }),
          // Every apply writes it, as the engine cannot see the file changed by hand or removed.
          diff: () => Effect.succeed({ action: 'update' } as const),
          reconcile: Effect.fn('AppEnvResource.provider.reconcile')(function* ({ news }) {
            yield* Effect.gen(function* () {
              const writer = yield* ConfigWriter
              yield* writer.write(news.env)
            }).pipe(
              Effect.provide(ConfigWriter.layer({ header: news.header, path: news.path })),
              Effect.provideService(FileSystem.FileSystem, fs),
            )
            return { path: news.path }
          }),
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
    serverInspector: base + 2,
    web: base + 1,
    workersInspector: base + 3,
  })

  /**
   * Declares the `File` that holds the record of settings in `.alchemy/app.env`, written on every
   * apply and removed when a shape declares it no more. The record holds the file's path, which a
   * process logs at its start, floci's address and region for the AWS SDK, credentials floci takes
   * whatever they are, the database's URL, each queue's URL by its name, the ports, the api's
   * address, which the web's page calls, and that page's origin, which the api answers.
   */
  static readonly declare = Effect.fn('AppEnvResource.declare')(function* ({
    databases,
    queues,
  }: AppEnvSources) {
    const stage = yield* Stage
    const { resolve } = yield* Path.Path
    const base = yield* AlchemyStage.config.PORT_BASE
    const dotAlchemy = yield* dotAlchemyDirectory

    const ports = AppEnvResource.buildPorts(base)
    const apiUrl = `http://localhost:${ports.api}`
    const webOrigin = `http://localhost:${ports.web}`
    const path = resolve(dotAlchemy, appEnvFileName)
    const env = pipe(
      Output.all(databases.app.url, Output.all(...Arr.map(queues, ({ url }) => url))),
      Output.mapEffect(([DATABASE_URL, urls]: [Redacted.Redacted<string>, Array<string>]) =>
        ConfigFields.encode(AppEnvResource.written)({
          APP_ENV_FILE: Option.some(path),
          AWS_ACCESS_KEY_ID: 'test',
          AWS_ENDPOINT_URL: DEFAULT_LOCAL_ENDPOINT,
          AWS_REGION: FLOCI_REGION,
          /*
           * WORKAROUND(no issue): floci takes any secret, but the redactor of Alchemy's `Command`
           * cuts a secret's text, whatever its length, out of any word the api and the worker
           * print, so a short or common one garbles their logs. Any text serves once it cuts whole
           * words alone.
           */
          AWS_SECRET_ACCESS_KEY: Redacted.make('floci-secret-access-key'),
          DATABASE_URL,
          PORT: ports.api,
          QUEUE_URLS: Rec.fromEntries(
            Arr.zipWith(queues, urls, ({ name }, url) => [name, url] as const),
          ),
          VITE_API_URL: apiUrl,
          WEB_ORIGIN: webOrigin,
          WEB_PORT: Option.some(ports.web),
        }),
      ),
    )

    yield* AppEnvResource.File('app-env-file', {
      env,
      header: `Written by the app stack of stage ${stage}; make app-start rewrites it, make reset removes it.`,
      path,
    })
    return { apiUrl, env, path, ports, webOrigin }
  })
}
