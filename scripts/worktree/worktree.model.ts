import { Data, Schema, Struct } from 'effect'
import { CliError } from 'effect/cli'

import { AlchemyStage, AppEnv } from '@app-template/kernel/config'

/** A stage's name as Alchemy's CLI takes it: its own pattern, which it does not export. */
export const StageName = Schema.String.check(Schema.isPattern(/^[a-z0-9]+([-_a-z0-9]+)*$/i))

/** A worktree's `.env`: its stage, its port base, and the main tree's key, where it has one. */
export const TreeDotEnv = Schema.Struct({
  ...Struct.pick(AlchemyStage.schema.fields, ['STAGE', 'PORT_BASE']),
  ANTHROPIC_API_KEY: Schema.OptionFromUndefinedOr(AppEnv.schema.fields.ANTHROPIC_API_KEY),
})

export class StageInvalidError extends Data.TaggedError('StageInvalidError')<{
  readonly stage: string
}> {
  override get [CliError.userMessage]() {
    return `Invalid stage '${this.stage}': Alchemy takes letters, digits, - and _, starting with a letter or a digit.`
  }
}

export class WorktreeEnvMissingError extends Data.TaggedError('WorktreeEnvMissingError')<{
  readonly main: string
}> {
  override get [CliError.userMessage]() {
    return `${this.main} has no .env with a ${AlchemyStage.key.PORT_BASE}, which a worktree's ports start past: run make setup there first.`
  }
}

export class WorktreeEnvInvalidError extends Data.TaggedError('WorktreeEnvInvalidError')<{
  readonly path: string
}> {
  override get [CliError.userMessage]() {
    return `${this.path} holds a ${AlchemyStage.key.PORT_BASE} that is no port, so the tree's ports are unknown: set it to the port its make app-start starts from.`
  }
}

export class WorktreeNameTakenError extends Data.TaggedError('WorktreeNameTakenError')<{
  readonly path: string
}> {
  override get [CliError.userMessage]() {
    return `${this.path} exists and is not a link: move it away, or pick another name.`
  }
}

export class WorktreeMainError extends Data.TaggedError('WorktreeMainError')<{
  readonly dir: string
}> {
  override get [CliError.userMessage]() {
    return `${this.dir} is the main tree, not a linked worktree: git worktree list names those.`
  }
}

export class WorktreeCurrentError extends Data.TaggedError('WorktreeCurrentError')<{
  readonly dir: string
}> {
  override get [CliError.userMessage]() {
    return `${this.dir} is the tree this command runs in, which its removal would take from under it: run it from another tree.`
  }
}

export class WorktreeNestedError extends Data.TaggedError('WorktreeNestedError')<{
  readonly dir: string
  readonly worktree: string
}> {
  override get [CliError.userMessage]() {
    return `${this.dir} holds the worktree ${this.worktree}, which its removal would take with it: remove that one first.`
  }
}

export class WorktreeDirtyError extends Data.TaggedError('WorktreeDirtyError')<{
  readonly dir: string
}> {
  override get [CliError.userMessage]() {
    return `${this.dir} has uncommitted work, which git worktree remove keeps: commit or drop it first.`
  }
}

export class FlociImageMismatchError extends Data.TaggedError('FlociImageMismatchError')<{
  readonly dir: string
  readonly image: string
  readonly running: string
}> {
  override get [CliError.userMessage]() {
    return `${this.dir} runs floci on ${this.image}, alchemy-floci on ${this.running}: its reset would recreate alchemy-floci and empty every tree's stage.`
  }
}

/** A linked worktree: its folder `tree`, on the branch `branch`. */
export class Worktree extends Schema.Class<Worktree>('Worktree')({
  tree: Schema.String,
  branch: Schema.String,
}) {}
