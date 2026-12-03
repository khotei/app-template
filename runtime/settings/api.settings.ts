import { ConfigProvider } from 'effect'

/** The settings the api reads, by their variables' names. */
export const apiSettings = {
  NODE_ENV: 'development',
  LOG_LEVEL: 'Info',
  // Any origin may call the api on floci; a stage on AWS names the web's domain.
  CORS_ORIGIN: '*',
} as const

/**
 * The api's settings, which the stack provides where it yields the api's Lambda. They win over the
 * CLI's own environment, where Alchemy sets `NODE_ENV=production` on itself.
 */
export const ApiSettings = ConfigProvider.layerAdd(ConfigProvider.fromUnknown(apiSettings), {
  asPrimary: true,
})
