import { fileURLToPath } from 'node:url'

import * as AWS from '@alchemy.run/aws'
import { NodeFileSystem, NodeHttpPlatform, NodePath, NodeServices } from '@effect/platform-node'
import { Array as Arr, Effect, FileSystem, Layer, Path, Predicate, pipe } from 'effect'
import { HttpEffect, HttpStaticServer } from 'effect/http'
import { ChildProcess, ChildProcessSpawner } from 'effect/process'

import { handler } from '#runtime/functions/web-server'

type BundlePlugin = Extract<
  NonNullable<AWS.Lambda.FunctionBuildOptions['plugins']>,
  { name: string }
>

/**
 * The specifier the web imports its built server entry by, above: the plugin resolves it to the
 * file `vite build` writes.
 */
const webServerSpecifier = '#runtime/functions/web-server'

const webRoot = fileURLToPath(new URL('../../apps/web', import.meta.url))

/** The folders `vite build` writes the client and the server entry to (`apps/web/vite.config.ts`). */
const webBuild = {
  client: `${webRoot}/dist/client`,
  serverEntry: `${webRoot}/dist/server/index.js`,
} as const

/** The folder of the Lambda's zip, beside its `index.js`, that holds the client's files. */
const clientFolder = 'client'

/** Runs `vite build` in the web's folder, as `make dev` runs `vite`; its errors reach stderr. */
const buildWeb = Effect.gen(function* () {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  return yield* spawner.exitCode(
    ChildProcess.make('bun', ['--bun', 'vite', 'build'], { cwd: webRoot, stderr: 'inherit' }),
  )
})

/**
 * The client's files `vite build` wrote, each by its path in the client's folder, but its
 * `index.html`: the server entry holds it as the page's shell.
 */
const readClientFiles = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path

  const names = yield* fs.readDirectory(webBuild.client, { recursive: true })
  const files = yield* pipe(
    names,
    Arr.filter((name) => name !== 'index.html'),
    Effect.forEach(
      Effect.fnUntraced(function* (name) {
        const file = path.join(webBuild.client, name)
        const info = yield* fs.stat(file)
        return info.type === 'File' ? [{ name, source: yield* fs.readFile(file) }] : []
      }),
    ),
  )
  return Arr.flatten(files)
})

/**
 * Builds the web with `vite build` while the deploy bundles the web Lambda: the server entry
 * takes `webServerSpecifier`'s place, the client's files go into the zip under `clientFolder`.
 * The build fails when the Lambda never imported the specifier, as it would ship the stand-in.
 */
const webBuildPlugin: BundlePlugin = {
  name: 'app-template:web-build',
  buildStart: async function () {
    const code = await Effect.runPromise(buildWeb.pipe(Effect.provide(NodeServices.layer)))
    if (code !== 0) this.error(`vite build in ${webRoot} exited with ${code}`)
  },
  resolveId: (source) => (source === webServerSpecifier ? webBuild.serverEntry : null),
  generateBundle: async function () {
    const files = await Effect.runPromise(readClientFiles.pipe(Effect.provide(NodeServices.layer)))
    for (const { name, source } of files)
      this.emitFile({ type: 'asset', fileName: `${clientFolder}/${name}`, source })
  },
  buildEnd(error) {
    // A build that already failed keeps its own error, which this one would hide.
    if (Predicate.isUndefined(error) && ![...this.getModuleIds()].includes(webBuild.serverEntry))
      this.error(
        `The web Lambda never imported '${webServerSpecifier}', so it would ship the stand-in: import it by this specifier, or rename the constant with the module`,
      )
  },
}

/**
 * The init of the web's Lambda: the client's files first, as `vite build`'s server entry asks of
 * its host (`effect/ui/html/HtmlServerVite`), and every other request to that entry's handler.
 */
const webInit = Effect.gen(function* () {
  // In the zip, beside the bundle's `index.js`; the deploy's run of the init on Bun reads no file.
  const files = yield* HttpStaticServer.make({
    root: fileURLToPath(new URL(clientFolder, import.meta.url)),
    index: undefined,
  }).pipe(Effect.orDie)
  const page = HttpEffect.fromWebHandler(handler)

  return { fetch: files.pipe(Effect.catchReason('HttpServerError', 'RouteNotFound', () => page)) }
}).pipe(
  Effect.provide(Layer.mergeAll(NodeFileSystem.layer, NodePath.layer, NodeHttpPlatform.layer)),
)

/**
 * The Lambda that serves the web's `vite build`; the stack binds the api's URL into its
 * environment as `API_URL`, which the built handler reads per request.
 */
export default class WebFunction extends AWS.Lambda.WebFunction<WebFunction>()(
  'web',
  {
    main: import.meta.url,
    authType: 'ApplicationManaged',
    build: { plugins: [webBuildPlugin] },
  },
  webInit,
) {}
