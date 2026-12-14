import { Layer } from 'effect'

import { UserRepository } from '@app-template/kernel/data'
import { Transaction } from '@app-template/packages/db'

import { UserService } from '#user/services/user.service'

/** `UserService` over `users`, a `Layer.mock` of the methods a case lets it call; one left out dies. */
export const layerUserTest = (users: Layer.PartialEffectful<UserRepository['Service']>) =>
  UserService.layerNoDeps.pipe(
    Layer.provide([Layer.mock(UserRepository, users), Transaction.layerTest]),
  )
