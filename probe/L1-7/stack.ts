import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'

import { Resources } from './src/resources.ts'

// L1 question 7: the one stack two worktrees deploy, each from its own folder (tree-a, tree-b),
// so each keeps its own `.alchemy/state` (anchored at the cwd: alchemy/src/State/LocalState.ts:34)
// and deploys its own stage, test_<user>_a and test_<user>_b, on the one floci.
// The resources are L1 question 6's (three queues with dead-letter queues, a bucket, RDS
// Postgres 18 with the repo's migrations through the `migrations` prop).
export default Alchemy.Stack(
  'ProbeL17',
  { providers: AWS.providers(), state: Alchemy.localState() },
  Resources,
)
