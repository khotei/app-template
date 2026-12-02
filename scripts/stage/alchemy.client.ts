import { Context, Effect, Layer, type PlatformError } from 'effect'

import { type ChildExitError, ProgramService } from '#scripts/scripts-program.service'
import type { AlchemyCommand } from '#scripts/stage/stage-command'

/** Alchemy's CLI, as the root's `runtime` workspace installs it. */
export class AlchemyClient extends Context.Service<
  AlchemyClient,
  {
    /**
     * Runs one command of Alchemy's CLI on its stage, in the foreground, its variables over this
     * process's. At the root, where it runs, the state of every stage lands in `.alchemy/`, the
     * CLI loads the root `.env` itself, and `alchemy dev` reloads on a save of any file the stack
     * imports, `apps/` included.
     */
    readonly run: (
      command: AlchemyCommand,
    ) => Effect.Effect<void, ChildExitError | PlatformError.PlatformError>
  }
>()('@app-template/scripts/stage/AlchemyClient', {
  make: Effect.gen(function* () {
    const programs = yield* ProgramService

    // The stage goes as one `--stage=<stage>` token, so Alchemy checks it as a name even when it
    // reads as a flag: a separate `-h` would print the help and exit 0.
    const run = Effect.fn('AlchemyClient.run')(({ args, stage, env = {} }: AlchemyCommand) =>
      programs.run(
        'bun',
        ['--bun', 'runtime/node_modules/.bin/alchemy', ...args, `--stage=${stage}`],
        { env },
      ),
    )

    return { run }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(ProgramService.layer))
}
