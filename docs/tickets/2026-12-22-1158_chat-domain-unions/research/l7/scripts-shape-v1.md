# L7's Shape, first draft: `scripts/`, checks before anything is destroyed

What L7's `shaper` (`opus high`) returned on 2026-12-24 (191,362 tokens, 64 tool calls, 12
minutes), before any review. Its draft of the code is `scripts-shape-v1.diff`, kept beside
this file. Not settled and not yet read by Rules and Design; nothing of it is built. Kept as
returned.

---

The Shape below is drafted whole and run in my copy at `HEAD` with L4's and L6's diffs applied. `tsc -b`, `bun lint` and `make doc-lint` are clean there, and `bun --bun vitest run --project unit` shows 564 passed. The draft is `scripts-shape-v1.diff, kept beside this file`. That folder can be cleared, so copy it into `research/l7/` if you keep it. It applies to `HEAD` except `scripts/llm-price/` and `docs/knowledge/roadmap.md`, which sit on the stack.

---

### Shape

**Output.** `make worktree-remove`, `make worktree` and `make test-e2e` check everything they can before they destroy or write anything.
- The checks are plain `Result` functions.
- git's output is decoded once, into named values.
- No text says any more that `drift` plans a shape.

#### Already there

- **Refusals and their form**: `Data.TaggedError` with `CliError.userMessage` (`scripts/worktree/worktree.model.ts:15-80`). New ones copy it.
- **Checks as `Result`**: `application/core/chat/domain/run-limit/run-limit-policy.ts:10`, called as at `application/core/chat/services/run-limiter.ts:48`.
- **NotFound turned into a refusal**: `scripts/worktree/worktree.service.ts:134`.
- **A copied fact compared by a test**: `scripts/__tests__/worktree/worktree-setup.test.ts:37`.
- **The kind check** in `start`, `deploy` and `reset`: `scripts/stage/stage.service.ts:90,99,104`.
- **CI** runs `make test-e2e STAGE=app-template_ci`, a tree's kind, so the new refusal does not touch it.
- **Stays as it is:**
  - `getMain`'s `rev-parse`, as both `make worktree` and the removal need it.
  - The subcommand names, the port rule, and a link kept "wherever it points".
  - The comment on the state store at `runtime/app.stack.ts:166-169`, which is true.

#### Decisions

1. **What each refusal saves** (all four answered in part 274):

| Refusal | Lost without it |
|---|---|
| a locked tree | its stage's data: today the reset runs, then git refuses with exit 128 |
| a tree changed during the prompt | the same; the file itself survives, as git refuses |
| docker cannot answer | possibly every tree's stage: today a failed `docker inspect` reads as "floci is down" and the guard passes |
| `test-e2e` on `prod` or `pr-<n>` | nothing on AWS by reading (the e2e stack keeps local state); a deploy's stage name is used on floci |

2. **The re-check narrows the window and does not close it.** `remove` runs every check again just before the reset. A write during the reset itself still ends as today. Cost: git and docker are read twice.
3. **Docker is asked by `ps --all`, not `inspect`.** Probed on Docker 29.10.1: `inspect` exits 1 with empty stdout both for an absent container and for an unreachable daemon. `ps` prints nothing with exit 0 for the first and exits 1 for the second.
   - The name is anchored, as the filter matches substrings.
   - `--all` keeps a stopped floci in view, as Alchemy recreates that one by image too.
   - A failure ends as today's `ChildExitError`; no new class.
   - Cost: with Docker stopped, a tree with Alchemy installed cannot be removed.
4. **Other texts and orders that change**, each named by the report:
   - a mistyped `DIR` gets a refusal instead of a stack trace (scripts-8);
   - a detached tree's report names no branch (scripts-7);
   - `make worktree` renames the branch before it links (scripts-4);
   - a missing `.alchemy/app.env` names `make app-start` (scripts-23);
   - `StageKindError`'s two texts also name `make test-e2e`.
