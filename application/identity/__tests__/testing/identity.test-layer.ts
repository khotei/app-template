import { BunCrypto } from '@effect/platform-bun'
import { Layer } from 'effect'

import { UserService } from '@app-template/application/user'

import { IdentityFacade } from '#identity/services/identity.facade'

/** `IdentityFacade` over `users`, a `Layer.mock` of the methods a case lets it call; one left out dies. */
export const layerIdentityTest = (users: Layer.PartialEffectful<UserService['Service']>) =>
  IdentityFacade.layerNoDeps.pipe(Layer.provide([Layer.mock(UserService, users), BunCrypto.layer]))
