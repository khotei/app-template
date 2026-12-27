import { Effect, Layer } from 'effect'

import { IdentityAuthenticator } from '@app-template/application/identity'
import { Identity, IdentityMiddleware } from '@app-template/application/public/rest-api'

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
