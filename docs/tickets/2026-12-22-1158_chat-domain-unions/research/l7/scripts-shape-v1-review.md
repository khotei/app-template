# L7's first draft, reviewed: Rules, Design, and a refuter

What a workflow of three `reviewer`s returned on 2026-12-24 for
[scripts-shape-v1.md](scripts-shape-v1.md) (710,333 tokens, 93 tool calls, 14 minutes; all on
`opus high`): a Rules pass (R), a Design pass (D), then a third agent that tried to refute each
finding. Under each finding: the refuter's verdict, and how the main session ended it
(`review.md`, step 4). The draft is revised by its `shaper` from this file.

## Findings

### R1 — library-facts-from-the-pinned-version (strict)

- **Where:** Row 4 and Decision 3; scripts-shape-v1.diff:2400-2407 (`ensureFlociKept`, `docker ps --format '{{.Image}}'`)
- **What:** The guard compares the pin with `docker ps`'s `{{.Image}}`. Alchemy recreates by `docker inspect`'s `{{.Config.Image}}` (installed `Floci.ts`, the inspect at :588-590). The Shape admits it states the difference from memory. It is real: moby's `refreshImage` (daemon/list.go:605-643 at docker-v29.1.1) replaces the name with the image's id once the tag is gone or points at another image. The docker CLI's formatter also strips a digest.
- **Harm:** With floci's image untagged or pulled again under one tag, `FlociImageMismatchError` refuses every removal and says the reset would recreate floci, which Alchemy would not do. The user acts on a false text.
- **Fix proposed:** Use `docker ps --all --filter name=^alchemy-floci$ --format '{{.ID}}'` only to learn whether the container exists. Where it prints an id, read `docker inspect --format '{{.Config.Image}}' alchemy-floci` through `programs.read`. An absent container and an unreachable docker stay apart, and the compared value is the one Alchemy reads.
- **Shown or claimed:** shown; strict. Shown by reading moby's daemon/list.go and docker/cli's formatter/container.go at v29.1.1 (the local server is 29.10.1). No container was put in that state; today both commands print the same image here.
- **Refuter:** holds. The draft compares the pin with `docker ps`'s {{.Image}}, while Alchemy compares `docker inspect`'s {{.Config.Image}}. The two differ once the tag is gone or resolves to another image: `ps` then prints an image id, so the guard refuses every removal with a false reason. The error is on the safe side: nothing is lost, only refused. The two commands agree on this machine today. The Shape marks the point unverified, so `claim-only-what-was-seen` is kept; `library-facts-from-the-pinned-version` is the rule that binds. The proposed fix (ps for existence, inspect for the compared value) also keeps an absent container apart from an unreachable docker. Shown by: moby daemon/list.go `refreshImage` and docker/cli formatter/container.go `Image()`, both fetched at v29.1.1; the server here is 29.10.1, whose source I did not read. Floci.ts:582-638 (installed copy identical to repos/alchemy). `docker ps` and `docker inspect` run read-only on alchemy-floci print the same name. No container was put in the untagged state.
- **End:** Fix in the draft, where the guard stays (see D1): the container's presence by `docker ps`, its image by `docker inspect`'s `{{.Config.Image}}`, the value Alchemy compares.

### R2 — port-speaks-the-domain (strict: an answer that lacks a field fails at the edge); error-channel-holds-what-call

- **Where:** Row 4; scripts-shape-v1.diff:2391-2395 (`ensureFlociKept`), doc at 2387-2390
- **What:** `pinned` is none in two cases: the tree has no Alchemy installed, or its `Floci.ts` is there and the regular expression finds no pin. Both return early and skip docker. The new doc names only the first case. The comparing test proves this tree's pin, not the pin of the tree being removed, as the Shape itself says.
- **Harm:** A worktree whose installed Alchemy declares the constant differently passes the guard without a word. Its reset may then recreate the shared floci and empty every tree's stage, which is the loss this step exists to stop. Today's code has the same hole, but the range rewrites these lines.
- **Fix proposed:** Keep NotFound as none. Where the file was read and holds no pin, stop before the reset, with a refusal or a defect naming the file. If the owner should decide, put it under Decisions; do not leave it unsaid.
- **Shown or claimed:** claimed; strict
- **Refuter:** holds. `buildFlociImage` answers none both for a missing file (through NotFound) and for a file whose text holds no pin. `ensureFlociKept` returns early on either, so docker is never asked. The hole exists at HEAD too and the draft rewrites those lines; its new doc names only the missing install. No tree here triggers it today: all 9 worktrees' Floci.ts match the pattern. `behaviour-only-as-asked` counts a fix of a loss of stored data as asked, so refusing there is allowed. Shown by: Draft diff, `ensureFlociKept` and `WorktreeState.buildFlociImage`; HEAD scripts/worktree/worktree.service.ts:204-219; a grep of DEFAULT_FLOCI_IMAGE in each worktree's installed Floci.ts. The loss itself was not run.
- **End:** Fix in the draft, where the guard stays (see D1): a `Floci.ts` that was read and holds no pin stops the removal before the reset.

### R3 — two-rules-pull-apart (strict: the plan names both lines and the cost); toolkit-replays-on-the-owners-word (str

- **Where:** Commits 5 and 6; scripts-shape-v1.diff:161-176 (`scripts/CLAUDE.md`)
- **What:** The lab's No-go says "No edit of a rule or a `CLAUDE.md` line before the code is accepted" (lab.md:25). It was lifted for L4 alone (part 274, answer 3), and L6's draft names it and follows L4's answer. This Shape edits `scripts/CLAUDE.md` in two build commits and never names the No-go. The owner's "ok" covered an option whose text says one line of `scripts/CLAUDE.md` changes, but not when. The Shape also leaves out the question on the toolkit's replays, owed once a `CLAUDE.md` change lands.
- **Harm:** The build bends a line of the Intent unseen, and the owner learns of it from the diff.
- **Fix proposed:** Add a Decision: `one-change-per-commit` carries each line in the commit that makes it false, against the No-go, by the owner's word for this step. Get that word, or move both edits to one commit after acceptance. List the replay question under "For the main session".
- **Shown or claimed:** shown; strict. Shown by lab.md:25, :2781 and :1541 and the Shape's text.
- **Refuter:** holds in part. The No-go stands (lab.md:25). It was lifted 'for L4' alone (lab.md:2781, part 274 answer 3), and L6's draft names it (lab.md:1541). This Shape edits scripts/CLAUDE.md in commits 5 and 6 without naming it. The 'ok' to the report's question 2 covered that one line of scripts/CLAUDE.md changes, not when. So a Decision naming the bent line is owed. The replay half is not a break: `toolkit-replays-on-the-owners-word` asks the question once the change lands, so leaving it out of a draft Shape breaks nothing. Shown by: lab.md:25, :1541-1545, :1914, :2781-2783 and :2812-2816; report.md:145; the Shape's Commits section; the rule's text in .claude/rules/workflow/toolkit.md.
- **End:** A `Decisions:` line naming the No-go on `CLAUDE.md` lines, and a question to the owner: lifted for L7 to L10 as for L4. The replay half is declined: the verifier showed the question is owed when the change lands, not in a draft.

