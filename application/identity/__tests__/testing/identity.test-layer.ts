import { BunCrypto } from '@effect/platform-bun'
import { Layer } from 'effect'

import { UserService } from '@app-template/application/user'

import { IdentityService } from '#identity/services/identity.service'

/** `IdentityService` over `users`, a `Layer.mock` of the methods a case lets it call; one left out dies. */
export const layerIdentityTest = (users: Layer.PartialEffectful<UserService['Service']>) =>
  IdentityService.layerNoDeps.pipe(Layer.provide([Layer.mock(UserService, users), BunCrypto.layer]))
