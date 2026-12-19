import {
  Array as Arr,
  Config,
  ConfigProvider,
  Context,
  Effect,
  FileSystem,
  Layer,
  Option,
  Path,
  type PlatformError,
  String as Str,
} from 'effect'

import { AlchemyStage, AppEnv } from '@app-template/kernel/config'
import { ConfigFields } from '@app-template/packages/config'
import { ConfigWriter } from '@app-template/packages/config/writer'

import { type ChildExitError, ProgramService } from '#scripts/scripts-program.service'
import {
  type FlociImageMismatchError,
  type StageInvalidError,
  TreeDotEnv,
  Worktree,
  type WorktreeCurrentError,
  type WorktreeDirtyError,
  WorktreeEnvInvalidError,
  WorktreeEnvMissingError,
  type WorktreeMainError,
  WorktreeNameTakenError,
  type WorktreeNestedError,
} from '#scripts/worktree/worktree.model'
import { WorktreePolicy } from '#scripts/worktree/worktree-policy'
import { WorktreeSetup } from '#scripts/worktree/worktree-setup'
import { WorktreeState } from '#scripts/worktree/worktree-state'

type ProgramError = ChildExitError | PlatformError.PlatformError

/** A new worktree's app, its name and whether it keeps its branch. */
export interface WorktreeCreate {
  readonly app: string
  readonly name: string
  readonly keep: boolean
}

/** The source that pins a tree's floci image, in its installed Alchemy. */
const flociImageSource = 'runtime/node_modules/@alchemy.run/aws/src/Local/Floci.ts'

const isLink = (info: FileSystem.File.Info) => info.type === 'SymbolicLink'

/** The port base the `.env` at `path`, holding `dotEnv`, sets, if any; one that is no port fails. */
const parsePortBase = (dotEnv: string, { path }: { readonly path: string }) =>
  Config.option(AlchemyStage.config.PORT_BASE)
    .parse(ConfigProvider.fromDotEnvContents(dotEnv))
    .pipe(Effect.mapError(() => new WorktreeEnvInvalidError({ path })))

/** The linked worktrees of this repository, as the scripts set them up and remove them. */
export class WorktreeService extends Context.Service<
  WorktreeService,
  {
    /** The linked worktrees' paths, git's list without the main tree, which no removal takes. */
    readonly list: () => Effect.Effect<ReadonlyArray<string>, ProgramError>
    /**
     * Sets up the linked worktree git runs in: its branch renamed `wt/<name>` unless `keep`, a
     * symlink `<name>` beside it unless its folder has the name, and its `.env`, the main tree's
     * key, its stage `<app>_<name>` and the first port base past the main tree's whose ports no
     * other tree's `.env` base overlaps; every check comes before the first change.
     */
    readonly create: (
      worktree: WorktreeCreate,
    ) => Effect.Effect<
      void,
      | StageInvalidError
      | WorktreeMainError
      | WorktreeEnvMissingError
      | WorktreeEnvInvalidError
      | WorktreeNameTakenError
      | ProgramError
    >
    /**
     * The linked worktree at `dir`, a removal may take: not the tree the command runs in, holding
     * no other worktree, clean, and its reset recreating no floci of another image.
     */
    readonly getRemovable: (
      dir: string,
    ) => Effect.Effect<
      Worktree,
      | WorktreeMainError
      | WorktreeCurrentError
      | WorktreeNestedError
      | WorktreeDirtyError
      | FlociImageMismatchError
      | ProgramError
    >
    /** Destroys the worktree's stage, removes it and the symlinks naming it; its branch stays. */
    readonly remove: (worktree: Worktree) => Effect.Effect<void, ProgramError>
  }