### R4 — one-change-per-commit (strict: whole and green)

- **Where:** Commits 2 and 3 against rows 2 and 3
- **What:** Commit 2 claims row 3's checks, but `ensureHoldsNone` there takes `ReadonlyArray<Pick<Worktree, 'tree'>>`. `list()` hands back path strings until `buildLinked` lands in commit 3, and `running` becomes an `Option` only with commit 3's docker read. Commit 2 therefore needs interim signatures the Shape does not show, or it does not type-check. Commit 3 then holds the behaviour-free decoding with the lock, the unlisted tree, the missing folder, the re-check, docker, the detached text, the comparing tests and the new double.
- **Harm:** The checks are rewritten twice, and the commit that guards a stage's data is the hardest to review. The L5 report ordered it the other way: the checks and the decoding with no behaviour change, then the fixes.
- **Fix proposed:** Move `Worktree` with its Options and `buildLinked` into commit 2 for `list`, `setUp` and `ensureHoldsNone`. Split commit 3 into: lock, list, missing folder and detached text; the re-check with its scripted double; docker with the comparing tests. State any interim signature.
- **Shown or claimed:** claimed; strict for whole and green; the split itself is a proposal. The Shape says the commits were not built one by one.
- **Refuter:** holds in part. True: commit 2 takes row 3, whose `ensureHoldsNone` reads `Pick<Worktree,'tree'>` and whose `ensureFlociImage` reads an Option. `list()` still returns strings and docker is still read by `readUnchecked` until commit 3, so commit 2 needs interim signatures the Shape does not state. The report also orders 'the checks and the decoding with no behaviour change, then the fixes'. Not shown: a break of whole and green. An interim string parameter compiles, and the Shape itself says the commits were not built one by one. The three-way split of commit 3 is a proposal, not a rule's demand. Shown by: The Shape's Commits and Unverified sections against rows 2 to 4; HEAD worktree-policy.ts and worktree.service.ts; report.md Unit 1 'Commits' and 'Build notes'. No commit was built.
- **End:** Fix in the draft: `Worktree` and `buildLinked` move into the commit with no behaviour change; the removal's commit is split; each commit is built and seen green one by one.

### R5 — error-carries-what-its-readers-read (form: the text)

