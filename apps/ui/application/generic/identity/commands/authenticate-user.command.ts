import { Effect } from 'effect'
import { Command } from 'effect/ui'

import { ApiClient } from '@app-template/ui-kernel/api'

/**
 * Has the api register or recognise the user, as its client does before any guarded call, and
 * authenticate them. It answers nothing: a failure is logged.
 */
export class AuthenticateUser extends Command.Service<AuthenticateUser>()(
  '@app-template/apps/ui/application/generic/identity/commands/AuthenticateUser',
) {
  static readonly layer = AuthenticateUser.toLayer(
    Effect.gen(function* () {
      const api = yield* ApiClient

      return () =>
        api.identity.get().pipe(Effect.ignore({ log: 'Warn', message: 'user not authenticated' }))
    }),
  )
}
