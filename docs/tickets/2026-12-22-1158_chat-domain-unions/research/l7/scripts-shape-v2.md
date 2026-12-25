### Shape

**Output.** `make worktree-remove`, `make worktree` and `make test-e2e` check everything they can before they destroy or write anything.
- The checks are plain `Result` functions, and git's output is decoded once into named values.
- A removal's reset can neither recreate the floci container nor reset another tree's stage.
- No text says any more that `drift` plans a shape.

The code is drawn whole in `scripts-shape-v2.diff`, with my pick of each of the three owner's lines.

#### Already there

- **Refusals and their form**: `Data.TaggedError` with `CliError.userMessage` (`scripts/worktree/worktree.model.ts:15-80`).
- **Checks as `Result`**: `application/core/chat/domain/run-limit/run-limit-policy.ts:10`, called as at `application/core/chat/services/run-limiter.ts:48`.
- **NotFound turned into a refusal**: `scripts/worktree/worktree.service.ts:134`.
- **The kind check** in `start`, `deploy` and `reset`: `scripts/stage/stage.service.ts:90,99,104`.
- **Variables for a child**: `ProgramService.run` takes `env` and keeps the parent's environment (`extendEnv`).
- **A double that answers in turn**: `layerTerminalTest` (`scripts/__tests__/testing/terminal.test-fake.ts:12`), `sendScripted` (`kernel/llm/__tests__/llm-call.test.ts:42`).
- **CI** runs `make test-e2e STAGE=app-template_ci`, a tree's kind, so the new refusal does not touch it.
- **Stays as it is:** `getMain`'s `rev-parse`, the subcommand names, the port rule, a link kept "wherever it points", and the state store's comment at `runtime/app.stack.ts:166-169`, which is true.

#### Decisions

**Three lines are the owner's** (1 to 3). The rest follow from the report, his answers in part 274, or a rule.

**1. `[D:ai]` How does a removal keep the shared floci container?**

Alchemy keeps one container for all trees. It recreates it, emptying every tree's stage, when a run asks for another image, other `FLOCI_*` settings or other ports (`repos/alchemy/packages/aws/src/Local/Floci.ts:578-625`). A removal runs the tree's `make reset`, so it can cause that. Today a guard compares one of those causes, the image pinned in the source.

- **(a) Keep the guard, corrected.** In full in `option-a-guard.diff`, a patch over the draft.
```diff
 // scripts/worktree/worktree.service.ts
-const running = yield* programs.readUnchecked('docker', ['inspect', '--format', '{{.Config.Image}}', 'alchemy-floci'])
+const id = yield* programs.read('docker', ['ps', '--filter', `name=^${flociContainer}$`, '--format', '{{.ID}}'])
+if (Str.isEmpty(id)) return
+const running = yield* programs.read('docker', ['inspect', '--format', '{{.Config.Image}}', flociContainer])
```
- **(b) Tell Alchemy that floci is not its own to manage.** Its own switch does that.
```diff
 // scripts/worktree/worktree.service.ts
-yield* programs.run('make', ['-C', tree, 'reset'])
+yield* programs.run('make', ['-C', tree, 'reset'], { env: { ALCHEMY_FLOCI_EXTERNAL: '1', MAKEFLAGS: '' } })
```

What each does:

| Situation | (a) guard | (b) switch |
|---|---|---|
| floci serves, same image | reset, removed | the same |
| floci serves, the tree pins another image | refused: `<dir> runs floci on <image>, alchemy-floci on <running>: …` | reset on the running floci, removed |
| `ALCHEMY_FLOCI_IMAGE`, a `FLOCI_*` setting or other ports ask for a new container | **not seen: every tree's stage is lost** | reset, removed |
| Docker down | refused with docker's own error, `ChildExitError`; also a tree with no stage left, which is removable today | a tree with resources: refused by Alchemy, `external floci server unavailable at http://localhost:4566`; a tree with none left: removed |
| Docker up, floci stopped | reset, which starts floci as today | a tree with resources: the same refusal, until `docker start alchemy-floci` or a `make app-start` |
| `Floci.ts` with no pin | stops with a defect | does not matter |