- **Where:** Rows 1 and 4; scripts-shape-v1.diff:2104 (`WorktreeNotFoundError`'s text), raised at 2417-2422
- **What:** One text serves a folder that does not exist and a tree git does not list: "<dir> is no worktree of this repository: git worktree list names them". For a worktree whose folder was deleted or moved by hand, git still lists the old path, marked `prunable`.
- **Harm:** A person picks that path from the command's own prompt, built from git's list, and is told it is no worktree and to look in the list that just named it.
- **Fix proposed:** Word it so it is true in both cases, for example: `<dir> is no folder git lists as a linked worktree: check git worktree list; git worktree prune drops an entry whose folder is gone, git worktree repair <path> finds one moved by hand.`
- **Shown or claimed:** shown; form. Shown in a scratch repository: after `mv t3 t3moved`, `git worktree list --porcelain` still prints t3's path with `prunable gitdir file points to non-existent location`.
- **Refuter:** holds in part. The text's opening is false for a worktree whose folder is gone or moved: git still lists it as prunable, and the command's own prompt offers it. But the finding quotes only the first half. The drafted text already goes on: 'git worktree repair <path> finds one moved by hand, git worktree prune drops one deleted by hand'. The remedies it asks to add are there; only the clause 'is no worktree of this repository' needs rewording. Form. Shown by: Draft diff, worktree.model.ts `WorktreeNotFoundError`; a scratch repository on git 2.54.0 where, after `mv t3 t3moved`, `git worktree list --porcelain` still lists t3 with a prunable line.
- **End:** Fix in the draft: the text's opening reworded so that it is true of a folder that is gone and of a tree git does not list.

### R6 — port-speaks-the-domain (strict: the answer is decoded at the edge, and one that lacks a field fails there)

- **Where:** Row 2; scripts-shape-v1.diff:2027-2052 (`WorktreeState.buildLinked`)
- **What:** The decoding has two gaps. (1) git quotes a lock's reason that holds unusual characters, and the regular expression keeps the quoted form as the reason. (2) A block with no `worktree` line becomes none and is dropped by `Arr.getSomes`, while `buildGitDirs` beside it makes a missing line a defect.
- **Harm:** (1) A lock with a Russian reason is refused with `("\320\260\320\263…")`, unreadable to its reader. (2) A dropped tree would escape the check for held worktrees and the port check in silence; I know of no input at git 2.54 that causes it.
- **Fix proposed:** Read `git worktree list --porcelain -z`, which prints the reason as it was given, and split on NUL. Let a block with no path end as `buildGitDirs`'s missing line does.
- **Shown or claimed:** shown; strict; part 1 shown, part 2 claimed. Shown in a scratch repository on git 2.54.0: the plain list printed `locked "\320\260…"`, and with `-z` it printed `locked агент работает`.
- **Refuter:** holds. (1) Without -z git C-quotes a lock's reason that holds non-ASCII or a newline, and the pattern keeps the quoted escapes. With -z the reason comes out raw. (2) A block with no `worktree` line is dropped in silence, while `getMain` dies on a missing line; no input that causes it is known. Caveat for the fix: the -z output ends in two NULs and `Str.trim` does not strip them, so splitting on a double NUL leaves an empty last block. That block must be dropped before a missing path is made a defect, or every list would die. Shown by: Scratch repository on git 2.54.0: plain `locked "\320\260..."`, with -z `locked агент работает`, and a trailing double NUL. Part 2 by reading `WorktreeState.buildLinked` in the draft diff.
- **End:** Fix in the draft: `git worktree list --porcelain -z`, and a block with no path a defect, as `buildGitDirs`'s missing line is.

### R7 — claim-only-what-was-seen (strict); one-concept-one-form (form: neighbours found before the form is written)

- **Where:** Decision 6; scripts-shape-v1.md, `first of its kind`
- **What:** The claim that a double answering in turn is the first of its kind is false. Scripted sequences stand at `scripts/__tests__/testing/terminal.test-fake.ts:12` (the same folder), `kernel/llm/__tests__/llm-call.test.ts:42` (`sendScripted`) and `packages/aws/queue/__tests__/testing/queue.test-fake.ts:27`. The other search, `git grep getRemovable -- scripts`, looks for the unit's own name, so it can find no precedent for a write that repeats its check.
- **Harm:** The new double departs from its neighbours unseen (R8), and the owner is asked to judge a "first" that is none.
- **Fix proposed:** Name `sendScripted` and `layerTerminalTest` as the neighbours and drop the item. For the re-check, cite `method-applies-its-own-rules`, which settles it, or search by the concept.
- **Shown or claimed:** shown; strict for the false claim. Shown by `git grep -n -i "scripted\|in turn" -- '*.ts' ':!repos'`.
- **Refuter:** holds. Scripted sequences already stand in the repository, one in the same folder: `layerTerminalTest` in scripts/__tests__/testing/terminal.test-fake.ts:12, `sendScripted` in kernel/llm/__tests__/llm-call.test.ts:42 and `layerSqsDeliveringOnceTest` in packages/aws/queue/__tests__/testing/queue.test-fake.ts:27. `double-is-the-plainest-for-its-job` names the kind as well. The other search greps the unit's own name, so it can find no precedent. `method-applies-its-own-rules` does settle the re-check inside `remove`. Shown by: `git grep -n -i "scripted\|in turn" -- '*.ts' ':!repos'` and the three files read; the texts of both rules.
- **End:** Fix in the draft: the neighbours named (`layerTerminalTest`, `sendScripted`), the `first of its kind` item dropped, the re-check resting on `method-applies-its-own-rules`.

### R8 — double-is-the-plainest-for-its-job (strict: any call the flow should not make fails the case)

- **Where:** scripts-shape-v1.diff:759-763 and 789-795 (`recordSpawner`)
- **What:** A list of answers gives "its last for each call after it", so a call past the script is answered instead of failing. Its neighbour dies there: `Effect.die(`a call past the script, ${call}`)` in `kernel/llm/__tests__/llm-call.test.ts`. The doc also keeps the old behaviour that a command `answers` leaves out prints nothing and ends well.
- **Harm:** A third `git status`, or a removal that checks once too often, stays green. A docker read whose arguments change gets an empty text, which reads as "no floci container", so the guard's happy-path cases pass over a broken command.
- **Fix proposed:** Keep one answer for every call where a single answer is given, and let a list die past its end. For the unlisted command, at least fail the reads (git's and docker's), or list that as open work.
- **Shown or claimed:** claimed; strict; the unlisted-command half predates the range
- **Refuter:** holds. The draft answers a call past the list with the list's last entry (`Option.orElse(() => Arr.last(turns))`) and an unlisted command with an empty text. `sendScripted` dies past its script. So an extra `git status` stays green. A docker read whose arguments changed reads as 'no floci container' and the happy cases pass over it. The unlisted-command half is already at HEAD, where an empty `docker inspect` reads as floci down. Shown by: Draft diff, scripts/__tests__/testing/spawner.test-fake.ts; kernel/llm/__tests__/llm-call.test.ts:42-60; the rule's clause 'any other call fails the case'. No mutated test was run.
- **End:** Fix in the draft: a list of answers dies past its end; a single answer serves every call.

### R9 — effect-function-form (form: a stated type sits on the generator, never on the variable that holds it)

- **Where:** scripts-shape-v1.diff:775-776 (`const spawn: ChildProcessSpawner…['spawn'] = Effect.fnUntraced(…)`)
- **What:** The rewrite turns `spawn` into `Effect.fnUntraced` and leaves its type on the variable. The clause binds a double built as a whole implementation.
- **Harm:** Consistency only.
- **Fix proposed:** Type the parameter and, if a type is stated at all, the generator: `Effect.fnUntraced(function* (command: ChildProcess.Command) { … })`. `ChildProcessSpawner.make` checks the shape where it is handed over.
- **Shown or claimed:** shown; form. Shown by the diff's line; the fix was not compiled.
- **Refuter:** holds. The draft puts the type on the variable (`const spawn: ChildProcessSpawner.ChildProcessSpawner['Service']['spawn'] = Effect.fnUntraced(...)`). `effect-function-form` says a stated type is never on the variable that holds the function, and its Applicability binds a double built as a whole implementation. I found no two neighbours that agree against it. Form. Shown by: Draft diff lines 775-776; the rule's text; a git grep for variables typed by an indexed service type, which finds only this one (and one non-function). The fix was not compiled.
- **End:** Fix in the draft.

### R10 — comment-says-why (form: a comment a change makes wrong was restating code, so it goes)

- **Where:** scripts-shape-v1.diff:153-158 (`runtime/app.stack.ts:30-33`, the doc of `shapeByKind`)
- **What:** The false reason is replaced by a sentence that says what the table shows. `AppShape`'s doc three lines above already says it: "a tree's stage by its `APP_MODE`, a deploy's as a deploy" (`runtime/app.stack.ts:27`).
- **Harm:** Two docs of one fact, and the second has no why left once the reason about `drift` goes.
- **Fix proposed:** Delete the doc of `shapeByKind`. If "whatever `APP_MODE` holds" is worth keeping, add it to `AppShape`'s doc.
- **Shown or claimed:** shown; form. Shown by `runtime/app.stack.ts:27-33` beside the diff.
- **Refuter:** holds. With the reason about `drift` gone, the new doc restates the table below it and `AppShape`'s doc three lines above ('a tree's stage by its APP_MODE, a deploy's as a deploy'). `comment-says-why` says a comment a change makes wrong goes. The wording was not invented by the shaper: L5's runtime-1 proposed almost this sentence, so dropping the doc departs from that finding's 'Becomes' and should say so. Form. Shown by: runtime/app.stack.ts:27-37; draft diff lines 150-158; research/l5/runtime.md:63.
- **End:** Fix in the draft: the doc of `shapeByKind` goes.

### R11 — absence-spelled-by-its-kind (form: a model's value that may be missing is an `Option`)

- **Where:** Row 1 and Decision 5; scripts-shape-v1.diff:2115-2123 and 2138-2147 (`Worktree.locked`, `WorktreeLockedError.reason`)
- **What:** `locked: Option<string>` holds two absences: none where the tree is not locked, and an empty text where the lock has no reason. The error then tests for the empty text to print it. The field's name reads as a yes or no while it holds a reason, so a doc has to explain it.
- **Harm:** A later reader of `locked` takes the empty text for a reason. Reading only, today.
- **Fix proposed:** Either `lock: Option<{ reason: Option<string> }>`, or keep the flat field, named `lockReason`, and list the departure under Decisions with its reason (one level flatter).
- **Shown or claimed:** shown; form. Shown by the diff's own docs.
- **Refuter:** holds. `locked: Option<string>` spells 'locked, no reason given' as an empty text, and `WorktreeLockedError` tests for that empty text. The rule's form clause asks for an Option for a value that may be missing. The Shape describes the encoding (row 1's doc) but does not list it as a departure. No behaviour is wrong. Form. Shown by: Draft diff, worktree.model.ts `Worktree` and `WorktreeLockedError`; the text of `absence-spelled-by-its-kind`.
- **End:** Fix in the draft: the lock is spelled by its kind (an `Option` of a lock whose reason is an `Option`), or the flat field is named for what it holds and listed under `Decisions:`; the `shaper` picks and says why.

