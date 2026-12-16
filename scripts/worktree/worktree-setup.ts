import { Array as Arr, pipe, Record as Rec, String as Str } from 'effect'

import type { AlchemyStageKey } from '@app-template/kernel/config'

/** The main tree's secret a worktree's `.env` copies, by its whole line. */
const isSecret = Str.startsWith('ANTHROPIC_API_KEY=')

/** What a new worktree's name gives it. */
export class WorktreeSetup {
  /** The main tree's port base, which `make setup` writes; each worktree's is a step past another. */
  static readonly mainPortBase = 3000

  /** The ports between two trees' bases, room for every process a tree runs. */
  static readonly portStep = 10

  static readonly buildStage = (app: string, name: string) => `${app}_${name}`

  /** The branch it is renamed to, unless it keeps its own. */
  static readonly buildBranch = (name: string) => `wt/${name}`

  /** Its port base: the first past the main tree's that none of the other trees' `taken` is. */
  static readonly buildPortBase = (taken: ReadonlyArray<number>) => {
    const findFree = (base: number): number =>
      Arr.contains(taken, base) ? findFree(base + WorktreeSetup.portStep) : base
    return findFree(WorktreeSetup.mainPortBase + WorktreeSetup.portStep)
  }

  /** Its `.env`: the main tree's secret, from `mainDotEnv`, then its `stage` and `portBase`. */
  static readonly buildDotEnv = (
    mainDotEnv: string,
    { stage, portBase }: { readonly stage: string; readonly portBase: number },
  ) =>
    pipe(
      mainDotEnv,
      Str.split('\n'),
      Arr.filter((line) => isSecret(line)),
      Arr.appendAll(
        Rec.collect(
          { STAGE: `"${stage}"`, PORT_BASE: `${portBase}` } satisfies Partial<
            Record<AlchemyStageKey, string>
          >,
          (key, value) => `${key}=${value}`,
        ),
      ),
      Arr.join('\n'),
      Str.concat('\n'),
    )
}
