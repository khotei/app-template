import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

/**
 * The apps' stack by the kind of stage it runs on, each by the file that declares it, as Alchemy's
 * CLI takes it: a tree's stage runs the apps as processes, `prod` and `pr-<n>` as Lambdas.
 */
const appStackByKind = {
  dev: ['-c', 'runtime/app.dev.stack.ts'],
  deploy: ['-c', 'runtime/app.prod.stack.ts'],
} as const satisfies Record<StageKind, ReadonlyArray<string>>

/** The e2e run's stack, on a tree's stage. */
const e2eStack = ['-c', 'runtime/app.e2e.stack.ts'] as const

/** One command of Alchemy's CLI: its arguments but the stage, and the stage it runs on. */
export type AlchemyCommand = {
  readonly args: ReadonlyArray<string>
  readonly stage: string
}

/**
 * The Alchemy commands a script runs, in order, each on its stage and on the stack of that stage's
 * kind.
 */
export class StageCommand {
  /**
   * `dev`'s, a watched run of a tree's stage: the repair first recreates what a floci restart
   * lost, until a release carries Alchemy's PR 2822; then the dev run, which deploys and watches.
   */
  static readonly buildDev = (stage: string): ReadonlyArray<AlchemyCommand> => [
    { args: ['drift', '--repair', ...appStackByKind.dev], stage },
    { args: ['dev', ...appStackByKind.dev], stage },
  ]

  /** `deploy`'s, on `prod` or `pr-<n>`: `yes` approves its plan. */
  static readonly buildDeploy = (
    stage: string,
    { yes }: { readonly yes: boolean },
  ): ReadonlyArray<AlchemyCommand> => [
    { args: ['deploy', ...appStackByKind.deploy, ...(yes ? ['--yes'] : [])], stage },
  ]

  /** `reset`'s: the tree's stage, its dev stack then the e2e run's database, then its preview's. */
  static readonly buildReset = (stage: string): ReadonlyArray<AlchemyCommand> => [
    { args: ['destroy', ...appStackByKind.dev, '--yes'], stage },
    { args: ['destroy', ...e2eStack, '--yes'], stage },
    { args: ['destroy', ...appStackByKind.dev, '--yes'], stage: AlchemyStage.buildPreview(stage) },
  ]

  /**
   * `test-e2e`'s before its tests, which deploy the e2e stack themselves: the repair recreates
   * what a floci restart lost, until a release carries Alchemy's PR 2822.
   */
  static readonly buildRepairE2e = (stage: string): ReadonlyArray<AlchemyCommand> => [
    { args: ['drift', '--repair', ...e2eStack], stage },
  ]
}