- **Can the reset still recreate the container under (b)?** Not by a path I found. The switch returns before any docker call (`Floci.ts:515-533`), and the functions that destroy or stop floci have no caller.
- **Does the switch arrive?** Yes, by a run for `ProgramService.run` → `make` → nested `make`, and by reading for `scripts/main.ts reset` → Alchemy's CLI, where the process's variable wins over `.env`.
- **The approved refusal "a docker that cannot answer" (part 274)** goes under (b), as no command asks docker any more. What it protects stays: a floci that does not answer fails the reset, and git's removal never runs.
- **What a refusal under (b) looks like**: Alchemy's text, then `make: *** [reset] Error <n>`. The tree and its stage stay.
- **Size**: (a) adds 92 source and 94 test lines to the draft, with a regular expression over a library's source and a test that compares the copies.
- **The report's build note asked for `docker ps --all`.** (a) departs from it: a stopped floci has already lost every resource, so recreating it loses nothing more.

My pick: **(b)**. It covers every cause, and it deletes code. **Do we take (b)?**

**2. `[D:ai]` A detached tree whose commit no branch or tag holds: say it, or refuse it?**

`git status` is clean there and `git worktree remove` succeeds, so such commits lose their last name. The report names the commit either way.

- **(a) The text alone.**
```diff
 // scripts/worktree/remove-worktree.command.ts
-`Removed ${tree}; its branch  stays: git branch -D  deletes it.`
+`Removed ${tree}, which stood on no branch, at ${head}: git branch <name> ${head} keeps its commits.`
```
  Refuses nothing. The commit stays readable by its hash until git prunes it, two weeks by default (`git help gc`). It is lost if nobody reads the line in that time.
- **(b) Also refuse before the reset.** In full in `option-refuse-lost-commits.diff`; 34 source and 13 test lines.
```diff
 // scripts/worktree/worktree.service.ts, getRemovable
+const ref = yield* programs.read('git', ['for-each-ref', '--count=1', `--contains=${worktree.head}`])
+yield* Effect.fromResult(WorktreePolicy.ensureCommitsKept(worktree, { ref }))
```
  Refuses with `<dir> stands at <hash>, on no branch, and no branch or tag holds that commit: git branch <name> <hash> first.` It loses the one-step removal of a throwaway detached tree, and it is a fifth refusal nobody asked for.

My pick: **(a)**. The loss is recoverable, and no tree here was detached when the review looked. **Do we take the text alone?**

**3. `[D:ai]` When do the lines of `scripts/CLAUDE.md` change?**

The Intent's No-go says "No edit of a rule or a `CLAUDE.md` line before the code is accepted". `one-change-per-commit` asks a commit to carry its docs. You lifted the No-go for L4 alone. Three commits here make a line false (1, 9 and 10).

- **(a) Each line in the commit that makes it false**, as in L4.
```diff
 # scripts/CLAUDE.md, commit 9
-- A stage runs under its kind's commands alone (`StagePolicy.ensureKind`): `start-app` and
-  `reset` take a tree's stage, …
+- A stage runs under its kind's commands alone (`StagePolicy.ensureKind`): `start-app`,
+  `test-e2e` and `reset` take a tree's stage, …
```
  Cost: the No-go is bent once more, and a rejected round takes its line back with it.
- **(b) One commit after acceptance.** The same lines, together. Cost: until then every agent that opens `scripts/` reads three false lines, and those commits are not whole by themselves.

My pick: **(a)**. No rule file changes either way. **Do we lift the No-go for L7's `scripts/CLAUDE.md` lines?**

**4. What each refusal saves.**

| Refusal | Lost without it |
|---|---|
| a locked tree (part 274) | its stage's data: today the reset runs, then git refuses with exit 128 |
| a tree changed during the prompt (part 274) | the same |
| `test-e2e` on `prod` or `pr-<n>` (part 274) | nothing on AWS, by reading; a deploy's stage name is used on floci |
| a tree git does not list | its stage: today `make -C <tree> reset` runs first, even another repository's `Makefile` |
| an untracked file hidden by `status.showUntrackedFiles=no` | the file and the stage: git then deletes both with exit 0 (seen on git 2.54.0) |

