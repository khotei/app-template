import { appEnvFileName } from '@app-template/kernel/config'

/** The env file the stack writes for a tree's processes. */
export class ScriptsAppEnv {
  /** Its path in Alchemy's folder at the root, where `make` runs the scripts. */
  static readonly path = `.alchemy/${appEnvFileName}`
}
