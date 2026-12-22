import { Config, Context, Layer, Option, Schema } from 'effect'

import { RunLimit } from '#chat/domain/run-limit/run-limit.model'

/**
 * The owner's two keys, one of two shapes: off (`false` or unset, the count never read) or on
 * (`true`), whose count is then required, so a toggle on without it fails at start.
 */
const UserRunLimitEnv = Schema.Union([
  Schema.Struct({ USER_ACTIVE_RUNS_LIMIT_ENABLED: Schema.optional(Schema.Literal(false)) }),
  Schema.Struct({
    USER_ACTIVE_RUNS_LIMIT: RunLimit,
    USER_ACTIVE_RUNS_LIMIT_ENABLED: Schema.Literal(true),
  }),
])

/** How many Runs a user may have active at once: none bounds nothing. */
export class UserRunLimit extends Context.Service<UserRunLimit, Option.Option<RunLimit>>()(
  '@app-template/application/core/chat/services/facade/chat-messager/UserRunLimit',
) {
  /** None unless `USER_ACTIVE_RUNS_LIMIT_ENABLED` is `true`, then `USER_ACTIVE_RUNS_LIMIT`. */
  static readonly layerFromConfig = Layer.effect(
    this,
    Config.schema(UserRunLimitEnv).pipe(
      Config.map((env) =>
        'USER_ACTIVE_RUNS_LIMIT' in env ? Option.some(env.USER_ACTIVE_RUNS_LIMIT) : Option.none(),
      ),
    ),
  )
}
