import { Layer } from 'effect'

import { DbTransaction } from '@app-template/packages/db'

import { UserRepository } from '#user/data/user.repository'
import { UserStore } from '#user/services/facade/user-store.service'

/** `UserStore` over `users`, a `Layer.mock` of the methods a case lets it call; one left out dies. */
export const layerUserTest = (users: Layer.PartialEffectful<UserRepository['Service']>) =>
  UserStore.layerNoDeps.pipe(
    Layer.provide([Layer.mock(UserRepository, users), DbTransaction.layerTest]),
  )
