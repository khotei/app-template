import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

/** A stage's stacks, each by the file that declares it, as Alchemy's CLI takes it. */
const stacks = {
  app: ['-c', 'runtime/app.stack.ts'],
  e2e: ['-c', 'runtime/e2e.stack.ts'],
} as const

/**
 * The Alchemy commands each kind of stage runs, in order; `--yes` reaches the deploy alone.
 * The repair first recreates what a floci restart lost, until a release carries Alchemy's PR 2822.
 */
const runByKind = {
  deploy: ({ yes }) => [['deploy', ...stacks.app, ...(yes ? ['--yes'] : [])]],
  dev: () => [
    ['drift', '--repair', ...stacks.app],
    ['dev', ...stacks.app],
  ],
} as const satisfies Record<
  StageKind,
  (options: { readonly yes: boolean }) => ReadonlyArray<ReadonlyArray<string>>
>

/** The Alchemy commands a script runs on a stage, in order, each its arguments but the stage. */
export class StageCommand {
  /** `run`'s, by the stage's kind, `yes` approving a deploy's plan. */
  static readonly buildRun = (stage: string, options: { readonly yes: boolean }) =>
    runByKind[AlchemyStage.buildKind(stage)](options)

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
