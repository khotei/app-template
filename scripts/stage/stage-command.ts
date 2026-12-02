/** A stage's stacks, each by the file that declares it, as Alchemy's CLI takes it. */
const stacks = {
  app: ['-c', 'runtime/app.stack.ts'],
  e2e: ['-c', 'runtime/e2e.stack.ts'],
} as const

/** The Alchemy commands a script runs on a stage, in order, each its arguments but the stage. */
export class StageCommand {
  /**
   * `dev`'s, on a tree's stage: the repair first recreates what a floci restart lost, until a
   * release carries Alchemy's PR 2822; then the dev run, which deploys and watches.
   */
  static readonly dev = [
    ['drift', '--repair', ...stacks.app],
    ['dev', ...stacks.app],
  ] as const

  /** `deploy`'s, on `prod` or `pr-<n>`: `yes` approves its plan. */
  static readonly buildDeploy = ({ yes }: { readonly yes: boolean }) => [
    ['deploy', ...stacks.app, ...(yes ? ['--yes'] : [])],
  ]

  /** `reset`'s: the stage's dev stack, then the e2e run's database. */
  static readonly reset = [
    ['destroy', ...stacks.app, '--yes'],
    ['destroy', ...stacks.e2e, '--yes'],
  ] as const

  /**
   * `test-e2e`'s before its tests, which deploy the e2e stack themselves: the repair recreates
   * what a floci restart lost, until a release carries Alchemy's PR 2822.
   */
  static readonly repairE2e = ['drift', '--repair', ...stacks.e2e] as const
}