### R12 — comment-says-why (form: a `/* … */` block for a note of several lines in a body)

- **Where:** scripts-shape-v1.diff:2397-2399 (the comment in `ensureFlociKept`)
- **What:** The note on `docker inspect` and `ps` is three `//` lines in a body. The range's own `runtime/app.stack.ts:166-169` uses the block form.
- **Harm:** Consistency only.
- **Fix proposed:** Write it as a `/* … */` block. With R1's fix its text changes too.
- **Shown or claimed:** shown; form. Shown by the diff; multi-line `//` notes exist elsewhere (`runtime/app.stack.ts:132-133`), but I found no two agreeing neighbours in `scripts/`.
- **Refuter:** holds. The note is three `//` lines inside a body, where the rule asks for a `/* */` block. No multi-line `//` note stands in scripts/ today, so no agreeing neighbours outvote the clause. Form; R1's or D1's fix rewrites or removes the note anyway. Shown by: Draft diff lines 2397-2399; `git grep -n '^ *//' -- scripts`, which shows single-line notes only; runtime/app.stack.ts:166-169 for the block form.
- **End:** Fix in the draft.

### R13 — scripts/CLAUDE.md: "the values and the refusals they raise sit in `<topic>.model.ts`"

- **Where:** Row 9; scripts-shape-v1.diff:1558-1562 (`AppEnvMissingError` in `scripts/scripts-app-env.ts`)
- **What:** The new refusal sits in the file of the path's group, not in a `.model.ts`. The row cites one neighbour, `scripts/scripts-confirm.ts:4`, which departs from the same line, and Decisions does not say so.
- **Harm:** The line and the code disagree in a second place with nobody told.
- **Fix proposed:** List it under Decisions: the root's `scripts-*` files keep their refusals beside what raises them, as `scripts-confirm.ts` does. If that is the intent, word the `CLAUDE.md` line to say so, under R3's word.
- **Shown or claimed:** shown; a `CLAUDE.md` line, no Tier; low. Shown by both files.
- **Refuter:** holds in part. The line of scripts/CLAUDE.md does say refusals sit in `<topic>.model.ts`, and `AppEnvMissingError` does not. But this would not be the 'second place'. Two root files already keep their errors beside what raises them: scripts/scripts-confirm.ts:4 and :12, and scripts/scripts-program.service.ts:14 (`ChildExitError`). The draft follows the settled practice of the root's `scripts-*` files, and the line is what is imprecise. One sentence in Decisions, or a wording of the line, ends it. Shown by: `git grep -n 'TaggedError(' -- scripts`; scripts/CLAUDE.md; draft diff lines 1558-1562.
- **End:** No change of the code: two files of the root already keep their refusal beside what raises it (`scripts/scripts-confirm.ts:4`, `scripts/scripts-program.service.ts:14`). The imprecise line of `scripts/CLAUDE.md` is a `Later` item.

### R14 — one-concept-one-form (form: one word, one concept)

- **Where:** Row 4; scripts-shape-v1.diff:2354 (`const folder = path.basename(tree)` in `setUp`)
- **What:** The diff renames `here` to `folder` for the tree's own name. In the same service, `remove` uses `folder` for the directory that holds the tree (`path.dirname(tree)`), and so do both worktree test files. The Shape does not mention the rename.
- **Harm:** One word means two things in one file, and one of them decides which links are deleted.
- **Fix proposed:** Name it `treeName`, or keep `here`.
- **Shown or claimed:** shown; form, low. Shown by the diff and `scripts/worktree/worktree.service.ts`.
- **Refuter:** holds. In the draft `setUp` has `const folder = path.basename(tree)`, while `remove` keeps `const folder = path.dirname(tree)`. Both worktree test files use `folder` for the containing directory. The rename from `here` is not mentioned in the Shape. Form, no behaviour. Shown by: Draft diff, worktree.service.ts `setUp`; HEAD worktree.service.ts `remove`; `makeWorktrees` and `makeWorktree` in the tests.
- **End:** Fix in the draft.

### D1 — Strong

- **Where:** /Users/v/lab/app-template/scripts/worktree/worktree.service.ts:204-219 (draft: ensureFlociKept :215, the reset :265)
- **What:** The floci guard watches one of the causes that make Alchemy recreate the shared container, and builds by hand a switch Alchemy already has. `ALCHEMY_FLOCI_EXTERNAL=1` uses a serving floci and never touches Docker (repos/alchemy/packages/aws/src/Local/Floci.ts:515-533). Alchemy also recreates on a set `ALCHEMY_FLOCI_IMAGE` and on any new `FLOCI_*` setting (:582-638). The draft compares only the image in the source.
- **Harm:** Scenario: the shell or the tree's .env holds ALCHEMY_FLOCI_IMAGE or a FLOCI_* setting. The guard passes, and the reset runs `docker rm -f alchemy-floci`, which empties every tree's stage. I ran the installed ensureFloci (beta.88) over a fake docker and a stand-in health server. Another running image, ALCHEMY_FLOCI_IMAGE=dev:1 and FLOCI_SERVICES_EC2_MOCK=true each gave `docker rm -f`. The first two, run again with ALCHEMY_FLOCI_EXTERNAL=1, succeeded with no rm and no run. Not run: the variable passing through make and the CLI (by reading, ProgramService.run extends the environment).
- **Fix proposed:** Before: `yield* ensureFlociKept(tree)`, then `programs.run('make', ['-C', tree, 'reset'])`. After: `programs.run('make', ['-C', tree, 'reset'], { env: { ALCHEMY_FLOCI_EXTERNAL: '1' } })`. The docker read, the regex, both floci constants, FlociImageMismatchError and the pin test then go. A floci that cannot answer fails the reset, so git's removal never runs. Cost: with floci down, a tree that has state is refused until floci is started, where today the reset starts one. An Alchemy older than the switch ignores it; all 9 trees here have it. This replaces the docker refusal the owner approved, so put it to him. If he keeps the guard, it must at least read ALCHEMY_FLOCI_IMAGE.
- **Shown or claimed:** shown; Strong
- **Refuter:** holds. The guard compares only the source's pin. Alchemy also recreates the container for a set ALCHEMY_FLOCI_IMAGE, for FLOCI_* settings it was not started with, for other requested ports and for a container published on every interface. In those cases the draft passes and the reset removes the shared container. The guard also errs the other way: with ALCHEMY_FLOCI_IMAGE set and the container already on that image Alchemy recreates nothing, yet the draft refuses. ALCHEMY_FLOCI_EXTERNAL=1 prevented every rm and run, and failed when no server answered. A variable set for `make` reaches a nested `make -C`, and `ProgramService.run` extends the environment. The switch replaces a refusal the owner approved, so it is his to take. Shown by: My own run of the installed `ensureFloci` over a fake docker and a stand-in health server on a spare port: another image, ALCHEMY_FLOCI_IMAGE=dev:1 and FLOCI_SERVICES_EC2_MOCK=true each gave `docker rm -f`; the same other image with EXTERNAL=1 gave none; EXTERNAL=1 with the server down failed. Floci.ts:515-638. The switch's presence in all 9 trees by grep. A small nested Makefile for the variable. The real reset path through Alchemy's CLI was not run.
- **End:** A `[D:ai]` for the owner, drawn by the `shaper` as an option beside the corrected guard: the reset run under Alchemy's own `ALCHEMY_FLOCI_EXTERNAL=1`, the docker read, the pin's regular expression, both constants, `FlociImageMismatchError` and the pin's test gone.

### D2 — Strong

- **Where:** /Users/v/lab/app-template/scripts/worktree/remove-worktree.command.ts:37 (draft :39); scripts/worktree/worktree-state.ts (draft buildLinked)
- **What:** A detached tree can still lose commits. `git status` is clean, `git worktree remove` accepts the tree, and the draft then reports only 'which stood on no branch'. A tree paused in a rebase is also listed as `detached`.
- **Harm:** Scenario: commit on a detached HEAD, then remove. In a scratch repository on git 2.54.0, status printed nothing, the removal exited 0, and `git fsck --no-reflogs` listed the commit as dangling with no ref on it. With a rebase stopped at `edit`, the removal also exited 0. The command's promise that the branch stays does not cover this work, and the user is never given the hash. No tree here is detached today.
- **Fix proposed:** The list already prints `HEAD <sha>`: decode it as `head`, and have the report say `it stood on no branch, at <sha>: git branch <name> <sha> keeps its commits`. That is one field, in text this step already rewrites. A refusal when no ref contains HEAD (`git for-each-ref --contains <sha> --count=1` empty) is tighter, but it is a fifth refusal, so propose it to the owner.
- **Shown or claimed:** shown; Strong
- **Refuter:** holds. A commit made on a detached HEAD leaves `git status` clean, `git worktree remove` exits 0, and the commit is left dangling. A tree stopped in a rebase is listed as `detached`, and its removal also exits 0; its branch keeps only the commits from before the rebase. For such a tree the draft's 'which stood on no branch' also hides that its branch exists. The hash is already in the list git prints, so showing it costs one field. A refusal would be a fifth one and is the owner's. Shown by: Scratch repository on git 2.54.0: empty status, removal exit 0, `git fsck --no-reflogs` listing the commit as dangling; a second tree stopped at `edit` in a rebase, removal exit 0. `git worktree list` here shows 0 detached trees.
- **End:** The report's text takes the commit a detached tree stood at (a field already in git's list), in the draft. The refusal where no ref holds that commit is a fifth refusal: a `[D:ai]` for the owner.

