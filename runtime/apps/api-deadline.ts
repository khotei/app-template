import { Duration } from 'effect'

/**
 * How long the api may work on a request before its Lambda cuts it: past the 45 s a connection may
 * wait for a database that wakes. The edge waits as long for the answer, as a write the api commits
 * after the edge gave up looks failed.
 */
export const apiDeadline = Duration.seconds(60)
