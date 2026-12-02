import { AlchemyStage } from '@app-template/kernel/config'

/** A stage's stacks, each by the file that declares it, as Alchemy's CLI takes it. */
const stacks = {
  app: ['-c', 'runtime/app.stack.ts'],
  e2e: ['-c', 'runtime/e2e.stack.ts'],
} as const

/** One command of Alchemy's CLI: its arguments but the stage, and the stage it runs on. */
export type AlchemyCommand = { readonly args: ReadonlyArray<string>; readonly stage: string }

/** The Alchemy commands a script runs, in order, each on its stage. */
export class StageCommand {
  /**
   * `dev`'s, on a tree's stage: the repair first recreates what a floci restart lost, until a
   * release carries Alchemy's PR 2822; then the dev run, which deploys and watches.
   */
  static readonly buildDev = (stage: string): ReadonlyArray<AlchemyCommand> => [
    { args: ['drift', '--repair', ...stacks.app], stage },
    { args: ['dev', ...stacks.app], stage },
  ]

  /** `preview`'s: `dev`'s, on the tree's preview stage. */
  static readonly buildPreview = (stage: string) =>
    StageCommand.buildDev(AlchemyStage.buildPreview(stage))

  /** `deploy`'s, on `prod` or `pr-<n>`: `yes` approves its plan. */
  static readonly buildDeploy = (
    stage: string,
    { yes }: { readonly yes: boolean },
  ): ReadonlyArray<AlchemyCommand> => [
    { args: ['deploy', ...stacks.app, ...(yes ? ['--yes'] : [])], stage },
  ]

  /** `reset`'s: the tree's stage, its dev stack then the e2e run's database, then its preview's. */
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