5. **Data-model row: `Worktree`** becomes `{ branch: Option, locked: Option, tree }`, one type for a listed and a removable tree. It is not stored.
6. **`first of its kind`:**
   - `remove` re-running its own check, searched: `git grep -n "getRemovable" -- scripts`;
   - a test double that answers a list of replies in turn, searched: `recordSpawner` in `scripts/__tests__/testing/`.
7. **Where the report was off:**
   - scripts-10 is a form finding, not strict: a missing line already dies today.
   - scripts-13 takes the early return that `choice-over-a-closed-set-is-total` allows, not `Effect.transposeOption`.
   - The false reason about `drift` also stands in `docs/knowledge/aws.md:147,155` and `docs/knowledge/tooling.md:167,235`.
8. **`ProgramService.readUnchecked` goes.** Its one caller was the docker read.
9. **`docs/knowledge/aws.md:146-149` is corrected**, from the Later item of `L4.6`: where the repair fails, `make reset` is the way back. The scripts' repair itself does not change.

#### Rows

All still to build. Only row 9 touches a source file the L4+L6 stack changes; it waits for L4's form. Dropping the entry at `docs/knowledge/roadmap.md:934-935` waits with it.

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `scripts/worktree/worktree.model.ts` | `Worktree`, `WorktreeGitDirs`, two errors, two floci constants | `:15-80`, `:91` |
| 2 | `scripts/worktree/worktree-state.ts` | git's output decoded | `:35-40` |
| 3 | `scripts/worktree/worktree-policy.ts` | eight checks as `Result` | `run-limit-policy.ts:10` |
| 4 | `scripts/worktree/worktree.service.ts` | `setUp`, `getRemovable`, `remove` | itself `:122-218` |
| 5 | `scripts/worktree/{create,remove}-worktree.command.ts` | the call's name; the pick and the report | `scripts/stage/stage.service.ts:73` |
| 6 | `scripts/scripts-program.service.ts`, `scripts/stage/alchemy.client.ts` | one exported `ProgramError` | `:14` |
| 7 | `scripts/stage/{stage-policy,stage.service,stage.model,test-e2e.command}.ts` | the kind check | `stage.service.ts:104` |
| 8 | `scripts/stage/stage-command.ts`, `runtime/app.stack.ts:30-33` | `drift` without `APP_MODE`; true reasons | `stage-command.ts`, `buildReset` |
| 9 | `scripts/scripts-app-env.ts`, `scripts/llm-price/refresh-llm-price.command.ts` | `AppEnvMissingError` | `scripts/scripts-confirm.ts:4` |
| 10 | Docs | listed below | |

**1. Model**
```ts
export const flociContainer = 'alchemy-floci'
export const flociSource = 'runtime/node_modules/@alchemy.run/aws/src/Local/Floci.ts'

/** `branch`: none on a detached HEAD. `locked`: the reason, none where not locked, empty where the lock gives none. */
export class Worktree extends Schema.Class<Worktree>('Worktree')({
  branch: Schema.Option(Schema.String),
  locked: Schema.Option(Schema.String),
  tree: Schema.String,
}) {}
export interface WorktreeGitDirs { readonly gitDir: string; readonly commonDir: string }

class WorktreeNotFoundError { dir: string }
// `<dir> is no worktree of this repository: git worktree list names them, git worktree repair <path>
//  finds one moved by hand, git worktree prune drops one deleted by hand.`
class WorktreeLockedError { dir: string; reason: string }
// `<dir> is locked (<reason>), which git worktree remove keeps: git worktree unlock <dir> first.`
```

**2. State**
```ts
const findGroup = (text: string, { pattern }: { readonly pattern: RegExp }): Option.Option<string>