### D3 — Strong

- **Where:** scripts-shape-v1.md, section Question; draft scripts/worktree/worktree-policy.ts, ensureListed
- **What:** The question about a tree the list does not hold is settled by the step's own goal, so it is not the owner's to decide. Option (b) destroys a stage before a check the command can make, and lets an unlisted tree pass the lock check unseen.
- **Harm:** The owner is asked to choose between the step's purpose and the bug it removes. Under (b), `make -C <tree> reset` would run another repository's Makefile. `behaviour-only-as-asked` counts a fix of a loss of stored data as asked. The branch and the lock now come from the list, so a miss needs an answer anyway.
- **Fix proposed:** Turn it into a decision: refuse with WorktreeNotFoundError, and state what is lost without it. Keep ensureListed. It also refuses a DIR that is a subfolder of a tree.
- **Shown or claimed:** shown; Strong
- **Refuter:** holds. The branch and the lock now come from git's list, so a miss needs an answer. Under option (b) `make -C <tree> reset` runs before git refuses, which destroys a stage first, the harm this step removes. `behaviour-only-as-asked` counts a fix of a loss of stored data as asked, so option (a) can be a Decision that states what is lost without it. `ensureListed` also refuses a DIR that is a subfolder of a tree. It is a refusal beyond the four the owner approved, so it must be told to him. Shown by: Draft order in `getRemovable` and `remove`; the rule's Applicability; the Shape's Question section.
- **End:** Taken: no question, a decision. A tree the list does not hold is refused before the reset, with what is lost without it.

