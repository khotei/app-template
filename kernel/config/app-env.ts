import { Config, Effect, Option, Schema } from 'effect'

/**
 * A key of `.alchemy/app.env`, the settings the stack hands the processes of a tree's stage, in
 * that file and in a `Command.Dev`'s environment: the stack writes a record of every key
 * (`runtime/common/app-env.ts`), an app reads one through `AppEnv`, so tsc checks the key on both
 * sides. `APP_ENV_FILE` is the file's path, which names the file the record the process got is
 * kept in; the AWS SDK reads the `AWS_*` keys itself (floci's address and region, credentials
 * floci takes whatever they are), and the web's Vite `API_PROXY_URL`, where it sends `/api`, and
 * `WEB_PORT`.
 */
export type AppEnvKey =
  | 'APP_ENV_FILE'
  | 'AWS_ENDPOINT_URL'
  | 'AWS_REGION'
  | 'AWS_ACCESS_KEY_ID'
  | 'AWS_SECRET_ACCESS_KEY'
  | 'DATABASE_URL'
  | 'QUEUE_URLS'
  | 'PORT'
  | 'API_PROXY_URL'
  | 'WEB_PORT'

/** The settings a process reads of `.alchemy/app.env`, each static named as its key. */
export class AppEnv {
  /** The file's name in the tree's `.alchemy/`. */
  static readonly fileName = 'app.env'

  /** The URL of the app's database, its master user's, which a process connects with. */
  static readonly DATABASE_URL = Config.Redacted('DATABASE_URL' satisfies AppEnvKey)

  /**
   * The URL of each queue by its name, as `<name>=<url>` pairs joined by commas: the api's process
   * sends to them and the worker's polls them, the stack deriving the pairs from the queues it
   * declares. Not JSON: Bun's `--env-file` reader keeps the `\"` the file's writer escapes.
   */
  static readonly QUEUE_URLS = Config.Record(
    Schema.String,
    Schema.String,
    'QUEUE_URLS' satisfies AppEnvKey,
  )

  /** The port the api's process listens on. */
  static readonly PORT = Config.Port('PORT' satisfies AppEnvKey)

  /**
   * Logs where a process's settings come from, at its start: the file, or the environment alone.
   * Bun passes a missing `--env-file` over without a word, so a missing setting's error that
   * follows reads with this line.
   */
  static readonly logSource = Effect.gen(function* () {
    const file = yield* Config.option(Config.String('APP_ENV_FILE' satisfies AppEnvKey))

    yield* Effect.logInfo(
      Option.match(file, {
        onNone: () =>
          'no .alchemy/app.env loaded (make app-start writes it); reading the environment',
        onSome: (path) => `settings from ${path}`,
      }),
    )
  })
}
