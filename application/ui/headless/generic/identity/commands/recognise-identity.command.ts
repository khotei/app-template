import { Effect, Schema } from 'effect'
import { Command } from 'effect/ui'

import { ApiClient, ApiError, IdentityUnknownError } from '@app-template/ui-kernel/api-client'

/**
 * Has the api register the user or recognise them by their cookie, then reads the identity back,
 * which fails with `IdentityUnknownError` where the browser kept no cookie.
 */
export class RecogniseIdentity extends Command.Service<RecogniseIdentity>()(
  '@app-template/application/ui/headless/generic/identity/commands/RecogniseIdentity',
  { error: Schema.Union([ApiError, IdentityUnknownError]), success: Schema.Void },
) {
  static readonly layer = RecogniseIdentity.toLayer(
    Effect.gen(function* () {
      const { identity } = yield* ApiClient

      return Effect.fnUntraced(function* () {
        yield* identity.recognise()
        yield* identity.get()
      })
    }),
  )
}
