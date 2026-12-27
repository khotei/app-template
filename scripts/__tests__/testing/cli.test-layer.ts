import { BunTerminal } from '@effect/platform-bun'
import { Effect, FileSystem, Layer, Path, Stdio } from 'effect'
import type { ChildProcessSpawner } from 'effect/process'
import { Spy } from 'effect/testing'

import { ranWith } from '@app-template/packages/testing'

import { StageService } from '#scripts/stage/stage.service'
import { NoTerminalTest } from '#testing/terminal.test-fake'

/** A stub of the file system: a tree without a `.env`. */
export const NoDotEnvTest = FileSystem.layerNoop({})

/** A stub of the file system: a tree whose `.env` holds `content`. */
export const layerDotEnvTest = (content: string) =>
  FileSystem.layerNoop({ readFileString: () => Effect.succeed(content) })

/** A stub of the file system: a tree whose `.env` names its own stage, `app-template_main`. */
export const StageDotEnvTest = layerDotEnvTest('STAGE="app-template_main"\n')

/**
 * A fixture: the environment a command runs in under `Command.runWith`, over the tree's file
 * system: no terminal to ask unless a case provides one.
 */
export const layerCliTest = (tree: Layer.Layer<FileSystem.FileSystem>) =>
  Layer.mergeAll(tree, Path.layer, Stdio.layerTest({}), BunTerminal.layer, NoTerminalTest)

/**
 * A fixture: the environment a stage's command runs in, the real `StageService` over `tree` and the
 * spawner `spawner` stands in for.
 */
export const layerStageCliTest = (
  spawner: { readonly layer: Layer.Layer<ChildProcessSpawner.ChildProcessSpawner> },
  tree: Layer.Layer<FileSystem.FileSystem>,
) => StageService.layer.pipe(Layer.provideMerge(Layer.merge(spawner.layer, layerCliTest(tree))))

/**
 * A recorder standing in for the file system: a tree whose `.env` holds `content`, keeping each
 * path removed in `removed`, in order.
 */
export function recordRemovals(content: string) {
  const remove = Spy.effect((_path: string) => Effect.void)
  const layer = FileSystem.layerNoop({ readFileString: () => Effect.succeed(content), remove })
  return { layer, removed: ranWith(remove) }
}
