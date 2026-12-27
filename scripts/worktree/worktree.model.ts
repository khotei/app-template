import { Data, Option, Schema, Struct } from 'effect'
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

export class WorktreeNotFoundError extends Data.TaggedError('WorktreeNotFoundError')<{
  readonly dir: string
}> {
  override get [CliError.userMessage]() {
    return `${this.dir} is no folder git lists as a linked worktree: check git worktree list; git worktree prune drops an entry whose folder is gone, git worktree repair <path> finds one moved by hand, each worktree it holds by a path of its own.`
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

export class WorktreeLockedError extends Data.TaggedError('WorktreeLockedError')<{
  readonly dir: string
  readonly reason: Option.Option<string>
}> {
  override get [CliError.userMessage]() {
    const reason = Option.match(this.reason, { onNone: () => '', onSome: (text) => ` (${text})` })
    return `${this.dir} is locked${reason}, which git worktree remove keeps: git worktree unlock ${this.dir} first.`
  }
}

export class WorktreeDirtyError extends Data.TaggedError('WorktreeDirtyError')<{
  readonly dir: string
}> {
  override get [CliError.userMessage]() {
    return `${this.dir} has uncommitted work, which git worktree remove keeps: commit or drop it first.`
  }
}

/**
 * A linked worktree as git lists it: its folder `tree`, at the commit `head`, on its `branch`, none
 * on a detached HEAD, under its `lock`, whose reason git takes as optional.
 */
export class Worktree extends Schema.Class<Worktree, { readonly brand: unique symbol }>('Worktree')(
  {
    branch: Schema.Option(Schema.String),
    head: Schema.String,
    lock: Schema.Option(Schema.Struct({ reason: Schema.Option(Schema.String) })),
    tree: Schema.String,
  },
) {}

/** A tree's git dir, and the one its repository's trees share. */
export interface WorktreeGitDirs {
  readonly gitDir: string
  readonly commonDir: string
}