### D4 — Worth exploring

- **Where:** Draft scripts/worktree/worktree.service.ts:262-265; scripts/worktree/worktree.model.ts:119
- **What:** The re-check inside `remove`, just before the reset, is in the right place: a brand or a check in the handler would not cover the prompt's wait. The interface around it is wider than its use. `remove` takes a Worktree but reads only `.tree`, and the report prints the branch read before the prompt. A Worktree from getRemovable always has `locked` none, which its type does not say; since `remove` trusts nothing it is given, that hides no danger.
- **Harm:** Scenario: `git switch -c` in the tree while the prompt waits. The removal succeeds, and the report names the old branch and offers `git branch -D` for it. The double read itself is justified: here `git worktree list` took 0.02 s, `git status` 0.27 s and `docker ps` 0.03 s. A write during the reset still ends as today, with the stage gone and the file kept; I found no cheap form that closes that.
- **Fix proposed:** Before: `remove: (worktree: Worktree) => Effect<void, WorktreeRemovalError>`. After: `remove: (dir: string) => Effect<Worktree, WorktreeRemovalError>`, which returns the tree its own check read, and the command reports from that. One type for both states is then enough.
- **Shown or claimed:** claimed; Worth exploring
- **Refuter:** holds. `remove(worktree)` reads only `worktree.tree` and checks everything again, and the command prints `worktree.branch` from the read before the prompt. A branch switched while the prompt waits is reported under its old name, with a `git branch -D` for it. The re-check stands in the right place, just before the reset. Returning the re-read tree from `remove` closes the stale report. A proposal, not a break. Shown by: By reading the draft diff, worktree.service.ts `remove` and remove-worktree.command.ts. No run.
- **End:** Handed to the `shaper` to weigh in the redraw (`remove(dir)` answering the tree its own check read), as an `Assumed:` line either way.

### D5 — Worth exploring

- **Where:** Draft scripts/worktree/worktree.service.ts:215-236 (docker ps --all)
- **What:** If the guard stays, `ps` is the right question and `--all` is too strict. On Docker 29.10.1, an absent container gives `ps` empty with exit 0 and `inspect` exit 1; an unreachable daemon gives exit 1 from both.
- **Harm:** Scenario: a stopped floci of another image. By docs/knowledge/aws.md:146 a restart of floci loses every resource, so recreating the stopped one loses nothing, yet the draft refuses the removal. The stopped-container case is read, not run. The cost of a stopped Docker is acceptable and needs no escape: a tree with resources in floci cannot be reset without it anyway. Only a tree that never had a stage is newly refused, and `git worktree remove` by hand serves it.
- **Fix proposed:** D1 removes the question. Otherwise drop `--all`, so that only a running floci is compared, and correct the comment that says a stopped one counts. This departs from the report's build note, so name it in the decision.
- **Shown or claimed:** shown; Worth exploring
- **Refuter:** holds in part. Right: a stopped floci has already lost every resource, so recreating it loses nothing, and refusing over it is too strict. Two corrections. The strictness is not new: today's `docker inspect` sees a stopped container as well, and the report's build note asks for `--all`. And the newly refused trees with Docker stopped are not only those that never had a stage but also one already reset, whose state is empty. The draft's comment is true as a fact about Alchemy; only the conclusion that a stopped floci must count is wrong. Shown by: docs/knowledge/aws.md:146; Floci.ts:582-650, where a stopped container of another image is removed and run again; report.md:80; HEAD worktree.service.ts:204-219. The stopped container and the stopped daemon were not run.
- **End:** Where the guard stays: only a running floci is compared, the departure from the report's build note named; Decision 3 states that a tree with no stage left, removable today with Docker down, would be refused.

### D6 — Worth exploring

- **Where:** Draft scripts/__tests__/worktree/remove-worktree.command.test.ts:199-226; scripts/__tests__/testing/spawner.test-fake.ts:41
- **What:** Answers taken in turn are tied to how many times a command was called, not to the prompt. Each case builds its own recorder, so cases do not depend on each other's order. An answer nobody consumed is never reported.
- **Harm:** Scenario: a later edit reads `git status` twice in the first check and drops the re-check in `remove`. The second read prints `?? late.txt`, so WorktreeDirtyError comes before the prompt and the case stays green. As drafted, the case does go red when the re-check alone is dropped, by the Shape's own run.
- **Fix proposed:** Keep the double. In that case, also assert that the recorded calls hold one `git status` for each `git worktree list`, two of each, so a check moved ahead of the prompt shows.
- **Shown or claimed:** claimed; Worth exploring
- **Refuter:** holds in part. The weakness is real by reading: answers are counted per command, an unused answer is never reported, and two status reads before the prompt would keep the case green without the re-check. It takes two edits together, and the case as drafted goes red when the re-check alone is dropped. The proposed count of `git status` against `git worktree list` pins how often a command runs, not a requirement, and breaks on any harmless change of the reads. Making a list die past its end (R8) does not catch this case either. Optional. Shown by: By reading the draft's spawner.test-fake.ts and the case 'refuses a tree given work while its prompt waited'; the text of `test-checks-a-requirement`. No mutation was run.
- **End:** The double stays; the count assertion is declined on the verifier's showing (it pins how often a command runs, not a requirement, and the drafted case already goes red when the re-check is dropped).

### D7 — Speculative

