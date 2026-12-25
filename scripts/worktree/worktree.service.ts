import {
  Array as Arr,
  Config,
  ConfigProvider,
  Context,
  Effect,
  FileSystem,
  Layer,
  Option,
  Order,
  Path,
  pipe,
} from 'effect'

import { AlchemyStage, AppEnv } from '@app-template/kernel/config'
import { ConfigFields } from '@app-template/packages/config'
import { ConfigWriter } from '@app-template/packages/config/writer'

import { type ProgramError, ProgramService } from '#scripts/scripts-program.service'
import { WorktreePolicy } from '#scripts/worktree/worktree-policy'
import { WorktreeSetup } from '#scripts/worktree/worktree-setup'
import { WorktreeState } from '#scripts/worktree/worktree-state'
import {
  type StageInvalidError,
  TreeDotEnv,
  Worktree,
  type WorktreeCurrentError,
  type WorktreeDirtyError,
  WorktreeEnvInvalidError,
  WorktreeEnvMissingError,
  type WorktreeLockedError,
  type WorktreeMainError,
  WorktreeNameTakenError,
  type WorktreeNestedError,
  WorktreeNotFoundError,
} from '#scripts/worktree/worktree.model'

/** What a worktree is set up by: its app, its name and whether it keeps its branch. */
export interface SetUpOptions {
  readonly app: string
  readonly name: string
  readonly keep: boolean
}

