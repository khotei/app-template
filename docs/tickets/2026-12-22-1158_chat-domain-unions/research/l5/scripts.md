# L5's pass: `scripts/`

L5's read-only pass (`request.md`, parts 238 and 261), run 2026-12-23 on
`refactor/chat-domain-unions-L4` at `f0ec6f42c6` as a workflow of twelve `researcher`s on
`opus high`; [report.md](report.md) is its gathered report and
[reference.md](reference.md) the reference its readers were held to. Kept as the agents
returned it; the decisions on it are in `lab.md`, not here.

---

## The folder's role

scripts/ is the task layer: one Effect CLI that make calls (7 commands: 4 on a stage, 2 on a worktree, 1 price refresh). By scripts/CLAUDE.md a command is a handler (flags, one service, a report). Values and refusals sit in <topic>.model.ts, rules in a class of statics beside them, and effects behind services. So the reference reads this way here. The 'model' is a stage (its name and its kind) and a linked worktree. The 'check' is what must hold before Alchemy, git or make changes something. The 'write' is a child process or a file, with no transaction and no rival-guard to lean on. The 'edge' is a program's stdout. The 'refusal' is a Data.TaggedError with CliError.userMessage. The folder already has the chat's skeleton (policies, a builder of commands, services closed over their dependencies). It lacks three things: a check's proof carried in a type, every check before the first change, and git's output decoded once. That is where all the bugs sit: they concern destroying or sharing a stage, so they weigh more than the form findings. Read at 9467f2c1dd; HEAD moved to f0ec6f42c6 during the pass, and git diff shows no change in scripts/, kernel/config, packages/config, the Makefile, .claude or the chat module. The bug runs used the real CLI on a throwaway git repo with worktrees of my own in the scratchpad, since removed. No stage, container or worktree of the project was touched. The proposed forms marked 'compiled' passed the project's tsc (exit 0) in a scratch project over tsconfig.base.json; no fix was applied or run against the suite.

## Each pattern here

| pattern | verdict | how |
|---|---|---|
| P1 One variant per case | does not apply | No record here has fields that differ by a status or kind. A stage is a name whose kind is computed (kernel/config/config-stage.ts:54); a Worktree has two fields (scripts/worktree/worktree.model.ts:91). The one absent field, a detached tree's branch, is an Option (scripts-7), not a variant. |
| P2 Shared columns, never-filled column | does not apply | Nothing is stored in a table; scripts/CLAUDE.md lets a command reach the data layer only through a module's service. |
| P3 Total match over a closed set | applies as it is | The sets are StageKind, AppMode and an Option. Already total: refusalByKind (scripts/stage/stage.model.ts:19). Differs: scripts-13 (branch on one side of an Option), scripts-14 (a table whose rows are effects). |
| P4 Match an Option or Result, or return early | applies as it is | In place at scripts/stage/stage.service.ts:73 (Option.match). Early returns that only refuse stay. Differs at scripts-13 and, for the detached branch, scripts-7. |
| P5 A refusing check returns a Result | applies as it is | The seven checks of StagePolicy and WorktreePolicy read only their arguments, yet are Effect.fnUntraced: scripts-9. |
| P6 Check and build apart, build takes the check's result | applies adapted | The 'build' is a list of Alchemy commands or a removal, and the proof is the stage's kind or 'removable'. Today a skipped check compiles, and one is skipped: scripts-5, scripts-6, scripts-3. |
| P7 Typed status move | does not apply | No status of ours. A stage's or a container's life cycle is Alchemy's and Docker's. |
| P8 Decision answers a tagged outcome | applies adapted | The decision is already plain data the service only runs: AlchemyCommand lists from StageCommand (scripts/stage/stage-command.ts:31). No place has two or more outcomes with different data, so no tagged enum is owed. |
| P9 A maker only where it decides a rule | applies adapted | buildPortBase decides a rule. buildStage and buildBranch are one-line templates, but each holds the one form of a name (<app>_<name>, wt/<name>) that the CLI's help and the docs state, so they are kept: folding them is the owner's (minimal-inside-each-unit). No finding. |
| P10 Statics of a group named for its meaning | applies as it is | Already so: StagePolicy, StageCommand, WorktreePolicy, WorktreeSetup, WorktreeState, Confirmation. Flags are values, not functions. No finding in the source; the tests' describe names are scripts-16. |
| P11 Pure helper in a file named for its subject | applies as it is | No utils folder; scripts-confirm.ts and scripts-app-env.ts are named for their subject. No finding. |
| P12 Constraint in the schema | applies adapted | The values are a stage's name and kind, and a port. The port uses ConfigFields.Port. The kind has no schema or brand: scripts-6. StageName (worktree.model.ts:7) is checked only when make worktree builds a name; for a flag or .env, Alchemy checks it by its own pattern (repos/alchemy/packages/alchemy/src/Cli/commands/flags.ts:44), as StageService.resolve's doc says and reset.command.test.ts:50 holds, so a brand there adds little. |
| P13 Derived subset, compared copy | applies as it is | Best in place at worktree-setup.test.ts:37, which compares the Makefile's keys with AlchemyStage. The three copies of Alchemy's floci facts have no such test: scripts-11. |
| P14 Shapes derived from the declaration | applies adapted | In place: StageStartEnv and StageE2eEnv are picks of AlchemyStage.schema, TreeDotEnv reuses its fields. principles/arguments.md itself binds a module's units, which scripts/ has none of. One alias is written twice: scripts-20. |
| P15 A type parameter carries the variant | does not apply | No function's answer type depends on a variant its caller passes. |
| P16 Repository holds no rule | does not apply | No stored record. The principle holds already: ProgramService and AlchemyClient hold no policy and take the command as a value. |
| P17 Guard in the write | applies adapted | No database judges the write, but the tree can change while the prompt waits for a person. The equivalent of the guard is a check inside the method that destroys: scripts-3. |
| P18 Load, decide, act | applies as it is | The strongest fit: every check before the first command that changes something. WorktreeService.create documents it (worktree.service.ts:67) and breaks it: scripts-1, scripts-2, scripts-4. |
| P19 One use case per command | applies adapted | The form here is a command over one service method (scripts/CLAUDE.md, 'reads its flags, calls a service and reports'). In place for 6 of 7. remove-worktree makes its resolving read, a prompt and one call, which transport-stays-in-the-handler allows; what its second call relies on is scripts-3. |
| P20 Plumbing on its step | applies as it is | In place at scripts-program.service.ts:68-105 (ensureSuccess, Effect.scoped and trim as further arguments of Effect.fn). No finding. |
| P21 Uninterruptible from a write to its follow-up | applies adapted | Ctrl+C is the interrupt, and a child must get it (scripts/CLAUDE.md: SIGINT). create is safe to rerun. One small gap in remove: scripts-25. The rule names a flow that writes a status, so it does not bind here. |
| P22 Started work always ends | does not apply | No stored mark of work under way. The temporary file is ConfigWriter's, which already uses Effect.onError (packages/config/writer/config-writer.ts:85). |
| P23 A failure settled once, by tag | applies as it is | In place: Effect.catchReason('PlatformError', 'NotFound', ...) on the step it belongs to (stage.service.ts:69,87; worktree.service.ts:134,148,169,202). Differs: scripts-8 (a NotFound left to a stack trace), scripts-12 (a failure turned into an empty text). |
| P24 The error's class and text | applies as it is | Every refusal is a Data.TaggedError with CliError.userMessage naming the record and the fix, as scripts/CLAUDE.md asks. No finding on the classes that exist. |
| P25 Outside answer decoded at the edge | applies adapted | The outside answer is git's and docker's stdout, and the words are the tool's. git's list is reduced to paths and its two dirs travel as an unnamed array into the policy: scripts-10. |
| P26 A setting is a unit of its own | applies adapted | The settings are declared in the kernel (AlchemyStage) and read from the tree's .env by the service that needs them, as scripts/CLAUDE.md states. No toggle hides a second key here. No finding. |
| P27 A service only for what the context gives | applies as it is | In place: ProgramService, AlchemyClient, StageService, WorktreeService, with layerNoDeps and layer. The role names are already on the roadmap (scripts-23). |
| P28 One unit per actor and aggregate | does not apply | No actor owns records here. |
| P29 Names tell the act | applies adapted | The reader's words are the tools' (drift, deploy, reset). One name says another act: scripts-19. |
| P30 A rule tested once as a pure value | applies as it is | The policies have tables of their own and commands run over recorders, as in chat. Differs: scripts-15 (no property for an invariant), scripts-16 to 18 and scripts-21 (form). |

