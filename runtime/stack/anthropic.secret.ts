import { ConfigSecret } from '#runtime/resources/config-secret'

/**
 * Anthropic's key in Secrets Manager, its value the deployer's `ANTHROPIC_API_KEY`, which the
 * worker's Lambda reads at start (`AnthropicApiKey.layerConfig`).
 */
export class AnthropicApiKey extends ConfigSecret('anthropic-api-key', 'ANTHROPIC_API_KEY') {}