The last two are fixes of a loss of stored data, which `behaviour-only-as-asked` counts as asked. The unlisted tree also covers a `DIR` that is a subfolder of a tree.

**5. The reset gets an empty `MAKEFLAGS`.** `make worktree-remove DIR=<path> STAGE=<other>` hands `STAGE` to the nested `make`, which would reset stage `<other>` and then remove the tree with its own stage left in floci. Make passes command-line variables and flags to a nested make in the `MAKEFLAGS` variable, and `ProgramService.run` keeps the parent's environment.
   - Probed on GNU Make 3.81: with it empty, `STAGE` no longer counts as given on the command line, so `Makefile:22` drops it and the tree's `.env` decides.
   - It also stops `make -i` from passing a failed reset as a success, after which git would remove the tree.
   - The alternative, `STAGE=` as an argument of the nested make, leaves the `-i` hole.

**6. The re-check narrows the window and does not close it.** `remove` checks everything again just before the reset, as `method-applies-its-own-rules` asks. A change during the reset still ends as today: git refuses, the stage is gone. Cost: git's reads run twice.

**7. Other texts and orders that change**, each named by the report:
   - a mistyped `DIR` gets a refusal, not a stack trace (scripts-8);
   - a detached tree's report names its commit (scripts-7);
   - `make worktree` renames the branch before it links (scripts-4);
   - a missing `.alchemy/app.env` names `make app-start` (scripts-23);
   - `StageKindError`'s two texts also name `make test-e2e`.

**8. Data-model row: `Worktree`** gains `head` and `lock`, and its `branch` becomes an `Option`. It is not stored. The lock is `Option<{ reason: Option<string> }>`: git has a lock with no reason, and an empty string for that case would be the sentinel `absence-spelled-by-its-kind` refuses.

**9. A departure from runtime-1.** Its "Becomes" gives `shapeByKind` a new doc. The doc is deleted instead: the reason it held is false, and what is left restates the code (`comment-says-why`).

**10. The root's `scripts-*` files keep their refusal beside what raises it**, as two neighbours do (`scripts/scripts-confirm.ts:4`, `scripts/scripts-program.service.ts:14`), so `AppEnvMissingError` sits in `scripts/scripts-app-env.ts`.

**11. Where the report was off:**
   - scripts-10 is a form finding: a missing line already dies today.
   - The false reason about `drift` also stands in `docs/knowledge/aws.md:147,155` and `docs/knowledge/tooling.md:174,242,284`.

**12. `docs/knowledge/aws.md` is corrected** from the Later item of `L4.6`: where the repair fails, `make reset` is the way back. The repair itself does not change.

#### Rows

All still to build. Row 9 and the entry at `docs/knowledge/roadmap.md:934-935` sit on L4's code; the rest applies to `HEAD`.

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `scripts/worktree/worktree.model.ts` | `Worktree`, `WorktreeGitDirs`, two errors in, one out | `:15-80`, `:91` |
| 2 | `scripts/worktree/worktree-state.ts` | git's output decoded | `:35-40` |
| 3 | `scripts/worktree/worktree-policy.ts` | seven checks as `Result` | `run-limit-policy.ts:10` |
| 4 | `scripts/worktree/worktree.service.ts` | `setUp`, `getRemovable`, `remove` | itself `:122-218` |
| 5 | `scripts/worktree/{create,remove}-worktree.command.ts` | the call's name; the report | `scripts/stage/stage.service.ts:73` |
| 6 | `scripts/scripts-program.service.ts`, `scripts/stage/alchemy.client.ts` | one exported `ProgramError`; `readUnchecked` goes with its one caller | `:14` |
| 7 | `scripts/stage/{stage-policy,stage.service,stage.model,test-e2e.command}.ts` | the kind check | `stage.service.ts:104` |
| 8 | `scripts/stage/stage-command.ts`, `runtime/app.stack.ts:30-33` | `drift` without `APP_MODE`; false reasons out | `StageCommand.buildReset` |
| 9 | `scripts/scripts-app-env.ts`, `scripts/llm-price/refresh-llm-price.command.ts` | `AppEnvMissingError` | `scripts/scripts-confirm.ts:4` |
| 10 | Docs | listed below | |