## Findings kept after the second reading: 25


### scripts-1 — bug, shown

**Where:** scripts/worktree/worktree.service.ts:190-216, 218-220

**Cites:** P18; scripts-own promise in docs/knowledge/tooling.md:359 ('Before the reset it refuses a tree git worktree remove would keep')

**Now:** getRemovable checks main, current, nested, dirty and the floci image, never a lock. remove then runs `make -C <tree> reset` before `git worktree remove`. Input: a clean worktree locked by `git worktree lock`. Outcome: its stage is destroyed, then git refuses and the tree stays.

**Becomes:**

A sixth check before the reset, from the `locked` line git's list already prints:
static readonly ensureUnlocked = (tree: string, locked: Option.Option<string>): Result.Result<void, WorktreeLockedError> =>
  Option.match(locked, { onNone: () => Result.void, onSome: (reason) => Result.fail(new WorktreeLockedError({ dir: tree, reason })) })
Compiled. It needs scripts-10's decoded list, or a regex of its own.

**Changes behaviour:** yes: make worktree-remove refuses a locked worktree with a message, where today it destroys the stage and exits 128

**Size:** 3 source files, about 25 lines; 2 test files, about 25 lines

**Known:** new

**Evidence:** shown: `git worktree lock --reason 'an agent works here' wt/agent-3`, then `bun scripts/main.ts remove-worktree --dir wt/agent-3 --yes` in a scratch repo whose Makefile reset echoes -> `reset-ran`, `fatal: cannot remove a locked working tree`, exit 128, worktree still listed. No worktree of this repo is locked today (`git worktree list --porcelain | grep -c '^locked'` -> 0).

**Second reader:** confirmed

**What is true:** No lock check exists. A clean locked worktree has its stage reset, then git refuses and the tree stays. This breaks the promise at docs/knowledge/tooling.md:359-360. The change is sound and changesBehaviour is right. The error text should name `git worktree unlock`, as scripts/CLAUDE.md asks a refusal to say the fix. Not listed in the lab's Later/Knowledge or in the roadmap.


### scripts-2 — bug, shown

**Where:** scripts/worktree/worktree.service.ts:122-163

**Cites:** P18, P12; docs/knowledge/tooling.md:317-341 (each tree owns its stage)

**Now:** create reads every other tree's .env for its PORT_BASE alone and never compares STAGE. Inputs: `make worktree NAME=main`, or a NAME another tree already took, with KEEP=1. Outcome: two trees hold one STAGE, so a reset or a worktree-remove of one destroys the other's database, the main tree's included. With the taken name the link also keeps pointing at the first tree (worktree.service.ts:167-177, a tested choice), which hides the clash.

**Becomes:**

The check beside the port's, before the first change:
const stages = yield* Effect.forEach(dotEnvs of the main tree and the others, parseStage)
yield* Effect.fromResult(WorktreePolicy.ensureStageFree(stage, { taken: Arr.getSomes(stages) }))
with a StageTakenError naming the stage and the tree that holds it. A rerun in the same tree passes, as `others` leaves it out. Not compiled.

