import { Context, Effect, type FileSystem, Layer, type PlatformError } from 'effect'

import type { ConfigEntries } from '#config/config-fields'

/**
 * Writes settings to the file its layer names, as Effect's `ConfigProvider` reads them from the
 * source its reference names; it has no default, as no file is safe to write by default.
 */
export class ConfigWriter extends Context.Service<
  ConfigWriter,
  {
    /**
     * Replaces the file whole with `entries`, a line each, sorted by key, through a temporary file
     * at mode 0600. A value that Bun or Effect would read back changed (empty, or holding `$`, `"`
     * or `\`) dies naming its key alone, as the value may be a secret, and writes nothing.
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
    return yield* Effect.die(['todo', path, header])
  }),
}) {
  /** The writer of the dotenv file at `path`, `header` its first line's comment where given. */
  static readonly layer = (options: {
    readonly path: string
    readonly header?: string
  }): Layer.Layer<ConfigWriter, never, FileSystem.FileSystem> =>
    Layer.effect(this, this.make(options))
}
