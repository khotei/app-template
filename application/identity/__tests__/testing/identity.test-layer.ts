import { BunCrypto } from '@effect/platform-bun'
import { Layer } from 'effect'

import { UserRepository } from '@app-template/kernel/data'
import { Transaction } from '@app-template/packages/db'

import { IdentityService } from '#identity/services/identity.service'

/** `IdentityService` over `users`, a `Layer.mock` of the methods a case lets it call; one left out dies. */
export const layerIdentityTest = (users: Layer.PartialEffectful<UserRepository['Service']>) =>
  IdentityService.layerNoDeps.pipe(
    Layer.provide([Layer.mock(UserRepository, users), Transaction.layerTest, BunCrypto.layer]),
  )
