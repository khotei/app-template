import { Array as Arr, pipe, String as Str } from 'effect'

/** The main tree's secret a worktree's `.env` copies, by its whole line. */
const isSecret = Str.startsWith('ANTHROPIC_API_KEY=')

/** What a new worktree's name gives it. */
export class WorktreeSetup {
  static readonly buildStage = (app: string, name: string) => `${app}_${name}`

  /** The branch it is renamed to, unless it keeps its own. */
  static readonly buildBranch = (name: string) => `wt/${name}`

  /** Its `.env`: the main tree's secret, from `mainDotEnv`, then its `stage`. */
  static readonly buildDotEnv = (mainDotEnv: string, stage: string) =>
    pipe(
      mainDotEnv,
      Str.split('\n'),
      Arr.filter(isSecret),
      Arr.append(`STAGE="${stage}"`),
      Arr.join('\n'),
      Str.concat('\n'),
    )
}
