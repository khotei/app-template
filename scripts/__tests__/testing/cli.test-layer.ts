import { BunTerminal } from '@effect/platform-bun'
import { Effect, FileSystem, Layer, Path, Stdio } from 'effect'

import { NoTerminalTest } from '#testing/terminal.test-fake'

/** A tree without a `.env`. */
export const NoDotEnvTest = FileSystem.layerNoop({})

/** A tree whose `.env` holds `content`. */
export const layerDotEnvTest = (content: string) =>
  FileSystem.layerNoop({ readFileString: () => Effect.succeed(content) })

/**
 * The environment a command runs in under `Command.runWith`, over the tree's file system: no
 * terminal to ask unless a case provides one.
 */
export const layerCliTest = (tree: Layer.Layer<FileSystem.FileSystem>) =>
  Layer.mergeAll(tree, Path.layer, Stdio.layerTest({}), BunTerminal.layer, NoTerminalTest)
