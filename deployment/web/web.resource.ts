import { fileURLToPath } from 'node:url'

import * as Command from 'alchemy/Command'
import type { Input } from 'alchemy/Input'

const webFolder = fileURLToPath(new URL('../../apps/web', import.meta.url))

/**
 * The web's dev server under `bun --hot`, on a port it picks, proxying `/api/*` to `apiUrl`, in
 * the stack's `nodeEnv`; its `url` is the one it logs.
 */
export const WebDev = ({ apiUrl, nodeEnv }: { apiUrl: Input<string>; nodeEnv: string }) =>
  Command.Dev('web-dev', {
    command: 'bun --hot main.ts',
    cwd: webFolder,
    env: { API_URL: apiUrl, NODE_ENV: nodeEnv },
    waitForUrl: true,
  })
