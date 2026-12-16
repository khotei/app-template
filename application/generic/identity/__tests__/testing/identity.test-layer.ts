import { BunCrypto } from '@effect/platform-bun'
import { Layer } from 'effect'

import { UserStore } from '@app-template/application/user'

import { IdentityAuthenticator } from '#identity/services/facade/identity-authenticator.service'

/** `IdentityAuthenticator` over `users`, a `Layer.mock` of the methods a case lets it call; one left out dies. */
export const layerIdentityTest = (users: Layer.PartialEffectful<UserStore['Service']>) =>
  IdentityAuthenticator.layerNoDeps.pipe(
    Layer.provide([Layer.mock(UserStore, users), BunCrypto.layer]),
  )
