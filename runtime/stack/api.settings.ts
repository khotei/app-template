import { ConfigProvider } from 'effect'

import type { StageKind } from '@app-template/kernel/config'

/**
 * The settings the api reads, by their variables' names, for each kind of stage.
 */
export const apiSettingsByKind = {
  dev: { LOG_LEVEL: 'Info' },
  deploy: { LOG_LEVEL: 'Info' },
} as const satisfies Record<StageKind, Record<string, string>>

/**
 * A deploy's settings of the api, which the stack provides where it yields the api's Lambda. They
 * win over the CLI's own environment, whatever it holds.
 */
export const ApiSettings = ConfigProvider.layerAdd(
  ConfigProvider.fromUnknown(apiSettingsByKind.deploy),
  { asPrimary: true },
)
