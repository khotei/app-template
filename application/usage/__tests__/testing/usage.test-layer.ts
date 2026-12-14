import { Transaction } from '@app-template/packages/db'

/**
 * For a case that runs a service which opens a transaction (`Transaction.layerTest`,
 * `Transaction.layerTestAround`): a service's test reaches the package's class through this file.
 */
export { Transaction }
