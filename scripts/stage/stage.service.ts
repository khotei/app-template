import {
  type Config,
  ConfigProvider,
  Context,
  Effect,
  FileSystem,
  Layer,
  Option,
  type PlatformError,
} from 'effect'

import { treeStage } from '@app-template/kernel/config'

import { type ChildExitError, ProgramService } from '#scripts/scripts-program.service'
import { AlchemyClient } from '#scripts/stage/alchemy.client'
import { StageMissingError } from '#scripts/stage/stage.model'
import { StageCommand } from '#scripts/stage/stage-command'

type ProgramError = ChildExitError | PlatformError.PlatformError

/** What the scripts run on an Alchemy stage, each Alchemy command in turn, stopping at a failed one. */
export class StageService extends Context.Service<
  StageService,
  {
    /**
     * The stage a script runs on: `flag`'s, else the `STAGE` of the tree's `.env`, read at the
     * root, where `make` runs the scripts; Alchemy checks its name.
     */
    readonly resolve: (
      flag: Option.Option<string>,
    ) => Effect.Effect<string, StageMissingError | Config.ConfigError | PlatformError.PlatformError>
    /** Deploys a `deploy` stage, `yes` approving its plan, else repairs a `dev` one and watches it. */
    readonly run: (
      stage: string,
      options: { readonly yes: boolean },
    ) => Effect.Effect<void, ProgramError>
    /** Destroys the stage's dev stack, then the e2e run's database. */
    readonly reset: (stage: string) => Effect.Effect<void, ProgramError>
    /**
     * Repairs the stage's e2e stack, then runs the e2e tests on it, which deploy the stack
     * themselves (their `globalSetup`), reading the stage from `STAGE`.
     */
    readonly testE2e: (stage: string) => Effect.Effect<void, ProgramError>
  }
>()('@app-template/scripts/stage/StageService', {
  make: Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const alchemy = yield* AlchemyClient
    const programs = yield* ProgramService

    const readTreeStage = fs.readFileString('.env').pipe(
      Effect.map(ConfigProvider.fromDotEnvContents),
      Effect.flatMap(treeStage.parse),
      Effect.flatMap(Effect.fromOption(() => new StageMissingError())),
      Effect.catchReason('PlatformError', 'NotFound', () => Effect.fail(new StageMissingError())),
    )

    const resolve = Effect.fn('StageService.resolve')((flag: Option.Option<string>) =>
      Option.match(flag, { onNone: () => readTreeStage, onSome: Effect.succeed }),
    )

    const runAll = (commands: ReadonlyArray<ReadonlyArray<string>>, stage: string) =>
      Effect.forEach(commands, (args) => alchemy.run(args, stage), { discard: true })

    const run = Effect.fn('StageService.run')((stage: string, { yes }: { readonly yes: boolean }) =>
      runAll(StageCommand.buildRun(stage, { yes }), stage),
    )

    const reset = Effect.fn('StageService.reset')((stage: string) =>
      runAll(StageCommand.reset, stage),
    )

    const testE2e = Effect.fn('StageService.testE2e')(function* (stage: string) {
      yield* alchemy.run(StageCommand.repairE2e, stage)
      yield* programs.run('bun', ['--bun', 'vitest', 'run', '--project', 'e2e'], {
        env: { STAGE: stage },
      })
    })

    return { resolve, run, reset, testE2e }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([AlchemyClient.layer, ProgramService.layer]),
  )
}
