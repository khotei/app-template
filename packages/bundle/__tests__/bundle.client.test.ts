import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import { Effect, Fiber, FileSystem, Schedule, Stream } from 'effect'

import { BundleClient } from '#bundle/bundle.client'

/**
 * Writes `source` as the entry until the client builds after it: macOS starts a watch's event
 * stream apart from the call that asks for it, so a write just after the layer's build may go
 * unseen.
 */
const save = (entry: string, source: string) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const bundle = yield* BundleClient

    const next = yield* Stream.runHead(bundle.rebuilds).pipe(
      Effect.forkChild({ startImmediately: true }),
    )
    const writes = fs
      .writeFileString(entry, source)
      .pipe(Effect.repeat(Schedule.spaced('100 millis')))
    yield* Fiber.join(next).pipe(Effect.raceFirst(writes))
  })

describe('BundleClient.layerWatch', () => {
  it.live('serves the entry built for the browser, built again after each save', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const folder = yield* fs.makeTempDirectoryScoped()
      const entry = `${folder}/main.ts`
      yield* fs.writeFileString(entry, "document.title = 'one'")

      yield* Effect.gen(function* () {
        const bundle = yield* BundleClient
        assert.include(yield* bundle.code, '"one"')

        yield* save(entry, "document.title = 'two'")
        assert.include(yield* bundle.code, '"two"')
      }).pipe(Effect.provide(BundleClient.layerWatch({ entry, folder })))
    }).pipe(Effect.scoped, Effect.provide(BunFileSystem.layer)),
  )
})