**1. Model**
```ts
/** `tree` its folder, at the commit `head`, on its `branch`, none on a detached HEAD, under its `lock`. */
export class Worktree extends Schema.Class<Worktree>('Worktree')({
  branch: Schema.Option(Schema.String),
  head: Schema.String,
  lock: Schema.Option(Schema.Struct({ reason: Schema.Option(Schema.String) })),
  tree: Schema.String,
}) {}
export interface WorktreeGitDirs { readonly gitDir: string; readonly commonDir: string }

class WorktreeNotFoundError { dir: string }
// `<dir> is no folder git lists as a linked worktree: check git worktree list; git worktree prune drops an
//  entry whose folder is gone, git worktree repair <path> finds one moved by hand.`
class WorktreeLockedError { dir: string; reason: Option.Option<string> }
// `<dir> is locked[ (<reason>)], which git worktree remove keeps: git worktree unlock <dir> first.`
```
`FlociImageMismatchError` goes.

**2. State** (`Option.all` `repos/effect/packages/effect/src/Option.ts:1680`, `Option.liftPredicate` `:2099`)
```ts
const findAttribute = (lines: ReadonlyArray<string>, { name }: { readonly name: string }): Option.Option<string>

static readonly buildGitDirs = (printed: string): Option.Option<WorktreeGitDirs>
static readonly isLinked = ({ gitDir, commonDir }: WorktreeGitDirs): boolean
/** `git worktree list --porcelain -z` but the main tree; none where an entry lacks its path or its commit. */
static readonly buildLinked = (printed: string): Option.Option<ReadonlyArray<Worktree>>
```
`-z` ends each line with NUL, so a lock's reason of two lines stays one value. `buildLinkedPaths` and `buildFlociImage` go. Git prints canonical paths, so `tree` equals `fs.realPath(dir)` (probed).

**3. Policy** (`Result.void` `repos/effect/packages/effect/src/Result.ts:318`, `Result.fromOption` `:453`)
```ts
ensureStage(stage: string): Result<string, StageInvalidError>
ensureLinked(tree: string, dirs: WorktreeGitDirs): Result<void, WorktreeMainError>
ensureListed(tree: string, worktrees: ReadonlyArray<Worktree>): Result<Worktree, WorktreeNotFoundError>   // new
ensureOutside(tree: string, here: string): Result<void, WorktreeCurrentError>
ensureUnlocked({ lock, tree }: Pick<Worktree, 'lock' | 'tree'>): Result<void, WorktreeLockedError>         // new
ensureHoldsNone(tree: string, worktrees: ReadonlyArray<Pick<Worktree, 'tree'>>): Result<void, WorktreeNestedError>
ensureClean(tree: string, { status }: { readonly status: string }): Result<void, WorktreeDirtyError>
```

**4. Service** (`Effect.fromResult` `repos/effect/packages/effect/src/Effect.ts:1964`, `fromOption` `:2006`, `catchReason` `:3145`, `filterOrFail` `:5658`, `lstat` `FileSystem.ts:198`)
```ts
export interface SetUpOptions { app; name; keep }   // was WorktreeCreate
type WorktreeKeptError = /* the six refusals of a removal */