**Changes behaviour:** yes: make worktree refuses a name whose stage another tree's .env holds. behaviour-only-as-asked counts a fix of a loss of stored data as asked.

**Size:** 3 source files, about 25 lines; 2 test files, about 40 lines

**Known:** new

**Evidence:** shown, the shared stage: `create-worktree --app app --name main` in a linked tree -> exit 0, STAGE=app_main in both .env files; `--name x --keep` in agent-1 then agent-2 -> both STAGE=app_x, link x -> agent-1. The destroy of the other's data is claimed: it follows from reset taking the .env's STAGE and was not run.

**Second reader:** partly

**What is true:** HOLDS: two trees can get one STAGE (NAME=main, or a taken name with KEEP=1), and nothing compares stages. REFUTED by reading the pinned Alchemy: that a reset of one destroys the other's database. A tree's stage keeps its state in that tree's own `.alchemy/`, a destroy works from that state, and each physical name ends in a random instance id. So a second tree on the same STAGE creates its own cluster and queues, and its reset deletes only those. The real harm is a broken documented invariant (each tree owns its stage) and look-alike name prefixes in floci. The 'loss of stored data counts as asked' argument of behaviour-only-as-asked therefore falls, and the check is a proposal for the owner. Also, a taken name without KEEP is stopped earlier by git (branch wt/<name> exists), so only KEEP=1 or an unused branch name such as `main` reaches the clash.


### scripts-3 — rule, strict

**Where:** scripts/worktree/worktree.service.ts:190, 218; scripts/worktree/remove-worktree.command.ts:30-35; scripts/worktree/worktree.model.ts:91

**Cites:** method-applies-its-own-rules (strict); P6, P17

**Now:**

const worktree = yield* worktrees.getRemovable(flags.dir)
yield* Confirmation.ask(...)      // waits for a person
yield* worktrees.remove(worktree)  // destroys, checks nothing
`remove` takes any `new Worktree({ branch, tree })` and relies on getRemovable having run. Work written while the prompt waits is seen only after the stage is gone.

**Becomes:** `remove` runs the same checks itself just before the reset: one private `ensureRemovable(tree)` that both getRemovable and remove call; the handler keeps its order. A brand for a removable tree alone would close the skipped call but not the wait, so the check inside `remove` is the fix.

**Changes behaviour:** yes: a tree dirtied, locked or entered between the prompt and the reset is refused before its stage is destroyed; git and docker reads run twice

**Size:** 1 source file, about 15 lines; 1 test file, about 25 lines (the recorder must answer `git status` differently the second time: a scripted sequence)

**Known:** new

**Evidence:** shown: a scratch script called getRemovable, wrote late.txt in the tree, then remove -> `reset-ran`, `fatal: '...' contains modified or untracked files`, tree still there

**Second reader:** confirmed

**What is true:** `remove` checks nothing and trusts an earlier getRemovable, and a prompt can sit between the two. Work written in that wait is found only after the stage is destroyed (the file itself survives, since git refuses). Running the same checks inside `remove` is sound. It narrows the window but does not close it: a write during the reset itself, which took over a minute in the project's own log, still ends the same way. The rule speaks of a 'record'; Worktree is a declared model, so the fit is reasonable but not literal. The harm stands without the rule.


### scripts-4 — bug, shown

**Where:** scripts/worktree/worktree.service.ts:165-179 (the symlink before `git branch -m`); the promise at :67

**Cites:** P18

**Now:**

