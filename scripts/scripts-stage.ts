import { ConfigProvider, Data, Effect, Option, Schema } from 'effect'
import { CliError, Flag } from 'effect/cli'

import { treeStage } from '@app-template/kernel/config'

/** A stage's name as Alchemy's CLI takes it: its own pattern, which it does not export. */
export const StageName = Schema.String.check(Schema.isPattern(/^[a-z0-9]+([-_a-z0-9]+)*$/i)).pipe(
  Schema.brand('StageName'),
)
export type StageName = typeof StageName.Type

export class StageMissingError extends Data.TaggedError('StageMissingError') {
  override get [CliError.userMessage]() {
    return 'No stage: pass -s <stage>, or write STAGE="<app name>_<tree name>" into the tree\'s .env (make setup and make worktree write it).'
  }
}

export class StageInvalidError extends Data.TaggedError('StageInvalidError')<{
  readonly stage: string
}> {
  override get [CliError.userMessage]() {
    return `Invalid stage '${this.stage}': Alchemy takes letters, digits, - and _, starting with a letter or a digit.`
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

/** The stage a script runs on: the flag's, else the tree's `.env`'s, as Alchemy checks a name. */
export const resolveStage = Effect.fn('resolveStage')(function* (flag: Option.Option<string>) {
  const stage = Option.isSome(flag) ? flag.value : yield* readTreeStage
  if (!Schema.is(StageName)(stage)) return yield* new StageInvalidError({ stage })
  return stage
})
