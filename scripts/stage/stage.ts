import { ConfigProvider, Data, Effect, Option } from 'effect'
import { CliError, Flag } from 'effect/cli'

import { treeStage } from '@app-template/kernel/config'

export class StageMissingError extends Data.TaggedError('StageMissingError') {
  override get [CliError.userMessage]() {
    return 'No stage: pass -s <stage>, or write STAGE="<app name>_<tree name>" into the tree\'s .env (make setup and make worktree write it).'
  }
}

/** The `STAGE` of the tree's `.env`, read at the root, where `make` runs the scripts. */
const readTreeStage = Effect.gen(function* () {
  const dotEnv = yield* ConfigProvider.fromDotEnv()
  const stage = yield* treeStage.parse(dotEnv)
  return yield* Effect.fromOption(stage, () => new StageMissingError())
}).pipe(Effect.catchReason('PlatformError', 'NotFound', () => Effect.fail(new StageMissingError())))

/** The `-s` flag naming the stage a command runs on, else the tree's `.env`'s. */
export const stage = Flag.String('stage').pipe(
  Flag.withAlias('s'),
  Flag.withDescription("The Alchemy stage. Default: STAGE in the tree's .env"),
  Flag.optional,
)

/** The stage a script runs on: the flag's, else the tree's `.env`'s; Alchemy checks its name. */
export const resolveStage = Effect.fn('resolveStage')(function* (flag: Option.Option<string>) {
  return Option.isSome(flag) ? flag.value : yield* readTreeStage
})
