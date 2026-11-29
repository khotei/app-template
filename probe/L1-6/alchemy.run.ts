import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'

import { Resources } from './src/resources.ts'

// L1 question 6: a resources-only stack (no host process, no ECS), deployed and destroyed by
// run.sh under `ALCHEMY_DEV_ONCE=1 alchemy dev`, the single-pass dev run (alchemy/src/Cli/exec.ts:65-69).
export default Alchemy.Stack(
  'ProbeL16',
  { providers: AWS.providers(), state: Alchemy.localState() },
  Resources,
)
