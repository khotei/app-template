import { Effect, Layer } from 'effect'

import { Identity, IdentityMiddleware } from '@app-template/application/http-api'
import { IdentityFacade } from '@app-template/application/identity'

export const IdentityMiddlewareLayer = Layer.effect(
  IdentityMiddleware,
  Effect.gen(function* () {
    const identityFacade = yield* IdentityFacade
    return IdentityMiddleware.of({
      cookie: (httpEffect, { credential }) =>
        Effect.provideServiceEffect(httpEffect, Identity, identityFacade.authenticate(credential)),
    })
  }),
)