static readonly buildGitDirs = (printed: string): Option.Option<WorktreeGitDirs>
static readonly isLinked = ({ gitDir, commonDir }: WorktreeGitDirs): boolean
/** Blocks split on a blank line, the first (the main tree) dropped. */
static readonly buildLinked = (printed: string): ReadonlyArray<Worktree>
//   /^worktree (.+)$/m   /^branch refs\/heads\/(.+)$/m   /^locked ?(.*)$/m
static readonly buildFlociImage = (source: string): Option.Option<string>   // as today
```
`buildLinkedPaths` goes. Git 2.54.0 prints canonical paths, so `tree` equals `fs.realPath(dir)` (probed through a symlink and another letter case).

**3. Policy** (`Result.void` `repos/effect/packages/effect/src/Result.ts:318`, `Result.fromOption` `:453`)
```ts
ensureStage(stage: string): Result<string, StageInvalidError>
ensureLinked(tree: string, dirs: WorktreeGitDirs): Result<void, WorktreeMainError>
ensureListed(tree: string, worktrees: ReadonlyArray<Worktree>): Result<Worktree, WorktreeNotFoundError>   // new
ensureOutside(tree: string, here: string): Result<void, WorktreeCurrentError>                              // equality check
ensureUnlocked(worktree: Pick<Worktree, 'locked' | 'tree'>): Result<void, WorktreeLockedError>             // new
ensureHoldsNone(tree: string, worktrees: ReadonlyArray<Pick<Worktree, 'tree'>>): Result<void, WorktreeNestedError>
ensureClean(tree: string, { status }: { readonly status: string }): Result<void, WorktreeDirtyError>
ensureFlociImage(tree: string, { pinned, running }: { readonly pinned: string; readonly running: Option.Option<string> }): Result<void, FlociImageMismatchError>
```
Neither the type checker nor the lint flags a dropped `Result`, so every caller has a refusal case.

**4. Service** (`Effect.fromResult` `repos/effect/packages/effect/src/Effect.ts:1964`, `Effect.fromOption` `:2006`, `Effect.catchReason` `:3145`, `lstat` `FileSystem.ts:198`)
```ts
export interface WorktreeSetupOptions { app; name; keep }   // was WorktreeCreate
readonly list: () => Effect<ReadonlyArray<Worktree>, ProgramError>
readonly setUp: (options: WorktreeSetupOptions) => Effect<void, /* as `create` today */>
readonly getRemovable: (dir: string) => Effect<Worktree, WorktreeRemovalError>
readonly remove: (worktree: Worktree) => Effect<void, WorktreeRemovalError>
```
- **`getRemovable`**, in order: `realPath` (NotFound → `WorktreeNotFoundError`), `getMain`, `list`, `ensureListed`, `ensureOutside`, `ensureUnlocked`, `ensureHoldsNone`, `ensureClean`, `ensureFlociKept`. It returns the listed worktree, so `git branch --show-current` goes.
- **`remove`** opens with `const { tree } = yield* getRemovable(worktree.tree)`; the rest is unchanged.
- **`ensureFlociKept(tree)`**, private:
```ts
if (Option.isNone(pinned)) return
const printed = yield* programs.read('docker',
  ['ps', '--all', '--filter', `name=^${flociContainer}$`, '--format', '{{.Image}}'])
const running = Option.liftPredicate(printed, (image) => Str.isNonEmpty(image))
yield* Effect.fromResult(WorktreePolicy.ensureFlociImage(tree, { pinned: pinned.value, running }))
```
- **`setUp`** ends in this order:
  1. `ensureNameFree(link)`: `lstat`; NotFound is free, a link is kept, anything else is `WorktreeNameTakenError`.
  2. `git branch -m`.
  3. `symlink`, where AlreadyExists passes.
  4. `.env`.

  A rerun stays safe: renaming a branch to its own name exits 0 (probed).

**5. Report**
```ts
Option.match(worktree.branch, {
  onNone: () => `Removed ${worktree.tree}, which stood on no branch.`,
  onSome: (branch) => `Removed ${worktree.tree}; its branch ${branch} stays: git branch -D ${branch} deletes it.`,
})
```

**6.** `export type ProgramError = ChildExitError | PlatformError.PlatformError`, used in all five places.

**7.** `StagePolicy.ensureKind(stage: string, kind: StageKind): Result.Result<void, StageKindError>`. `testE2e` opens with `yield* Effect.fromResult(StagePolicy.ensureKind(stage, 'dev'))` and declares `ProgramError | StageKindError`. The command's description ends "; prod and pr-<n> refused".

**8.** `buildStart` answers `[{ args: ['drift', '--repair', ...appStack], stage }, { args: ['dev', ...appStack], env, stage }]`. The doc of `shapeByKind` becomes: "The shape by the stage's kind: a deploy's stage runs its own whatever `APP_MODE` holds, a tree's the one its mode names."

**9.** The catch sits on `ConfigProvider.fromDotEnv` alone (`repos/effect/packages/effect/src/ConfigProvider.ts:1235`), so no other NotFound gets this text:
```ts
const readAppEnv = ConfigProvider.fromDotEnv({ path: ScriptsAppEnv.path }).pipe(
  Effect.catchReason('PlatformError', 'NotFound', () => Effect.fail(new AppEnvMissingError())))
