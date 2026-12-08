import { DEFAULT_LOCAL_ENDPOINT } from '@alchemy.run/aws/AuthProvider'
import { FLOCI_REGION } from '@alchemy.run/aws/Local/FlociServices'
import type { Output } from 'alchemy/Output'
import type { Redacted } from 'effect'

import { AppEnv } from '@app-template/kernel/config'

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
 * floci takes whatever they are, the database's URL, the
 * chat's queue, and the ports and the address the web's Vite proxies `/api` to.
 */
export const buildAppEnv = ({ databaseUrl, queueUrl, base }: AppEnvSources) => {
  const ports = buildAppPorts(base)
  return {
    [AppEnv.AWS_ENDPOINT_URL.key]: DEFAULT_LOCAL_ENDPOINT,
    [AppEnv.AWS_REGION.key]: FLOCI_REGION,
    [AppEnv.AWS_ACCESS_KEY_ID.key]: 'test',
    [AppEnv.AWS_SECRET_ACCESS_KEY.key]: 'test',
    [AppEnv.DATABASE_URL.key]: databaseUrl,
    [AppEnv.CHAT_EVENTS_QUEUE_URL.key]: queueUrl,
    [AppEnv.PORT.key]: `${ports.api}`,
    [AppEnv.API_PROXY_URL.key]: `http://localhost:${ports.api}`,
    [AppEnv.WEB_PORT.key]: `${ports.web}`,
  }
}
