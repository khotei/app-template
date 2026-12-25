import { Data } from 'effect'
import { CliError } from 'effect/cli'

import { appEnvFilePath } from '@app-template/kernel/config'

/** The env file the stack writes for a tree's processes. */
export class ScriptsAppEnv {
  /** Its path from the root, where `make` runs the scripts. */
  static readonly path = appEnvFilePath
}

export class AppEnvMissingError extends Data.TaggedError('AppEnvMissingError') {
  override get [CliError.userMessage]() {
    return `No ${ScriptsAppEnv.path}, which make app-start writes in MODE=dev and MODE=local: run it first.`
  }
}
