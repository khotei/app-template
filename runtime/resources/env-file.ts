import { fileURLToPath } from 'node:url'

import * as Command from 'alchemy/Command'
import type { Input } from 'alchemy/Input'
import type { Redacted } from 'effect'

/**
 * The writer's folder, the Exec's `cwd`: it spawns the writer by name, never imports it, so a save
 * of it plans nothing; Alchemy splits a command on whitespace, so no path goes in it.
 */
const writerFolder = fileURLToPath(new URL('.', import.meta.url))

/** What an env file holds and where. */
export interface EnvFileProps {
  /** The file, absolute. */
  readonly path: string
  /** The stage its header names. */
  readonly stage: string
  readonly env: Record<string, Input<string | Redacted.Redacted<string>>>
}

/**
 * A `Command.Exec` that writes `env` to the dotenv file at `path` on every apply (`memo: false`),
 * the values resolved, a `Redacted` one unwrapped as it is spawned, so a process started by hand
 * reads what the stack declared. Its delete leaves the file: whoever runs the stack without it
 * removes it.
 */
export const EnvFile = (id: string, { path, stage, env }: EnvFileProps) =>
  Command.Exec(id, {
    command: ['bun', 'env-file.main.ts', stage, ...Object.keys(env)].join(' '),
    cwd: writerFolder,
    memo: false,
    env: { ...env, APP_ENV_PATH: path },
  })
