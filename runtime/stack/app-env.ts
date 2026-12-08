import { DEFAULT_LOCAL_ENDPOINT } from '@alchemy.run/aws/AuthProvider'
import { FLOCI_CA_PATH } from '@alchemy.run/aws/Local/Floci'
import { FLOCI_REGION } from '@alchemy.run/aws/Local/FlociServices'
import type { Output } from 'alchemy/Output'
import type { Redacted } from 'effect'

import { appEnvKey } from '@app-template/kernel/config'

/** The ports of a tree's processes past its base: the api's on it, the web's next. */
export const buildAppPorts = (base: number) => ({ api: base, web: base + 1 })

/** What the stack declared that a process of a tree's stage reaches. */
interface AppEnvSources {
  readonly databaseUrl: Output<Redacted.Redacted<string>>
  readonly queueUrl: Output<string>
  readonly base: number
}

/**
 * The one record of settings the stack hands the processes of a tree's stage, in a `Command.Dev`'s
 * environment and in `.alchemy/app.env`: floci's address and region for the AWS SDK, credentials
 * floci takes whatever they are, the database's URL and floci's CA its certificate chains to, the
 * chat's queue, and the ports and the address the web's Vite proxies `/api` to.
 */
export const buildAppEnv = ({ databaseUrl, queueUrl, base }: AppEnvSources) => {
  const ports = buildAppPorts(base)
  return {
    AWS_ENDPOINT_URL: DEFAULT_LOCAL_ENDPOINT,
    AWS_REGION: FLOCI_REGION,
    AWS_ACCESS_KEY_ID: 'test',
    AWS_SECRET_ACCESS_KEY: 'test',
    [appEnvKey.databaseUrl]: databaseUrl,
    [appEnvKey.databaseCaPath]: FLOCI_CA_PATH,
    [appEnvKey.chatEventsQueueUrl]: queueUrl,
    [appEnvKey.apiPort]: `${ports.api}`,
    [appEnvKey.apiProxyUrl]: `http://localhost:${ports.api}`,
    [appEnvKey.webPort]: `${ports.web}`,
  }
}
