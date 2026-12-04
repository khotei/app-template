import { ConfigProvider } from 'effect'

import type { StageKind } from '@app-template/kernel/config'

/**
 * The settings the api reads, by their variables' names, for each kind of stage. A deploy serves
 * the api over HTTPS, so there it states `production`, under which the identity's cookie is
 * `Secure`; a tree's stage serves it over http on this machine and states `development`, the
 * setting's default too, as its process would else take the `production` Alchemy's CLI sets on
 * itself.
 */
export const apiSettingsByKind = {
  dev: { NODE_ENV: 'development', LOG_LEVEL: 'Info' },
  deploy: { NODE_ENV: 'production', LOG_LEVEL: 'Info' },
} as const satisfies Record<StageKind, Record<string, string>>

/**
 * A deploy's settings of the api, which the stack provides where it yields the api's Lambda. They
 * win over the CLI's own environment, whatever it holds.
 */
export const ApiSettings = ConfigProvider.layerAdd(
  ConfigProvider.fromUnknown(apiSettingsByKind.deploy),
  { asPrimary: true },
)
