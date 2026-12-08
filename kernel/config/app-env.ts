import { Config, ConfigProvider } from 'effect'

/**
 * `config`, failing, when it fails, with how to get the setting: the stack writes it, and Bun
 * passes a missing `--env-file` over without a word.
 */
const fromAppEnv = <A>(config: Config.Config<A>) =>
  config.pipe(
    Config.orElse((error) =>
      Config.fail(
        new ConfigProvider.SourceError({
          message: `${error.message}: the stack writes it to .alchemy/app.env; run make app-start MODE=local (or make app-start) on the tree's stage first`,
        }),
      ),
    ),
  )

/** A key of the env file and the `Config` an app reads it by. */
const readSetting = <const Key extends string, A>(
  key: Key,
  read: (key: Key) => Config.Config<A>,
) => ({ key, config: fromAppEnv(read(key)) })

/**
 * The settings the stack hands the processes of a tree's stage, in `.alchemy/app.env` and in a
 * `Command.Dev`'s environment, each static named as its key in the file: the stack writes
 * `[AppEnv.<KEY>.key]` (`runtime/common/app-env.ts`), an app reads `AppEnv.<KEY>.config`, so the
 * usages of one static show both. A key the AWS SDK or the web's Vite config reads itself holds
 * its name alone.
 */
export class AppEnv {
  /** The file's name in the tree's `.alchemy/`. */
  static readonly fileName = 'app.env'

  /** floci's address, which the AWS SDK sends to. */
  static readonly AWS_ENDPOINT_URL = { key: 'AWS_ENDPOINT_URL' } as const
  static readonly AWS_REGION = { key: 'AWS_REGION' } as const
  /** Credentials floci takes whatever they are. */
  static readonly AWS_ACCESS_KEY_ID = { key: 'AWS_ACCESS_KEY_ID' } as const
  static readonly AWS_SECRET_ACCESS_KEY = { key: 'AWS_SECRET_ACCESS_KEY' } as const

  /** The URL of the app's database, its master user's, which a process connects with. */
  static readonly DATABASE_URL = readSetting('DATABASE_URL', (key) => Config.Redacted(key))

  /** The URL of the chat's events' queue, which the api's process sends to and the worker's polls. */
  static readonly CHAT_EVENTS_QUEUE_URL = readSetting('CHAT_EVENTS_QUEUE_URL', (key) =>
    Config.String(key),
  )

  /** The port the api's process listens on. */
  static readonly PORT = readSetting('PORT', (key) => Config.Port(key))

  /** The api's address, which the web's Vite passes the page's `/api` on to. */
  static readonly API_PROXY_URL = { key: 'API_PROXY_URL' } as const
  /** The port the web's Vite listens on. */
  static readonly WEB_PORT = { key: 'WEB_PORT' } as const
}

/** A key of `.alchemy/app.env`. */
export type AppEnvKey = Extract<(typeof AppEnv)[keyof typeof AppEnv], { key: string }>['key']
