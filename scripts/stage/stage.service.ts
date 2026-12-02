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
import { type StageKindError, StageMissingError } from '#scripts/stage/stage.model'
import { type AlchemyCommand, StageCommand } from '#scripts/stage/stage-command'
import { StagePolicy } from '#scripts/stage/stage-policy'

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
    /**
     * Repairs a tree's stage on floci, then deploys and watches it, the apps as processes;
     * refuses `prod` and `pr-<n>`.
     */
    readonly dev: (stage: string) => Effect.Effect<void, StageKindError | ProgramError>
    /**
     * Repairs the preview stage of `stage`, a tree's, on floci, then deploys and watches it;
     * refuses `prod` and `pr-<n>`.
     */
    readonly preview: (stage: string) => Effect.Effect<void, StageKindError | ProgramError>
    /** Deploys `prod` or `pr-<n>` to AWS, `yes` approving its plan; refuses a tree's stage. */
    readonly deploy: (
      stage: string,
      options: { readonly yes: boolean },
    ) => Effect.Effect<void, StageKindError | ProgramError>
    /**
     * Destroys a tree's stage, its dev stack then the e2e run's database, then its preview's;
     * refuses `prod` and `pr-<n>`.
     */
    readonly reset: (stage: string) => Effect.Effect<void, StageKindError | ProgramError>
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

    const runAll = (commands: ReadonlyArray<AlchemyCommand>) =>
      Effect.forEach(commands, alchemy.run, { discard: true })

    const dev = Effect.fn('StageService.dev')(function* (stage: string) {
      yield* StagePolicy.ensureKind(stage, 'dev')
      yield* runAll(StageCommand.buildDev(stage))
    })

    const preview = Effect.fn('StageService.preview')(function* (stage: string) {
      yield* StagePolicy.ensureKind(stage, 'dev')
      yield* runAll(StageCommand.buildPreview(stage))
    })

    const deploy = Effect.fn('StageService.deploy')(function* (
      stage: string,
      { yes }: { readonly yes: boolean },
    ) {
      yield* StagePolicy.ensureKind(stage, 'deploy')
      yield* runAll(StageCommand.buildDeploy(stage, { yes }))
    })

    const reset = Effect.fn('StageService.reset')(function* (stage: string) {
      yield* StagePolicy.ensureKind(stage, 'dev')
      yield* runAll(StageCommand.buildReset(stage))
    })

    const testE2e = Effect.fn('StageService.testE2e')(function* (stage: string) {
      yield* runAll(StageCommand.buildRepairE2e(stage))
      yield* programs.run('bun', ['--bun', 'vitest', 'run', '--project', 'e2e'], {
        env: { STAGE: stage },
      })
    })

    return { resolve, dev, preview, deploy, reset, testE2e }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([AlchemyClient.layer, ProgramService.layer]),
  )
}
