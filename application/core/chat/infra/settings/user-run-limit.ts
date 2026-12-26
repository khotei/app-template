import { Config, Context, Layer, type Option } from 'effect'

import { ConfigToggle } from '@app-template/packages/config'

import { RunLimit } from '#chat/domain/run-limit/run-limit.model'

/** How many Runs a user may have active at once: none bounds nothing. */
export class UserRunLimit extends Context.Service<UserRunLimit, Option.Option<RunLimit>>()(
  '@app-template/application/core/chat/infra/settings/UserRunLimit',
) {
  /**
   * The owner's two keys, `USER_ACTIVE_RUNS_LIMIT` required once
   * `USER_ACTIVE_RUNS_LIMIT_ENABLED` is `true`.
   */
  static readonly layerFromConfig = Layer.effect(
    this,
    ConfigToggle.build(
      'USER_ACTIVE_RUNS_LIMIT_ENABLED',
      Config.schema(RunLimit, 'USER_ACTIVE_RUNS_LIMIT'),
    ),
  )
}
