import { DEFAULT_LOCAL_ENDPOINT } from '@alchemy.run/aws/AuthProvider'
import { FLOCI_REGION } from '@alchemy.run/aws/Local/FlociServices'
import { dotAlchemyDirectory } from 'alchemy/AlchemyContext'
import type { Input } from 'alchemy/Input'
import * as Output from 'alchemy/Output'
import * as Provider from 'alchemy/Provider'
import { Resource } from 'alchemy/Resource'
import { Stage } from 'alchemy/Stage'
import { writeFileAtomic } from 'alchemy/Util/AtomicFile'
import { systemdEnvFile } from 'alchemy/Util/envFile'
import { Array as Arr, Effect, FileSystem, Path, pipe, Record, type Redacted } from 'effect'

import { AlchemyStage, AppEnv, type AppEnvKey } from '@app-template/kernel/config'

/** What the stack declared that a process of a tree's stage reaches. */
interface AppEnvSources {
  readonly databases: { readonly app: { readonly url: Output.Output<Redacted.Redacted<string>> } }
  readonly queues: Record.ReadonlyRecord<string, { readonly url: Output.Output<string> }>
}

/**
 * A file of `KEY="value"` lines that `bun --env-file` reads, its owner's alone, as a value may be
 * a password: its path, the comment on its first line, and a value per key.
 */
export interface AppEnvFile
  extends Resource<
    'App.EnvFile',
    {
      readonly path: string
      readonly header: string
      readonly env: Readonly<Record<string, string | Redacted.Redacted<string>>>
    },
    { path: string }
  > {}

/**
 * What the stack does with the settings of `.alchemy/app.env`: the ports a tree's processes listen
 * on, and the record of settings it hands them, in a `Command.Dev`'s environment and in the file,
 * a value per `AppEnvKey`.
 */
export class AppEnvResource {
  /**
   * The resource of an `AppEnvFile`, which `provider` writes on every apply and removes when the
   * stack no longer declares it, on a switch of shape or a destroy alike.
   */
  static readonly File = Resource<AppEnvFile>('App.EnvFile')

  /**
   * Writes an `AppEnvFile` whole, through a temporary file set to mode 0600 before it takes the
   * file's place, and removes it on delete; a file already gone is no failure.
   *
   * WORKAROUND(no issue): the lines are Alchemy's `systemdEnvFile`, as neither Effect (a reader
   * alone, `ConfigProvider.fromDotEnv`), nor Bun, nor a package (`envfile`, `dotenv-stringify`,
   * `@dotenvx/dotenvx`) writes a value Bun reads back unchanged: each leaves `$` unescaped, which
   * Bun expands. It escapes `"`, `\` and a backtick too, which Bun's reader keeps escaped, so a
   * value holding one would read back changed; ours hold none, the database's password
   * percent-encoded in its URL. It goes when a writer quotes for Bun's reader.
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
            const lines = yield* systemdEnvFile(news.env)
            yield* writeFileAtomic(fs, news.path, `# ${news.header}\n${lines}\n`, 0o600)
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
    workerInspector: base + 3,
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
    const base = yield* AlchemyStage.PORT_BASE
    const dotAlchemy = yield* dotAlchemyDirectory
    const { resolve } = yield* Path.Path

    const ports = AppEnvResource.buildPorts(base)
    const queueUrls = pipe(
      Record.values(queues),
      Arr.map(({ url }) => url),
    )
    const apiUrl = `http://localhost:${ports.api}`
    const path = resolve(dotAlchemy, AppEnv.fileName)
    const env = {
      APP_ENV_FILE: path,
      AWS_ENDPOINT_URL: DEFAULT_LOCAL_ENDPOINT,
      AWS_REGION: FLOCI_REGION,
      AWS_ACCESS_KEY_ID: 'test',
      AWS_SECRET_ACCESS_KEY: 'test',
      DATABASE_URL: databases.app.url,
      QUEUE_URLS: pipe(
        Output.all(...queueUrls),
        Output.map((urls: Array<string>) =>
          pipe(
            Arr.zipWith(Record.keys(queues), urls, (name, url) => `${name}=${url}`),
            Arr.join(','),
          ),
        ),
      ),
      PORT: `${ports.api}`,
      API_PROXY_URL: apiUrl,
      WEB_PORT: `${ports.web}`,
    } satisfies Record<AppEnvKey, Input<string | Redacted.Redacted<string>>>

    yield* AppEnvResource.File('app-env-file', {
      path,
      header: `Written by the app stack of stage ${stage}; make app-start rewrites it, make reset removes it.`,
      env,
    })
    return { env, ports, apiUrl, path }
  })
}
