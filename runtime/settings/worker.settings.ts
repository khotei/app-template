import { ConfigProvider } from 'effect'

/**
 * The settings the worker reads, by their variables' names; Anthropic's key is the deployer's, a
 * Lambda's from its secret (`runtime/resources/anthropic.resource.ts`).
 */
export const workerSettings = {
  LOG_LEVEL: 'Info',
  LLM_REPLY_MODEL: 'claude-sonnet-5-5',
  LLM_TITLE_MODEL: 'claude-haiku-5-5',
  LLM_CHAT_CONTEXT_TOKENS_LIMIT: '1000000',
} as const

/**
 * The worker's settings, which the stack provides where it yields the worker's Lambda. They win
 * over the CLI's own environment, as the api's do.
 */
export const WorkerSettings = ConfigProvider.layerAdd(ConfigProvider.fromUnknown(workerSettings), {
  asPrimary: true,
})
