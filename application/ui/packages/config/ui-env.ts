import { Schema } from 'effect'

import { ConfigFields } from '@app-template/packages/config'

/**
 * The interfaces' settings: the api's address, which the page calls and Vite bakes into its code,
 * so it is no secret, and the port Vite listens on, its own when absent. The stack, which writes
 * them, reads their declaration here.
 */
export class UiEnv {
  static readonly schema = Schema.Struct({
    /** Under Vite's prefix, as it hands the page no other variable. */
    VITE_API_URL: Schema.String,
    WEB_PORT: Schema.OptionFromUndefinedOr(ConfigFields.Port),
  })

  static readonly config = ConfigFields.build(this.schema)
}
