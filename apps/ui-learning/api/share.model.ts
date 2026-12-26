import { Schema } from 'effect'

/** Where others read a shared chat, `/s/<address>`. */
export const ShareAddress = Schema.String.check(
  Schema.isMinLength(3),
  Schema.isMaxLength(30),
  Schema.isPattern(/^[a-z0-9-]+$/),
)

/** What others see it as: any text but spaces alone. */
export const ShareTitle = Schema.String.check(Schema.isPattern(/\S/))

/** A chat that others may read, at an address no other chat has. */
export const Share = Schema.Struct({ address: ShareAddress, title: ShareTitle })
export type Share = typeof Share.Type

/** A share refused: another chat has its address. */
export class AddressTakenError extends Schema.TaggedError<AddressTakenError>()(
  'AddressTakenError',
  { address: ShareAddress },
  { httpApiStatus: 409 },
) {
  override get message() {
    return `another chat has the address ${this.address}`
  }
}