yield* fs.symlink(here, link)...
if (!keep) yield* programs.run('git', ['branch', '-m', WorktreeSetup.buildBranch(name)])
Inputs: a branch wt/<name> that already exists (worktree-remove keeps branches, so reusing a removed tree's name does it), or a detached HEAD. Outcome: git exits 128 with the link already made and no .env. The link then holds the name for the next tree, which keeps it 'wherever it points'.

**Becomes:** The link's check first (an lstat that raises WorktreeNameTakenError), then `git branch -m`, which refuses having changed nothing, then the link, then .env. The doc 'every check comes before the first change' becomes true without a new git read.

**Changes behaviour:** yes: a refused make worktree leaves no link

**Size:** 1 source file, about 15 lines; 1 test file, about 25 lines

**Known:** new

**Evidence:** shown: with branch wt/y present, `create-worktree --app app --name y` -> `fatal: a branch named 'wt/y' already exists`, exit 128, link y -> agent-3 left, no .env. In a detached tree `--name z` -> `fatal: cannot rename the current branch while not on any`, link z -> det left

**Second reader:** confirmed

**What is true:** The symlink is made before `git branch -m`, so a refused rename leaves the link and no .env, against the doc at worktree.service.ts:67. The new order (link check, rename, link, .env) is sound. A rerun stays safe, because renaming a branch to its own name succeeds.


### scripts-5 — bug, shown

**Where:** scripts/stage/stage.service.ts:109-113

**Cites:** P6; scripts/CLAUDE.md 'A stage runs under its kind's commands alone (StagePolicy.ensureKind)', which names start-app, reset and deploy-app but not test-e2e

**Now:**

const testE2e = Effect.fn('StageService.testE2e')(function* (stage: string) {
  yield* runAll(StageCommand.buildRepairE2e(stage))
Input: `make test-e2e STAGE=prod` (or pr-<n>). Outcome: Alchemy's drift and the e2e run go ahead on the stage prod, while start-app and reset refuse it. What it deploys on floci under that name `make reset` cannot destroy.

**Becomes:** The first line start and reset have: yield* StagePolicy.ensureKind(stage, 'dev'). CI is unaffected: it passes STAGE=app-template_ci (.github/workflows/ci.yml:94), a dev kind. The CLAUDE.md line then names test-e2e, on the owner's word.

**Changes behaviour:** yes: test-e2e refuses prod and pr-<n>

**Size:** 1 source file, 2 lines and the declared error; 1 test file, about 15 lines

**Known:** new

**Evidence:** shown, with a fake `bun` first on PATH: `test-e2e -s prod` -> `alchemy drift --repair -c runtime/app.e2e.stack.ts --stage=prod`, then `vitest run --project e2e` with STAGE=prod, exit 0; `reset -s prod` -> refused, exit 1. Claimed: the orphan on floci (e2e.test-setup.ts deploys with dev: true). Unverified: whether that drift reaches AWS on a stage with no local state.

**Second reader:** confirmed

**What is true:** testE2e has no kind check, while start, deploy and reset have one. The two-line fix is sound and CI passes a dev-kind stage. Two additions. (1) StageKindError's text for kind `dev` names only `make app-start and make reset` (stage.model.ts:22-23), so it should name test-e2e too. (2) The reader's open point, whether the drift reaches AWS: the e2e stack uses local state for every stage and a drift scan reads only state and providers, so with no local state there is nothing to repair. The leftover stack on floci follows from the code and was not run.


### scripts-6 — pattern, Strong

**Where:** scripts/stage/stage-policy.ts:10; scripts/stage/stage-command.ts:41-76; scripts/stage/stage.service.ts:39-57

**Cites:** P6, P12

**Now:** ensureKind hands back the plain string, its result is dropped, and every builder takes `stage: string`, so a skipped check compiles. scripts-5 is that case.

**Becomes:**

A brand per kind that the builders require:
export const TreeStage = Schema.String.check(Schema.makeFilter((s: string) => AlchemyStage.buildKind(s) === 'dev')).pipe(Schema.brand('TreeStage'))
static readonly ensureTree = (stage: string): Result.Result<TreeStage, StageKindError> => ...
static readonly buildReset = (stage: TreeStage) => ...
and DeployStage alike for buildDeploy. Compiled: buildReset('prod') is a type error. The option is the smaller scripts-5 alone: 2 lines, and the next command can forget again. Where the brand lives (scripts/stage/stage.model.ts, or beside buildKind in the kernel) is the owner's.

**Changes behaviour:** no, beyond scripts-5

**Size:** 4 source files, about 40 lines; 2 test files, about 30 lines

**Known:** new

**Evidence:** shown: tsc exit 0 on the probe with a @ts-expect-error on the unchecked string

**Second reader:** partly

**What is true:** The facts hold: ensureKind returns a plain string, its result is dropped, the builders take `string`, and a brand would make a skipped check a type error. But the only harm in today's code is scripts-5, which its own two lines remove. After that the brand guards only a future command, at about 70 lines. Splitting or renaming ensureKind also makes the scripts/CLAUDE.md line and roadmap.md:930, which name `StagePolicy.ensureKind`, false. It is an option for the owner, not a needed fix.


### scripts-7 — bug, shown

**Where:** scripts/worktree/worktree.service.ts:213; scripts/worktree/worktree.model.ts:91-94; scripts/worktree/remove-worktree.command.ts:37-39

**Cites:** P4; absence-spelled-by-its-kind (form: the Option)

**Now:** branch: Schema.String, filled by `git branch --show-current`, which prints nothing on a detached HEAD. Outcome: `Removed .../wt/det; its branch  stays: git branch -D  deletes it.`

**Becomes:**

branch: Option, and the report matches it:
Option.match(worktree.branch, { onNone: () => `Removed ${tree}.`, onSome: (branch) => `Removed ${tree}; its branch ${branch} stays: git branch -D ${branch} deletes it.` })

**Changes behaviour:** yes: the text printed for a detached worktree

**Size:** 3 source files, about 10 lines; 1 test file, about 15 lines

**Known:** new

**Evidence:** shown: `remove-worktree --dir wt/det --yes` on a detached scratch worktree printed the line quoted, exit 0

**Second reader:** confirmed

**What is true:** A detached worktree is removed with a text that names an empty branch and an incomplete `git branch -D`. The Option form is right (form clause). If the branch is later taken from `git worktree list` (scripts-10), its `refs/heads/` prefix must be cut.


### scripts-8 — bug, shown

**Where:** scripts/worktree/worktree.service.ts:191

**Cites:** P23; scripts/CLAUDE.md 'A refusal is a Data.TaggedError with a CliError.userMessage ... without a stack trace'

**Now:**

const tree = yield* fs.realPath(dir)
Input: a mistyped DIR, or a worktree in the pick whose folder was deleted by hand. Outcome: `ERROR (#2): PlatformError: NotFound: FileSystem.realPath (../wt/nope)` with a stack trace.

**Becomes:**

const tree = yield* fs.realPath(dir).pipe(
  Effect.catchReason('PlatformError', 'NotFound', () => Effect.fail(new WorktreeNotFoundError({ dir }))),
)
with the text naming `git worktree list`: the same form as line 134.

**Changes behaviour:** yes: the message only; the command still fails and changes nothing

**Size:** 2 source files, about 15 lines; 1 test file, about 15 lines

**Known:** new (its twin in refresh-llm-price is listed: see scripts-23)

**Evidence:** shown: `remove-worktree --dir ../wt/nope --yes` printed the stack trace quoted

**Second reader:** confirmed

**What is true:** A DIR that does not exist ends in the platform's NotFound with a stack trace, against the scripts/CLAUDE.md line on refusals. The proposed catch has the form of worktree.service.ts:134. For a worktree whose folder was deleted by hand, `git worktree prune` is the fix to name.


### scripts-9 — rule, form

**Where:** scripts/stage/stage-policy.ts:10; scripts/worktree/worktree-policy.ts:17, 26, 37, 42, 53, 67

**Cites:** pure-code-returns-plain-values (form); P5

**Now:**

static readonly ensureOutside = Effect.fnUntraced(function* (tree: string, here: string) {
  if (here === tree) return yield* new WorktreeCurrentError({ dir: tree })
})
Seven checks that read only their arguments are effects, so each test needs it.effect and Effect.flip.

**Becomes:**

static readonly ensureOutside = (tree: string, here: string): Result.Result<void, WorktreeCurrentError> =>
  here === tree ? Result.fail(new WorktreeCurrentError({ dir: tree })) : Result.void
raised by `yield* Effect.fromResult(WorktreePolicy.ensureOutside(tree, here))`. ensureHoldsNone becomes an Option.match, and ensureLinked loses its Effect.die with scripts-10. ensureKind, ensureLinked, ensureHoldsNone and ensureStage compiled in this form.

**Changes behaviour:** no

**Size:** 4 source files, about 60 lines; 2 test files (168 lines) mostly rewritten to plain `it`

**Known:** new. Note: usage's LlmUsageTotalsPolicy is Effect.fnUntraced too, so outside chat the neighbours agree against the clause; this pass reads it from its text.

**Evidence:** read; the form compiled

**Second reader:** confirmed

**What is true:** All seven checks read only their arguments and are Effect.fnUntraced, while pure-code-returns-plain-values (form) asks a refusing check for a Result. The rule loads on scripts/, and nothing in its Applicability leaves the case out. Form only, no behaviour change. The neighbours in usage are effects too, so it is owed only because this pass reads form clauses from their text (tier-sets-how-a-rule-is-read).


### scripts-10 — rule, strict

**Where:** scripts/worktree/worktree-state.ts:8, 11-25; scripts/worktree/worktree-policy.ts:26-34; scripts/worktree/worktree.service.ts:108-120, 213

**Cites:** port-speaks-the-domain (strict: an answer that lacks a field fails at the edge); P25

**Now:** git's two lines travel as `dirs: ReadonlyArray<string>` into the policy and isLinked, and the policy dies when the second is missing (`Effect.die(`git printed no common dir of ${tree}`)`). `git worktree list --porcelain` is cut to paths, dropping the branch and the lock printed beside each, so the branch is read by a second git call and the lock never.

**Becomes:**

Decode once beside the read:
type ListedWorktree = { readonly tree: string; readonly branch: Option.Option<string>; readonly locked: Option.Option<string> }
static readonly buildListed = (printed: string): ReadonlyArray<ListedWorktree> => ...
and `{ gitDir, commonDir }` built in getMain, which dies there when a line is missing. The policy takes named values. It feeds scripts-1 and scripts-7 and drops the `git branch --show-current` call.

**Changes behaviour:** no by itself (one git call fewer)

**Size:** 3 source files, about 45 lines; 4 test files, about 50 lines (the canned stdout of both command tests)

**Known:** new

**Evidence:** shown: the proposed buildListed compiled and parsed a real `git worktree list --porcelain` with a locked tree into its reason

**Second reader:** partly

**What is true:** HOLDS: git's two lines travel as an unnamed array into the policy and isLinked; the list is cut to paths; the branch costs a second git call and the lock is never read. OVERSTATED: the strict grade. A missing second line already fails today, with a defect naming the tree, one step after the read inside the same getMain, so no bad value reaches a flow. What is left is form (named fields, decoding beside the read). Its real worth is that it carries scripts-1 and scripts-7. One condition: taking the branch or lock from the list needs its path to equal the realPath of DIR. The code already relies on that kind of match elsewhere (ensureHoldsNone, create's `other !== tree`).


### scripts-11 — rule, strict

**Where:** scripts/worktree/worktree-state.ts:5; scripts/worktree/worktree.service.ts:47, 209

**Cites:** one-source-per-fact (strict: an unavoidable copy is compared with its source by a test); P13

**Now:** Three facts of Alchemy are copied: the constant's text (DEFAULT_FLOCI_IMAGE = "..."), its file (runtime/node_modules/@alchemy.run/aws/src/Local/Floci.ts) and the container's name (alchemy-floci). If a bump renames any of them the guard is skipped without a word (no match or NotFound gives None, an unknown container prints nothing), and a removal may recreate the shared floci and empty every tree's stage. The unit test feeds the regex a literal of its own.

**Becomes:** One case beside worktree-state.test.ts, in the form of worktree-setup.test.ts:37: read the installed Floci.ts, then assert buildFlociImage(source) is Some and that the source holds `DEFAULT_CONTAINER_NAME = "alchemy-floci"`. The path and the name move to WorktreeState so the test reads them there.

**Changes behaviour:** no (a gate turns red on a bump that breaks the guard)

**Size:** 2 source files, about 4 lines; 1 test file, about 20 lines

**Known:** new; the guard itself is listed as a workaround (docs/knowledge/roadmap.md:493), its missing comparison is not

**Evidence:** read: all three copies match today (installed Floci.ts:49; repos/alchemy Floci.ts:49, :165). That None skips the guard is held by the case 'removes a tree with no Alchemy installed' (remove-worktree.command.test.ts:164)

**Second reader:** confirmed

**What is true:** The constant's text, its file path and the container's name are copied from Alchemy with no comparing test, and any drift switches the guard off silently. So one-source-per-fact's exemption for drift that shows as a refusal at the first run does not apply. The test proposed is sound. It proves this tree's pin only, while the guard reads the installed copy of the tree being removed. Precision: Alchemy does export both constants; the copy is unavoidable because scripts/ may not import Alchemy and because the text read belongs to another tree.


### scripts-12 — rule, strict

**Where:** scripts/scripts-program.service.ts:58, 101-105; scripts/worktree/worktree.service.ts:205-211; scripts/worktree/worktree-policy.ts:67-74

**Cites:** error-channel-holds-what-callers-settle (strict: a failure is never an empty value that carries no reason); absence-spelled-by-its-kind

**Now:** readUnchecked drops the exit code and stderr. `docker inspect` failing for any reason (daemon unreachable, permission) reads as '', which ensureFlociImage takes as 'floci is down' and passes.

**Becomes:** The caller settles the failure it means: `programs.read('docker', ...)` with ChildExitError caught into Option.none(), so `running` is an Option and readUnchecked goes. docker exits 1 for an absent container and for some of its own errors, so telling them apart needs the text or a `docker ps --filter name=` whose empty output is the answer. The second is cleaner: exit 0 with nothing printed means no container, and any failure stops the removal.

**Changes behaviour:** yes: a docker that cannot answer stops the removal before the reset, where today the guard passes

**Size:** 3 source files, about 20 lines; 2 test files, about 20 lines

**Known:** new

**Evidence:** read; docker's exit codes are not run here. Harm is small today: the reset needs the same docker and would likely fail after it

**Second reader:** partly

**What is true:** The defect HOLDS and is strict: an unreachable docker reads as '' and passes as 'floci is down', and the removal goes on to its reset. The preferred fix needs corrections. `docker ps` without `--all` skips a stopped container, which `docker inspect` sees today, and Alchemy recreates by image in that case too. `--filter name=` matches substrings, so the name must be anchored. The first option alone (ChildExitError into none) fixes nothing, as docker exits 1 in both cases; the finding says so. Harm today is small, as the reader says.


### scripts-13 — rule, strict

**Where:** scripts/worktree/worktree.service.ts:204-212

**Cites:** choice-over-a-closed-set-is-total (strict); P4

**Now:**

if (Option.isSome(image)) {
  const running = yield* programs.readUnchecked('docker', [...])
  yield* WorktreePolicy.ensureFlociImage(tree, { pinned: image.value, running })
}
Neither side leaves the flow, so it is a branch on one case, not an early return.

**Becomes:**

As chat does (reply-to-message.use-case.ts, completeRun):
yield* Effect.transposeOption(Option.map(image, (pinned) => ensureFlociKept(tree, pinned)))
with the two steps in one named function of the file.

**Changes behaviour:** no

**Size:** 1 source file, about 12 lines; tests unchanged

**Known:** new

**Evidence:** read; Effect.transposeOption checked at repos/effect/packages/effect/src/Effect.ts:2054 and compiled

**Second reader:** confirmed

**What is true:** `if (Option.isSome(image)) {...}` acts on one side and leaves the flow on neither, so the early-return exemption does not cover it. The proposed Option.map with Effect.transposeOption is the rule's allowed combinator form and the chat's. It removes no harm present today; it is a rule fix with the same behaviour, best done with scripts-12, which rewrites the same lines.


### scripts-14 — rule, form

**Where:** scripts/stage/stage.service.ts:91

**Cites:** choice-over-a-closed-set-is-total (form: match or table); effect-module-for-the-shape (form); P3

**Now:**

yield* { dev: Effect.void, local: Effect.void, stack: removeAppEnv }[mode]
Total, but a table is for data and this one's rows are effects.

**Becomes:**

yield* Match.value(mode).pipe(
  Match.when('dev', () => Effect.void),
  Match.when('local', () => Effect.void),
  Match.when('stack', () => removeAppEnv),
  Match.exhaustive,
)

**Changes behaviour:** no

**Size:** 1 source file, about 6 lines

**Known:** new

**Evidence:** read; compiled

**Second reader:** partly

**What is true:** The line is as quoted and the Match form compiles. It is not a clear break: the choice is already total (the strict part), and `match or table` is form. The rows are effect values that call nothing until yielded, so 'a table is for data' can be read either way. runtime/app.stack.ts keeps similar total tables by kind (`stateByKind`, `shapeByKind`). A matter of taste, no harm removed.


### scripts-15 — rule, strict

**Where:** scripts/__tests__/worktree/worktree-setup.test.ts:23-34; scripts/worktree/worktree-setup.ts:14-33

**Cites:** test-checks-a-requirement (strict: an invariant over any input takes a property); P30

**Now:** buildPortBase states an invariant ('no two trees' ports overlap, wherever those bases sit') and is tested by five examples.

**Becomes:** it.prop('leaves a step between the base and every taken one', { mainPortBase: ..., taken: Schema.Array(Schema.Int) }, ({ mainPortBase, taken }) => { ... every |other - built| >= WorktreeSetup.portStep }), as chat-context-cutter.test.ts:178. The examples stay for the edges.

**Changes behaviour:** no

**Size:** 1 test file, about 18 lines

**Known:** new

**Evidence:** read. A scratch loop of 200,000 random inputs found no overlap, so the rule holds today. Edge met on the way: a main base of 65530 gives 65540, and create ends in a SchemaError with a stack trace before any change (shown); too rare to ask a fix

**Second reader:** confirmed

**What is true:** buildPortBase's doc states an invariant over any taken bases ('no two trees' ports overlap'), and only five examples test it. test-checks-a-requirement (strict) asks for a property. Both inputs should be bounded to ports: an unbounded Schema.Int tests numbers no tree can hold.


### scripts-16 — rule, form

**Where:** scripts/__tests__/worktree/worktree-policy.test.ts:16; worktree-setup.test.ts:14; worktree-state.test.ts:6

**Cites:** .claude/CLAUDE.md 'a static group's test is describe('<Group>.<fn>')' (a fact line, no rule id)

**Now:** One describe('WorktreePolicy') over six functions; WorktreeSetup and WorktreeState alike. The stage/ tests already use describe('StagePolicy.ensureKind') and describe('StageCommand.buildReset').

**Becomes:** A describe per function, as in stage/.

**Changes behaviour:** no

**Size:** 3 test files, about 25 lines moved; best taken with scripts-9, which rewrites the largest of them

**Known:** new

**Evidence:** read

**Second reader:** partly

**What is true:** The break HOLDS: the three worktree test files put several functions under one group-level describe, while the root CLAUDE.md asks for describe('<Group>.<fn>') and stage/ does so. `known: new` is WRONG: the roadmap already lists this kind of difference ('18 test files outside application/ hold their cases under one describe', From ddd-structure). It does not name the files, so I cannot say these three were counted.


### scripts-17 — rule, form

**Where:** scripts/__tests__/worktree/worktree-policy.test.ts:109-112, 132-135; scripts/__tests__/stage/stage-policy.test.ts:27

**Cites:** effect-test-comparators (form)

**Now:** assert.deepStrictEqual({ dir: error.dir, worktree: error.worktree }, { dir: ..., worktree: ... })

**Becomes:** assert.deepStrictEqual(Struct.pick(error, ['dir', 'worktree']), { ... }), as remove-worktree.command.test.ts:152 does.

**Changes behaviour:** no

**Size:** 2 test files, about 10 lines

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** Three assertions rebuild an object by hand where effect-test-comparators (form) names Struct.pick for several fields of a Data.TaggedError. No behaviour change.


### scripts-18 — rule, form

**Where:** scripts/__tests__/stage/start-app.command.test.ts:23-30; deploy-app.command.test.ts:17-24; reset.command.test.ts:21; test-e2e.command.test.ts:15

**Cites:** test-support-lives-with-its-users (form)

**Now:** `runIn` is written in two files, and the constant `alchemy = ['bun', '--bun', 'runtime/node_modules/.bin/alchemy']` in four.

**Becomes:** The argv prefix moved once to __tests__/testing/, and runIn beside layerCliTest, taking the command's own runCli.

**Changes behaviour:** no

**Size:** 5 test files, about 25 lines

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** `runIn` is written in two files and the `alchemy` argv prefix in four. test-support-lives-with-its-users (form) moves a constant, a double or a run function to the shared support once a second file needs it. The change is sound.


### scripts-19 — rule, form

**Where:** scripts/worktree/worktree.service.ts:69, 122; scripts/worktree/create-worktree.command.ts:22

**Cites:** name-and-body-say-one-thing (form: the intent's wording); P29

**Now:** `create` makes no worktree: git did, and the method 'sets up the linked worktree git runs in' (its own doc). It may also run again on a finished one.

**Becomes:** worktrees.setUp(...), the word WorktreeSetup and the command's description already use. The subcommand create-worktree may keep its name or follow; only the Makefile calls it.

**Changes behaviour:** no for the method; the subcommand's name is read by the Makefile alone

**Size:** 2 source files, about 5 lines; with the subcommand also main.ts, the Makefile, 1 test file and docs/knowledge/tooling.md

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** `create` makes no worktree; its own doc says it sets up the one git runs in, and it may run again. This is the form part of name-and-body-say-one-thing, no harm at run time. The method has one caller, the command. The subcommand is called by the Makefile alone and is also named in its test.


### scripts-20 — pattern, Worth exploring

**Where:** scripts/stage/stage.service.ts:22; scripts/worktree/worktree.service.ts:37; the same union spelled out at scripts/scripts-program.service.ts:49, 57 and scripts/stage/alchemy.client.ts:17

**Cites:** P14

**Now:** type ProgramError = ChildExitError | PlatformError.PlatformError, declared twice and written out three more times.

**Becomes:** One exported type in scripts-program.service.ts, the file whose methods raise it.

**Changes behaviour:** no

**Size:** 4 source files, about 8 lines

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** The alias is declared twice and the same union is spelled out three more times. One exported type beside the methods that raise it compiles and changes nothing at run time. The gain is small: no harm today beyond the repetition.


### scripts-21 — rule, form

**Where:** scripts/__tests__/stage/start-app.command.test.ts:86; reset.command.test.ts:62

**Cites:** rule-tested-once-at-its-lowest-unit (form)

**Now:** Both repeat the rows prod and pr-12, which stage-policy.test.ts:18 already holds. What a command adds is that it checks the kind before it runs anything.

**Becomes:** One row each (prod), named for that order. The five refusals of remove-worktree.command.test.ts:103 stay: each shows its check comes before the reset.

**Changes behaviour:** no

**Size:** 2 test files, about 8 lines

**Known:** new

**Evidence:** read

**Second reader:** confirmed

**What is true:** The prod and pr-12 rows repeat the kind rule held at stage-policy.test.ts:18-22. What the commands add (the check runs first, and the text names make app-deploy) needs one row each. Form only.


### scripts-22 — better-form, claimed

**Where:** scripts/__tests__/worktree/worktree-setup.test.ts:37-54; scripts/stage/stage.model.ts:19-24; scripts/__tests__/testing/spawner.test-fake.ts:10

**Cites:** P13, P24, P30

**Now:** Three forms the catalogue lacks. (1) A fact copied into another language is compared with its declaration by a test that reads the other file (the Makefile's keys against AlchemyStage.key); chat's P13 compares TypeScript with TypeScript. (2) A refusal's text says how to fix it, picked from a table total over the closed set. (3) A recorder at the one true boundary, the process spawner, records each call as the shell line a person would type, so a flow test runs every inner service for real.

**Becomes:** Kept, and offered as additions to P13, P24 and P30 of the reference. No code change.

**Changes behaviour:** no

**Size:** none

**Known:** new

**Evidence:** read; a judgement

**Second reader:** partly

**What is true:** The three forms exist in the code as described, and no code change follows. Whether the reference lacks them I could not check: the catalogue P1 to P30 is not in the tree. The project's rules already cover two of them: one-source-per-fact names a copy in 'a file in another language' compared by a test, and double-is-the-plainest-for-its-job names the recorder.


### scripts-23 — bug, shown

**Where:** scripts/llm-price/refresh-llm-price.command.ts:24; scripts/worktree/worktree.service.ts:181-187; scripts/scripts-program.service.ts:37, scripts/stage/stage.service.ts:25, scripts/worktree/worktree.service.ts:58

**Cites:** P23; one-source-per-fact; name-carries-its-role

**Now:** Met again and still true: without .alchemy/app.env refresh-llm-price ends in a PlatformError stack trace; the six lines that provide ConfigWriter for one path are written twice; the three services are not named by role.

**Becomes:** As those entries say. The first is one fix with scripts-8: the same catchReason, with a message that names make app-start.

**Changes behaviour:** yes for the first (its message); no for the others

**Size:** first: 2 source files, about 15 lines, and a first test file for the command; second: 2 files outside and inside scripts/, about 12 lines; third: a rename over about 12 files

**Known:** already listed: roadmap.md 'From ddd-structure', Prices ('Without .alchemy/app.env the command fails with the platform's NotFound') and Names ('The scripts' ProgramService, StageService, WorktreeService are not named by role'); 'From rules-alignment' ('Both callers of ConfigWriter repeat the same six lines', and 'The writer provided once at the scripts' root')

**Evidence:** first shown: `refresh-llm-price` in a folder with no app.env -> `ERROR (#2): PlatformError: NotFound: FileSystem.readFile (.alchemy/app.env)`; the others read

**Second reader:** confirmed

**What is true:** All three are still true and already listed, as the finding says. For the first, the catch belongs on ConfigProvider.fromDotEnv alone, not on the whole provided effect, so no other NotFound is given that message.


### scripts-24 — pattern, Speculative

**Where:** scripts/stage/stage-command.ts:41-50

**Cites:** pure-code-returns-plain-values; P5

**Now:** buildStart alone of four builders answers an Effect, as ConfigFields.encode does (packages/config/config-fields.ts:58), so StageService writes runAll(yield* StageCommand.buildStart(...)) where the others need no yield.

**Becomes:** StageService.start encodes StageStartEnv, as testE2e already encodes StageE2eEnv (stage.service.ts:111), and buildStart takes the entries and is plain.

**Changes behaviour:** no

**Size:** 2 source files, about 10 lines; 1 test file, about 10 lines

**Known:** new

**Evidence:** read. It gains likeness more than safety: APP_MODE's place in the plan would move out of the group whose doc explains it, so minimal-inside-each-unit gives it little support

**Second reader:** partly

**What is true:** The description HOLDS: buildStart alone of the four builders returns an Effect, because ConfigFields.encode does. The change is not earned: it removes no harm and moves the choice of APP_MODE out of the unit whose doc explains why both commands carry it. The reader's own grade (Speculative) is right; I would leave it out.


### scripts-25 — pattern, Speculative

**Where:** scripts/worktree/worktree.service.ts:220-233

**Cites:** P21

**Now:** Between `git worktree remove` and the removal of the links, a Ctrl+C leaves a dangling link, and a rerun fails at realPath, so nothing removes it.

**Becomes:** The steps after the child process under Effect.uninterruptible, or the links removed before git's removal.

**Changes behaviour:** yes, in that window only

**Size:** 1 source file, about 5 lines; 1 test file, about 25 lines

**Known:** new

**Evidence:** claimed, not run. The window is a directory read long, and effect-write-to-its-follow-up-uninterruptible names flows that write a status, so it does not bind here; behaviour-only-as-asked would likely refuse it

**Second reader:** partly

**What is true:** The window exists by reading: an interrupt after `git worktree remove` leaves the link dangling, and a rerun fails at realPath, so nothing removes it. No rule asks for the change, since effect-write-to-its-follow-up-uninterruptible covers a status write. The second option is unsound as written: links removed before git's removal are lost when git refuses. I would leave it out or put it to the owner.


## Findings refuted by the second reading: 0


## Rules read

`make review-rules` on every file of scripts/ lists 43 rule files. All were read whole: 34 in this pass and the 9 of always/ and workflow/ that load with no paths, from the session's context.
effect/errors: none. effect/functions: none; one doubt, since the seven handlers are inline `(flags) => Effect.gen(...)`: effect-function-form asks Effect.fn for 'a handler's operation', yet its Subject is a function called by its name and its Applicability leaves inline code no caller names as Effect.gen, so I raise nothing. effect/layers: none; the command tests build the closed `layer`, which is right here because the doubled spawner, files and terminal stay open in it. effect/modules: findings 9, 14. effect/schemas: finding 7 and part of 12.
principles/arguments: none, as its Subject is a module's units (its scope is an open L5 item in lab.md's Later). principles/business-rules: none of its own; the checks already sit in groups (3 and 6 come from the patterns). principles/choices: findings 13, 14. principles/comments: none; one doubt, the doc at stage.service.ts:79-84 tells what an earlier form of the stack left, which is both history and the reason both removals exist. principles/deliveries: none, no message or stored work. principles/failures: finding 12. principles/flows: none; remove-worktree's resolving read and one call are allowed. principles/functions: none; ensureOutside's two strings are an equality check, which the rule exempts. principles/imports: none. principles/module-edges, module-flows: none, no module here. principles/modules: finding 10. principles/names: only the item already listed (23). principles/records: finding 3. principles/services: none. principles/simplicity: finding 11. principles/steps: none. principles/units: none. principles/words: finding 19. principles/writes: none, its clauses bind relational rows; the idea is taken through P18.
tests/backend: none. tests/cases: findings 15, 21. tests/checks: none, no check changed. tests/doubles: finding 18. tests/effect: finding 17. tests/source: none. tests/verdicts: none. typescript/typescript: none.
deploy/deploy: none. rules-for-rules/* (2) and workflow/toolkit load on scripts/CLAUDE.md alone: none, except that its line on a stage's kind leaves test-e2e out (finding 5). always/* (2) and workflow/agents, commit-scope, commits, pull-requests: none, they bind texts and processes, not this code.

## Not read

None: all 38 tracked files of scripts/ were read whole; the folder holds no generated file or lock file. Outside it, read in part: the Makefile to line 140 and the test targets, docs/knowledge/roadmap.md by its lines that name scripts or worktrees, the chat module only where a pattern was compared, and Alchemy's Floci.ts by search.
