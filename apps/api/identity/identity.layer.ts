import { Effect, Layer } from 'effect'

import { Identity, IdentityMiddleware } from '@app-template/application/http-api'
import { IdentityService } from '@app-template/application/identity'
import { UserService } from '@app-template/application/user'

export const IdentityMiddlewareLayer = Layer.effect(
  IdentityMiddleware,
  Effect.gen(function* () {
    const identityService = yield* IdentityService
    return IdentityMiddleware.of({
      cookie: (httpEffect, { credential }) =>
        Effect.provideServiceEffect(httpEffect, Identity, identityService.authenticate(credential)),
    })
  }),
).pipe(Layer.provide(IdentityService.layerNoDeps), Layer.provide(UserService.layerNoDeps))