readonly list: () => Effect<ReadonlyArray<Worktree>, ProgramError>
readonly setUp: (options: SetUpOptions) => Effect<void, /* as `create` today */>
readonly getRemovable: (dir: string) => Effect<Worktree, ProgramError | WorktreeKeptError>
readonly remove: (dir: string) => Effect<Worktree, ProgramError | WorktreeKeptError>
```
- **`list`** dies where `buildLinked` answers none, as `getMain` does where `buildGitDirs` does.
- **`getRemovable`**, in order: `realPath` (NotFound → `WorktreeNotFoundError`), `getMain`, `list`, `ensureListed`, `ensureOutside`, `ensureUnlocked`, `ensureHoldsNone`, then `ensureClean` over `git status --porcelain --untracked-files=normal`. `git branch --show-current` goes, as the list holds the branch.
- **`remove`** opens with `const worktree = yield* getRemovable(dir)`, runs the reset of decisions 1 and 5 under one block comment that opens `WORKAROUND(no issue):`, then git's removal and the links as today, and answers `worktree`.
- **`setUp`** ends in this order:
  1. `ensureNameFree(link)`: `lstat`; NotFound is free, a link is kept, anything else is `WorktreeNameTakenError`.
  2. `git branch -m`.
  3. `symlink(treeName, link)`; on AlreadyExists `ensureNameFree(link)` again.
  4. `.env`.

  A rerun stays safe: renaming a branch to its own name exits 0 (probed).

**5. The removal's handler**
```ts
const { tree } = yield* worktrees.getRemovable(flags.dir)
yield* Confirmation.ask(`Remove ${tree} and destroy its stage, its dev data with it?`, { confirmed: flags.yes })
const removed = yield* worktrees.remove(tree)
yield* Console.log(describeRemoved(removed))
```
`tree` is the canonical path that was confirmed, so a symlink moved during the prompt cannot change the target.

**6.** `export type ProgramError = ChildExitError | PlatformError.PlatformError`, used everywhere the pair stood.

**7.** `StagePolicy.ensureKind(stage: string, kind: StageKind): Result.Result<void, StageKindError>`. `testE2e` opens with `yield* Effect.fromResult(StagePolicy.ensureKind(stage, 'dev'))`. The command's description ends "; prod and pr-<n> refused".

**8.** `buildStart` answers `[{ args: ['drift', '--repair', ...appStack], stage }, { args: ['dev', ...appStack], env, stage }]`.

**9.** The catch sits on `ConfigProvider.fromDotEnv` alone (`repos/effect/packages/effect/src/ConfigProvider.ts:1235`), so no other NotFound gets this text:
```ts
const readAppEnv = ConfigProvider.fromDotEnv({ path: ScriptsAppEnv.path }).pipe(
  Effect.catchReason('PlatformError', 'NotFound', () => Effect.fail(new AppEnvMissingError())))
