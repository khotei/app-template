/**
 * A fixture: the region the e2e's clients sign with on floci; a test's `AWS_REGION` names the
 * same.
 */
export const e2eRegion = 'us-east-1'

/**
 * A helper: a stage no other test holds, `e2e` and eight hex digits, so a test's resources are its
 * own.
 */
export const generateStage = (): string => `e2e${crypto.randomUUID().slice(0, 8)}`
