import { ConfigProvider } from 'effect'

/**
 * The settings Vite hands the page, in the browser and on the server. A build holds them, so the
 * server that runs it needs none in its environment. A file of the project reads them, which the
 * browser asks Vite for on each load, not Effect's default provider: under `vite dev` that sits in
 * the bundled `effect`, which the browser keeps for a year under a hash that covers no setting, so
 * a page would go on calling the api at the address of an earlier start.
 *
 * A test, which no Vite builds, gives the settings by the provider around it.
 */
export const PageConfigLayer = ConfigProvider.layerAdd(
  ConfigProvider.fromUnknown(import.meta.env),
  {
    asPrimary: true,
  },
)
