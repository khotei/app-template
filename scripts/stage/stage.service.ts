import {
  type Config,
  ConfigProvider,
  Context,
  Effect,
  FileSystem,
  Layer,
  Option,
  type PlatformError,
  String as Str,
} from 'effect'

import { AlchemyStage, appEnvFilePath, type AppMode } from '@app-template/kernel/config'
import { ConfigFields } from '@app-template/packages/config'

import { type ProgramError, ProgramService } from '#scripts/scripts-program.service'
import { AlchemyClient } from '#scripts/stage/alchemy.client'
import { type AlchemyCommand, StageCommand } from '#scripts/stage/stage-command'
import { StagePolicy } from '#scripts/stage/stage-policy'
import { StageE2eEnv, type StageKindError, StageMissingError } from '#scripts/stage/stage.model'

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
    ) => Effect.Effect<string, Config.ConfigError | PlatformError.PlatformError | StageMissingError>
    /**
     * Repairs a tree's stage on floci, then deploys and watches it, the apps run as `mode` says;
     * in `stack` it first removes the tree's env file. Refuses `prod` and `pr-<n>`.
     */
    readonly start: (
      stage: string,
      mode: AppMode,
    ) => Effect.Effect<void, ProgramError | StageKindError>
    /** Deploys `prod` or `pr-<n>` to AWS, `yes` approving its plan; refuses a tree's stage. */
    readonly deploy: (
      stage: string,
      options: { readonly yes: boolean },
    ) => Effect.Effect<void, ProgramError | StageKindError>
    /**
     * Destroys a tree's stage, its app stack then the e2e run's database, then removes the tree's
     * env file; refuses `prod` and `pr-<n>`.
     */
    readonly reset: (stage: string) => Effect.Effect<void, ProgramError | StageKindError>
    /**
     * Repairs a tree's stage's e2e stack, then runs the e2e tests on it, which deploy the stack
     * themselves (their `globalSetup`), reading the stage from `STAGE`; refuses `prod` and
     * `pr-<n>`. With `changed`, a git ref, only the tests that import, directly or not, a file
     * changed from it run, and the stack is repaired only for them; what else runs every test is
     * `forceRerunTriggers` in `vitest.config.ts`.
     */
    readonly testE2e: (
      stage: string,
      options: { readonly changed: Option.Option<string> },
    ) => Effect.Effect<void, ProgramError | StageKindError>
  }
>()('@app-template/scripts/stage/StageService', {
  make: Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const alchemy = yield* AlchemyClient
    const programs = yield* ProgramService

    const readTreeStage = fs.readFileString('.env').pipe(
      Effect.map((dotEnv) => ConfigProvider.fromDotEnvContents(dotEnv)),
      Effect.flatMap((provider) => AlchemyStage.config.STAGE.parse(provider)),
      Effect.flatMap((stage) => Effect.fromOption(stage, () => new StageMissingError())),
      Effect.catchReason('PlatformError', 'NotFound', () => Effect.fail(new StageMissingError())),
    )

    const resolve = Effect.fn('StageService.resolve')((flag: Option.Option<string>) =>
      Option.match(flag, { onNone: () => readTreeStage, onSome: (stage) => Effect.succeed(stage) }),
    )

    const runAll = (commands: ReadonlyArray<AlchemyCommand>) =>
      Effect.forEach(commands, (command) => alchemy.run(command), { concurrency: 1, discard: true })

    /**
     * The stack's `AppEnvResource.File` removes the env file on a destroy and on a switch to the
     * Lambdas; the scripts remove it too, on a reset and before a `stack` start, for a file the
     * stage's state does not hold: one the stack's earlier `Command.Exec` wrote, whose delete left
     * it. Both removals go once no tree's state holds that row.
     */
    const removeAppEnv = fs
      .remove(appEnvFilePath)
      .pipe(Effect.catchReason('PlatformError', 'NotFound', () => Effect.void))

    const start = Effect.fn('StageService.start')(function* (stage: string, mode: AppMode) {
      yield* StagePolicy.ensureKind(stage, 'dev')
      yield* { dev: Effect.void, local: Effect.void, stack: removeAppEnv }[mode]
      const commands = yield* StageCommand.buildStart(stage, mode)
      yield* runAll(commands)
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
      yield* removeAppEnv
    })

    const hasTestsReached = (changed: Option.Option<string>) =>
      Option.match(changed, {
        onNone: () => Effect.succeed(true),
        onSome: (ref) =>
          programs
            .read('bun', [
              ...['--bun', 'vitest', 'list', '--filesOnly', '--project', 'e2e'],
              `--changed=${ref}`,
            ])
            .pipe(Effect.map(Str.isNonEmpty)),
      })

    const testE2e = Effect.fn('StageService.testE2e')(function* (
      stage: string,
      { changed }: { readonly changed: Option.Option<string> },
    ) {
      yield* StagePolicy.ensureKind(stage, 'dev')
      const isStackUsed = yield* hasTestsReached(changed)
      if (isStackUsed) yield* runAll(StageCommand.buildRepairE2e(stage))
      const env = yield* ConfigFields.encode(StageE2eEnv)({ STAGE: Option.some(stage) })
      const selection = Option.match(changed, {
        onNone: () => [],
        onSome: (ref) => [`--changed=${ref}`],
      })
      // With no test reached Vitest deploys nothing, says so and exits with 0.
      yield* programs.run('bun', ['--bun', 'vitest', 'run', '--project', 'e2e', ...selection], {
        env,
      })
    })

    return { deploy, reset, resolve, start, testE2e }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([AlchemyClient.layer, ProgramService.layer]),
  )
}
