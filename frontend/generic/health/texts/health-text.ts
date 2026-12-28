import type { ApiError } from '@app-template/frontend/kernel/api'

export const healthCheckingText = 'API status: checking…'

/** What stands where the panel would when a bug, not the api, ended the check. */
export const healthBrokenText = 'API status unknown: the check itself failed.'

const failureTexts = {
  HttpClientError: 'API unavailable: it could not be reached or answered with an error.',
  RequestInvalidError: 'API status unknown: the api refused the health check.',
  SchemaError: 'API status unknown: the api answered in an unexpected shape.',
} as const satisfies Record<ApiError['_tag'], string>

export class HealthText {
  static readonly buildStatus = ({ status }: { readonly status: 'ok' }): string =>
    `API status: ${status}`

  static readonly buildFailure = ({ _tag }: Pick<ApiError, '_tag'>): string => failureTexts[_tag]
}
