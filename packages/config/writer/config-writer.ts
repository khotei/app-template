import {
  Array as Arr,
  Context,
  Effect,
  FileSystem,
  Layer,
  Match,
  Order,
  pipe,
  type PlatformError,
  Predicate,
  Random,
  Record as Rec,
  Redacted,
  Result,
  UndefinedOr,
} from 'effect'

import type { ConfigEntries } from '#config/config-fields'

/** A value every reader of the file takes as it is, unquoted: Bun's, Effect's, a `sed`. */
const bareValue = /^[A-Za-z0-9_.:/@%?=&,+-]+$/

/**
 * A value no quoting makes Bun and Effect read back alike.
 *
 * WORKAROUND(no issue): no writer of the project's libraries writes such a value both readers read
 * back. Bun expands `$` even in single quotes and turns `\$` into `$`, which Effect's reader keeps;
 * both keep `\"` and `\\`; Effect reads an empty value as missing, Bun as `""`, and turns a
 * carriage return into a line feed. A value in double quotes, unescaped, reads back alike in both
 * but for these. It goes when Bun and Effect read one escape alike.
 */
const unwritableValue = /^$|[$"\\\r]/

type ConfigEntry = readonly [key: string, value: ConfigEntries[string]]

/**
 * The line of one setting; a value the readers would read back changed is refused by a text that
 * names its key alone.
 */
const toDotEnvLine = ([key, value]: ConfigEntry): Result.Result<string, string> => {
  const text = Match.value(value).pipe(
    Match.when(
      (candidate: unknown) => Predicate.isString(candidate),
      (plain) => plain,
    ),
    Match.when(
      (candidate: unknown) => Redacted.isRedacted(candidate),
      (secret) => Redacted.value(secret),
    ),
    Match.exhaustive,
  )
  if (unwritableValue.test(text))
    return Result.fail(
      `${key}: a value that is empty or holds $, ", \\ or a carriage return reads back changed`,
    )
  return Result.succeed(bareValue.test(text) ? `${key}=${text}` : `${key}="${text}"`)
}

const toDotEnvLines = (entries: ReadonlyArray<ConfigEntry>) =>
  Result.all(Arr.map(entries, (entry) => toDotEnvLine(entry)))

const byKey = Order.mapInput(Order.String, ([key]: ConfigEntry) => key)

/**
 * Writes settings to the file its layer names, as Effect's `ConfigProvider` reads them from the
 * source its reference names; it has no default, as no file is safe to write by default.
 */
export class ConfigWriter extends Context.Service<
  ConfigWriter,
  {
    /**
     * Replaces the file whole with `entries`, a line each, sorted by key, through a temporary file
     * at mode 0600. A value that Bun or Effect would read back changed (empty, or holding `$`, `"`,
     * `\` or a carriage return) dies naming its key alone, as the value may be a secret, and writes
     * nothing, even when interrupted.
     */
    readonly write: (entries: ConfigEntries) => Effect.Effect<void, PlatformError.PlatformError>
  }
>()('@app-template/packages/config/writer/ConfigWriter', {
  make: Effect.fnUntraced(function* ({
    path,
    header,
  }: {
    readonly path: string
    readonly header?: string
  }) {
    const fs = yield* FileSystem.FileSystem

    const write = Effect.fn('ConfigWriter.write')(function* (entries: ConfigEntries) {
      const sorted = pipe(entries, Rec.toEntries, Arr.sort(byKey))
      const lines = yield* Effect.fromResult(toDotEnvLines(sorted)).pipe(Effect.orDie)
      const headerLines = UndefinedOr.match(header, {
        onDefined: (comment) => [`# ${comment}`],
        onUndefined: () => [],
      })
      const text = Arr.join([...headerLines, ...lines, ''], '\n')
      // Beside the target, as a rename is atomic within one file system alone.
      const temporary = `${path}.${(yield* Random.nextInt).toString(36)}.tmp`

      // Created at 0600, so the secret is never readable by others, even before its `chmod`.
      yield* fs.writeFileString(temporary, text, { mode: 0o600 }).pipe(
        // An interrupted write is not awaited, so its file could land after the removal.
        Effect.uninterruptible,
        Effect.andThen(fs.chmod(temporary, 0o600)),
        Effect.andThen(fs.rename(temporary, path)),
        // On an interrupt or a defect too, as the file holds the secrets.
        Effect.onError(() =>
          fs
            .remove(temporary, { force: true })
            .pipe(Effect.ignore({ log: 'Warn', message: 'temporary settings file not removed' })),
        ),
      )
    })

    return { write }
  }),
}) {
  /** The writer of the dotenv file at `path`, `header` its first line's comment where given. */
  static readonly layer = (options: {
    readonly path: string
    readonly header?: string
  }): Layer.Layer<ConfigWriter, never, FileSystem.FileSystem> =>
    Layer.effect(ConfigWriter, ConfigWriter.make(options))

  /**
   * Dies on `entries` as `write` would, writing nothing, so a caller whose other changes come
   * before its write refuses a value before them.
   */
  static readonly ensureWritable = (entries: ConfigEntries): Effect.Effect<void> =>
    Effect.fromResult(toDotEnvLines(Rec.toEntries(entries))).pipe(Effect.asVoid, Effect.orDie)
}
