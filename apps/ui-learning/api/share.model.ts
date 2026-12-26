import { pipe, Schema, String as Str } from 'effect'

export const minAddressLength = 3
export const maxAddressLength = 30

/** Where others read a shared chat, `/s/<address>`. */
export const ShareAddress = Schema.String.check(
  Schema.isMinLength(minAddressLength),
  Schema.isMaxLength(maxAddressLength),
  Schema.isPattern(/^[a-z0-9-]+$/),
)

/** What others see it as: any text but spaces alone. */
export const ShareTitle = Schema.String.check(
  Schema.makeFilter((title) => pipe(title, Str.trim, Str.isNonEmpty), {
    expected: 'a string with a non-whitespace character',
  }),
)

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
