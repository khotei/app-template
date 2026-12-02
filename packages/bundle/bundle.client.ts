import { Array as Arr, Context, Effect, FileSystem, Layer, PubSub, Ref, Stream } from 'effect'

/** The browser's bundle of `entry` by Bun's bundler; a source that does not build fails. */
const build = (entry: string) =>
  Effect.tryPromise(async () => {
    const { outputs } = await Bun.build({ entrypoints: [entry], target: 'browser' })
    const texts = await Promise.all(Arr.map(outputs, (output) => output.text()))
    return Arr.join(texts, '')
  })

/** The browser's bundle of one entry, as its latest build. */
export class BundleClient extends Context.Service<
  BundleClient,
  {
    /** The latest build that succeeded. */
    readonly code: Effect.Effect<string>
    /** An element per later build that succeeded, from when it is read. */
    readonly rebuilds: Stream.Stream<void>
  }
>()('@app-template/packages/bundle/BundleClient') {
  /**
   * Builds `entry`, then again on each change of a file under `folder` for as long as the layer's
   * scope lasts; a build that fails is logged and its last good one kept, so a save mid-edit
   * stops no later build.
   */
  static readonly layerWatch = ({
    entry,
    folder,
  }: {
    readonly entry: string
    readonly folder: string
  }) =>
    Layer.effect(
      this,
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem

        const first = yield* build(entry)
        const latest = yield* Ref.make(first)
        const built = yield* PubSub.unbounded<void>()

        yield* fs.watch(folder, { recursive: true }).pipe(
          Stream.runForEach(() =>
            build(entry).pipe(
              Effect.flatMap((code) => Ref.set(latest, code)),
              Effect.andThen(PubSub.publish(built, undefined)),
              Effect.catchCause((cause) => Effect.logWarning('the bundle failed to build', cause)),
            ),
          ),
          Effect.forkScoped({ startImmediately: true }),
        )

        return { code: Ref.get(latest), rebuilds: Stream.fromPubSub(built) }
      }),
    )
}
