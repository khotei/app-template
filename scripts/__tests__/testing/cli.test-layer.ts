import { BunTerminal } from '@effect/platform-bun'
import { Array as Arr, Effect, FileSystem, Layer, Path, Ref, Stdio } from 'effect'

import { NoTerminalTest } from '#testing/terminal.test-fake'

/** A stub of the file system: a tree without a `.env`. */
export const NoDotEnvTest = FileSystem.layerNoop({})

/** A stub of the file system: a tree whose `.env` holds `content`. */
export const layerDotEnvTest = (content: string) =>
  FileSystem.layerNoop({ readFileString: () => Effect.succeed(content) })

/**
 * A fixture: the environment a command runs in under `Command.runWith`, over the tree's file
 * system: no terminal to ask unless a case provides one.
 */
export const layerCliTest = (tree: Layer.Layer<FileSystem.FileSystem>) =>
  Layer.mergeAll(tree, Path.layer, Stdio.layerTest({}), BunTerminal.layer, NoTerminalTest)

/**
 * A recorder standing in for the file system: a tree whose `.env` holds `content`, keeping each
 * path removed in `removed`, in order.
 */
export function recordRemovals(content: string) {
  const removed = Ref.makeUnsafe<ReadonlyArray<string>>([])
  const layer = FileSystem.layerNoop({
    readFileString: () => Effect.succeed(content),
    remove: (path) => Ref.update(removed, (paths) => Arr.append(paths, path)),
  })
  return { removed: Ref.get(removed), layer }
}
