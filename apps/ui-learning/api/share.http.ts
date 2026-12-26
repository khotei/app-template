import { Schema } from 'effect'
import { HttpApiEndpoint, HttpApiGroup } from 'effect/http-api'

import { AddressTakenError, Share, ShareAddress } from '#ui-learning/api/share.model'

const sharesPath = '/shares'

export class ShareHttp extends HttpApiGroup.make('shares').add(
  HttpApiEndpoint.get('isAddressTaken', `${sharesPath}/:address/taken`, {
    params: { address: ShareAddress },
    success: Schema.Boolean,
  }),
  HttpApiEndpoint.post('share', sharesPath, {
    error: AddressTakenError,
    payload: Share,
    success: Share,
  }),
) {}
