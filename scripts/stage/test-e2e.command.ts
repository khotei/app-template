import { Effect } from 'effect'
import { Command, Flag } from 'effect/cli'

import { stage } from '#scripts/stage/stage'
import { StageService } from '#scripts/stage/stage.service'

const changed = Flag.String('changed').pipe(
  Flag.withDescription(
    'A git ref: run only the tests the changes from it reach. Default: every e2e test',
  ),
  Flag.optional,
)

export const testE2e = Command.make('test-e2e', { changed, stage }, (flags) =>
  Effect.gen(function* () {
    const stages = yield* StageService

    const name = yield* stages.resolve(flags.stage)
    yield* stages.testE2e(name, { changed: flags.changed })
  }),
).pipe(
  Command.withDescription(
    "Repair a tree's stage's e2e stack, then run the e2e tests on it; prod and pr-<n> refused",
  ),
)
