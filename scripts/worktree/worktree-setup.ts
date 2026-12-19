import { Array as Arr } from 'effect'

/** What a new worktree's name gives it. */
export class WorktreeSetup {
  /** The ports between two trees' bases, room for every process a tree runs. */
  static readonly portStep = 10

  static readonly buildStage = (app: string, { name }: { readonly name: string }) =>
    `${app}_${name}`

  /** The branch it is renamed to, unless it keeps its own. */
  static readonly buildBranch = (name: string) => `wt/${name}`

  /**
   * Its port base: the first a step past the main tree's `mainPortBase`, which that tree's `.env`
   * holds, that none of the other trees' `taken` is.
   */
  static readonly buildPortBase = (
    taken: ReadonlyArray<number>,
    { mainPortBase }: { readonly mainPortBase: number },
  ) => {
    const findFree = (base: number): number =>
      Arr.contains(taken, base) ? findFree(base + WorktreeSetup.portStep) : base
    return findFree(mainPortBase + WorktreeSetup.portStep)
  }
}
