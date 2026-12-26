import { Array as Arr } from 'effect'

import type { Share } from '#ui-learning/api/share.model'

export class SharePolicy {
  /** Two chats never share one address. */
  static readonly isAddressTaken = (
    shares: ReadonlyArray<Pick<Share, 'address'>>,
    address: string,
  ) => Arr.some(shares, (share) => share.address === address)
}
