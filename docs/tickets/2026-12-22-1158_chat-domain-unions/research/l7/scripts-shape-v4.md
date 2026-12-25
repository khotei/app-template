The fourth revision: the third (`scripts-shape-v3.md`) with the four ends its review was given, and nothing else changed. **Its build waits for the owner's word on Decision 1.** Drawn over `1b3e00b3bf`, whose source is the third revision's (`151dc90c78`; only files under `docs/tickets/` came since). Files: `scripts-shape-v4.diff` (code, tests and docs, 37 files, +1034 −646), `commits/commit-1.diff` to `commit-12.diff`, which apply in turn and give the same tree, `option-no-canonical-paths.diff` (the owner's "no" to Decision 1) and `runs/`. No rule file changes, so there is no rules diff.

**What changed since the third revision**

- **`WorktreeService.list` answers each worktree by the real path of its folder** (row 4, Decision 1). It is a commit of its own, the fourth, so the third revision's commits 4 to 11 are 5 to 12 here. Three cases are new, one per symptom.
- The question is Decision 1, so the third revision's Decisions 1 to 12 are 2 to 13 here.
- The sentence that git prints canonical paths was false and is corrected: git resolves symlinks and keeps the letter case it was given.
- **The runs of the port property are stated apart.** The third revision set two measurements side by side: "15 of 20, and none" was the property's case alone, "20 of 20 at each edge" the whole test file with its two new rows. With the step one shorter, in 20 runs each (`runs/port-property.txt`):

| Red, of 20 runs | Lower edge | Upper edge |
|---|---|---|
| the property alone, as the second revision drew it | 15 | 0 |
| the property alone, as drawn now | 19 here, 20 in the review | 10 here, 9 and 11 in the review |
| the whole test file, with the rows `[3001]` and `[3019]` | 20 | 20 |

  So the row `taken: [3019]` is what always holds the upper edge. The test stays as the third revision drew it.

**What the third revision changed since the second** (its own words, but for the port property, told above)

- Rebuilt over L4, L6 and L11, the same change as before: the hunks of `scripts/llm-price/refresh-llm-price.command.ts` and of `docs/knowledge/roadmap.md`. Six line anchors of `roadmap.md` that this step's edits would make false now name the file alone.
- Redrawn, each by the line that decides it:

| Row | Was | Is | Decided by |
|---|---|---|---|
| 3 | `ensureStage` answered the stage it was given | answers nothing; `setUp` goes on with the stage it built | `verb-marks-the-kind-of-work` (`names.md`, which loads on `scripts/**/*.ts`; form): today's text lets an `ensure` hand back only a value "narrowed by the check", and a plain string is not; L11's text (not landed) says it "hands back nothing, its caller going on with the value it had" |
| 3, 4 | `WorktreePolicy.ensureListed` looked a tree up in git's list and answered it | gone: `getRemovable` finds the entry and turns its absence into `WorktreeNotFoundError` by `Effect.fromOption` | the same line, which it broke in both texts (it took a path and answered a `Worktree`); `effect-module-for-the-shape`: "an absence that fails `Effect.fromOption`" |
| 4 | the service's `ensureNameFree` answered the link's file info, which nobody read | answers nothing | the same line |
| 6 | `ensureSuccess` answered the exit code, which both callers dropped | answers nothing, and `run` loses its own `Effect.asVoid` | the same line; `L11`'s settled Shape lists this place as L7's |

- Stayed, though the audit (`research/l11/domain-acts-audit.md`) names it:
  - **`getRemovable` and `setUp` run their checks by hand (row 4), and `start`, `deploy`, `reset` and `testE2e` pair a check with a builder (row 7).** `act-that-refuses-is-one-static` in L11's rules diff holds for "a module's domain; elsewhere (a script, a shared part) the unit that reads runs the checks itself". This also answers the audit's question whether the form binds `scripts/`.
  - **`WorktreeGitDirs` is an interface (row 1).** No source refuses it (see Assumed), and part 363 leaves a settled Shape as written.
- Nothing a person running `make` sees differs from the second revision.

`Already there:` (neighbours at `151dc90c78`, the same lines at `1b3e00b3bf`)

- Refusals and their form: `Data.TaggedError` with `CliError.userMessage` (`scripts/worktree/worktree.model.ts:15`).
- Checks as `Result`: `RunLimitPolicy.ensureBelowLimit` (`application/core/chat/domain/run-limit/run-limit-policy.ts:10`), run by `Effect.fromResult` (`application/core/chat/services/run-limiter.ts:48`).
- NotFound turned into a refusal, and an absence into one by `Effect.fromOption`: `scripts/worktree/worktree.service.ts:134`, `:140`.
- The kind check in `start`, `deploy` and `reset`: `scripts/stage/stage.service.ts:90`, `:99`, `:104`.
- Variables for a child: `ProgramService.run` takes `env` and keeps the parent's environment (`extendEnv`).
- A double that answers in turn: `layerTerminalTest` (`scripts/__tests__/testing/terminal.test-fake.ts`), `sendScripted` (`kernel/llm/__tests__/llm-call.test.ts:42`).
- CI runs `make test-e2e STAGE=app-template_ci`, a tree's kind, so the new refusal does not touch it.
- Stays as it is: `getMain`'s `rev-parse`, the subcommand names, the port rule, a link kept "wherever it points", and the state store's comment in `runtime/app.stack.ts`, which is true.

`Decisions:` what is picked, its cost, what settles it. 1 waits for the owner; 2 to 4 are his, given at part 285, and none is reopened.

1. `[Q:ai]` **Does `list` answer each worktree by its folder's real path, so that one spelled in another letter case is found?** It is a loss of stored data, a kind never deferred, met by this plan's review, and the owner has not seen it. **L7's build waits for his word.**
   - **What is lost today.** Git keeps the letter case a worktree was added with, and a Mac's disk opens the folder by any. Paths are compared as text, so `make worktree-remove` on a tree that holds another one, listed in another letter case, does not see the inner one: it resets the outer tree and deletes both, with the inner tree's uncommitted files, and exits 0.
   - **How likely.** Rare: it takes one `git worktree add` with a path typed in another case, and a worktree inside another. None of this repository's worktrees is listed under two spellings now (the review).
   - **Two more faults of the same comparison.** A tree so listed is refused by its own removal, with advice that does not help; today's code removes it, so this one would be new with commit 5. And a rerun of `make worktree` in it moves its `PORT_BASE` (today too). Neither loses data.
   - **Pick: yes.** `list` puts each path through `fs.realPath`, one place for all three. Cost: one `realPath` per listed tree on every command that lists, twice in a removal; an entry whose folder is gone keeps git's spelling; any other failure to read a listed folder stops the command (by reading).
   - **Other option (a):** compare without letter case, on this platform alone. Cost: a branch on the platform at three places, and it is wrong on a Mac disk that does keep case, where two folders may differ by case alone.
   - **Other option (b):** leave it as it is and say so in `docs/knowledge/tooling.md`. `option-no-canonical-paths.diff`, applied over this revision, does that: it takes out the fix and its three cases and adds five lines there. Cost: all three faults stand, the refused removal among them, and the lab's own rule does not allow a loss of stored data to be deferred.
   - A "yes" accepts the pick: do I build L7 with canonical paths?

2. **A removal's reset runs with `ALCHEMY_FLOCI_EXTERNAL=1`, Alchemy's own switch, and the guard on floci's image goes** (option (b)). Alchemy keeps one floci container for all trees and recreates it, emptying every tree's stage, when a run asks for another image, other `FLOCI_*` settings or other ports (`repos/alchemy/packages/aws/src/Local/Floci.ts:578-625`); the guard saw the image alone. Told that floci is not its own, Alchemy returns before any docker call (`Floci.ts:515-533`).
   - A `researcher` ran it on a stage of its own (L7's Notes): `env ALCHEMY_FLOCI_EXTERNAL=1 MAKEFLAGS= make -C <tree> reset` exits 0 and destroys the app stack's 27 resources, with no `docker` call, and the container keeps its Id and `StartedAt`.
   - Cost: with floci down, a tree whose stage still holds resources is kept, with Alchemy's `external floci server unavailable at http://localhost:4566`, until `docker start alchemy-floci` or a `make app-start`. A tree with none left is removed.
   - The refusal "a docker that cannot answer" (part 274) goes, as no command asks docker any more. What it protected stays: a floci that does not answer fails the reset, and git's removal never runs.
3. **A detached tree is removed, and the report names its commit** (option (a), the text alone). Cost: such commits lose their last name, and git prunes them, two weeks later by default (`git help gc`), if nobody reads the line.
4. **Each line of `scripts/CLAUDE.md` lands in the commit that makes it false** (option (a), commits 1, 10 and 11). Cost: the No-go "No edit of a rule or a `CLAUDE.md` line before the code is accepted" is bent for these lines, and a rejected round takes its line back with it.
5. **What each refusal saves.** The last two rows are fixes of a loss of stored data, which `behaviour-only-as-asked` counts as asked.

| Refusal | Lost without it |
|---|---|
| a locked tree (part 274) | its stage's data: today the reset runs, then git refuses with exit 128 |
| a tree changed during the prompt (part 274) | the same |
| `test-e2e` on `prod` or `pr-<n>` (part 274) | nothing on AWS, by reading; a deploy's stage name is used on floci |
| a folder git does not list: another repository's tree, one moved by hand, a folder inside a tree | its stage: today `make -C <dir> reset` runs first, even another repository's `Makefile` |
| an untracked file hidden by `status.showUntrackedFiles=no` | the file and the stage: git then deletes both with exit 0 (seen by the second revision on git 2.54.0) |

6. **The reset gets an empty `MAKEFLAGS`.** Make hands its command line's variables and flags to a nested make in that variable. Without this, `make worktree-remove DIR=<path> STAGE=<other>` resets stage `<other>` and removes the tree with its own stage left in floci, and `make -i` passes a failed reset as a success, after which git removes the tree. With it empty, the tree's `.env` decides. The alternative, `STAGE=` as an argument of the nested make, leaves the `-i` hole.
7. **The second check narrows the window and does not close it.** `remove` checks everything again just before the reset, as `method-applies-its-own-rules` asks. A change during the reset still ends as today: git refuses, the stage is gone. Cost: git's reads run twice.
8. **Other texts and orders that change,** each found by L5's report: a mistyped `DIR` gets a refusal, not a stack trace; `make worktree` renames the branch before it links; a missing `.alchemy/app.env` names `make app-start`; `StageKindError`'s two texts also name `make test-e2e`.
9. **Data model: `Worktree` gains `head` and `lock`, and its `branch` becomes an `Option`.** It is not stored. The lock is `Option<{ reason: Option<string> }>`: git has a lock with no reason, and an empty string there would be the sentinel `absence-spelled-by-its-kind` refuses.
10. **The doc of `shapeByKind` in `runtime/app.stack.ts` is deleted,** where L5's report gives it a new one: the reason it held is false, and what is left restates the code (`comment-says-why`).
11. **`AppEnvMissingError` sits in `scripts/scripts-app-env.ts`,** beside what raises it, as two root files do (`scripts/scripts-confirm.ts:4`, `scripts/scripts-program.service.ts:14`).
12. **The false reason about `drift` goes wherever it stands:** `docs/knowledge/aws.md` and `docs/knowledge/tooling.md` say it too.
13. **`docs/knowledge/aws.md` says that where a repair fails, `make reset` is the way back** (a Later item of `L4.6`). The repair does not change.

**Names**

| Unit | Was | Takes | Answers |
|---|---|---|---|
| `WorktreeState.buildGitDirs` | a split in `getMain` | what git printed | `Option<WorktreeGitDirs>` |
| `WorktreeState.buildLinked` | `buildLinkedPaths` | git's list, `-z` | `Option<ReadonlyArray<Worktree>>` |
| `WorktreePolicy.ensureUnlocked` | — | `{ lock, tree }` | `Result<void, WorktreeLockedError>` |
| `WorktreeService.setUp`, `SetUpOptions` | `create`, `WorktreeCreate` | the app, the name, `keep` | nothing |
| `WorktreeService.remove` | — | the folder, not the `Worktree` | the `Worktree` it removed |
| `ProgramError` | the pair `ChildExitError \| PlatformError`, spelled at each use | — | — |
| `AppEnvMissingError`, `WorktreeNotFoundError`, `WorktreeLockedError` | — | — | — |
| gone | `ensureFlociImage`, `buildFlociImage`, `FlociImageMismatchError`, `ProgramService.readUnchecked` | | |

**The flows**

*A removal* (`scripts/worktree/`)

```
remove-worktree ──getRemovable(dir)──▶ git rev-parse, worktree list -z, status    every check
                ──"Remove <tree> …?"──▶ the person, or --yes
                ──remove(tree)──▶ git, the same checks again
                                ──make -C <tree> reset──▶ Alchemy ──▶ the floci that serves
                                ──git worktree remove──▶ the folder; then the symlinks naming it
                ◀──the Worktree it removed──  "its branch … stays", or "stood on no branch, at …"
```

`getRemovable`, in order:

```ts
const tree = yield* fs.realPath(dir)          // NotFound → WorktreeNotFoundError
yield* getMain(tree)                          // refuses the main tree
const worktrees = yield* list()
const worktree = yield* Effect.fromOption(
  Arr.findFirst(worktrees, (listed) => listed.tree === tree),
  () => new WorktreeNotFoundError({ dir: tree }),
)
const here = yield* programs.read('git', ['rev-parse', '--show-toplevel'])
yield* Effect.fromResult(WorktreePolicy.ensureOutside(tree, here))
yield* Effect.fromResult(WorktreePolicy.ensureUnlocked(worktree))
yield* Effect.fromResult(WorktreePolicy.ensureHoldsNone(tree, worktrees))
const status = yield* readGit(['status', '--porcelain', '--untracked-files=normal'], { tree })
yield* Effect.fromResult(WorktreePolicy.ensureClean(tree, { status }))

return worktree
```

*The set-up of a worktree* ends in this order, so a rename git refuses leaves nothing behind. A rerun stays safe: a branch renamed to its own name exits 0.

```ts
if (isLinkNeeded) yield* ensureNameFree(link)
if (!keep) yield* programs.run('git', ['branch', '-m', WorktreeSetup.buildBranch(name)])
if (isLinkNeeded) yield* fs.symlink(treeName, link)   // AlreadyExists → ensureNameFree(link) again
// then the .env
```

*A start:* `drift --repair` runs with no `APP_MODE`, then `dev` with it.

**Units** (under `scripts/` unless said; neighbours at `151dc90c78`)

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `worktree/worktree.model.ts` | `Worktree` as git lists it, `WorktreeGitDirs`; two errors in, `FlociImageMismatchError` out | `:15`, `:91` |
| 2 | `worktree/worktree-state.ts` | git's output decoded once: `buildGitDirs`, `buildLinked` | its own `buildLinkedPaths` |
| 3 | `worktree/worktree-policy.ts` | six checks as `Result<void, …>`, `ensureUnlocked` new | `run-limit-policy.ts:10` |
| 4 | `worktree/worktree.service.ts` | `list` answers real paths; `setUp`, `getRemovable`, `remove`, the service's `ensureNameFree` | itself, `:122`, `:190`, `:218` |
| 5 | `worktree/{create,remove}-worktree.command.ts` | the call's name; the report from what `remove` answers | `stage/stage.service.ts:73` (`Option.match`) |
| 6 | `scripts-program.service.ts`, `stage/alchemy.client.ts` | one exported `ProgramError`; `ensureSuccess` answers nothing; `readUnchecked` goes with its one caller | `scripts-program.service.ts:14` |
| 7 | `stage/{stage-policy,stage.service,stage.model,test-e2e.command}.ts` | the kind check as a `Result`; `test-e2e` runs it too | `stage/stage.service.ts:104` |
| 8 | `stage/stage-command.ts`, `runtime/app.stack.ts` | `drift` without `APP_MODE`; false reasons out | `StageCommand.buildReset` (`stage/stage-command.ts:61`) |
| 9 | `scripts-app-env.ts`, `llm-price/refresh-llm-price.command.ts` | `AppEnvMissingError` | `scripts-confirm.ts:4` |
| 10 | `scripts/CLAUDE.md`, `Makefile`, `docs/knowledge/{aws,roadmap,tooling}.md` | what the code makes false, each in its commit | — |

**Signatures**

```ts
// worktree/worktree.model.ts
class Worktree extends Schema.Class<Worktree>('Worktree')({
  branch: Schema.Option(Schema.String),   // none on a detached HEAD
  head: Schema.String,
  lock: Schema.Option(Schema.Struct({ reason: Schema.Option(Schema.String) })),
  tree: Schema.String,
}) {}
interface WorktreeGitDirs { readonly gitDir: string; readonly commonDir: string }
WorktreeNotFoundError { dir: string }
// `<dir> is no folder git lists as a linked worktree: check git worktree list; git worktree prune drops
//  an entry whose folder is gone, git worktree repair <path> finds one moved by hand.`
WorktreeLockedError { dir: string; reason: Option.Option<string> }
// `<dir> is locked[ (<reason>)], which git worktree remove keeps: git worktree unlock <dir> first.`

// worktree/worktree-state.ts · Option.all, liftPredicate: repos/effect/packages/effect/src/Option.ts:1680, :2099
buildGitDirs(printed: string): Option.Option<WorktreeGitDirs>             // none where a line is missing
isLinked({ gitDir, commonDir }: WorktreeGitDirs): boolean
buildLinked(printed: string): Option.Option<ReadonlyArray<Worktree>>      // none where an entry lacks its path or its commit

// worktree/worktree-policy.ts · Result.fail, Result.void: repos/effect/packages/effect/src/Result.ts:316, :347
ensureStage(stage: string): Result.Result<void, StageInvalidError>
ensureLinked(tree: string, dirs: WorktreeGitDirs): Result.Result<void, WorktreeMainError>
ensureOutside(tree: string, here: string): Result.Result<void, WorktreeCurrentError>
ensureUnlocked({ lock, tree }: Pick<Worktree, 'lock' | 'tree'>): Result.Result<void, WorktreeLockedError>
ensureHoldsNone(tree: string, worktrees: ReadonlyArray<Pick<Worktree, 'tree'>>): Result.Result<void, WorktreeNestedError>
ensureClean(tree: string, { status }: { readonly status: string }): Result.Result<void, WorktreeDirtyError>

// worktree/worktree.service.ts · Effect.fromResult, fromOption, asVoid, catchReason, filterOrFail:
// repos/effect/packages/effect/src/Effect.ts:1964, :2006, :2658, :3145, :5658; forEach: :844; lstat, realPath: FileSystem.ts:198, :334
interface SetUpOptions { readonly app: string; readonly name: string; readonly keep: boolean }
// The linked worktrees, git's list without the main tree, which no removal takes; each by the
// real path of its folder, or as git prints it where the folder is gone.
list: () => Effect.Effect<ReadonlyArray<Worktree>, ProgramError>
// its last step:
Effect.forEach(worktrees, (worktree) =>
  fs.realPath(worktree.tree).pipe(
    Effect.catchReason('PlatformError', 'NotFound', () => Effect.succeed(worktree.tree)),
    Effect.map((tree) => new Worktree({ ...worktree, tree })),
  ),
)
setUp: (options: SetUpOptions) => Effect.Effect<void, /* as `create` today */>
getRemovable: (dir: string) => Effect.Effect<Worktree, ProgramError | WorktreeKeptError>
remove: (dir: string) => Effect.Effect<Worktree, ProgramError | WorktreeKeptError>
type WorktreeKeptError = WorktreeCurrentError | WorktreeDirtyError | WorktreeLockedError
  | WorktreeMainError | WorktreeNestedError | WorktreeNotFoundError                     // unexported
ensureNameFree(link: string): Effect.Effect<void, WorktreeNameTakenError | PlatformError> // unexported

// scripts-program.service.ts
type ProgramError = ChildExitError | PlatformError.PlatformError

// stage/stage-policy.ts
ensureKind(stage: string, kind: StageKind): Result.Result<void, StageKindError>

// stage/stage-command.ts
buildStart → [{ args: ['drift', '--repair', ...appStack], stage }, { args: ['dev', ...appStack], env, stage }]

// llm-price/refresh-llm-price.command.ts · ConfigProvider.fromDotEnv: repos/effect/packages/effect/src/ConfigProvider.ts:1235
const readAppEnv = ConfigProvider.fromDotEnv({ path: ScriptsAppEnv.path }).pipe(
  Effect.catchReason('PlatformError', 'NotFound', () => Effect.fail(new AppEnvMissingError())),
)
// `No .alchemy/app.env, which make app-start writes in MODE=dev and MODE=local: run it first.`
```

- `-z` ends each line of git's list with NUL, so a lock's reason of two lines stays one value. Git resolves the symlinks of a path but keeps the letter case it was given.
- `list` therefore puts each path through `fs.realPath`, so an entry's `tree` equals `fs.realPath(dir)` whatever the case. This rests on Bun, whose `realpath` answers the disk's own spelling; Node's, without `.native`, keeps the typed one (both run). The scripts and their tests run on Bun.
- `list` and `getMain` die where git's output lacks what it always prints: a tool that broke its format, which no caller settles.
- The catch in `readAppEnv` sits on the read of the file alone, so no other NotFound gets its text.
- `remove` runs the reset under one block comment that opens `WORKAROUND(no issue):`. The second handler step passes `tree`, the canonical path the person confirmed, so a symlink moved during the prompt cannot change the target.

**Examples** (each was seen red under a wrong body, `runs/wrong-bodies.txt`: 56 bodies, none stayed green; those marked *today* put back today's behaviour)

Seam `Command.runWith(removeWorktree)`, over the fake spawner and a temporary folder:

- Given a clean tree, When removed with `--yes`, Then the calls that destroy are `ALCHEMY_FLOCI_EXTERNAL=1 MAKEFLAGS= make -C <tree> reset`, then git's removal. Breaks: either variable left out (*today*).
- Given a tree git lists as `locked an agent works here`, Then `WorktreeLockedError` with that reason and no reset. Break: no `ensureUnlocked` (*today*).
- Given a list without the tree, Then `WorktreeNotFoundError` and no reset. Break: the miss accepted (*today*).
- Given a folder inside a listed tree, Then the same. Breaks: the list's first tree taken; the tree that holds the folder taken.
- Given `--dir <folder>/nope`, Then `WorktreeNotFoundError`, whose text names `git worktree list`, and nothing spawned. Break: NotFound left as it is (*today*).
- Given only the status with `--untracked-files=normal` prints `?? late.txt`, Then `WorktreeDirtyError` and no reset. Break: the plain status (*today*).
- Given a second `git status` that prints `?? late.txt`, When the person answers `y`, Then `WorktreeDirtyError` and no reset. Break: no second check (*today*).
- Given a second list that shows another branch, When the person answers `y`, Then the report names that one. Break: the first read reported (*today*).
- Given a detached tree listed after another, Then the report holds `git branch <name> 1a2b` and no `git branch -D`. Breaks: the old text (*today*); the list's first tree taken.
- Given a list that names a worktree inside `a` through a symlinked parent (`<folder>/alias/a/.claude/worktrees/c`), When `a` is removed, Then `WorktreeNestedError` naming its real path, and no reset. Break: the path as printed (*today*).
- Given a list that names `a` as `<folder>/alias/a`, Then it is reset and removed. Break: the path as printed (the third revision's body).
- Given a list with an entry whose folder is gone, Then the other checks still run ("refuses a tree that holds another worktree …"). Break: NotFound not caught.
- Given a reset that exits 2, Then exit code 2, no `git worktree remove`, the symlink kept. Break: the failure ignored.

Seam `Command.runWith(createWorktree)`:

- Given a list that names the tree itself as `<folder>/alias/agent-1`, When set up twice, Then `PORT_BASE` stays 3010. Break: the path as printed (*today*).
- Given `git branch -m wt/x` exits 128, Then exit code 128, no link, no `.env`. Break: the link before the rename (*today*).
- Given a file that appears at the link's path during the rename, Then `WorktreeNameTakenError`. Break: AlreadyExists passed.

Seams of the stage and the prices:

- `testE2e`: Given `-s prod`, Then `StageKindError` naming `make app-deploy`, nothing spawned. Break: no kind check (*today*).
- `startApp`: Given any mode, Then `drift` is recorded without `APP_MODE` and `dev` with it. Breaks: it on both (*today*), on neither.
- `refreshLlmPrice`: Given no `.alchemy/app.env`, Then `AppEnvMissingError` naming `make app-start`. Break: no catch (*today*).

Pure cases, at their lowest unit:

- `WorktreeState.buildLinked`: on a branch, detached, locked for a reason of two lines, locked for none, an entry with no path. Breaks: the main tree kept, the empty reason kept, the bad entry dropped, the lines cut at newlines, `refs/heads/` kept.
- `WorktreeState.buildGitDirs`, `isLinked`; each `WorktreePolicy.<fn>` and `StagePolicy.ensureKind` pass and refuse.
- `WorktreeSetup.buildPortBase`, a property (`it.prop`; neighbour `application/core/chat/__tests__/domain/chat-context/chat-context-cutter.test.ts:184`): at least a step from every base taken, and past the main tree's; and a table row at each edge of the step. Break: the step one shorter. At the lower edge the property alone is red in 19 of 20 runs, at the upper one in 10 of 20; the rows `[3001]` and `[3019]` make the file red in 20 of 20 at each, so `[3019]` is what holds the upper edge.

The three cases of another spelling use a symlink to the fixture's folder. The scripts' tests already run on the real `BunFileSystem` in a temporary folder and link there, so no fake is added, and a Linux disk, which opens no folder by a second letter case, has this mismatch too.

Test forms: a `describe('<Group>.<fn>')` per function in the three worktree files; `Struct.pick` for an error's fields; `alchemy` (`alchemy.test-util.ts`), `printWorktrees` (`git.test-util.ts`) and `layerStageCliTest` (`cli.test-layer.ts`) in the shared support. `recordSpawner(exitCode, answers)`: an answer is a text or `{ exitCode }` and serves every call; a list of them is a script, and a call past its end dies.

**Assumed** (the first three are the settled Shape's, the fourth is new)

- `[N:ai] Assumed:` (`decided`, `minimal-inside-each-unit`) **does `drift` still get `APP_MODE`?** Picked: no, `dev` alone, as by reading `drift` never runs the stack's program. Touches row 8. Other option: only the texts are corrected.
- `[N:ai] Assumed:` (`decided`, `method-applies-its-own-rules`) **what `remove` takes and answers.** Picked: the folder in, the tree its own check read out. Touches rows 4, 5. Other option: a `Worktree` in, nothing out; then the report can name the branch the tree stood on before the prompt.
- `[N:ai] Assumed:` (`decided`, `PutOptions` in `packages/aws/s3/s3.client.ts:20`) **the options type of `setUp`.** Picked: `SetUpOptions`; `WorktreeSetUp` is one letter's case from the class `WorktreeSetup`. Touches row 4.
- `[N:ai] Assumed:` (`decided`, part 363 and the chat as built) **is `WorktreeGitDirs` an interface or a `Schema` class?** Picked: the interface, as settled. The built chat keeps hand-written interfaces for values computed and passed on (`ChatContextCut`, `application/core/chat/domain/chat-context/chat-context-cutter.ts:10`; `UserMessageParts`, `application/core/chat/domain/message/message-factory.ts:15`). Touches row 1. Other option: a class, as `Worktree` is; it adds a constructor's check to two strings nobody decodes.

One question is left for the owner: Decision 1.

**Rules the step changes:** none. Three lines of `scripts/CLAUDE.md` change with the code (Decision 4), and are in the main diff: docker leaves the list of effects (commit 1); `test-e2e` joins the kind check (commit 10); `start-app` hands `APP_MODE` to `dev` alone (commit 11). The step does not wait for L11's rules diff: its code meets today's text and that one's.

**What each added thing is for** (`behaviour-only-as-asked`)

| Added | Asked by | Lost without it |
|---|---|---|
| `WorktreeLockedError`, `ensureUnlocked` | part 274 | a locked tree's stage |
| the second check in `remove` | part 274 | the stage of a tree changed during the prompt |
| the kind check of `test-e2e` | part 274 | a deploy's stage name used on floci |
| `ALCHEMY_FLOCI_EXTERNAL=1` | part 285 (1) | every tree's stage, where a reset recreates floci |
| the detached tree's text | part 285 (2) | the name of its last commit |
| `WorktreeNotFoundError` for a folder git does not list | a loss of stored data | that folder's stage, or another repository's |
| `--untracked-files=normal` | a loss of stored data | the untracked file and the stage |
| real paths in `list` | a loss of stored data; Decision 1, not answered yet | a worktree inside the removed one, with its uncommitted files |
| `MAKEFLAGS=` | a loss of stored data | another tree's stage, or this one's left behind |
| `WorktreeNotFoundError` for a missing folder, `AppEnvMissingError`, the link after the rename | L5's report | a stack trace for a typing slip; a link left by a set-up that failed |

**What a person running `make` can see**

1. `make worktree-remove` refuses a locked tree, naming the lock's reason, before anything is reset (commit 5; part 274).
2. It refuses a folder git does not list as a linked worktree, another repository's tree among them, where it ran that folder's `make reset` (commit 5; a loss of stored data).
3. Given a folder that does not exist, it prints one sentence that names `git worktree list`, not a stack trace (commit 5; L5's report).
4. Of a detached tree it prints the commit and the command that keeps it, not `its branch  stays` with a blank name (commit 5; part 285).
5. It refuses a tree with untracked files whatever git's config hides (commit 6; a loss of stored data).
6. It checks again after the prompt, and reports the branch the tree stood on then (commit 7; part 274).
7. Its reset starts and recreates no floci. It no longer refuses a tree whose Alchemy pins another image, nor a machine where docker does not answer; with floci down, a tree whose stage holds resources stays (commit 1; part 285).
8. `STAGE=<other>` or `-i` on its command line no longer reaches the reset (commit 8; a loss of stored data).
9. `make worktree` with a name another branch has, or on a detached HEAD, leaves no link and no `.env` (commit 9; L5's report).
10. `make test-e2e STAGE=prod` or `STAGE=pr-<n>` is refused; `make help` says so, and the refusals of the other stage commands name `make test-e2e` too (commit 10; part 274).
11. `make llm-prices` with no `.alchemy/app.env` prints one sentence that names `make app-start` (commit 12; L5's report).
12. `make worktree-remove` refuses a tree that holds another worktree also where git lists that one in another letter case (commit 4; a loss of stored data).
13. `make worktree`, run again in a tree git lists in another letter case, keeps its port base (commit 4; the same fix).

`make app-start` looks the same: its `drift` now runs without `APP_MODE`, which by reading nobody there reads (commit 11). A user of the app sees nothing.

**Visible check**

```sh
bun --bun vitest run --project unit scripts
git grep -nE "FlociImage|readUnchecked|plan another shape|plans the shape" -- scripts runtime docs/knowledge   # nothing
make check
```

The first two were run on the draft: 115 cases passed, and the search prints nothing. `make check` is the building session's.

**Commits** (the settled cut of 11 and the fix of Decision 1; each checked alone over the ones before it, on `1b3e00b3bf`: type check, lint, format, unit tests, `make doc-lint`, all exit 0, `runs/commit-<n>-checks.txt`; before the first, 562 unit cases)

| # | Commit | Holds | Source | Tests | Docs that go with it | Unit cases | Red over the source before it |
|---|---|---|---|---|---|---|---|
| 1 | `:bug: fix` Reset a removed tree on the floci that serves | rows 1 to 4, 6: the guard and `readUnchecked` out | 5 files, +15 −79 | +27 −144 | `scripts/CLAUDE.md`, `roadmap.md` (the workaround's row, two anchors), `tooling.md` | 554 | 2 cases |
| 2 | `:white_check_mark: test` Give the scripts' tests one form | the test forms, the port property | — | +202 −137 | `tooling.md`, `roadmap.md` (an anchor) | 556 | none, as it should |
| 3 | `:recycle: refactor` Answer the scripts' checks as results | rows 1 to 7, no behaviour | 10 files, +163 −110 | +149 −110 | — | 561 | the changed signatures and git's `-z` list alone |
| 4 | `:bug: fix` Compare worktrees by their real paths | row 4, `list` | 1 file, +18 −2 | +55 −0 | — | 563 | 2 cases |
| 5 | `:bug: fix` Refuse a tree git locks or does not list | rows 1, 3 to 5 | 4 files, +73 −28 | +123 −6 | `tooling.md` | 572 | two files do not load; each case by its own wrong body |
| 6 | `:bug: fix` Count untracked files whatever git's config | rows 3, 4 | 2 files, +4 −2 | +5 −3 | — | 572 | 1 case |
| 7 | `:bug: fix` Check a tree again after the prompt | rows 4, 5 | 2 files, +19 −12 | +38 −0 | `tooling.md` | 574 | 2 cases |
| 8 | `:bug: fix` Keep make's own line from the reset | row 4 | 1 file, +6 −1 | +10 −3 | `tooling.md` | 574 | 4 cases |
| 9 | `:bug: fix` Link a worktree after its branch's rename | row 4 | 1 file, +26 −13 | +43 −0 | `tooling.md` | 576 | 1 case; the late file by its own wrong body |
| 10 | `:bug: fix` Refuse a deploy's stage to the e2e run | row 7 | 3 files, +12 −6 | +18 −2 | `Makefile`, `scripts/CLAUDE.md` | 577 | 1 case |
| 11 | `:recycle: refactor` Hand APP_MODE to dev alone | row 8 | 3 files, +5 −9 | +25 −24 | `scripts/CLAUDE.md`, `aws.md`, `tooling.md`, `roadmap.md` (two anchors) | 577 | 5 cases |
| 12 | `:bug: fix` Name make app-start where app.env is missing | row 9 | 2 files, +15 −2 | +26 −0 | `roadmap.md` (the entry out, an anchor) | 578 | the file does not load; red by its own wrong body |

- Commit 3 holds one interim form: today's pair of folder and branch is `RemovableWorktree` there, as `Worktree` now names git's entry, and it goes in commit 5 with `git branch --show-current`. Folding the two would mix the new refusals into the change of forms.
- Commit 11 is a `refactor`: the repair does the same, so a person sees no change. The message of each `fix` names its items of "What a person running `make` can see".
- **Commit 4 stands alone and stands there.** It is one behaviour with its cases (`one-change-per-commit`), which a reader reviews without opening another commit. It follows commit 3, where `list` first answers a `Worktree` per entry, and precedes commit 5, whose lookup would otherwise refuse a tree listed in another letter case, a fault today's code does not have.
- It holds the cases of the nested tree and of the port base, both red over commit 3. The third case, "removes a tree git lists by another path", lands in commit 5 with the lookup it guards: before the lookup no list can refuse that tree.
- If the owner says "no", commit 4 is not made, the third case leaves commit 5, and the lines of the option's patch in `tooling.md` go into commit 5.
- Commit 2's message says of the property what was run: "Decision: a table row holds each edge of the port step, since the property alone does not. With the step one shorter, 20 runs each: the property alone is red in 19 at the lower edge and 10 at the upper one, the whole file in 20 at each; the row `taken: [3019]` holds the upper edge."
- Whole: source 16 files, +325 −233; tests 16 files, +667 −375; docs and `Makefile` 5 files, +42 −38.

**Cases removed or edited, by commit** (for the messages; no claim is lost: `removed-case-leaves-its-claim-proven`, `red-test-questions-the-code-first`)

| # | Case that goes or changes | What it held | The case that holds it now |
|---|---|---|---|
| 1 | remove, "resets the stage …, floci $floci" (edited) | the reset, git's removal, the symlink, the branch kept | "resets its stage on the floci that serves, …" (from commit 8 "its own stage"): one row, as floci is no longer read |
| 1 | remove, "removes a tree with no Alchemy installed, whose floci image is unknown"; the row "a tree whose floci image differs from the running one"; policy, "passes a tree whose floci runs $floci", "refuses a tree whose pinned image differs …"; state, "builds the floci image a tree's Alchemy pins …" | the guard | none: the behaviour goes with them (part 285) |
| 2 | start-app and reset, "refuses $stage, naming make app-deploy, …", the row `pr-12` | a pull request's stage refused | `StagePolicy.ensureKind`, "refuses pr-12 to a dev command"; the row `prod` stays as "refuses a stage of a deploy before it runs anything, naming make app-deploy" |
| 2 | the worktree files' cases (moved) | each as it was | the same titles under `describe('<Group>.<fn>')` |
| 3 | `ensureLinked`, "refuses git dirs of one line" | a missing common dir stops the command | `WorktreeState.buildGitDirs`, "builds the git dirs of one line": none, on which `getMain` dies |
| 3 | `ensureLinked`, "passes a linked worktree, handing back git's common dir" (edited) | it passes; the common dir | "passes a linked worktree"; the dir by `buildGitDirs`, "… of both lines", and by create's cases, whose `.env` is read from the main tree |
| 3 | `buildLinkedPaths`, "builds the linked worktrees' paths of git's list, the main tree left out" | the paths, the main tree out | `buildLinked`, "builds $name of git's list, the main tree left out" |
| 3 | the cases of `WorktreePolicy` and `StagePolicy` (edited) | pass and refuse | the same titles, the answer read as a `Result` |
| 3 | create's and remove's cases with a list (edited) | as before | the same, over the list as `-z` prints it |
| 6 | remove, the row "a tree with uncommitted work" (a modified file) | such a tree refused by the command | `WorktreePolicy.ensureClean`, "refuses a tree with uncommitted work"; the command's row "a tree with a file git does not track, …" |
| 8 | remove, the three cases that read the reset's call (edited) | the reset as spawned | the same, with `MAKEFLAGS=` |
| 11 | start-app, "… runs both in --mode $mode", and the cases that read the repair's call; `StageCommand.buildStart` (edited) | `APP_MODE` on both commands | the same, `APP_MODE` on `dev` alone |

Commits 1, 8 and 11 change the asked call, commit 3 a signature; no case was wrong before. Of the second revision's own cases two are not here: `ensureListed` passes and refuses. The command's rows "a tree git's list leaves out" and "a folder inside a worktree", and the detached tree listed second, hold the lookup.

**Size:** one topic of one workspace with its callers; one build holds it.

**For the main session**

- L9 edits `runtime/app.stack.ts` after this step.
- `lab.md` already holds the review's three leftovers (R13, D7, D8) for L7's close, and the audit's bare `Service` names are a roadmap item.

**For `Later`**

- `WorktreePolicy.ensureHoldsNone` does not say none of what (other worktrees), which its doc and its error do (`scripts/worktree/worktree-policy.ts:42`; the audit, K4). No source names the word to use.
- `getMain` reads the main tree's path and refuses the main tree itself, and `getRemovable` calls it for the refusal alone (`scripts/worktree/worktree.service.ts:108`, `:193`; the audit, K3 and K4). It joins D7, the main tree read from git's list.
- `docs/knowledge/architecture.md:355` names `StageService`'s `dev`, where the method is `start`; it was false before this step.

**What was run** (`runs/`)

- `commit-0-checks.txt` to `commit-12-checks.txt`: the five checks on the base and on each commit, in a clean copy of `1b3e00b3bf`, all exit 0. `option-checks.txt`: the same over the option's patch, 575 unit cases. `apply.txt`: the whole diff and the twelve in turn give one tree there, and the option applies over it. Commits 1 to 3 are the third revision's, unchanged.
- `new-cases-over-the-third-revision.txt`: the three new cases are red over the third revision's `worktree.service.ts`, the other 112 green.
- `wrong-bodies.txt`: 56 wrong bodies, each red; two are new, the path kept as printed and NotFound not caught. `red-over-the-commit-before.txt`: each commit's tests over the source before it. `port-property.txt`: the property alone apart from the whole file.
- `letter-case.txt`: the draft's own commands (`bun scripts/main.ts …`), with real git and make, in a repository of mine on a Mac disk, whose `reset` only prints; then the third revision's code in the same three cases.

| Case | Third revision | This one |
|---|---|---|
| remove `wt-P`, which holds a tree listed under `WT-P` | reset, removed, the inner file gone, exit 0 | refused, naming the inner tree, the file kept, exit 1 |
| remove a tree listed under `case/` in the folder `Case` | refused as not listed, exit 1 | reset and removed, exit 0 |
| `create-worktree` twice in such a tree | `PORT_BASE` 3010, then 3020 | 3010, then 3010 |

  With an entry in the list whose folder is gone, another tree is still removed. Run from inside the tree through another letter case, the removal is still refused.
- The third revision's `runs/scratch-repository.txt` (locked, missing, moved, unlisted and detached trees, a hidden untracked file, a failed reset, a taken branch name) was not run again: of the source it ran, only `list` differs.

**Unverified:**

- `alchemy drift` without `APP_MODE` was not run. That it ignores the value is read from `repos/alchemy/packages/alchemy/src/Alchemist/Drift.ts` and `Operations.ts:123-148`.
- The reset under the switch was run by the research alone (L7's Notes), never with another image, `FLOCI_*` setting or port, nor with Docker or floci down: those lines of Decision 2 rest on reading.
- `MAKEFLAGS` rests on runs of GNU Make 3.81 alone.
- A tree stopped in a rebase is listed as detached (the first review's run), so its report says it stood on no branch though its branch exists. The hash is right.
- `make check`, CI and the e2e run were not run (not allowed here).
- The `InvalidVpcID.NotFound` row in `aws.md` rests on the lab's record of 2026-12-23.
- The fix was run on a Mac disk that ignores letter case, on Bun 1.5.0. Neither it nor its cases were run on Linux.
- That today's code deletes the nested tree, removes the tree listed in another case, and moves the port base is the review's run, not repeated here; the third revision's code was run.
