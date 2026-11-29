import { fileURLToPath } from 'node:url'

import * as Command from 'alchemy/Command'

const webFolder = fileURLToPath(new URL('../../apps/web', import.meta.url))

/**
 * The web's dev server under `bun --hot`, on `webPort`, proxying `/api/*` to `apiPort`, in the
 * stack's `nodeEnv`.
 */
export const WebDev = ({
  bun,
  apiPort,
  webPort,
  nodeEnv,
}: {
  bun: string
  apiPort: number
  webPort: number
  nodeEnv: string
}) =>
  Command.Dev('web-dev', {
    command: `${bun} --hot main.ts`,
    cwd: webFolder,
    env: { API_PORT: `${apiPort}`, WEB_PORT: `${webPort}`, NODE_ENV: nodeEnv },
    port: webPort,
  })
