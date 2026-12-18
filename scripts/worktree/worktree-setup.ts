import { Array as Arr, Option, type Redacted } from 'effect'

import type { TreeDotEnv } from '#scripts/worktree/worktree.model'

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

  /** Its `.env`: its `stage` and `portBase`, and the main tree's `key`, where it has one. */
  static readonly buildDotEnv = ({
    stage,
    portBase,
    key,
  }: {
    readonly stage: string
    readonly portBase: number
    readonly key: Option.Option<Redacted.Redacted<string>>
  }): typeof TreeDotEnv.Type => ({
    STAGE: Option.some(stage),
    PORT_BASE: portBase,
    ANTHROPIC_API_KEY: key,
  })
}
