import { Effect, Layer } from 'effect'

import { IdentityFacade } from '@app-template/application/identity'

import { Identity, IdentityMiddleware } from '#api/identity/identity.middleware'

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
