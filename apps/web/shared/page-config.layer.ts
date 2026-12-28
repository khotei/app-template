import { ConfigProvider } from 'effect'

/**
 * The settings Vite hands the page, for the browser's entry and the server's. A build holds them, so
 * the server that runs it needs none in its environment. A file of the web reads them, which the
 * browser asks Vite for on each load, not Effect's default provider: under `vite dev` that sits in
 * the bundled `effect`, which the browser keeps for a year under a hash that covers no setting, so
 * a page would go on calling the api at the address of an earlier start.
 */
export const PageConfigLayer = ConfigProvider.layer(ConfigProvider.fromUnknown(import.meta.env))
