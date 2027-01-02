import { Effect, Schema } from 'effect'
import { Query } from 'effect/ui'

import { ApiClient, ApiError, IdentityUnknownError } from '#api-client'

/**
 * Has the api register the user or recognise them by their cookie, then reads the identity back,
 * which fails with `IdentityUnknownError` where the browser kept no cookie.
 *
 * A query, though it writes, so that whoever reads it waits for the one recognition. While something
 * reads it, it never asks again by itself, after a failure neither.
 */
export class RecogniseIdentity extends Query.Service<RecogniseIdentity>()(
  '@app-template/application/ui/modules/generic/identity/queries/RecogniseIdentity',
  {
    error: Schema.Union([ApiError, IdentityUnknownError]),
    refetchOnConnectivity: false,
    refetchOnVisibility: false,
    // A server that renders the page has no user, and would register a guest at each render.
    server: false,
    staleTime: '5 minutes',
    success: Schema.Void,
  },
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
