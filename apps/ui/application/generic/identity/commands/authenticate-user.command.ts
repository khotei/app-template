import { Effect, Schema } from 'effect'
import { Command } from 'effect/ui'

import { ApiClient, ApiError, IdentityUnknownError } from '@app-template/ui-kernel/api-client'

/**
 * Has the api register the user or recognise them by their cookie, then authenticates them, which
 * fails with `IdentityUnknownError` where the browser kept no cookie.
 */
export class AuthenticateUser extends Command.Service<AuthenticateUser>()(
  '@app-template/apps/ui/application/generic/identity/commands/AuthenticateUser',
  { error: Schema.Union([ApiError, IdentityUnknownError]), success: Schema.Void },
) {
  static readonly layer = AuthenticateUser.toLayer(
    Effect.gen(function* () {
      const { identity } = yield* ApiClient

      return Effect.fnUntraced(function* () {
        yield* identity.recognise({ headers: { 'x-requested-with': 'fetch' } })
        yield* identity.get()
      })
    }),
  )
}
