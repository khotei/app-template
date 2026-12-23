import { Config, Context, Effect, Layer, Match, Option, Schema } from 'effect'

import { RunLimit } from '#chat/domain/run-limit/run-limit.model'

/**
 * The owner's two keys, one of two shapes: off (`false` or unset, the count never read) or on
 * (`true`), whose count is then required, so a toggle on without it fails at start.
 */
const UserRunLimitEnv = Schema.Union([
  Schema.Struct({
    USER_ACTIVE_RUNS_LIMIT_ENABLED: Schema.Literal(false).pipe(
      Schema.withDecodingDefault(Effect.succeed(false)),
    ),
  }),
  Schema.Struct({
    USER_ACTIVE_RUNS_LIMIT: RunLimit,
    USER_ACTIVE_RUNS_LIMIT_ENABLED: Schema.Literal(true),
  }),
])

/** How many Runs a user may have active at once: none bounds nothing. */
export class UserRunLimit extends Context.Service<UserRunLimit, Option.Option<RunLimit>>()(
  '@app-template/application/core/chat/infra/settings/UserRunLimit',
) {
  /** None unless `USER_ACTIVE_RUNS_LIMIT_ENABLED` is `true`, then `USER_ACTIVE_RUNS_LIMIT`. */
  static readonly layerFromConfig = Layer.effect(
    this,
    Config.schema(UserRunLimitEnv).pipe(
      Config.map((env) =>
        Match.value(env).pipe(
          Match.when({ USER_ACTIVE_RUNS_LIMIT_ENABLED: false }, () => Option.none()),
          Match.when({ USER_ACTIVE_RUNS_LIMIT_ENABLED: true }, (on) =>
            Option.some(on.USER_ACTIVE_RUNS_LIMIT),
          ),
          Match.exhaustive,
        ),
      ),
    ),
  )
}