>()('@app-template/scripts/worktree/WorktreeService', {
  make: Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const path = yield* Path.Path
    const programs = yield* ProgramService

    const readGit = (args: ReadonlyArray<string>, { tree }: { readonly tree: string }) =>
      programs.read('git', ['-C', tree, ...args])

    /** The main tree of the linked worktree `tree`, refusing the main tree itself. */
    const getMain = Effect.fnUntraced(function* (tree: string) {
      const dirs = yield* readGit(
        ['rev-parse', '--path-format=absolute', '--git-dir', '--git-common-dir'],
        { tree },
      ).pipe(Effect.map((printed) => Str.split(printed, '\n')))
      const commonDir = yield* WorktreePolicy.ensureLinked(tree, dirs)
      return path.dirname(commonDir)
    })

    const list = Effect.fn('WorktreeService.list')(
      () => programs.read('git', ['worktree', 'list', '--porcelain']),
      Effect.map((printed) => WorktreeState.buildLinkedPaths(printed)),
    )

    const create = Effect.fn('WorktreeService.create')(function* ({
      app,
      name,
      keep,
    }: WorktreeCreate) {
      const stage = yield* WorktreePolicy.ensureStage(WorktreeSetup.buildStage(app, { name }))

      const tree = yield* programs.read('git', ['rev-parse', '--show-toplevel'])
      const main = yield* getMain(tree)
      const mainDotEnv = yield* fs
        .readFileString(path.join(main, '.env'))
        .pipe(
          Effect.catchReason('PlatformError', 'NotFound', () =>
            Effect.fail(new WorktreeEnvMissingError({ main })),
          ),
        )
      const mainPortBase = yield* parsePortBase(mainDotEnv, { path: path.join(main, '.env') }).pipe(
        Effect.flatMap((portBase) =>
          Effect.fromOption(portBase, () => new WorktreeEnvMissingError({ main })),
        ),
      )

      const others = Arr.filter(yield* list(), (other) => other !== tree)
      const otherDotEnvs = yield* Effect.forEach(others, (other) =>
        fs
          .readFileString(path.join(other, '.env'))
          .pipe(Effect.catchReason('PlatformError', 'NotFound', () => Effect.succeed(''))),
      )
      const dotEnvs = Arr.zip(others, otherDotEnvs)
      const taken = yield* Effect.forEach(dotEnvs, ([dir, dotEnv]) =>
        parsePortBase(dotEnv, { path: path.join(dir, '.env') }),
      )
      const portBase = WorktreeSetup.buildPortBase(Arr.getSomes(taken), { mainPortBase })
      const key = yield* Config.option(AppEnv.config.ANTHROPIC_API_KEY)
        .parse(ConfigProvider.fromDotEnvContents(mainDotEnv))
        .pipe(Effect.orDie)
      const entries = yield* ConfigFields.encode(TreeDotEnv)({
        STAGE: Option.some(stage),
        PORT_BASE: portBase,
        ANTHROPIC_API_KEY: key,
      })
      yield* ConfigWriter.ensureWritable(entries)

      const here = path.basename(tree)
      const link = path.join(path.dirname(tree), name)
      if (here !== name)
        yield* fs.symlink(here, link).pipe(
          Effect.catchReason('PlatformError', 'AlreadyExists', () =>
            fs.lstat(link).pipe(
              Effect.filterOrFail(
                (info) => isLink(info),
                () => new WorktreeNameTakenError({ path: link }),
              ),
            ),
          ),
        )

      if (!keep) yield* programs.run('git', ['branch', '-m', WorktreeSetup.buildBranch(name)])

      yield* Effect.gen(function* () {
        const writer = yield* ConfigWriter
        yield* writer.write(entries)
      }).pipe(
        Effect.provide(ConfigWriter.layer({ path: path.join(tree, '.env') })),
        Effect.provideService(FileSystem.FileSystem, fs),
      )
    })

    const getRemovable = Effect.fn('WorktreeService.getRemovable')(function* (dir: string) {
      const tree = yield* fs.realPath(dir)

      yield* getMain(tree)
      const here = yield* programs.read('git', ['rev-parse', '--show-toplevel'])
      yield* WorktreePolicy.ensureOutside(tree, here)
      yield* WorktreePolicy.ensureHoldsNone(tree, yield* list())
      const status = yield* readGit(['status', '--porcelain'], { tree })
      yield* WorktreePolicy.ensureClean(tree, { status })

      const image = yield* fs.readFileString(path.join(tree, flociImageSource)).pipe(
        Effect.map((source) => WorktreeState.buildFlociImage(source)),
        Effect.catchReason('PlatformError', 'NotFound', () => Effect.succeedNone),
      )
      if (Option.isSome(image)) {
        const running = yield* programs.readUnchecked('docker', [
          'inspect',
          '--format',
          '{{.Config.Image}}',
          'alchemy-floci',
        ])
        yield* WorktreePolicy.ensureFlociImage(tree, { pinned: image.value, running })
      }
      const branch = yield* readGit(['branch', '--show-current'], { tree })

      return new Worktree({ tree, branch })
    })

    const remove = Effect.fn('WorktreeService.remove')(function* ({ tree }: Worktree) {
      yield* programs.run('make', ['-C', tree, 'reset'])
      yield* programs.run('git', ['worktree', 'remove', tree])

      const folder = path.dirname(tree)
      const entries = yield* fs.readDirectory(folder)
      const links = yield* Effect.filter(
        Arr.map(entries, (entry) => path.join(folder, entry)),
        Effect.fnUntraced(function* isLinkToTree(entry: string) {
          const info = yield* fs.lstat(entry)
          if (!isLink(info)) return false
          const target = yield* fs.readLink(entry)
          return target === path.basename(tree)
        }),
      )
      yield* Effect.forEach(links, (link) => fs.remove(link), { discard: true })
    })

    return { list, create, getRemovable, remove }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(ProgramService.layer))
}
