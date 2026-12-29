import { Effect, Layer } from 'effect'

import { Identity, IdentityMiddleware } from '@app-template/api/rest'
import { IdentityAuthenticator } from '@app-template/application/identity'

export const IdentityMiddlewareLayer = Layer.effect(
  IdentityMiddleware,
  Effect.gen(function* () {
    const authenticator = yield* IdentityAuthenticator
    return IdentityMiddleware.of({
      cookie: (httpEffect, { credential }) =>
        Effect.provideServiceEffect(httpEffect, Identity, authenticator.authenticate(credential)),
    })
  }),
)
