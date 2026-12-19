import { Schema } from 'effect'

import { ConfigFields } from '@app-template/packages/config'

/**
 * The settings the web's Vite reads: the api's address it sends `/api` to, and the port it
 * listens on, Vite's own when absent. They sit below the web, which declares no kernel.
 */
export class WebEnv {
  static readonly schema = Schema.Struct({
    API_PROXY_URL: Schema.String,
    WEB_PORT: Schema.OptionFromUndefinedOr(ConfigFields.Port),
  })

  static readonly config = ConfigFields.build(this.schema)
}
