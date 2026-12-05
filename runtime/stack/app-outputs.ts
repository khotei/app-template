/**
 * What the apps' stack returns, the same names whichever way it runs the apps, so a reader of a
 * stage's outputs asks no kind: each stack's result `satisfies` it.
 */
export type AppOutputs = Record<
  'webUrl' | 'apiUrl' | 'worker' | 'queueUrl' | 'bucketName' | 'databaseEndpoint',
  unknown
>
