import { Flag } from 'effect/cli'

import { AlchemyStage } from '@app-template/kernel/config'

/** The `-s` flag naming the stage a command runs on, else the tree's `.env`'s. */
export const stage = Flag.String('stage').pipe(
  Flag.withAlias('s'),
  Flag.withDescription(`The Alchemy stage. Default: ${AlchemyStage.key.STAGE} in the tree's .env`),
  Flag.optional,
)
