import { BunTerminal } from '@effect/platform-bun'
import { Array as Arr, Effect, FileSystem, Layer, Path, Ref, Stdio } from 'effect'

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

/** A tree whose `.env` holds `content`, keeping each path removed in `removed`, in order. */
export function recordRemovals(content: string) {
  const removed = Ref.makeUnsafe<ReadonlyArray<string>>([])
  const layer = FileSystem.layerNoop({
    readFileString: () => Effect.succeed(content),
    remove: (path) => Ref.update(removed, Arr.append(path)),
  })
  return { removed: Ref.get(removed), layer }
}