// `No .alchemy/app.env, which make app-start writes in MODE=dev and MODE=local: run it first.`
```

**10. Docs**
- `scripts/CLAUDE.md:31-34`: names `test-e2e`; `start-app` hands `APP_MODE` to `dev` alone.
- `Makefile:176`: the help of `test-e2e`.
- `docs/knowledge/tooling.md:104,167,235,275-277,343-364`.
- `docs/knowledge/aws.md:146-149,155`, and one row under "When the stand fails".

#### Examples

Every command case runs through `Command.runWith` over the fake spawner. "Break" is the edit that turned the case red in my copy. Those marked (today) put back today's behaviour; the others are mutations of the draft.

| Given / When / Then | Break |
|---|---|
| a tree git lists as `locked an agent works here` / remove `--yes` / `WorktreeLockedError` with the reason, no `make reset` | no `ensureUnlocked` (today) |
| a clean tree whose second `git status` prints `?? late.txt` / remove, answer `y` / `WorktreeDirtyError`, no reset | `remove` without the re-check (today) |
| `docker ps` exits 1 / remove `--yes` / `ChildExitError` 1, no reset | its failure read as empty (today) |
| `--dir <folder>/nope` / remove / `WorktreeNotFoundError` naming `git worktree list`, nothing spawned | the NotFound left as it is (today) |
| a tree git's list lacks / remove `--yes` / `WorktreeNotFoundError`, no reset | the miss accepted (today) |
| a detached tree / remove `--yes` / the report holds no `git branch -D` | the old text (today) |
| `git branch -m wt/x` exits 128 / create `--name x` / exit 128, no link, no `.env` | link before rename (today) |
| `-s prod` / test-e2e / `StageKindError` naming `make app-deploy`, nothing spawned | no kind check (today) |
| no `.alchemy/app.env` / refresh-llm-price / `AppEnvMissingError` naming `make app-start` | no catch (today) |
| any mode / start-app / `drift` recorded without `APP_MODE`, `dev` with it | `env` on both (today) |

Pure cases, at their lowest unit:
- **`WorktreeState.buildLinked`**: on a branch, detached, locked for a reason, locked for none. Breaks: the `locked` line dropped; the main tree kept.
- **`WorktreeState.buildGitDirs`**: two lines, one line. Break: the two swapped.
- **Each `WorktreePolicy.<fn>`**: passes and refuses.
- **The installed `Floci.ts`**: `buildFlociImage` finds a pin, and the source names `flociContainer`. Breaks: another path; another container name. It proves this tree's pin only.
- **`it.prop` on `buildPortBase`**, over ports 1 to 60,000: a step from every base taken, and past the main tree's. Break: the step one shorter.

**Test forms** (scripts-16, 17, 18, 21):
- A `describe('<Group>.<fn>')` per function in the three worktree test files.
- `Struct.pick` for an error's fields.
- `alchemy` in `scripts/__tests__/testing/alchemy.test-util.ts`; `layerStageCliTest(spawner, tree)` in `cli.test-layer.ts` replaces both `runIn`.
- One `prod` row in `start-app` and in `reset`, as `stage-policy.test.ts` holds the rule.
- `recordSpawner(exitCode, answers)`: an answer is a text, `{ exitCode }`, or a list taken in turn.

#### Assumed

- [N:ai] Assumed: **does `drift` still get `APP_MODE`?** (a) The texts alone are corrected: no code, one variable nobody reads. (b) It goes to `dev` alone: `stage-command.ts` and two test files. Taken: (b), as a dead value goes (`minimal-inside-each-unit`). By reading, Alchemy's `Drift.scan` never runs the stack's program, and `APP_MODE` is read only in `runtime/app.stack.ts:36`.
- [N:ai] Assumed: **the options type of `setUp`.** The arguments rule's form gives `WorktreeSetUp`, one letter's case from the class `WorktreeSetup`. Taken: `WorktreeSetupOptions`. Departs from `argument-shapes-derive-from-the-model`, its form clause on names.
- [N:ai] Assumed: **where the two floci constants live.** In the service, as today, or in the model. Taken: the model, as the error's text, the service and the comparing test read them.

#### Question

- [Q:ai] **A tree this repository's list does not hold** (another repository's worktree, or one moved by hand). Today its reset destroys its stage, then git refuses with "is not a working tree". The report does not name this case. It appears because the branch and the lock now come from git's list, so a miss needs an answer.
  - (a) Refuse with `WorktreeNotFoundError` before the reset: about 8 source lines and one test row, all in the draft.
  - (b) Keep today's outcome: `git branch --show-current` stays, and an unlisted tree passes the lock check unseen.

  I recommend (a), as (b) still loses a stage. **Do we refuse it?**

#### Commits, in order

1. **Test forms**: shared support, a `describe` per function, `Struct.pick`, one row per command, the port property. No source changes.
2. **Checks as `Result`**: rows 3, 6 and 7 without the new checks, `WorktreeGitDirs`, `create` → `setUp`. No behaviour change.
3. **`make worktree-remove`**: `Worktree`, `buildLinked`, the lock, the list, the re-check, docker, the detached text, the floci comparison, the scripted double, `tooling.md`.
4. **`make worktree`**: the link after the rename, with its lines in `tooling.md`.
5. **`make test-e2e`**: the kind check, texts, `Makefile`, `scripts/CLAUDE.md`.
6. **`drift`**: row 8, `runtime/app.stack.ts`, `scripts/CLAUDE.md`, `tooling.md`, `aws.md`.
7. **`.alchemy/app.env`**: row 9 and the roadmap entry; after L4.

In commits 3 to 7 each new case is seen failing before its source changes.

**Size**, by the draft's `git diff --numstat`:

| | Files | Added | Removed |
|---|---|---|---|
| Source | 16 | 327 | 193 |
| Tests | 15 | 571 | 277 |
| Docs and `Makefile` | 5 | 35 | 33 |

**Visible check**
```sh
bun --bun vitest run --project unit scripts     # the new cases red before their source, then green
git grep -n "same \`MODE\`\|plan another shape\|plans the shape" -- scripts runtime docs/knowledge   # nothing
make check
```

**For the main session**
- L9 edits `runtime/app.stack.ts` after this step.
- These line anchors into the changed files need a look at commit 3: `docs/knowledge/roadmap.md:1120`, `:1166`, `:1175`.
- The roadmap entry for scripts-2, and the end lines of the findings left out, are yours.

---

**Unverified:**
- `alchemy drift` was not run. That it ignores `APP_MODE` is read from `repos/alchemy/packages/alchemy/src/Alchemist/Drift.ts` and `Operations.ts:123-148`.
- `docker ps`'s `{{.Image}}` may print an image id once a tag has moved, while Alchemy compares `{{.Config.Image}}`. This is from memory. The guard would then refuse a tree it need not.
- The seven commits were not built one by one. Only the whole draft was checked, so each commit's green is still to be seen.
- `make check` as a whole and the e2e run were not run. No real worktree, stage or container was touched.
- The `InvalidVpcID.NotFound` row in `aws.md` rests on the lab's record of 2026-12-23. The app stack's repair after a restart has not been seen either way.
- L4's price command may still move, and row 9 with it.
