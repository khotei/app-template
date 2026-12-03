import { AlchemyStage, type AppCompute } from '@app-template/kernel/config'

/** A stage's stacks, each by the file that declares it, as Alchemy's CLI takes it. */
const stacks = {
  app: ['-c', 'runtime/app.stack.ts'],
  e2e: ['-c', 'runtime/e2e.stack.ts'],
} as const

/**
 * One command of Alchemy's CLI: its arguments but the stage, the stage it runs on, and the
 * variables it gets over the script's own.
 */
export type AlchemyCommand = {
  readonly args: ReadonlyArray<string>
  readonly stage: string
  readonly env?: Record<string, string>
}

/** The variable that tells the app stack where to run the apps, which every run of its program names. */
const buildComputeEnv = (compute: AppCompute) => ({ APP_COMPUTE: compute })

/**
 * A watched run of the app stack on `stage`, the apps run where `compute` says: the repair first
 * recreates what a floci restart lost, until a release carries Alchemy's PR 2822; then the dev
 * run, which deploys and watches.
 */
const buildWatch = (stage: string, compute: AppCompute): ReadonlyArray<AlchemyCommand> => {
  const env = buildComputeEnv(compute)
  return [
    { args: ['drift', '--repair', ...stacks.app], stage, env },
    { args: ['dev', ...stacks.app], stage, env },
  ]
}

/** The Alchemy commands a script runs, in order, each on its stage. */
export class StageCommand {
  /** `dev`'s: a watched run of a tree's stage, the stack running the apps as processes. */
  static readonly buildDev = (stage: string) => buildWatch(stage, 'host')

  /** `preview`'s: a watched run of the tree's preview stage, the apps as Lambdas, as deployed. */
  static readonly buildPreview = (stage: string) =>
    buildWatch(AlchemyStage.buildPreview(stage), 'cloud')

  /** `deploy`'s, on `prod` or `pr-<n>`, the apps as Lambdas: `yes` approves its plan. */
  static readonly buildDeploy = (
    stage: string,
    { yes }: { readonly yes: boolean },
  ): ReadonlyArray<AlchemyCommand> => [
    {
      args: ['deploy', ...stacks.app, ...(yes ? ['--yes'] : [])],
      stage,
      env: buildComputeEnv('cloud'),
    },
  ]

  /**
   * `reset`'s: the tree's stage, its dev stack then the e2e run's database, then its preview's. A
   * destroy runs no stack program, so it names no compute.
   */
  static readonly buildReset = (stage: string): ReadonlyArray<AlchemyCommand> => [
    { args: ['destroy', ...stacks.app, '--yes'], stage },
    { args: ['destroy', ...stacks.e2e, '--yes'], stage },
    { args: ['destroy', ...stacks.app, '--yes'], stage: AlchemyStage.buildPreview(stage) },
  ]

  /**
   * `test-e2e`'s before its tests, which deploy the e2e stack themselves: the repair recreates
   * what a floci restart lost, until a release carries Alchemy's PR 2822.
   */
  static readonly buildRepairE2e = (stage: string): ReadonlyArray<AlchemyCommand> => [
    { args: ['drift', '--repair', ...stacks.e2e], stage },
  ]
}
