import { Config, Effect, Option, Redacted, Schema, SchemaTransformation } from 'effect'

import { ConfigFields } from '@app-template/packages/config'
import { WebEnv } from '@app-template/packages/ui'

/**
 * A key of `.alchemy/app.env`, the settings the stack hands the processes of a tree's stage, in
 * that file and in a `Command.Dev`'s environment: the stack writes a record of every key
 * (`runtime/common/app-env.ts`), an app reads one through `AppEnv`.
 */
export type AppEnvKey = keyof typeof AppEnv.schema.fields

/** The settings a process reads of `.alchemy/app.env`, each field named as its key. */
export class AppEnv {
  /** The file's name in the tree's `.alchemy/`. */
  static readonly fileName = 'app.env'

  static readonly schema = Schema.Struct({
    /** The file's path, which names the file the record the process got is kept in. */
    APP_ENV_FILE: Schema.OptionFromUndefinedOr(Schema.String),
    /** floci's address and region, and credentials floci takes whatever they are. */
    AWS_ENDPOINT_URL: Schema.String,
    AWS_REGION: Schema.String,
    AWS_ACCESS_KEY_ID: Schema.String,
    AWS_SECRET_ACCESS_KEY: Schema.Redacted(Schema.String),
    /** The URL of the app's database, its master user's, which a process connects with. */
    DATABASE_URL: Schema.Redacted(Schema.String),
    /**
     * The URL of each queue by its name, as `<name>=<url>` pairs joined by commas: the api's process
     * sends to them and the worker's polls them, the stack deriving the pairs from the queues it
     * declares. Not JSON: Bun's `--env-file` reader keeps the `\"` the file's writer escapes.
     */
    QUEUE_URLS: Schema.String.pipe(
      Schema.decodeTo(
        Schema.Record(Schema.String, Schema.String),
        SchemaTransformation.splitKeyValue(),
      ),
    ),
    /** The port the api's process listens on. */
    PORT: ConfigFields.Port,
    ...WebEnv.schema.fields,
  })

  static readonly config = ConfigFields.build(this.schema)

  static readonly key = ConfigFields.buildKeys(this.schema)

  /**
   * The SQS client's address, region and credentials; the secret leaves its `Redacted` here alone,
   * as the client takes it plain.
   */
  static readonly awsClient = Config.all({
    endpoint: this.config.AWS_ENDPOINT_URL,
    region: this.config.AWS_REGION,
    credentials: Config.all({
      accessKeyId: this.config.AWS_ACCESS_KEY_ID,
      secretAccessKey: this.config.AWS_SECRET_ACCESS_KEY.pipe(
        Config.map((secret) => Redacted.value(secret)),
      ),
    }),
  })

  /**
   * Logs where a process's settings come from, at its start: the file, or the environment alone.
   * Bun passes a missing `--env-file` over without a word, so a missing setting's error that
   * follows reads with this line.
   */
  static readonly logSource = Effect.gen(function* () {
    const file = yield* AppEnv.config.APP_ENV_FILE

    yield* Effect.logInfo(
      Option.match(file, {
        onNone: () =>
          'no .alchemy/app.env loaded (make app-start writes it); reading the environment',
        onSome: (path) => `settings from ${path}`,
      }),
    )
  })
}
