import { Boolean as Bool, Config, Context, Effect, Layer, Option, Schema } from 'effect'

import { RunLimit } from '#chat/domain/run-limit/run-limit.model'

const UserRunLimitEnabled = Schema.Boolean.pipe(Schema.withDecodingDefault(Effect.succeed(false)))

/** How many Runs a user may have active at once: none bounds nothing. */
export class UserRunLimit extends Context.Service<UserRunLimit, Option.Option<RunLimit>>()(
  '@app-template/application/core/chat/infra/settings/UserRunLimit',
) {
  /**
   * The owner's two keys: off while `USER_ACTIVE_RUNS_LIMIT_ENABLED` is `false` or unset, the count
   * never read; on while it is `true`, `USER_ACTIVE_RUNS_LIMIT` then required, so a toggle on
   * without it fails at start.
   */
  static readonly layerFromConfig = Layer.effect(
    this,
    Config.schema(UserRunLimitEnabled, 'USER_ACTIVE_RUNS_LIMIT_ENABLED').pipe(
      Config.flatMap((isEnabled) =>
        Bool.match(isEnabled, {
          onFalse: () => Config.succeed(Option.none<RunLimit>()),
          onTrue: () =>
            Config.schema(RunLimit, 'USER_ACTIVE_RUNS_LIMIT').pipe(
              Config.map((limit) => Option.some(limit)),
            ),
        }),
      ),
    ),
  )
}