/** Why a worktree is kept, not removed. */
type WorktreeKeptError =
  | WorktreeCurrentError
  | WorktreeDirtyError
  | WorktreeLockedError
  | WorktreeMainError
  | WorktreeNestedError
  | WorktreeNotFoundError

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
    /**
     * The linked worktrees, git's list without the main tree, which no removal takes; each by the
     * real path of its folder, or as git prints it where the folder is gone. A folder two of git's
     * entries lead to is answered once, by the entry of the folder itself.
     */
    readonly list: () => Effect.Effect<ReadonlyArray<Worktree>, ProgramError>
    /**
     * Sets up the linked worktree git runs in: its branch renamed `wt/<name>` unless `keep`, a
     * symlink `<name>` beside it unless its folder has the name, and its `.env`, the main tree's
     * key, its stage `<app>_<name>` and the first port base past the main tree's whose ports no
     * other tree's `.env` base overlaps; every check comes before the first change, the branch's
     * rename, which git itself may refuse.
     */
    readonly setUp: (
      options: SetUpOptions,
    ) => Effect.Effect<
      void,
      | ProgramError
      | StageInvalidError
      | WorktreeEnvInvalidError
      | WorktreeEnvMissingError
      | WorktreeMainError
      | WorktreeNameTakenError
    >
    /**
     * The linked worktree at `dir`, a removal may take: in git's list, not the tree the command
     * runs in, not locked, holding no other worktree, and clean.
     */
    readonly getRemovable: (
      dir: string,
    ) => Effect.Effect<Worktree, ProgramError | WorktreeKeptError>
    /**
     * Destroys the stage named in the `.env` of the worktree at `tree`, a real path, on the floci
     * that serves, which it neither starts nor recreates, removes the worktree and the symlinks
     * naming it, and hands back what it removed; its branch stays. It checks the worktree as
     * `getRemovable` does, and that no link took the folder's place, before the stage goes, as it
     * may have changed while a person was asked, and again before git removes it: a tree refused
     * then is kept, its stage gone, and one taken is handed back as that last check read it.
     */
    readonly remove: (tree: string) => Effect.Effect<Worktree, ProgramError | WorktreeKeptError>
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
      const printed = yield* readGit(
        ['rev-parse', '--path-format=absolute', '--git-dir', '--git-common-dir'],
        { tree },
      )
      const dirs = yield* Effect.fromOption(
        WorktreeState.buildGitDirs(printed),
        () => `git printed no common dir of ${tree}`,
      ).pipe(Effect.orDie)
      yield* Effect.fromResult(WorktreePolicy.ensureLinked(tree, dirs))
      return path.dirname(dirs.commonDir)
    })

    const list = Effect.fn('WorktreeService.list')(
      () => programs.read('git', ['worktree', 'list', '--porcelain', '-z']),
      Effect.flatMap((printed) =>
        Effect.fromOption(
          WorktreeState.buildLinked(printed),
          () => 'git listed a worktree without its path or its commit',
        ).pipe(Effect.orDie),
      ),
      /*
       * Git keeps the letter case a tree was added with, and a disk that ignores case opens the
       * folder by any other: compared as printed, a tree is missed in the list, and so is one it
       * holds, which its removal would delete. Bun's `realpath` answers the disk's own spelling.
       */
      Effect.flatMap((worktrees) =>
        Effect.forEach(worktrees, (worktree) =>
          Effect.all({
            isByLink: Effect.map(fs.lstat(worktree.tree), (info) => isLink(info)),
            tree: fs.realPath(worktree.tree),
          }).pipe(
            Effect.catchReason('PlatformError', 'NotFound', () =>
              Effect.succeed({ isByLink: false, tree: worktree.tree }),
            ),
            Effect.map(({ isByLink, tree }) => ({
              isByLink,
              worktree: new Worktree({ ...worktree, tree }),
            })),
          ),
        ),
      ),
      /*
       * Git keeps the entry of a folder deleted by hand, and a link that takes its name leads that
       * entry to another tree, whose branch, commit and lock are not the entry's.
       */
      Effect.map((listed) =>
        pipe(
          listed,
          Arr.sortWith(({ isByLink }) => isByLink, Order.Boolean),
          Arr.map(({ worktree }) => worktree),
          Arr.dedupeWith((worktree, other) => worktree.tree === other.tree),
        ),
      ),
    )

    /**
     * Refuses a file or a folder at `link`, the symlink a worktree's name takes; a link already
     * there is kept, wherever it points.
     */
    const ensureNameFree = (link: string) =>
      fs.lstat(link).pipe(
        Effect.filterOrFail(
          (info) => isLink(info),
          () => new WorktreeNameTakenError({ path: link }),
        ),
        Effect.catchReason('PlatformError', 'NotFound', () => Effect.void),
        Effect.asVoid,
      )

    const setUp = Effect.fn('WorktreeService.setUp')(function* ({ app, name, keep }: SetUpOptions) {
      const stage = WorktreeSetup.buildStage(app, { name })
      yield* Effect.fromResult(WorktreePolicy.ensureStage(stage))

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

      const others = Arr.filter(yield* list(), (other) => other.tree !== tree)
      const otherDotEnvs = yield* Effect.forEach(others, (other) =>
        fs
          .readFileString(path.join(other.tree, '.env'))
          .pipe(Effect.catchReason('PlatformError', 'NotFound', () => Effect.succeed(''))),
      )
      const dotEnvs = Arr.zip(others, otherDotEnvs)
      const taken = yield* Effect.forEach(dotEnvs, ([other, dotEnv]) =>
        parsePortBase(dotEnv, { path: path.join(other.tree, '.env') }),
      )
      const portBase = WorktreeSetup.buildPortBase(Arr.getSomes(taken), { mainPortBase })
      const key = yield* Config.option(AppEnv.config.ANTHROPIC_API_KEY)
        .parse(ConfigProvider.fromDotEnvContents(mainDotEnv))
        .pipe(Effect.orDie)
      const entries = yield* ConfigFields.encode(TreeDotEnv)({
        ANTHROPIC_API_KEY: key,
        PORT_BASE: portBase,
        STAGE: Option.some(stage),
      })
      yield* ConfigWriter.ensureWritable(entries)

      const treeName = path.basename(tree)
      const link = path.join(path.dirname(tree), name)
      const isLinkNeeded = treeName !== name
      if (isLinkNeeded) yield* ensureNameFree(link)

      // Git refuses a name another branch has, and a detached HEAD: nothing is written before it.
      if (!keep) yield* programs.run('git', ['branch', '-m', WorktreeSetup.buildBranch(name)])

      if (isLinkNeeded) {
        yield* fs
          .symlink(treeName, link)
          .pipe(Effect.catchReason('PlatformError', 'AlreadyExists', () => ensureNameFree(link)))
      }

      yield* Effect.gen(function* () {
        const writer = yield* ConfigWriter
        yield* writer.write(entries)
      }).pipe(
        Effect.provide(ConfigWriter.layer({ path: path.join(tree, '.env') })),
        Effect.provideService(FileSystem.FileSystem, fs),
      )
    })

    const getRemovable = Effect.fn('WorktreeService.getRemovable')(function* (dir: string) {
      const tree = yield* fs
        .realPath(dir)
        .pipe(
          Effect.catchReason('PlatformError', 'NotFound', () =>
            Effect.fail(new WorktreeNotFoundError({ dir })),
          ),
        )

      yield* getMain(tree)
      const worktrees = yield* list()
      const worktree = yield* Effect.fromOption(
        Arr.findFirst(worktrees, (listed) => listed.tree === tree),
        () => new WorktreeNotFoundError({ dir: tree }),
      )
      const here = yield* programs.read('git', ['rev-parse', '--show-toplevel'])
      yield* Effect.fromResult(WorktreePolicy.ensureOutside(tree, here))
      yield* Effect.fromResult(WorktreePolicy.ensureUnlocked(worktree))
      yield* Effect.fromResult(WorktreePolicy.ensureHoldsNone(tree, worktrees))
      // Said here, as a user's `status.showUntrackedFiles=no` hides the files git would delete.
      const status = yield* readGit(['status', '--porcelain', '--untracked-files=normal'], { tree })
      yield* Effect.fromResult(WorktreePolicy.ensureClean(tree, { status }))

      return worktree
    })

    /** The worktree at `tree`, its real path, a removal may take; refused where a link took its place. */
    const getRemovableAt = (tree: string) =>
      getRemovable(tree).pipe(
        Effect.filterOrFail(
          (worktree) => worktree.tree === tree,
          () => new WorktreeNotFoundError({ dir: tree }),
        ),
      )

    const remove = Effect.fn('WorktreeService.remove')(function* (tree: string) {
      yield* getRemovableAt(tree)

      // Read before the tree goes: a read that fails after it would hide what was removed.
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

      /*
       * WORKAROUND(no issue): Alchemy recreates the one floci container, every tree's stage with
       * it, for another image or `FLOCI_*` setting than the container's; told that floci is not its
       * own, it uses the one that serves, and fails where none does. The variable goes when Alchemy
       * keeps a running floci.
       *
       * `MAKEFLAGS`, and `GNUMAKEFLAGS` from GNU Make 4, hand a nested make the flags and variables
       * of make's command line: a `STAGE` there would reset that stage in place of the tree's, and
       * `-i` would pass a failed reset.
       */
      yield* programs.run('make', ['-C', tree, 'reset'], {
        env: { ALCHEMY_FLOCI_EXTERNAL: '1', GNUMAKEFLAGS: '', MAKEFLAGS: '' },
      })

      // Git would delete a worktree added inside the tree, and a file the user's config hides.
      const worktree = yield* getRemovableAt(tree)
      yield* programs.run('git', ['worktree', 'remove', tree])
      yield* Effect.forEach(links, (link) => fs.remove(link, { force: true }), { discard: true })

      return worktree
    })

    return { getRemovable, list, remove, setUp }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(ProgramService.layer))
}
