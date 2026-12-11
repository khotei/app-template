import { Flag } from 'effect/cli'

/** The `-s` flag naming the stage a command runs on, else the tree's `.env`'s. */
export const stage = Flag.String('stage').pipe(
  Flag.withAlias('s'),
  Flag.withDescription("The Alchemy stage. Default: STAGE in the tree's .env"),
  Flag.optional,
)