- **Where:** Draft scripts/worktree/worktree.service.ts:248 (getMain in getRemovable); scripts/worktree/worktree-policy.ts
- **What:** The eight checks are each a rule of their own, with their own refusal and fix, so I propose no fold. One call in the removal is spare: getRemovable discards getMain's answer and runs `git rev-parse` only to tell the main tree from an unlisted one. The first block of the list already names the main tree.
- **Harm:** Two more spawns per removal. A DIR outside any repository ends in git's raw exit 128, not in the new refusal that names the fix.
- **Fix proposed:** Decode the list into `{ main, linked }`, compare `tree` with `main`, then call ensureListed. getMain and ensureLinked stay for `setUp` alone.
- **Shown or claimed:** claimed; Speculative
- **Refuter:** holds. `getRemovable` discards `getMain`'s answer. Without it the main tree would get `WorktreeNotFoundError` instead of `WorktreeMainError`, so the call only picks the text. It costs one spawn per check, two per removal. A DIR outside any repository ends in git's exit 128. Decoding `{ main, linked }` from the list would serve. One changed answer to name: the main tree of another repository would then be 'not listed' rather than 'the main tree'. A design option, no break. Shown by: By reading the draft's `getRemovable`, `getMain` and `ProgramService.read`; the first block of `git worktree list --porcelain` in the scratch repository is the main tree.
- **End:** A `Later` line.

### D8 — Speculative

- **Where:** /Users/v/lab/app-template/scripts/worktree/worktree.service.ts:183 (draft :204); packages/config/writer/config-writer.ts:67-90
- **What:** The new order in `make worktree` (name check, rename, link, .env) is right: a refused rename leaves nothing behind. What remains is older than this step: the write replaces the tree's whole .env with three keys.
- **Harm:** Scenario: add a key to a worktree's .env by hand, then run `make worktree` again, which docs/knowledge/tooling.md calls safe to repeat. By reading the writer, the added key is lost without a word.
- **Fix proposed:** Not asked here, so do not build it. Add it to the Later list, or correct tooling.md's line to say that a rerun rewrites .env.
- **Shown or claimed:** claimed; Speculative
- **Refuter:** holds. `ConfigWriter.write` replaces the whole file with the entries it is given, and `setUp` gives it at most three keys, so a key added by hand to a worktree's .env is lost on a rerun. docs/knowledge/tooling.md says every step is safe to repeat. The behaviour is the same at HEAD, so it is a Later item or a line of the doc, not this step's build. Shown by: packages/config/writer/config-writer.ts (`write`, 'Replaces the file whole'); HEAD worktree.service.ts `create`; tooling.md's paragraph on `make worktree`. By reading, not run.
- **End:** A `Later` line.

## What the refuter said both passes missed

- scripts/worktree/worktree.service.ts, draft `getRemovable` (`readGit(['status', '--porcelain'])`): the clean check follows the user's git config. With `status.showUntrackedFiles=no`, a tree holding an untracked file prints nothing, passes `ensureClean`, its stage is destroyed, and `git worktree remove` deletes the file with exit 0. Shown in a scratch repository on git 2.54.0. The setting is not on in this repository, and the hole predates the range, but the step's aim is to check before anything is destroyed. Fix: add `--untracked-files=normal` to the status call.
  - **End:** Taken, a loss of an untracked file: `--untracked-files=normal` on the status read, with its case.
- scripts/worktree/worktree.service.ts, draft `setUp`: the symlink's `AlreadyExists` now passes whatever stands at the path. At HEAD the `lstat` ran after the failed symlink, so a file or folder there was always refused. In the draft the check runs before `git branch -m`, and a file or folder created in between is accepted in silence: no link, no error. Narrow window; by reading. Fix: on `AlreadyExists` run `ensureNameFree(link)` again instead of `Effect.void`.
  - **End:** Taken: on `AlreadyExists` the name is checked again, as at `HEAD`.
- scripts/worktree/worktree.service.ts, `remove` (`programs.run('make', ['-C', tree, 'reset'])`): variables given on make's command line reach the nested make through MAKEFLAGS with origin `command line`. So `make worktree-remove DIR=<path> STAGE=<other>` would reset stage `<other>` in that tree, not the tree's own, and then remove the tree with its own stage left in floci. The passing-on was shown with a small nested Makefile; the reset itself is by reading of Makefile:22 and :47. It predates the range and needs an odd command. Fix: propose clearing STAGE or MAKEFLAGS for the child.
  - **End:** Handed to the `shaper`: probe it, and draw the fix (the child's `STAGE` not inherited from make's command line) as a `Decisions:` line, since it resets another stage's data.
- The Shape's Decision 3 states the cost of a stopped Docker as 'a tree with Alchemy installed cannot be removed', without saying that a tree with no stage left (never started, or already reset) is removable today with Docker down and would no longer be. By reading, not run. It is a behaviour change the owner should see beside the refusal he approved.
  - **End:** Taken into Decision 3's cost.

## The tags of the `Assumed:` and `Decisions:` lines (Rules pass)

