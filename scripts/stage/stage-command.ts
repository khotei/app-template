import { Effect } from 'effect'

import type { AppMode } from '@app-template/kernel/config'
import { ConfigFields } from '@app-template/packages/config'

import { StageStartEnv } from '#scripts/stage/stage.model'

/**
 * The apps' one stack, by the file that declares it, as Alchemy's CLI takes it: a tree's stage and
 * `prod` and `pr-<n>` run it alike, the apps as Lambdas.
 */
const appStack = ['-c', 'runtime/app.stack.ts'] as const

/** The e2e run's stack, on a tree's stage. */
const e2eStack = ['-c', 'runtime/app.e2e.stack.ts'] as const

/**
 * One command of Alchemy's CLI: its arguments but the stage, the stage it runs on, and the
 * variables it runs with over the script's own.
 */
export type AlchemyCommand = {
  readonly args: ReadonlyArray<string>
  readonly stage: string
  readonly env?: Readonly<Record<string, string>>
}

/**
 * The Alchemy commands a script runs, in order, each on its stage and on the stack of that stage's
 * kind.
 */
export class StageCommand {
  /**
   * `start-app`'s, a watched run of a tree's stage: the repair, then the dev run, which plans the
   * stack in `mode`, `APP_MODE`, deploys and watches. The repair, as a destroy, runs no stack's
   * program and so reads no mode: it recreates what the state holds from the props stored there.
   *
   * WORKAROUND(alchemy-run/alchemy#2822, alchemy-run/alchemy#4090): the repair recreates what a
   * floci restart lost, which `dev` does not; it goes at the release that carries both PRs, the
   * second fixing a repair that recreates from stale stored props (alchemy-run/alchemy#4080).
   */
  static readonly buildStart = (
    stage: string,
    mode: AppMode,
  ): Effect.Effect<ReadonlyArray<AlchemyCommand>> =>
    ConfigFields.encode(StageStartEnv)({ APP_MODE: mode }).pipe(
      Effect.map((env) => [
        { args: ['drift', '--repair', ...appStack], stage },
        { args: ['dev', ...appStack], env, stage },
      ]),
    )

  /** `deploy-app`'s, on `prod` or `pr-<n>`: `yes` approves its plan. */
  static readonly buildDeploy = (
    stage: string,
    { yes }: { readonly yes: boolean },
  ): ReadonlyArray<AlchemyCommand> => [
    { args: ['deploy', ...appStack, ...(yes ? ['--yes'] : [])], stage },
  ]

  /** `reset`'s: the tree's stage, its app stack then the e2e run's database. */
  static readonly buildReset = (stage: string): ReadonlyArray<AlchemyCommand> => [
    { args: ['destroy', ...appStack, '--yes'], stage },
    { args: ['destroy', ...e2eStack, '--yes'], stage },
  ]

  /**
   * `test-e2e`'s before its tests, which deploy the e2e stack themselves.
   *
   * WORKAROUND(alchemy-run/alchemy#2822, alchemy-run/alchemy#4090): the repair recreates what a
   * floci restart lost, which the tests' deploy does not; it goes at the release that carries both
   * PRs, the second fixing a repair that recreates from stale stored props
   * (alchemy-run/alchemy#4080).
   */
  static readonly buildRepairE2e = (stage: string): ReadonlyArray<AlchemyCommand> => [
    { args: ['drift', '--repair', ...e2eStack], stage },
  ]
}
