import { Config, Effect, Option, Redacted, Schema, SchemaTransformation, Struct } from 'effect'

import { ConfigFields } from '@app-template/packages/config'
import { WebEnv } from '@app-template/packages/ui/config'

/** The file's name in the tree's `.alchemy/`. */
export const appEnvFileName = 'app.env'

/** The file's path from the tree's root, in Alchemy's folder, for a reader that runs there. */
export const appEnvFilePath = `.alchemy/${appEnvFileName}`

/**
 * The settings every process of a tree's stage is handed, each field named as its key and read
 * through `config`; a module's own setting is declared in its module. They reach a process from two files Bun loads together: `.alchemy/app.env`, which the
 * stack writes (`runtime/common/app-env.ts`, also the record of a `Command.Dev`'s environment), and
 * the tree's `.env`, which the operator writes. One declaration serves both, as a reader takes a
 * key wherever it came from; only the stack's write tells them apart, by `written`.
 */
export class AppEnv {
  static readonly schema = Schema.Struct({
    /** The file's path, which names the file the record the process got is kept in. */
    APP_ENV_FILE: Schema.OptionFromUndefinedOr(Schema.String),
    /** floci's address and region, and credentials floci takes whatever they are. */
    AWS_ACCESS_KEY_ID: Schema.String,
    AWS_ENDPOINT_URL: Schema.String,
    AWS_REGION: Schema.String,
    AWS_SECRET_ACCESS_KEY: Schema.Redacted(Schema.String),
    /** The URL of the app's database, its master user's, which a process connects with. */
    DATABASE_URL: Schema.Redacted(Schema.String),
    /** The port the api's process listens on. */
    PORT: ConfigFields.Port,
    /**
     * The URL of each queue by its name, as `<name>=<url>` pairs joined by commas: the api's process
     * sends to them and the worker's polls them, the stack deriving the pairs from the queues it
     * declares. Not JSON, as the file's writer refuses a `"`.
     */
    QUEUE_URLS: Schema.String.pipe(
      Schema.decodeTo(
        Schema.Record(Schema.String, Schema.String),
        SchemaTransformation.splitKeyValue(),
      ),
    ),
    ...WebEnv.schema.fields,
    /**
     * Anthropic's key, the one setting only the operator knows: it sits in the tree's `.env`, and
     * the stack never holds or writes it.
     */
    ANTHROPIC_API_KEY: Schema.Redacted(Schema.String),
  })

  /**
   * The part of `schema` the stack writes, every field but the operator's: `ConfigFields.encode`
   * asks a value for each field of the struct it is given, and the stack has no key to give.
   */
  static readonly written = this.schema.mapFields(Struct.omit(['ANTHROPIC_API_KEY']))

  static readonly config = ConfigFields.build(this.schema)

  static readonly key = ConfigFields.buildKeys(this.schema)

  /**
   * The SQS client's address, region and credentials; the secret leaves its `Redacted` here alone,
   * as the client takes it plain.
   */
  static readonly awsClient = Config.all({
    credentials: Config.all({
      accessKeyId: this.config.AWS_ACCESS_KEY_ID,
      secretAccessKey: this.config.AWS_SECRET_ACCESS_KEY.pipe(
        Config.map((secret) => Redacted.value(secret)),
      ),
    }),
    endpoint: this.config.AWS_ENDPOINT_URL,
    region: this.config.AWS_REGION,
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
          `no ${appEnvFilePath} loaded (make app-start writes it); reading the environment`,
        onSome: (path) => `settings from ${path}`,
      }),
    )
  })
}