- **open** — Assumed 2: the options type of `setUp`, taken `WorktreeSetupOptions`: No line settles it; it needs the owner's taste. `argument-shapes-derive-from-the-model` binds what "a module's service" takes, and the root `CLAUDE.md` puts modules in `application/` alone; L5's pass read it the same way (research/l5/scripts.md, P14). So the Shape's "Departs from" that rule is not a departure and should go. `PutOptions` (`packages/aws/s3/s3.client.ts:20`) is a neighbour in form. Against the pick: `WorktreeSetupOptions` reads as the options of the class `WorktreeSetup`, which takes none.
- **decided** — Assumed 1: does `drift` still get `APP_MODE`; taken (b), it goes to `dev` alone: `minimal-inside-each-unit`: dead code, a value no production path reads, "goes with its tests and doubles, without a proposal". The fact holds by reading: `repos/alchemy/packages/alchemy/src/Alchemist/Drift.ts`, `scan`, says "the stack's program never runs", and `APP_MODE` is read only at `runtime/app.stack.ts:36`. `buildRepairE2e` already hands none. `alchemy drift` was not run.
- **decided** — Assumed 3: where the two floci constants live; taken, the model: `scripts/CLAUDE.md`: "the values and the refusals they raise sit in `<topic>.model.ts`". `operations-grouped-by-meaning` agrees: a value another file reads is a top-level constant of the file that declares it. `flociSource` has one production reader, and a test does not count as a reader, so its place is the weaker half.
- **decided** — Decision 1: what each of the four refusals saves: The owner's "ok" to all four (part 274, answer 13). `behaviour-only-as-asked` asks for what each saves, and the table gives it.
- **decided** — Decision 2: the re-check inside `remove` narrows the window: The owner's words ("a tree changed while its prompt waited"), and `method-applies-its-own-rules` (strict): the method "relies on no other call having run first".
- **decided** — Decision 3: docker asked by `ps --all`, a failure ending as `ChildExitError`: The refusal is the owner's. The exit codes hold: I saw an anchored name with no match print nothing with exit 0, and both commands exit 1 on an unreachable socket. `ChildExitError` follows `scripts/CLAUDE.md` (a child's "non-zero exit code becomes the script's, its output already on the terminal") and the case where git fails. The `{{.Image}}` part goes against `library-facts-from-the-pinned-version`: R1.
- **decided** — Decision 4: other texts and orders that change (scripts-4, 7, 8, 23 and the two texts of `StageKindError`): Each is a finding of the unit the owner took whole (part 274, answer 11), and `scripts/CLAUDE.md` asks a refusal to say its fix "without a stack trace". The text for a missing folder is false in one case: R5.
- **decided** — Decision 5: `Worktree` becomes `{ branch: Option, locked: Option, tree }`: `absence-spelled-by-its-kind` (form): "a model's value that may be missing is an `Option`". It settles `branch`. `locked` with an empty text for no reason goes against the same clause: R11.
- **decided** — Decision 6: two items `first of its kind`: The re-check is settled by `method-applies-its-own-rules`. The scripted double has neighbours, so `one-concept-one-form` settles its form: R7 and R8.
- **decided** — Decision 7: where the report was off: scripts-13: `choice-over-a-closed-set-is-total` allows "an `if` with an early return" where one side only leaves the flow. scripts-10: a missing line of `rev-parse` already dies today, so what is left there is form. The four doc places of the false reason are there as cited.
- **decided** — Decision 8: `ProgramService.readUnchecked` goes: `minimal-inside-each-unit`: its one caller is gone, so it is dead code. `git grep readUnchecked` finds no other caller. It also ends the break of `error-channel-holds-what-callers-settle` that scripts-12 named.
- **decided** — Decision 9: `aws.md:146-149` corrected, the scripts' repair unchanged: The `Later` item (lab.md:2914) gives this unit two ends, the doc's or the scripts'. `behaviour-only-as-asked` and the Intent's "Preserve existing policies and behavior" leave only the doc's. The new row says "seen on the e2e stack", which is all the record shows.
- **decided** — Question: a tree this repository's list does not hold, recommended (a), refuse before the reset: `behaviour-only-as-asked`: "A fix … of a loss of stored data … counts as asked". Today the reset destroys the stage and git then refuses. I saw `git worktree remove` on a moved tree exit 128 with "is not a working tree". It can be told to the owner as a decision instead of asked.

## Not judged

- scripts/llm-price/refresh-llm-price.command.ts and docs/knowledge/roadmap.md: judged from the diff's own lines only, as they sit on two earlier steps' diffs.
- The seven commits one by one: none was built, so R4 is from reading. The Shape's own runs (564 unit cases, tsc, bun lint, make doc-lint) were not rerun. I only applied the diff to a scratch copy, without the two files above: it applies, the Shape's grep for the false reason finds nothing, and scripts/CLAUDE.md stays at 40 lines.
- commits.md, pull-requests.md and most of agents.md: inconclusive, as the Shape gives no commit message, PR text or agent spawn to hold to them.
- check-change-seen-failing on the Makefile: not applicable, as only a help text changes.
- Rule files read whole with no finding on this range: effect/layers, effect/modules, deploy/deploy, typescript/typescript, principles/arguments, business-rules, choices, deliveries, deployed-names, flows, functions, imports, module-edges, module-flows, modules (but for port-speaks-the-domain), names, records, services, simplicity, steps, units, writes, tests/backend, cases, checks, effect, source, verdicts, rules-for-rules/layers-and-form and set-and-loading. runtime/CLAUDE.md: none.
- Library facts checked and found as cited in repos/effect/packages/effect/src: Result.ts:318 and :453, Effect.ts:1964, :2006 and :3145, FileSystem.ts:198, ConfigProvider.ts:1235. `git branch -m` to the same name exits 0 and on a detached HEAD exits 128 (seen in a scratch repository). `Schema.Option` was not opened at its line.
- Other paths walked, no finding: test-e2e checks the stage's kind before its drift. start-app checks it before removing .alchemy/app.env and before `drift --repair`. Dropping APP_MODE from drift is safe by reading: repos/alchemy/packages/alchemy/src/Alchemist/Drift.ts:73-76 never runs the stack's program.
- Left outside the step: start-app, reset and test-e2e run in a tree with another floci image can also recreate the shared container. Only the removal is guarded; runtime/CLAUDE.md documents the risk.
- The three claims. Neighbours: I compared the policy, the service and the commands with the rows' neighbours and found no divergence to report. Purpose: `git grep` at HEAD for getRemovable, ensureListed, buildLinked, WorktreeNotFoundError, flociContainer and ProgramError found no second unit, only the two local ProgramError aliases the draft merges; I did not grep each remaining new export. Names: no new or renamed module service.
- Against the report's Unit 1: I saw no listed finding left out of the plan, but did not check each one line by line. Additions beyond it: ensureListed (D3) and the APP_MODE change, which the Shape declares.
- scripts/llm-price/refresh-llm-price.command.ts, its test and docs/knowledge/roadmap.md: not judged, as they sit on L4's and L6's unbuilt diffs.
- docs/knowledge/aws.md, docs/knowledge/tooling.md, Makefile, scripts/CLAUDE.md and the stage and pure-policy tests: read for design only, wording not judged.
- I did not run the draft's tests, tsc or lint, nor any real reset, removal, deploy or e2e run. The seven commits were not judged one by one for being green.
- Own slip: a stray `ln -sfn` aimed at /dev/null ran during timing. It changed nothing: /dev/null is still the character device and no link was made.
