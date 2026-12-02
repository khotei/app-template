import { Data } from 'effect'
import { CliError } from 'effect/cli'

export class StageMissingError extends Data.TaggedError('StageMissingError') {
  override get [CliError.userMessage]() {
    return 'No stage: pass -s <stage>, or write STAGE="<app name>_<tree name>" into the tree\'s .env (make setup and make worktree write it).'
  }
}