// `No .alchemy/app.env, which make app-start writes in MODE=dev and MODE=local: run it first.`
```

**10. Docs**
- `scripts/CLAUDE.md`: docker leaves the list of effects; `test-e2e` joins the kind check; `start-app` hands `APP_MODE` to `dev` alone.
- `Makefile:176`: the help of `test-e2e`.
- `docs/knowledge/tooling.md`: the double's line, the `drift` lines, the paragraphs on `make worktree` and `make worktree-remove`.
- `docs/knowledge/aws.md`: `:146-149`, `:155`, one row under "When the stand fails".
- `docs/knowledge/roadmap.md`: the workaround's row at `:493`; the entry at `:934-935` goes.

#### Examples

Every command case runs through `Command.runWith` over the fake spawner. "Break" is the edit that turned the case red in my copy. Those marked (today) put back today's behaviour.

| Given / When / Then | Break |
|---|---|
| a clean tree / remove `--yes` / the reset recorded as `ALCHEMY_FLOCI_EXTERNAL=1 MAKEFLAGS= make -C <tree> reset`, then git's removal | either variable left out (today) |
| a tree listed as `locked an agent works here` / remove `--yes` / `WorktreeLockedError` with the reason, no reset | no `ensureUnlocked` (today) |
| the second `git status` prints `?? late.txt` / remove, answer `y` / `WorktreeDirtyError`, no reset | no re-check (today) |
| the second list shows another branch / remove, answer `y` / the report names that one | the first read reported (today) |
| only the status with `--untracked-files=normal` prints `?? late.txt` / remove `--yes` / `WorktreeDirtyError`, no reset | the plain status (today) |
| `--dir <folder>/nope` / remove / `WorktreeNotFoundError` naming `git worktree list`, nothing spawned | NotFound left as it is (today) |
| a tree git's list lacks / remove `--yes` / `WorktreeNotFoundError`, no reset | the miss accepted (today) |
| a detached tree / remove `--yes` / the report holds `git branch <name> 1a2b`, no `git branch -D` | the old text (today) |
| the reset exits non-zero / remove `--yes` / its code, no `git worktree remove` | the failure ignored |
| `git branch -m wt/x` exits 128 / create `--name x` / exit 128, no link, no `.env` | link before rename (today) |
| a file appears at the link's path during the rename / create / `WorktreeNameTakenError` | AlreadyExists passed |
| `-s prod` / test-e2e / `StageKindError` naming `make app-deploy`, nothing spawned | no kind check (today) |
| no `.alchemy/app.env` / refresh-llm-price / `AppEnvMissingError` naming `make app-start` | no catch (today) |
| any mode / start-app / `drift` recorded without `APP_MODE`, `dev` with it | `env` on both (today) |

Pure cases, at their lowest unit:
- **`WorktreeState.buildLinked`**: on a branch, detached, locked for a reason of two lines, locked for none, an entry with no path. Breaks: the main tree kept, the empty reason kept, the bad entry dropped.
- **`WorktreeState.buildGitDirs`** and **`isLinked`**; **each `WorktreePolicy.<fn>`** passes and refuses.
- **`it.prop` on `buildPortBase`** (neighbour `application/core/chat/__tests__/domain/chat-context/chat-context-cutter.test.ts:178`): a step from every base taken, and past the main tree's. Break: the step one shorter.

**Test forms** (scripts-16, 17, 18, 21):
- A `describe('<Group>.<fn>')` per function in the three worktree test files; `Struct.pick` for an error's fields.
- `alchemy` in `alchemy.test-util.ts`, `printWorktrees(linked)` in `git.test-util.ts`, `layerStageCliTest(spawner, tree)` in `cli.test-layer.ts`, which replaces both `runIn`.
- `recordSpawner(exitCode, answers)`: an answer is a text or `{ exitCode }` and serves every call; a list of them is a script, and a call past its end dies. The generator types its parameter, `command: ChildProcess.Command`, not the variable that holds it.

**Cases that go, and what still holds their claim** (`removed-case-leaves-its-claim-proven`):
- The floci image cases, commit 1: the behaviour goes with them.
- The `pr-12` rows of `start-app` and `reset`, commit 2: `StagePolicy.ensureKind › refuses pr-12 to a dev command`.
- `ensureLinked › refuses git dirs of one line`, commit 3: `WorktreeState.buildGitDirs › builds the git dirs of one line`.
- The modified file refused by the command, commit 5: the untracked row, with `WorktreePolicy.ensureClean › refuses a tree with uncommitted work`.

Each commit's message names the cases it edits and why (`red-test-questions-the-code-first`): in commit 3 the signature changed, in 1, 7 and 10 the asked argv did.

#### Assumed

- [N:ai] Assumed: **does `drift` still get `APP_MODE`?** (a) Only the texts are corrected. (b) It goes to `dev` alone. Taken: (b), as nobody reads the value there (`minimal-inside-each-unit`): by reading, `drift` never runs the stack's program.
- [N:ai] Assumed: **what `remove` takes and answers.** (a) A `Worktree` in, nothing out. (b) The folder in, the tree its own check read out. Taken: (b). `remove` trusts nothing it is given, and under (a) the report can name the branch the tree stood on before the prompt.
- [N:ai] Assumed: **the options type of `setUp`.** `WorktreeSetUp` would be one letter's case from the class `WorktreeSetup`. Taken: `SetUpOptions`, as `PutOptions` (`packages/aws/s3/s3.client.ts:20`).

No question is left beside the three owner's lines.

#### Commits, in order

Each was built on the one before in my copy and seen green there: `tsc -b`, `bun lint`, `bun fmt --check`, `make doc-lint` and the unit project. The last column runs the commit's tests over the source before it.

| # | Commit | Unit | Red over the old source |
|---|---|---|---|
| 1 | The removal's reset runs on the floci that serves; the guard goes | 538 | 2 cases |
| 2 | Test forms and the port property; no source change | 537 | none, as it should |
| 3 | Checks as `Result`, `Worktree` and `buildLinked`, `ProgramError`, `create` → `setUp`; no behaviour change | 542 | new signatures only |
| 4 | What git's list says: the unlisted, the missing, the locked, the detached tree | 551 | two files do not load; each case seen red by its own break |
| 5 | Untracked files counted whatever git's config says | 551 | 1 case |
| 6 | The re-check after the prompt, and what `remove` answers | 553 | 2 cases |
| 7 | `MAKEFLAGS` emptied for the reset | 553 | 3 cases |
| 8 | `make worktree`: the link after the rename | 555 | 1 case; the late file by its own break |
| 9 | `make test-e2e`: the kind check | 556 | 1 case |
| 10 | `drift` without `APP_MODE`, and the false reasons | 556 | 5 cases |
| 11 | `.alchemy/app.env`: the refusal, after L4 | 557 | the file does not load; red by its own break |

- Commit 3 holds one interim form. Today's pair of folder and branch is called `RemovableWorktree` there, as `Worktree` now names git's entry, and it goes in commit 4 with `git branch --show-current`. Folding the two commits would mix the new refusals into the change of forms.
- If decision 1 falls to (a), commit 1 becomes the corrected guard and `ProgramService.readUnchecked` still goes.

**Size**, by `git diff --numstat` of the draft:

| | Files | Added | Removed |
|---|---|---|---|
| Source | 16 | 319 | 233 |
| Tests | 16 | 591 | 374 |
| Docs and `Makefile` | 5 | 38 | 35 |

**Visible check**
```sh
bun --bun vitest run --project unit scripts
git grep -nE "FlociImage|readUnchecked|plan another shape|plans the shape" -- scripts runtime docs/knowledge   # nothing
make check
```
I also ran the draft's `remove-worktree` in a scratch repository with real git and make, whose `reset` only prints. A locked, a missing, a moved and another repository's tree were each refused with no reset run. A detached tree was reported with its hash. `STAGE=other` on make's line did not reach the reset. Under `make -i`, a failed reset kept the tree.

**For the main session**
- L9 edits `runtime/app.stack.ts` after this step.
- Line anchors into the changed files need a look: `docs/knowledge/roadmap.md:1120`, `:1166`, `:1175`.
- The roadmap entry for scripts-2, the `Later` lines of D7 and D8, and the end lines of the findings left out are yours.

---

**Unverified:**
- `make reset` was not run through Alchemy's CLI under `ALCHEMY_FLOCI_EXTERNAL=1`. Seen: the installed `ensureFloci` over a fake docker (no docker call, and the refusal with no server). Read: that the CLI takes the variable from the process, and that a destroy of an empty state asks for no floci.
- `alchemy drift` was not run. That it ignores `APP_MODE` is read from `repos/alchemy/packages/alchemy/src/Alchemist/Drift.ts` and `Operations.ts:123-148`.
- `MAKEFLAGS` rests on runs of GNU Make 3.81 alone. The manual's page could not be loaded (four tries).
- A tree stopped in a rebase is listed as detached (the review's run), so its report says "stood on no branch" though its branch exists. The hash it names is right.
- `make check` as a whole, CI and the e2e run were not run.
- The `InvalidVpcID.NotFound` row in `aws.md` rests on the lab's record of 2026-12-23.
- The copy stands at `585ae42caa` with L4's and L6's diffs. The commits since change docs and rules only: the diff applies to `12da623482` by `git apply --check`, less `scripts/llm-price/` and `docs/knowledge/roadmap.md`, which need L4's diff first.
