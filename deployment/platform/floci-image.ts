import { ConfigProvider } from 'effect'

/**
 * floci's image as stack config, an entry of a stack's `secrets`: Alchemy reads it from
 * `ALCHEMY_FLOCI_IMAGE` when it starts floci, and recreates a running `alchemy-floci` of another
 * image, which wipes every tree's stage (`aws/src/Local/Floci.ts:314-324,547-574`). The image
 * Alchemy pins serves no X-Ray; its `-jvm` build does.
 */
export const FlociImage = ConfigProvider.layerAdd(
  ConfigProvider.fromUnknown({
    ALCHEMY_FLOCI_IMAGE: 'ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm',
  }),
)
