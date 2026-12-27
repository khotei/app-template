import { Array as Arr, Number as Num } from 'effect'

/** What a new worktree's name gives it. */
export class WorktreeSetup {
  /** The ports between two trees' bases, room for every process a tree runs. */
  static readonly portStep = 10

  static readonly buildStage = (app: string, { name }: { readonly name: string }): string =>
    `${app}_${name}`

  /** The branch it is renamed to, unless it keeps its own. */
  static readonly buildBranch = (name: string): string => `wt/${name}`

  /**
   * Its port base: the first, by steps past the main tree's `mainPortBase`, which that tree's
   * `.env` holds, that is free: at least a step away from each of the other trees' `taken`, so
   * that no two trees' ports overlap, wherever those bases sit.
   */
  static readonly buildPortBase = (
    taken: ReadonlyArray<number>,
    { mainPortBase }: { readonly mainPortBase: number },
  ): number => {
    const findFree = (base: number): number =>
      Arr.some(taken, (other) =>
        Num.between(other, {
          maximum: base + WorktreeSetup.portStep - 1,
          minimum: base - WorktreeSetup.portStep + 1,
        }),
      )
        ? findFree(base + WorktreeSetup.portStep)
        : base
    return findFree(mainPortBase + WorktreeSetup.portStep)
  }
}
