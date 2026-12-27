import { Data } from 'effect'
import { CliError } from 'effect/cli'

import { appEnvFilePath } from '@app-template/kernel/config'

export class AppEnvMissingError extends Data.TaggedError('AppEnvMissingError') {
  override get [CliError.userMessage]() {
    return `No ${appEnvFilePath}, which make app-start writes in MODE=dev and MODE=local: run it first.`
  }
}
