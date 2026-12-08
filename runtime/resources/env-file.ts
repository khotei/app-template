import * as Provider from 'alchemy/Provider'
import { Resource } from 'alchemy/Resource'
import { writeFileAtomic } from 'alchemy/Util/AtomicFile'
import { systemdEnvFile } from 'alchemy/Util/envFile'
import { Effect, FileSystem, type Redacted } from 'effect'

/** What an env file holds: its path, the comment on its first line, and a value per key. */
export interface EnvFileProps {
  readonly path: string
  readonly header: string
  readonly env: Readonly<Record<string, string | Redacted.Redacted<string>>>
}

/**
 * A file of `KEY="value"` lines that `bun --env-file` reads, its owner's alone, as a value may be
 * a password. Its provider, `EnvFileProvider`, writes it on every apply and removes it when the
 * stack no longer declares it, on a switch of shape or a destroy alike.
 */
export interface EnvFile extends Resource<'App.EnvFile', EnvFileProps, { path: string }> {}
export const EnvFile = Resource<EnvFile>('App.EnvFile')

/**
 * Writes an `EnvFile` whole, through a temporary file set to mode 0600 before it takes the file's
 * place, and removes it on delete; a file already gone is no failure.
 *
 * WORKAROUND(no issue): the lines are Alchemy's `systemdEnvFile`, as neither Effect (a reader
 * alone, `ConfigProvider.fromDotEnv`), nor Bun, nor a package (`envfile`, `dotenv-stringify`,
 * `@dotenvx/dotenvx`) writes a value Bun reads back unchanged: each leaves `$` unescaped, which
 * Bun expands. It escapes `"`, `\` and a backtick too, which Bun's reader keeps escaped, so a value
 * holding one would read back changed; ours hold none, the database's password percent-encoded in
 * its URL. It goes when a writer quotes for Bun's reader.
 */
export const EnvFileProvider = () =>
  Provider.effect(
    EnvFile,
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem

      return {
        // Every apply writes it, as the engine cannot see the file changed by hand or removed.
        diff: () => Effect.succeed({ action: 'update' } as const),
        reconcile: Effect.fn('EnvFileProvider.reconcile')(function* ({ news }) {
          const lines = yield* systemdEnvFile(news.env)
          yield* writeFileAtomic(fs, news.path, `# ${news.header}\n${lines}\n`, 0o600)
          return { path: news.path }
        }),
        delete: ({ output }) => fs.remove(output.path, { force: true }),
      }
    }),
  )
