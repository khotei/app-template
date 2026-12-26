# The Later list, triaged against the code at `351f33e4aa`

Five researchers (`opus medium`) classified each item, three reviewers (`opus high`) tried to refute each verdict that takes an item off the list; 1,963,583 tokens.

## Counts

{"open/minor": 143, "done": 83, "open/owner-ruled-out": 19, "open/worth": 13, "false-now": 21, "duplicate": 26}

## corrected (4)

- E032.a: was false-now/n/a, is open/minor || Only the price's shape went. Two shapes still say one thing: chat.repository.ts `ChatUpdateWhere = Types.Simplify<Pick<Chat, 'title'>>` (one value) and run.repository.ts `RunUpdateWhere { readonly status: ReadonlyArray<Run['status']> }` (a list). 'Each fitting its field' does not hold: all five production callers pass a list of one (`status: [run.status]`, `[started.status]` twice, `[message.run.status]`, `[queued.status]`; reply-to-message.use-case.ts:87, 92, 149, ask-message.use-case.ts:85, retry-message.use-case.ts:59), which is the finding's point (review-all.md:44, D2). Consistency only, no wrong behaviour.

- E034.c: was open/owner-ruled-out, is open/minor || The fault stands: worktree-policy.ts ensureHoldsNone checks git's list alone, so a nested tree listed at its old path is missed and deleted with its uncommitted files, exit 0 (scripts-build-review.md, HW2, shown). The quoted words do not cover it: the brief leaves a tool's wrong result outside them, and on the sibling case he ruled the other way, AFTER part 451. Part 457: asked to keep the handling without which 'команда может удалить живое дерево с коммитом …, и ничего о нём не сказать', he answered 'ok'. It is minor because its likeliest cause is mended: worktree.model.ts's not-found text now says to repair 'each worktree it holds by a path of its own'.

- E052.d: was open/owner-ruled-out, is open/minor || The fact is right: worktree.service.ts `setUp` checks only the stage name's form, `if (!keep)` skips the branch rename, and `ensureNameFree` keeps an existing link "wherever it points". The weight is not. The owner's own answer on this item is recorded at lab.md:13448 as "(14) Two worktrees with one stage name: no check, the roadmap's": he declined the check and sent the item to the roadmap, he did not drop it. It is also a tool's wrong result a developer acts on: exit 0, nothing said, and both trees' `.env` hold one STAGE (lab.md:16127 calls it "a fault of the tools' production code"), while docs/knowledge/tooling.md:364 on says what each tree owns. Keep one line on the roadmap, merged with E009's twin; no roadmap line holds it today.

- E075.b: was cannot-tell/n/a, is done/n/a || The lab holds evidence for both halves. The words reach the session: lab.md:13234, part 226, answers "(2) and (3) came while the build ran: they are gathered in L3's Notes and built after its review", L3's code pass being the first step built this way (:16476). A background agent can be stopped: lab.md:4043, a `shaper` "was stopped and resumed by the main session". Only the stop of an `implementer` as such is not on record; it is the same mechanism and no code depends on it, so the line can go.

## must (0)

## worth (13)

- E008.a [docs, S] With many worktree stages running, the local AWS emulator runs out of memory, and the repair command then hangs, so git push hangs with no message; the docs tell neither the cause nor the hang. || docs/knowledge/aws.md:147 and :181 name make reset for a failed repair; a grep of aws.md for memory or hang finds nothing. The hang is the entry's observation, not reproduced.

- E009.a [bug, M] make worktree NAME=<name> KEEP=1 run in a second tree with a name already taken gives both trees one stage in silence, so a reset or removal of one destroys the other's local database. || scripts/worktree/worktree.service.ts, setUp: the other trees' .env are parsed for the port base only, never for STAGE; ensureNameFree keeps an existing link; `if (!keep) … git branch -m` is the only refusal of a used name. Read, not run.

- E013.a [test, S] No test shows that the queue poller frees its slot after an empty receive; if that line were lost, the worker would stop taking messages after ten empty polls. || packages/aws/queue/queue-poll.ts: `if (Arr.isReadonlyArrayEmpty(Messages)) { yield* inFlight.release(1); return }`; none of the cases of queue-poll.test.ts names an empty receive. The entry's scratch case (40 empty receives) timed out with the release removed.

- E022.d [hardening, M] When a queue message's handler crashes, the log line "queue message failed" names the queue but not the chat, message or user, so an operator cannot tell whose reply failed; the ids are also copied by hand in two handlers. || packages/aws/queue/message-queue.ts:185 and :192 annotate only queueMessageId and queue; the ids stand in chat-initialized.handler.ts:27 and reply-to-message.handler.ts:37, inside the handlers, while the send side spreads the whole message (:153). Way out: annotate in buildConsume (A9, P8).

- E024.a [rule-text, owner, S] The rule on tests against a real database does not load for an agent editing a module's controllers, though it does for use cases and services. || .claude/rules/tests/backend.md paths: lists application/**/use-cases/** and application/*/*/services/**, no controllers; application/core/chat/controllers/ holds database reads and writes. The unmerged docs/chat-domain-unions-L13 commit 84b5f96a1f edits two other rule files, not this one.

- E027.c [docs, S] docs/knowledge/aws.md tells a developer to add a queue in a module's `queues/` folder, but that folder is now `infra/queues/`, so following the guide puts the files in the wrong place. || docs/knowledge/aws.md:215-217 'add its class to its module's `queues/<module>.events.ts` …' and :299 the same, against the real application/core/chat/infra/queues/chat.events.ts.

- E029.b [rule-text, owner, S] The rule on updates says a record must be read right before it is written, but does not say whether a status change is excused; the reply code writes a Run read before a long model call, so agents and reviewers can read it either way. || .claude/rules/data/repositories.md:93-96 'made from a read right before the write … after any call to the outside', then 'a record a move of its status made is written under the status it left'; reply-to-message.use-case.ts:142-149 writes `completed`, made from the Run started before the model's call.

- E034.d [bug, M] After a deploy is interrupted (Ctrl-C or a failure midway), `make app-start` and `make test-e2e` can stop at their repair step with exit code 3 and never reach the deploy that would recover; the docs say to run it again, and the only way left is `make reset`, which wipes the local data. || stage-command.ts:47 runs `drift --repair` first; scripts-program.service.ts fails on any code but 0; repos/alchemy/packages/alchemy/src/Cli/commands/drift.ts:26 `EXIT_DRIFT_UNCHECKED = 3`, 'an interrupted deploy left it mid-flight; `deploy` recovers it'; aws.md: 'a deploy fails midway … or run `make app-start` again'. Read, not run. A wrong result of a tool, which the owner's word does not rule out.

- E053.c [tooling, S] Running `make worktree` again rewrites that worktree's `.env` with three keys, silently deleting any setting a developer added by hand, though the docs call a rerun safe and recommend one as a fix. || scripts/worktree/worktree.service.ts:233-237 encodes only ANTHROPIC_API_KEY, PORT_BASE and STAGE; packages/config/writer/config-writer.ts:73 `Replaces the file whole`; docs/knowledge/tooling.md, Worktrees: `Every step is safe to repeat`, and :847 tells the reader to run it again. By reading, not run. Smallest fix: one sentence in tooling.md.

- E058 [design, L] Create a chat with its first message, and an optional title, in one request, so the web does not first create an empty chat. The owner asked for this as later work. || application/core/chat/controllers/user-chat-controller.ts:45 `createChat: (fields: UserChatFields)`, which takes only the user. Part 241 (lab.md:13295): `by one request is a later lab's change`. A grep of roadmap.md for `first message` and `createChat` finds nothing. It changes the HTTP contract, so it is cheapest before the chat UI (roadmap ticket 7, web-app).

- E081.a [rule-text, owner, S] After a push to a branch with a pull request, the main session is not told to read the PR's CI result, so it can report a step green on its local run while CI is red; the lab skill (.claude/skills/lab) should say so in a line. || git grep -niE 'pr checks|checks --watch' 351f33e4aa -- .claude returns no such line. The nearest is one-merge-at-a-time in .claude/rules/workflow/pull-requests.md, which asks for CI to pass before a merge only. The practice stands only in the lab's notes, lab.md:777 'after each push the PR's checks are read (`gh pr checks <n>`)', which close with the lab.

- E084.a [rule-text, owner, S] The lab skill tells the main session to do one-file reads and small lookups itself, while the owner decided that every review and every research task goes to an agent; the skill's line should be replaced so sessions stop reading it two ways. || .claude/skills/lab/SKILL.md:13 'a lookup by one command, a read of one file, a finding's decision or a line of `lab.md` you do yourself', and rail 6 'Answer a question from the code and `repos/`, or hand it to a `researcher`'. Against them, lab.md:12864 (part 52) 'every review and every research is an agent's, outside a lab too; the main session runs neither by its own commands'.

- E099.a [question, owner, M] When a reply fails and the user asks something new instead of retrying, the language model receives the unanswered message and the new one merged into one turn, so it may answer the old question too (chat-context-reader.ts, chat-assistant.llm.ts). || services/chat-context-reader.ts selects every message from the head with no filter by Run. `buildMessage` in infra/adapters/chat-assistant.llm.ts maps each to `role: author`. repos/effect/packages/ai/anthropic/src/AnthropicLanguageModel.ts:2939 `groupMessages` joins consecutive messages of one role. The prompt still says only 'Answer the last user message'. An ordinary failed reply leads here once the web has a chat page. How the model weighs the two texts needs a live call.

## cannotTell (0)

## ruledOut (19)

- E007.a [tooling, S] Only a sentence of apps/CLAUDE.md and review keep apps/queues from importing the database layer. || apps/CLAUDE.md:9 "apps/queues imports only modules' entries and /queues"; no zone in bunfig.toml. The owner removed the zone himself: lab.md part 499, "Imoprts allowwwwwwwwwwwwed from top to down … Like any top could import low".

- E011.a [test, S] No test checks the command that starts an app under Bun, so a lost --watch or two swapped inspector ports would go unnoticed. || runtime/common/app-process.ts buildCommand; runtime/__tests__/common holds current-stage.test.ts alone. Decided by "We should test application code and not miscs".

- E014.a [tooling, S] The docs' link check accepts an anchor in the wrong letter case, an anchor on a file that is no Markdown, and a {#custom-id}. || The target is now `docs`, the same tool: Makefile `$(LYCHEE_IMAGE) --offline --no-progress --include-fragments`. A missing guard in a tool: "The simpliest the miniaml this things then better". Not re-run (needs Docker).

- E020.a [edge-case, M] If a deleted worktree folder's name is reused by a symlink, make worktree-remove does not read that dead entry's lock, so the living tree could be removed although a lock names it. || scripts/worktree/worktree.service.ts, list: entries reached by a link are deduplicated away behind the real one. A rare case of a tool: "So, don't care … any other of such type". Uncommitted work is still guarded by ensureClean.

- E022.c [edge-case, S] A NUL character is refused in a message and stripped from a reply, but a chat's summary and a failure's text have neither, so one there could make the write fail. || message.util.ts:9 textPattern; chat-assistant.llm.ts strips '\u0000' from a reply alone (A8). A regular user cannot type one: "So, don't care. Remove all code which fix it."

- E023.b [edge-case, S] A message holding half of an emoji's character pair is accepted and stored with a replacement character in its place. || application/core/chat/domain/message/message.util.ts:9 `/^[^\0]*$/u` refuses only NUL. A regular user cannot type half a pair: "If user will do it with api he is wrong".

- E025.l [edge-case, L] Two writers of one chat (a rename, the automatic title, a reply's cut) can put back what the other changed. || The cost was taken in parts 425 and 430; his words: "this could happen for any update, not only chat". docs/knowledge/database.md:284 already says "The last writer wins, so its caller reads the chat right before".

- E028.a [hardening, S] In the local queue loop a failed delete is caught together with every other failure of the batch and logged as 'The queue delivers the batch again', which hides exactly what failed. || packages/aws/queue/queue-poll.ts:184 `Effect.ignore({ log: 'Warn', message: 'The queue delivers the batch again' })`. The owner had this loop's failure handling removed (part 445, L14.14): 'Remove all code which fix it. And any other of such type.' No Lambda runs this loop.

- E028.b [edge-case, S] In the local queue loop, a call to SQS that never answers delays the delete of handled messages, so the batch is handled again within 30 seconds with nothing logged. || queue-poll.ts:150-157, the hide runs before the delete. Decided by 'So, don't care. Remove all code which fix it. And any other of such type.'; L14.14 dropped the delete past a failed hide.

- E028.d [edge-case, S] If the queue delivers a chat's title event twice, the language model is asked and billed for a second title before the code checks that the chat already has one (title-chat.use-case.ts). || title-chat.use-case.ts:53 `assistant.proposeTitle(…)` runs before :62 `chats.getOne({ ...untitled, … })`. It needs a rare repeated delivery, not a user's act: 'So, don't care … And any other of such type.' He also accepted 'a title's job beaten by a rename bills a second title' (parts 425, 430, 431). The fix would be one read moved up.

- E034.a [edge-case, M] Removing a git worktree that was moved by hand, while a link stays at its old path, wipes its local stage before git refuses the removal. || worktree.service.ts:311 runs `make … reset` before :317 `git worktree remove`. Part 445 had the extra checks of a removal deleted (L14.9): 'Remove all code which fix it. And any other of such type.' The tree and its files stay.

- E034.b [edge-case, S] The same loss of a local stage happens when git is set to be case-sensitive on a disk that is not. || Same lines, worktree.service.ts:311 and :317; it needs a setting git does not write by default on such a disk (research/l7/scripts-build-review.md:15). Decided by 'any other of such type'.

- E035.d [docs, S] If the settings writer is interrupted at the exact moment of its file rename, it reports an interrupt although the new file is in place; its doc could say so. || config-writer.ts:102-106. The interrupted write was one of the groups removed by part 445 ('Первые пять групп убрать'), then 'any other of such type'.

- E040.b [edge-case, S] If a chat is deleted while its reply or rename is being written, the write crashes with the same internal error as a lost race. || chat.repository.ts:89-90 `Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows)), DbQuery.orDie`. Decided by 'these things should return something, correct? And if not, then this is die', and stated in repositories.md:66-68.

- E051.b [edge-case, S] Reading a stored S3 object that has no content type crashes with an error naming neither the object nor the missing type. || packages/aws/s3/s3.client.ts:266 and :278 `Effect.fromOption(ObjectMetadata.decode(object))` then orDie. The app's own `put` always writes a content type (:69-74). Deciding words: `So, don't care … And any other of such type.`

- E052.a [hardening, S] The api's 'invalid request' error has no message text, so a log holding it would not name the refused field. || apps/rest-api/request/request-api.model.ts:9-13 has no `message`. Decided by the owner in part 292, `OK`: `RequestInvalidError gets no text` (lab.md:13613); L10 found no log, record or span that holds it (lab.md:5125). The response itself lists the issues.

- E052.l [edge-case, S] Pressing Ctrl+C at the exact moment a worktree is removed can leave a dead symlink behind. || scripts/worktree/worktree.service.ts:317-318: `git worktree remove`, then the links are removed. Deciding words: `So, don't care. Remove all code which fix it. And any other of such type`, and on tools `The simpliest the miniaml`.

- E093.a [edge-case, owner, M] When a chat's context is due a summary but no reply in it ever completed, the summary is made and paid for yet every message is kept, so the next prompt is longer, not shorter (application/core/chat/domain/chat-context/chat-context-cutter.ts). || chat-context-cutter.ts `splitToCompact`: `if (tokensSize === 0) return { dropped: [], remain: messages }`. The case the entry asked for exists: chat-context-cutter.test.ts:155 'summarises every message when no completed Run wrote one'. It needs a prompt over 0.8 of 1,000,000 tokens with no completed reply, while a message is at most 20,000 characters. Deciding words: 'So, don't care. Remove all code which fix it. And any other of such type.'

- E094.a [hardening, owner, S] An update of a Run that leaves out the status it expects still compiles, and then writes with no protection against another worker (application/core/chat/infra/data/run.repository.ts). || The entry's 'Ended by L3.8: `status` is required' is no longer the whole truth: `status` is required inside `RunUpdateWhere`, but the argument is optional, `update: <T extends Run>(run: T, where?: RunUpdateWhere)`. The owner took this on part 387: lab.md:5259 'The where is optional everywhere, the Run's too. Cost: a forgotten one compiles', and part 385 'Even if need we could add it as optional'. docs/knowledge/database.md, Guards, records it: 'No type asks for that `where`'.

## minor (143)

- E001.a [cleanup, S] Two dependencies nothing imports are still declared: @effect-aws/client-sqs in apps/api/package.json and @effect/sql-pg in apps/e2e/package.json. || apps/api/package.json:22 and apps/e2e/package.json:19 declare them; git grep finds no import of either in the two apps. In my copy both lines removed together, bun install, tsc cache deleted: `bunx effect-tsgo tsc -b` printed no error.

- E001.c [tooling, S] apps/api and apps/workers now declare @effect/sql-pg only so the compiler can name a type; nothing but review stops their code from importing the driver directly. || bunfig.toml's no-restricted-imports names only @effect/ai-anthropic and relative paths; git grep finds no @effect/sql-pg import in apps today.

- E002.b [cleanup, M] The WORKAROUND comment on assertSchemaEquals says Effect's Equal fails at random on two equal errors under Bun; Effect now ignores the position keys Bun adds, so the reason (and maybe the helper) is out of date. || packages/testing/schema.test-util.ts:12 still says it; repos/effect/packages/effect/src/internal/equal.ts:3-6 skips line, column, sourceURL, originalLine, originalColumn. Probe in my copy: 200000 equal tagged errors compared by Equal.equals, 0 mismatches.

- E002.c [docs, S] Two helpers in packages/schema read the inner structure of Effect schemas, so an Effect upgrade can break them first. || packages/schema/schema-model.ts:41 `field?.ast.context?.constructorDefault`; packages/schema/schema-row-codec.ts:55 `field.schema.to.identifier === 'Override'`. A note for upgrades, not a defect.

- E002.d [test, L] Effect's new Spy test helper could replace some hand-written call recorders in tests. || No use of Spy at the revision (git grep). The owner already ordered it (part 512) and it is the lab's own step L32, so it needs no Later line.

- E002.e [question, M] The web's browser bundle grew by about 4 kB gzipped with Effect 4.2.2 and nobody traced why. || lab.md, L30 Notes: "the web's client bundle grows by about 4 kB gzipped". Not measured by me.

- E003.a [tooling, S] One file-wide comment with a reason switches off every Effect diagnostic in that file, and the lint accepts it; a file-wide one that silences nothing is not reported. || Plant in my copy: `// @effect-diagnostics *:off -- a reason` over Date.now() and JSON.stringify gave no error from bun lint or tsc -b. The code has only three -next-line directives, no file-wide one.

- E003.b [tooling, S] Stream.provide(layer) rebuilds its layer on each run and is not caught by the check that catches Effect.provide. || git grep finds no Stream.provide in the product's code; the plant in packages/schema passed, but strictEffectProvide is off for packages/ in tsconfig.base.json, so the claim for application/ was not re-run.

- E003.c [tooling, S] Temporal.Now.instant() reads the system clock and passes the ban on reading the clock directly. || Plant in my copy passed tsc -b and bun lint; no Temporal use in the code (git grep).

- E003.d [tooling, S] In apps/web, window.fetch and window.setTimeout (and self.…) pass the ban on ambient fetch and timers. || Plant apps/web/shared/plant.ts with window.fetch, window.setTimeout and self.fetch gave no error from tsc -b or bun lint; no such call in the code.

- E004.a [rule-text, owner, M] The rule says a developer tool gets a test only where a break is silent and loses or exposes something, yet several kept tests of the worktree, deploy and Vite scripts do not fit it: delete them or widen the rule. || .claude/rules/tests/cases.md:48-50 holds the line; the cases stand at scripts/__tests__/worktree/create-worktree.command.test.ts:72 and :115, scripts/__tests__/stage/deploy-app.command.test.ts:30, apps/web/__tests__/vite.config.test.ts. The owner's words on tools point to deleting them.

- E004.b [rule-text, owner, S] The same rule's Tier line does not say whether the ban on tests of tools is strict or form. || .claude/rules/tests/cases.md:55-57: strict names limits, invariants, interrupts; form names "no case of what others guarantee, nor of the code restated"; the tools' line is in neither.

- E005.a [tooling, S] make fmt can delete a lint-disable comment together with its reason when a type-only name is added to the import under it; the lint then fails, so it is loud but puzzling. || bunfig.toml: `consistent-type-imports = ["error", { disallowTypeAnnotations = false }]`, no fixStyle set; the deletion itself is the entry's observation, not re-run.

- E005.b [tooling, S] The lint against skipped tests misses several spellings: skip on it.each(…)(…), { todo: true }, it.todo, context.skip(), and options held in a constant. || Plant test file in my copy with those five forms: bun lint reported only an unrelated line. it.prop, it.effect['skip'], live.only and effect.only not re-run.

- E005.c [tooling, S] The lint that asks for Effect.forEach in place of Effect.all over a mapped list misses the pipe(ids, Arr.map(…)) spelling. || In the same plant, line 22 (`Effect.all(Arr.map(ids, …))`) was refused and line 21 (`Effect.all(pipe(ids, Arr.map(…)))`) passed.

- E005.d [docs, S] The roadmap cites line numbers of kernel/llm and usage files that later edits moved by a line. || docs/knowledge/roadmap.md:946, 960, 970, 973, 980, 1094, 1097 still carry line numbers; e.g. :970 cites llm.client.ts:84 for recordRequests, declared at line 80.

- E006.b [tooling, S] A catch that only fails again with the same error does nothing, and no check reports it. || Plant `Effect.catch((e) => Effect.fail(e))` passed tsc -b; the form that logs and fails again was refused (TS377133).

- E006.c [tooling, S] Bun.env, const { X } = process.env and { ...process.env } pass the ban on reading environment variables directly. || The three forms planted in packages/schema/plant.ts gave no error from tsc -b or bun lint.

- E006.d [tooling, S] A new API contract app must be added by hand to an exclude list in tsconfig.base.json, or its tests may use the ambient clock and fetch. || tsconfig.base.json: `"exclude": ["application/**/*.ts", "apps/rest-api/**/*.ts", "apps/queues/**/*.ts"]`.

- E009.b [question, owner, S] The one test of the migration helper DbMigration.apply, packages/db/__e2e__/db-migrate.e2e.ts, tests a function only the test setup calls; nobody asked the owner whether it stays. || git grep DbMigration: its only caller besides that test is runtime/__tests__/testing/e2e/e2e.test-setup.ts:57. The owner's words on tools point to deleting it.

- E010.b [docs, S] The README and its image script speak of "a few guards" in a build that now has about 30 import zones. || README.md:213 "rules held by review over the build's few guards"; .misc/readme/build.py:384 and :648.

- E010.c [docs, S] Whoever creates application/use-cases/ must also add its import zones to bunfig.toml; the instructions do not say so. || The folder does not exist; application/CLAUDE.md:41 mentions only "with its manifest lines; none exists yet"; the zones match application/*/*/… and application/{core,supporting,generic}.

- E011.b [docs, S] The script that starts the Postgres helper for Claude Code says nothing starts without the settings file, but it goes on to start docker with an empty address and fails confusingly. || .misc/claude/postgres-mcp.sh:5-6 "set -eu: without the file, nothing starts"; DATABASE_URI comes from `sed … | sed …`, whose status is the last sed's, with no pipefail. Read, not run.

- E012.a [cleanup, S] Nine places in tests pass a yield* straight into a call, which the rule flow-reads-in-run-order forbids outside assertions; they should name the step first. || Still there: queues.test.ts:193, message.model.test.ts:58, reply-to-message.use-case.test.ts:206 and :256, register-user.use-case.e2e.ts:22-23, create-worktree.command.test.ts:22, remove-worktree.command.test.ts:57 and :331. The rule's Tier is form.

- E012.b [tooling, S] Several lint bans miss rare spellings: // prettier-ignore, Todo:, XXX, void new A(), a parameter changed through an alias or Object.assign, Schema['Class']. || One plant file with these forms in packages/schema passed bun lint and tsc -b. `x && new A()`, `import type` and `import(variable)` were not settled by it.

- E013.b [hardening, S] The spend-limit check still type-checks when handed the global budget's day in place of the user's period, as it takes only the endsAt field. || llm-usage-totals-policy.ts:28 `readonly period: Pick<LlmUsagePeriod, 'endsAt'>`; a probe handing it an LlmUsageGlobalBudgetTerm compiled. The one caller is right.

- E013.d [test, M] No test runs the way a Lambda sends to the queues (Queues.layerSendFromBinding). || git grep: used at runtime/apps/api.app.ts:31, declared at packages/aws/queue/queues.ts:359, in no test. Only MODE=stack or a deploy runs it.

- E014.d [docs, S] make help says typecheck covers every workspace; it covers the root's own files too. || Makefile: `typecheck: ## Typecheck every workspace with Effect diagnostics`; tsconfig.json `"include": ["*"]`.

- E015.a [docs, S] A roadmap line says the service keys of tests leave out their __tests__ folder; the keys hold it, so the line is false and can go. || docs/knowledge/roadmap.md:933-934 against packages/aws/queue/__tests__/queues.test.ts:35 `'@app-template/packages/aws/queue/__tests__/Replies'`.

- E015.b [test, M] The two entry files that start the api and the workers have no test of their wiring. || apps/api/api.main.ts and apps/workers/workers.main.ts; the e2e stand builds ApiServerTest and layerWorkersTest, not these files. The rule test-checks-a-requirement asks for no case that restates a wiring.

- E015.c [test, L] The Lambda-only paths (consuming a queue message, sending to a queue, connecting to Aurora) have no test. || git grep: DatabaseClient.layerClientFromAurora and Queues.layerSendFromBinding are named only in runtime/apps and docs, HandledQueue.consume in no test title or call I found. Overlaps E013.d. Worth taking with the first AWS deploy.

- E015.d [test, S] No unit test checks which queue the poller reads its settings from. || packages/aws/queue/__tests__/queue-poll.test.ts:107 `getQueueAttributes: () =>` ignores the URL it is handed.

- E017.a [test, S] The handler that titles a chat has no test that an unexpected crash passes through it; the reply handler beside it has one. || apps/queues/__tests__/chat/chat-initialized.handler.test.ts has two cases (:23, :38), none on a defect; reply-to-message.handler.test.ts:92 'dies on a defect, logging nothing'.

- E017.b [test, M] The unit tests would stay green if the budget check, the price page read or a select ran twice. || The entry's claim from a review; not re-run. A doubled read costs a query and gives no wrong answer.

- E017.c [cleanup, S] One UI helper and one script test helper use the native .join where the rest of the code uses Effect's Arr.join. || packages/ui/ui-class-name.ts:3 `names.filter((name) => Boolean(name)).join(' ')`; scripts/__tests__/testing/git.test-util.ts:7-8.

- E017.d [rule-text, owner, S] An example in the testing rules, new Order({ ...order, status: 'shipped' }), would not compile for a model that is a union of variants. || .claude/rules/tests/cases.md, fixture-is-a-default-and-its-variants, still holds the example; not compiled by me either.

- E017.e [docs, S] A paragraph of docs/knowledge/architecture.md has a broken line wrap. || docs/knowledge/architecture.md around :538: the word "only" stands on a line of its own between "Test" and "what HTTP adds".

- E018.a [test, M] The limit on a user's active Runs and the service-wide budget are not tested from the API down to real database rows. || apps/e2e/testing/stand.test-layer.ts sets both to Option.none(); the parts have cases: run.repository.e2e.ts:389 (count over rows), run-limiter.test.ts:78, chat.handler.test.ts:262-296 (429 on the wire).

- E018.b [test, S] The spend-limit system test uses a number that sits between the price of a title and of a reply, so a change of default prices or models can break it. || apps/e2e/api/chat.e2e.ts:29-30 `LlmUsageLimit.make(50_000)`, whose comment already says "Past what a chat's title costs and below what its reply does".

- E018.c [test, S] The scripted Anthropic API of the system tests answers any model but the title's as a reply and checks no path or method. || apps/e2e/testing/stand.test-layer.ts: `model === titleModel ? … : respondToReply`.

- E018.d [test, S] The system test of a retry no longer checks that the first Run stays failed after the retry. || apps/e2e/api/chat.e2e.ts, 'a chat whose reply the language model refused is answered once its user retries': failed.status is read before the retry, and the reload checks only the new Run's ids.

- E019.b [rule-text, owner, S] It is not said whether the rule on written return types binds helpers such as ChatAssistantPrompt.buildSummaryRequest, whose type is inferred while its neighbour states it. || application/core/chat/infra/adapters/chat-assistant.llm.ts:65; .claude/rules/principles/functions.md:50 composed-function-states-its-type, Tier form.

- E019.c [docs, S] Two comments of the usage table still say "call" where the domain now says "request". || kernel/data/llm/llm-usage.table.ts: "exact for an answered call" and "A call with no answer is priced from what it sent".

- E020.c [docs, S] A roadmap line cites line 53 of reply-to-message.use-case.ts, where the type now stands at line 61. || docs/knowledge/roadmap.md:1056 `use-cases/reply-to-message.use-case.ts:53`; ChatAssistantError is at :61.

- E020.e [cleanup, S] RunRepository.update dies on a status its own statement has just set, which cannot happen; the lines only narrow a type. || application/core/chat/infra/data/run.repository.ts, updateOne: `Option.filter(written, (stored) => Run.isAnyOf([Struct.get(run, 'status')])(stored))).pipe(Effect.orDie)`; it also covers a missed row.

- E020.f [cleanup, S] A few database tests hold parts judged too much: a stale title given to a delete, the cases on a hash's form, and one Run constraint case. || chat.repository.e2e.ts `chats.delete(titled(deleted, trip))`; kernel/data/__e2e__/user/user.table.e2e.ts, the two cases on credentials_hash_check; run.table.e2e.ts 'a queued Run holding a failure'. All pass and hold the schema's checks.

- E020.g [cleanup, S] The chat context cutter handles a chat with no message, a case a real reply never meets. || application/core/chat/domain/chat-context/chat-context-cutter.ts `onEmpty: () => Option.none()`, tested at chat-context-cutter.test.ts:180. The branch is also what proves the list non-empty to the type checker.

- E020.h [cleanup, S] One clause of an error text in scripts/worktree/worktree.model.ts could go with its test line; the shaper's own pick was to keep it. || scripts/worktree/worktree.model.ts WorktreeNotFoundError: "…each worktree it holds by a path of its own"; lab.md L14 list: "my pick is to keep it". I matched the clause by the line number, a guess.

- E021.a [question, owner, L] Two rules were edited by the lab, and the project's rule asks the owner whether to run the paid check of the instructions (the replays) after such edits. || lab.md part 437, "the replays wait"; .claude/rules/workflow/toolkit.md:31 toolkit-replays-on-the-owners-word. The roadmap has the same question for the rules-cleanup lab, so one line can hold both.

- E022.a [design, owner, M] The body of a repository's insert is the same in six repositories, and could be one helper. || research/shared-values/inline-shared-values.md A4 and K6: "The six are the same today"; run.repository.ts insert still holds the pattern.

- E022.b [design, owner, M] The code choosing between one record and a list in update is repeated in three repositories. || updateGiven at run.repository.ts:82 and the same dispatch in chat.repository.ts and llm-price.repository.ts (A5). To be answered together with E022.a.

- E022.e [hardening, S] The api's 60 s deadline must stay above the 45 s a connection waits for a sleeping database, and only a comment ties the two numbers. || kernel/data/database.client.ts:70 `connectTimeout: Duration.seconds(45)`; runtime/apps/api-deadline.ts:8 `Duration.seconds(60)`, its comment naming the 45 s (K5).

- E022.f [test, S] The helper that builds a test database's address is written in two test files. || runtime/__tests__/testing/e2e/e2e.test-setup.ts buildDatabaseUrl and packages/db/__tests__/testing/e2e/postgres.test-layer.ts (P7); its second reader found no concrete harm.

- E022.g [docs, S] Both Lambdas get 256 MB of memory, and only the api's file says why. || runtime/apps/api.app.ts:78 and runtime/templates/lambda-worker.template.ts:63, both `memorySize: 256` (P10).

- E022.h [cleanup, M] 22 more places of repeated values, mostly test fixtures; about half the review itself says to leave. The one in product code: the "checking" paragraph of the health panel is written in both the server's page and the browser's panel. || research/shared-values/inline-shared-values.md, "Named by the second readers as not listed"; apps/web/app/web-page.ts and apps/web/features/health/health-panel.ts both hold `h.p.attr('class', 'health').children(checkingText)`. The other places were not re-opened one by one.

- E023.a [docs, S] The docs say a queue added without a handler is refused by the type checker in apps/queues/app.queues.ts; the error shows up in apps/workers and apps/e2e instead. || docs/knowledge/aws.md:217-218 "typecheck then asks for its handler there (apps/queues/app.queues.ts…)"; in queues.ts only map and fromConfig take `this: Complete<…>`, provide does not. Read, not compiled.

- E023.c [cleanup, S] The api's not-found tests repeat one five-line recorder in each row. || apps/api/__tests__/chat/chat.handler.test.ts from :480: four rows with the same `Effect.sync(() => void wheres.push(where)).pipe(Effect.andThen(Effect.fail(…)))`.

- E025.d [hardening, S] The error for a retry that is not allowed does not say which chat it concerns. || application/core/chat/domain/run/run.model.ts:67-73: fields `{}`, text 'no failed newest Run to retry in the chat'.

- E025.e [cleanup, S] That a Run found already started counts as abandoned is decided in the domain and derived again in the use case. || domain/run/run-pickup.ts startOrAbandonRun and use-cases/reply-to-message.use-case.ts:88 `if (started.status === 'failed') return yield* new RunStartedError({ id: started.id })`.

- E025.f [hardening, M] When a write finds no row, the crash says only NoSuchElementError and names no record. || run.repository.ts updateOne ends in `Effect.fromOption(…).pipe(Effect.orDie)`; docs/knowledge/database.md:249 documents it. For the worker, E022.d would put the chat's ids on that log line.

- E025.g [design, owner, M] No type reminds a caller to pass the status or title a row must still hold when it updates it; only the docs do. || docs/knowledge/database.md:263 "No type asks for that where"; run.repository.ts:49 `where?: RunUpdateWhere`. The rule write-names-its-rows calls the condition "always its caller's choice".

- E025.h [rule-text, owner, S] The rule on repository writes does not say what an empty list does; the code writes nothing. || .claude/rules/data/repositories.md:57-77 mentions no empty list; tests hold the behaviour (chat.repository.e2e.ts:96 and :314).

- E025.j [docs, S] The database doc says a chat's row nests RunColumns; only the message repository names that type. || docs/knowledge/database.md:24 "a chat's and a message's nest RunColumns"; git grep RunColumns under application/: message.repository.ts:8, :43, :44 alone.

- E025.k [test, S] A test's retry Run sets its creation time but leaves its update time to the clock. || chat.repository.e2e.ts, 'reads a chat with its newest Run': `RunFactory.createRetryRun(failed, { ...minted, createdAt })`. The message repository's half was not re-read.

- E026.b [hardening, S] The deployed router's read timeout must be a number of seconds, but runtime/apps/web.app.ts would also compile with a Duration object there, so a future edit could send a wrong value unnoticed. || runtime/apps/web.app.ts:38 `const apiOrigin = { timeouts: { readTimeout: Duration.toSeconds(apiDeadline) } }`; in my copy, `readTimeout: apiDeadline` passes `make typecheck` with no error. Today's value is right.

- E026.c [cleanup, S] In runtime/app.stack.ts each of the two dev processes writes its app's name three times (id, command, folder); one local helper would do. || runtime/app.stack.ts:89-91 `Command.Dev('api-dev', { command: AppProcess.buildCommand('api', ports), cwd: resolve(import.meta.dir, '../apps/api')`, the same at :95-97 for the workers.

- E026.d [cleanup, S] The Aurora template sets a parameter group because 'floci starts Postgres 16' without it, a reason that floci's own code seems to contradict, so the setting and its comment may be useless. || runtime/templates/aurora-database.template.ts, `// Its parameter group's family is named, or floci starts its default, Postgres 16.` The lab's research read floci at the pinned tag picking the image from engineVersion (research/l9/kernel-runtime-shape-v1-review.md:293). One e2e run without the group settles it; I did not run it.

- E026.e [cleanup, S] The type of a repository's encoded filter (kernel/data/data-where.ts) keeps a required range bound as required, which nothing downstream is said to need. || kernel/data/data-where.ts `// Mapped over the range's own keys, so a bound it requires stays required.` That nothing needs it is the review's claim; I did not probe a simpler type.

- E026.f [tooling, M] The command that starts the api and the workers in development is written twice, in runtime/common/app-process.ts and in each app's package.json, and since the test comparing them was removed nothing keeps them equal. || runtime/common/app-process.ts `bun --env-file=../../.env --inspect=localhost:${…}/${app} --watch ${app}.main.ts` against apps/api/package.json:14 and apps/workers/package.json:14; the test went in L27.2. Way out in lab.md:4756: the stack runs `bun run dev` with INSPECT_PORT.

- E026.g [docs, S] The sample of the review-brief skill cites test files named `shipment.entity.e2e.ts`, a naming form the project no longer uses. || .claude/skills/review-brief/example.md:50-51 `shipment.entity.e2e.ts`; the kernel's suites are `*.table.e2e.ts`.

- E026.h [docs, S] docs/knowledge/database.md says a chat's row nests the type `RunColumns`, but only the message repository names that type. || database.md 'a chat's and a message's nest `RunColumns`'; `grep -rn RunColumns application` hits message.repository.ts alone. The chat's read does nest a Run (chat.repository.ts:31), so only the type's name is off.

- E026.j [question, S] The web's production build has not been run once more on a deploy since the lab changed the web's deploy settings. || No later run found in lab.md; `git grep 'vite build'` finds none in .github or the Makefile. The first real deploy, the roadmap's `aws-deployment` (9), runs it anyway.

- E027.a [docs, owner, S] application/CLAUDE.md says the usage module 'appends each row alone', which is false for prices: refreshing them writes many rows in one transaction, so an agent reading it gets a wrong picture. || application/CLAUDE.md 'usage appends each row alone' against refresh-llm-price.use-case.ts, `yield* prices.insert(creations)` and `prices.update(updates)` under `transaction.run`.

- E027.b [docs, S] One roadmap item points at line numbers in two chat files that have moved, so the link lands a few lines off. || docs/knowledge/roadmap.md:1055-1056 cites `chat-assistant.llm.ts:172` and `reply-to-message.use-case.ts:53`; the reply's error type is now at :61 of the use case, and :172 of the assistant is inside a method.

- E027.d [docs, S] A dated research page (docs/research/biome-to-bun.md) still names a module's old `data/` folder. || docs/research/biome-to-bun.md 'a module's `data/` imports none of its other layers'; the page records checks of 2026-12-15 and 2026-12-19, so it can stay as history.

- E027.g [design, owner, M] Identity's service both recognises a browser and registers a new user, though the project's rule puts a command into a use case; decide whether to move it into a `RecogniseUserUseCase` or accept the exception. || identity-authenticator.ts, `recognise` calls `register()` on an unknown secret; `command-runs-in-its-use-case` (strict). lab.md L6 Notes: 'The other option, his to pick: `RecogniseUserUseCase`'. The writes already sit in RegisterUserUseCase.

- E028.c [test, S] A branch of the row encoder in packages/schema/schema-row-codec.ts (a field only the update form holds, with an overridable default) has no unit test. || schema-row-codec.ts:64 `Rec.has(model.fields, key) && isOverrideable(…)`; the nearest case, 'keeps a value passed for a field only the update variant holds, defaulted', uses `withConstructorDefault`, not `Overrideable`. No model has such a field.

- E029.c [rule-text, owner, S] The rules give no agreed form for deleting several records at once: one forbids a delete per key, another lets a write reach only its own record's row. || units.md:66 'never one read or delete per key' against repositories.md:60 'it reaches only the row its record's own key names'. No table repository deletes a set today.

- E029.e [rule-text, owner, S] A rule says an update writes 'every column', but the code and another rule leave out the columns that only an insert sets. || repositories.md:92 'an update, which writes its every column' against SchemaField.InsertOnly, 'every variant holds it but the row and the json of an update'.

- E029.f [rule-text, owner, S] Two rules keep words of an older code form: 'select-one', and a filter that 'names the same record'. || repositories.md:45 'how a select-one reports absence'; business-rules.md:96 'and that its filter names the same record'.

- E029.h [rule-text, owner, S] The rule on choices uses the word 'policy' without saying what it means there. || .claude/rules/principles/choices.md:47 'the variants its caller or a policy names', no sense given.

- E031.d [edge-case, S] When a chat's context passes its limit but there is nothing old enough to drop, the code pays for a summary and still keeps every message (chat-context-cutter.ts). || chat-context-cutter.ts:103 `Arr.match(dropped, { onEmpty: () => remain, … })`, stated in its doc as intended. With the limit at 1 000 000 tokens (chat-context-policy.ts) one turn would have to jump from under 30% to over 80% of it, while a message is at most 20 000 characters, so no user meets it.

- E032.a [design, S] The condition an update takes had three different shapes in the chat, Run and price repositories. || Only the price's shape went. Two shapes still say one thing: chat.repository.ts `ChatUpdateWhere = Types.Simplify<Pick<Chat, 'title'>>` (one value) and run.repository.ts `RunUpdateWhere { readonly status: ReadonlyArray<Run['status']> }` (a list). 'Each fitting its field' does not hold: all five production callers pass a list of one (`status: [run.status]`, `[started.status]` twice, `[message.run.status]`, `[queued.status]`; reply-to-message.use-case.ts:87, 92, 149, ask-message.use-case.ts:85, retry-message.use-case.ts:59), which is the finding's point (review-all.md:44, D2). Consistency only, no wrong behaviour. (corrected by the verifier; the researcher had: The price's update takes no condition now (llm-price.repository.ts:30-33, L14.8). Two are left, each fitting its field: a title, and a list of statuses.)

- E032.b [design, owner, S] The context summariser is the one service that builds a model value through a domain factory itself, which other services leave to use cases. || chat-context-summariser.ts:45 `return ChatContextFactory.createChatContext(remain, compacted)`. The review marked it Speculative.

- E032.c [design, M] After an update the Run repository decodes the row the database returns, while the chat and price repositories rebuild the result from their input: two ways to do one job. || run.repository.ts:71-73 `.returning()` then `decodeUnknownOne(Run)`, against chat.repository.ts:92 `return new Chat({ ...chat, updatedAt: set.updatedAt })`. Marked Speculative.

- E032.d [design, S] The refusal of a Run some other worker already started is built in two places, so a third pickup outcome would need both changed. || run-pickup.ts:36 `Cause.fail(new RunStartedError({ id: started.id }))` and reply-to-message.use-case.ts:88 `return yield* new RunStartedError({ id: started.id })`.

- E034.c [edge-case, M] Removing a worktree can delete another worktree nested in it, with its uncommitted files, if the outer one was moved by hand and only it was repaired in git. || The fault stands: worktree-policy.ts ensureHoldsNone checks git's list alone, so a nested tree listed at its old path is missed and deleted with its uncommitted files, exit 0 (scripts-build-review.md, HW2, shown). The quoted words do not cover it: the brief leaves a tool's wrong result outside them, and on the sibling case he ruled the other way, AFTER part 451. Part 457: asked to keep the handling without which 'команда может удалить живое дерево с коммитом …, и ничего о нём не сказать', he answered 'ok'. It is minor because its likeliest cause is mended: worktree.model.ts's not-found text now says to repair 'each worktree it holds by a path of its own'. (corrected by the verifier; the researcher had: worktree-policy.ts:47-57 checks git's list alone; shown in research/l7/scripts-build-review.md:12. A rare state by hand, in a developer tool: 'any other of such type'. Worth naming to the owner, as it loses uncommitted work, though no stored data of the app.)

- E034.e [docs, owner, S] scripts/CLAUDE.md says the command tests use a fake file system, but the two worktree tests use a real temporary folder. || scripts/CLAUDE.md 'over doubles of the spawner (`recordSpawner`), the terminal and the file system alone' against create-worktree.command.test.ts:22 and remove-worktree.command.test.ts:57 `fs.makeTempDirectoryScoped()`.

- E035.b [docs, S] Three comments in packages/aws/queue/queues.ts that explain a compiler workaround do not say when the workaround can go, as a rule asks. || queues.ts:96, :171 and :207, each `WORKAROUND(no issue): … tsc cannot see …` with no end named; `comment-says-why`: 'then says what it works around and when it can go'.

- E038.a [design, owner, M] Each repository repeats the same code for updating 'one record or a list' (three copies) and for inserting (six copies); decide whether shared helpers should replace them, since every new module copies this text. || `updateGiven` in chat.repository.ts:95, run.repository.ts:79 and llm-price.repository.ts:58; the insert body in chat, message, run, user, price and usage. lab.md:2286 '`insertWith` waits for the owner'; I found no answer of his in Knowledge.

- E039.a [hardening, M] If a model's insert form accepts fewer values than its read form, the compiler lets a wrong value through and the insert then crashes at run time (`InsertOf` in packages/schema/schema-model.ts). || schema-model.ts:34-35 `Pick<M['Type'], keyof M['Type'] & keyof M['insert']['fields']>` reads the select form's types. The bad value is never stored, as `encodeInsert` dies. I found no `Model.Field(` in application or kernel, so likely no model meets it today.

- E039.b [cleanup, owner, M] The shared update encoder supports updates that leave fields out, though every repository now passes a whole record, so part of packages/schema/schema-row-codec.ts could go. || schema-row-codec.ts:98 `keepWritten`; its three callers pass whole records (chat.repository.ts:81, run.repository.ts:65, llm-price.repository.ts:44). The partial caller the entry names, llm-price-store.service.ts, is gone.

- E041.e [test, S] No database test reads an assistant's message through `MessageRepository.getOne` without naming the author. || message.repository.e2e.ts, `describe('getOne')`: the case with no author reads the user's `question`, and the other names `author: 'user'`. The one caller that names no author, the title job, reads a chat's first message, a user's.

- E042.b [docs, S] A comment on the helper that sizes a chat's context says it returns 'None' for a message without a completed Run, but the function returns 0. || application/core/chat/domain/chat-context/chat-context-cutter.ts:22 `None for a message no completed Run wrote.` against :30-32 `failed: () => 0, queued: () => 0, started: () => 0`

- E042.c [hardening, S] The type of a list read's options accepts an empty order, so a developer could ask for 'the first 5 rows' without naming an order and get arbitrary ones. No caller does. || kernel/data/relations.ts:31-33 types `orderBy` by Drizzle's DBQueryConfigRelationsOrderBy, whose object form is keyed by columns; application/supporting/usage/infra/data/llm-usage.repository.ts:66 takes `SelectOptionsOf<'llmUsages'> & { readonly limit: number }`. The non-test callers read pass EntityOrder. That `{}` compiles is the entry's claim, not compiled here.

- E043.b [question, owner, S] Decide whether a pair of values a service returns to one caller, such as identity's `{ claims, secret }`, deserves a named class. Today it is written as an inline type. || application/generic/identity/services/identity-authenticator.ts, `recognise` returns `Effect<{ readonly claims: IdentityClaims; readonly secret: UserSecret }>`. The other pair, `{ credential, secret }`, is gone: `register` builds both inside.

- E045.a [question, owner, M] Several type names in chat and usage were called unclear by a review, and the owner was to answer them one by one: StoredChatContext, ContextUsage, AskedMessage, RunStartedError, LlmUsageLimit used for a budget, UserLlmUsageOwner, RetryMessageWhere, TitleChatWhere, LlmTokenPrices under the parameter `price`, and reply's unnamed shapes. || git grep finds the names in use, e.g. application/core/chat/services/chat-context-reader.ts:18 `export interface StoredChatContext`, chat-context-policy.ts:12 `ContextUsage`, message.model.ts:59 `AskedMessage`, llm-usage-cost.ts:12 `price: LlmTokenPrices`. LlmUsageLimit was seen by its model file's name, its use for the budget not opened. The review names no wrong behaviour.

- E045.f [cleanup, owner, S] Move the type StoredChatContext from the chat's service file into its domain folder, as the one argument of the context cutter. || application/core/chat/services/chat-context-reader.ts:18 still declares it; ChatContextCutter.cutIfDue (chat-context-cutter.ts:81-92) takes `messages` and an options object with `context`

- E045.g [question, owner, S] ChatContextBuilder makes the list of messages sent to the model, while ChatContextFactory makes the stored context, so two similar names use 'context' in two senses. || application/core/chat/domain/chat-context/chat-context-builder.ts:7 (`build` returns ReadonlyArray<ContextMessage>) beside chat-context-factory.ts:7-9 (`createChatContext`). lab.md, L19: ChatContextBuilder `fits no listed kind … its name is on your open list`.

- E045.h [question, owner, S] Decide whether ChatContextPolicy should be called ChatContextCutPolicy, as its one check is about when to cut. || application/core/chat/domain/chat-context/chat-context-policy.ts:15 keeps the name, with isCutDue and buildSize. The names table advises keeping it: `Your own pick (part 93)` (research/names/domain-units-names-and-shapes.md:332), so it is a candidate to drop.

- E046 [rule-text, owner, S] The rule file on message deliveries loads whenever an agent opens a kernel file, though the kernel sends and handles no message. It costs reading time only. || .claude/rules/principles/deliveries.md front matter still lists `kernel/**/*.ts`; git grep for `Queue` under kernel/ gives only kernel/CLAUDE.md:7 and a comment, kernel/llm/llm-usage-meter.ts:20

- E047.a [cleanup, S] The type that translates a query filter for Drizzle keeps a rule about required range bounds that nothing needs, so it is a little more complex than necessary. || kernel/data/data-where.ts:24-30 `Mapped over the range's own keys, so a bound it requires stays required.` The lab records a run with the bounds optional passing the type check and unit cases (lab.md:4755); not rerun here.

- E047.b [tooling, owner, M] The command that starts the api and the worker in development is written twice, in the stack's code and in each app's `dev` script, so a change to one can miss the other. || runtime/common/app-process.ts:19 `bun --env-file=../../.env --inspect=… --watch ${app}.main.ts` beside the `dev` scripts of apps/api/package.json and apps/workers/package.json; the class's doc says `The app's dev script holds the same words`. The way out needs a run under `alchemy dev`.

- E047.c [docs, owner, S] The review-brief skill's sample text shows a made-up test file name, `shipment.entity.e2e.ts`, in a form the project no longer uses for a table's tests. || .claude/skills/review-brief/example.md, Invariants table, two rows: `shipment.entity.e2e.ts`; the kernel's table suites are `*.table.e2e.ts`

- E049.a [docs, owner, S] The review-brief skill's sample says '80 e2e', the old word for the integration and system tests. || .claude/skills/review-brief/example.md:10 `(240 unit, 80 e2e)`; can go with E047.c in one edit

- E049.c [docs, owner, S] An old roadmap line about helper functions in two usage test files that read a table back was meant to be deleted and is still there. || docs/knowledge/roadmap.md:1177-1180 `L12: helpers of two e2e files … — open`. lab.md, L20 notes: it `reads as answered by choice 2 (both ways stay); it was not put to him by name, so it stays for the triage`.

- E051.a [rule-text, owner, M] DbTransaction.run's type says a database error can be caught after it, but in production that error crashes instead. Catching it compiles and passes unit tests, yet never runs. The doc comment warns of this. || packages/db/db-transaction.ts:7-12 `a catch of it past run never runs there, though it does under the two test layers`. The owner took the doc line as L8's fix (part 282) and left the clash with the rule error-channel-holds-what-callers-settle open. lab.md:3641: `No caller writes one today`.

- E052.b [rule-text, owner, S] The packages guide says a file holds one service or one group, while the queue package's queues.ts exports three classes. Either split the file or reword the line. || packages/CLAUDE.md `A file holds one service or one group with the types they take`; packages/aws/queue/queues.ts:107 HandledQueue, :186 QueueHandlers, :279 Queues

- E052.d [tooling, S] Setting up a second worktree under a name already used, with KEEP=1, silently gives both worktrees the same stage name, although each tree is meant to have its own. || The fact is right: worktree.service.ts `setUp` checks only the stage name's form, `if (!keep)` skips the branch rename, and `ensureNameFree` keeps an existing link "wherever it points". The weight is not. The owner's own answer on this item is recorded at lab.md:13448 as "(14) Two worktrees with one stage name: no check, the roadmap's": he declined the check and sent the item to the roadmap, he did not drop it. It is also a tool's wrong result a developer acts on: exit 0, nothing said, and both trees' `.env` hold one STAGE (lab.md:16127 calls it "a fault of the tools' production code"), while docs/knowledge/tooling.md:364 on says what each tree owns. Keep one line on the roadmap, merged with E009's twin; no roadmap line holds it today. (corrected by the verifier; the researcher had: scripts/worktree/worktree.service.ts:195-196 checks only the stage name's form, and :246 skips the branch rename that would refuse a taken name. Part 274, answer 14: `no check, the roadmap's`; the later words on tools (`The simpliest the miniaml this things then better`) rule a guard out. The same item is in the lab's Later at lab.md:16127.)

- E052.e [test, owner, M] The chat's queue messages have no checked-in snapshot like the HTTP contract's, so renaming an event's tag passes every type check and could break messages in flight during a deploy. || application/core/chat/infra/queues/chat.events.ts:12-25 declares the three tagged events; the one contract snapshot found is apps/rest-api/openapi.json. Nothing is deployed, so no message can be in flight. The entry itself calls it an addition nobody asked for.

- E052.f [hardening, S] The queue's poll loop turns SQS's visibility timeout into a number without checking that it is one. || packages/aws/queue/queue-poll.ts:119 `const queueVisibility = Number(visibility.value)`. Theoretical: SQS itself supplies the value. The report proposes to drop it.

- E052.g [cleanup, M] The record tracking a multipart S3 upload can describe combinations of fields that the code never produces. || packages/aws/s3/s3.client.ts:77-83 `interface UploadState`, with separate `held`, `uploadId`, `parts`, `size`. No harm shown; the report proposes to drop it.

- E052.h [cleanup, S] The settings writer sets a file's permissions to 0600 again right after creating it with 0600. || packages/config/writer/config-writer.ts:102-103 `writeFileString(…, { mode: 0o600 })` then `fs.chmod(temporary, 0o600)`. A harmless repeat; the report proposes to drop it.

- E052.i [cleanup, S] The database's capacity is chosen by Alchemy's run mode, while the settings beside it are chosen by the kind of stage. || runtime/resources/database.resource.ts:39 `capacity: Effect.map(defaultProviderMode, …)` beside :42 `ssl: CurrentStage.pick(sslByKind)`. No harm shown; the report proposes to drop it.

- E052.j [edge-case, S] The web's health panel has no text for an unexpected crash of its query, so in that case it would show nothing. || apps/web/features/health/health-panel.ts:42-57 has onInitial, onError and onSuccess, no onDefect or onInterrupt; Effect's `render()` is typed `Out | null` (repos/effect AsyncResult.ts:851). The blank panel is read from the types, not run; the report proposes to drop the item.

- E052.k [cleanup, S] One of four functions that build Alchemy commands returns an effect, while the other three return plain values. || scripts/stage/stage-command.ts:41-50 `buildStart … : Effect.Effect<ReadonlyArray<AlchemyCommand>>`; buildDeploy, buildReset and buildRepairE2e return arrays. The report proposes to drop it.

- E053.a [rule-text, owner, S] The scripts guide says refusals live in `<topic>.model.ts`, but the shared files at the scripts' root keep theirs beside the code that raises them. || scripts/CLAUDE.md `the values and the refusals they raise sit in <topic>.model.ts`; scripts/scripts-confirm.ts:4 and :12, scripts/scripts-program.service.ts:14, scripts/scripts-app-env.ts:6 each declare an error

- E053.b [cleanup, S] Removing a worktree makes an extra git call to detect the main tree, though git's list, read next, already names it. || scripts/worktree/worktree.service.ts:272 `yield* getMain(tree)`, its answer unused, then :273 reads the list. Costs a spawned process per check.

- E054 [design, owner, M] Repositories strip the id by hand before each update, because the way models declare a generated id also puts it among the updatable columns. The model could state this once. || `Struct.omit(row, ['id'])` in application/core/chat/infra/data/chat.repository.ts:85, run.repository.ts:69 and, again since prices are updated, application/supporting/usage/infra/data/llm-price.repository.ts:48. .claude/rules/data/models.md:67 asks for `Model.UuidV7Insert`, so the change edits a rule line. Nothing breaks today.

- E059.a [rule-text, owner, M] The docs for people (docs/knowledge, README) name real classes such as AskMessageUseCase and RunFactory, so a rename makes lines false: either name folders and patterns, or let a rule say real names are kept on purpose. || grep over docs/knowledge (roadmap excluded) and README at 351f33e4aa: RunFactory 11, RunRepository 8, AskMessageUseCase 5, UserChatController 4, and more. The lab's own Later repeats the question at lab.md:16575 ('Docs for people that name a unit or a file a rename makes false'), outside this batch: keep one of the two.

- E060.a [rule-text, owner, S] The lab skill says to read a linked file whole when a line names a section, but not when a line names another move, and such lines exist (init.md: 'capped as `step` says'). || .claude/skills/lab/SKILL.md:190-191 'read that file whole before you start the move or follow a line that names the section'; init.md:39 'capped as `step` says'

- E060.b [docs, S] A row of docs/knowledge/lab.md repeats the lab skill's table of when a review runs, so the two can drift apart. || docs/knowledge/lab.md:85 '| A review only where it pays: a plan with a new unit, an `Assumed:` line or a line you decide; each round built; ...', beside the table in .claude/skills/lab/review.md

- E060.c [question, owner, S] In the lab skill's review table one row says a plan's review is 'never sized down' while a lower row lets the session propose no review for the owner's own words; a reviewer doubted that both can hold. || .claude/skills/lab/review.md:14 'never sized down' and :19 'propose the plan's Rules and Design before its code, or none'. The table settles it itself ('where two rows fit, the lower one holds') and the owner picks there, so it can be dropped.

- E062.f [hardening, owner, M] The type of a repository's where accepts a whole record held in a variable, which would filter by every field; only review holds the rule against it. || kernel/data/data-where.ts: 'encode = <TWhere extends object>(where: TWhere)', no exactness; the rule argument-shapes-derive-from-the-model: 'a caller passes a literal, never a whole record'. lab.md:4761 records 'no caller passes one'. A theoretical case.

- E065.a [docs, owner, S] The glossary's entries Chat state and Ask describe a chat value `idle`, 'read with the chat', that no code has: a chat carries its newest Run and a client derives the rest. docs/knowledge/database.md:354 uses `idle` too. || docs/knowledge/glossary.md:78 'is new and `idle`', :136 'else `idle`, also before the first ask. Read with the chat, never stored'; git grep -w 'idle|ChatState' over application, apps, kernel and packages finds only an unrelated timeout comment (kernel/llm/llm.client.ts:24). One edit; can be done at the close.

- E069.a [cleanup, owner, S] The api's ApiRun schema calls the library's Schema.toTaggedUnion directly while the rest of the code uses the project's SchemaUnion.toTagged. || apps/rest-api/chat/chat-api.model.ts:16 'ApiRun = Schema.toTaggedUnion('status')(Run.json...)'; lab.md:4945 'no row. SchemaUnion.toTagged serves only a Model.Union. Its Later item is proposed dropped'. Drop.

- E070.a [design, owner, M] Two folders are named for being shared, apps/web/shared/ (the api's client) and runtime/common/ (five unrelated files), against the project's naming rule. || git ls-tree: apps/web/shared/{api.client,api.generated}.ts; runtime/common/{app-env,app-process,current-stage,effect-class,project-name}.ts. roadmap.md names their files but holds no such item.

- E072.a [test, S] The unit test of SchemaUnion.toTagged asserts at run time what the Effect library itself guarantees, as the helper adds only a type. || packages/schema/__tests__/schema-union.test.ts still asserts Order.discriminants, cases, isAnyOf and match, each made by the library's toTaggedUnion

- E072.b [cleanup, S] SchemaUnion.toTagged copies the library's helpers onto the union a second time, where a cast would do. || packages/schema/schema-union.ts:22 'Object.assign(union, Schema.toTaggedUnion(tag)(union))'; the vendored Schema.ts:6479 already does 'Object.assign(self, taggedUnionInfo(...))'. Harmless; the present form avoids a cast.

- E072.e [docs, S] Four pushed commits of step L2 carry a wrong or incomplete statement in their messages (a quote not the owner's, a search with no query, a wrong type, an overlong line); the final PR's description should correct the false facts. || The rule claim-only-what-was-seen sends a pushed text's false fact to 'its description where changes land by squash'; the lab is not yet squashed into main. An act of the merge itself, never a roadmap item. The PR's present description was not read.

- E074.a [hardening, L] The database does not refuse a user's message stored without its Run; only reading it back fails. || kernel/data/chat/message.table.ts has no constraint for it; message.model.ts requires 'run: Run' on the select variant. The one writer stores both in one transaction (ask-message.use-case.ts storeMessage) and AskedMessage requires a QueuedRun, so only a future writer's bug reaches it. Drop.

- E075.c [question, L] The limit of about 1,000 changed lines past which a review pass is split between reviewers is a guess no run has measured. || .claude/skills/lab/review.md, Hunt: 'at most a reviewer for each ~1,000 changed lines'; no measurement of it was found in lab.md

- E076.a [cleanup, owner, M] Reading any setting through packages/config also loads packages/schema, because the function that writes settings sits in the same class. || packages/config/config-fields.ts: 'import { SchemaCodec } from '@app-template/packages/schema'', used by ConfigFields.encode alone. The web's page no longer reaches it (packages/ui/index.ts), so the harm it was found for is gone; compare.md calls the rest 'a separate later cleanup'.

- E076.b [tooling, owner, S] If a page file of the web imports effect/schema in lower case (or packages/ui/config), Vite's dev server ends on an empty cache, by a Vite bug; no lint or test catches it now. || packages/ui/index.ts 'WORKAROUND(vitejs/vite#23757) ... ends the dev server when its cache is empty'; apps/web/shared/api.generated.ts:1 imports 'effect/Schema'; bunfig.toml's web zone has except = ['./ui'], and no-restricted-imports does not name effect/schema. The test that caught it went on the owner's word (35fbf7d8df L28.4, 'loud, on an empty cache only'), so a test is ruled out; one lint line would fit 'the stricted linter then better'.

- E080.b [design, owner, M] The api's 404 for a Run lists a second shape, { userMessageId }, that no route ever returns, because one error class also serves the worker's 'this Run is no longer active'; a client developer sees a case that never comes. || run.model.ts RunNotFoundError 'where: Schema.Union([{ id }, { userMessageId }])'; run-pickup.ts alone makes the second; api.generated.ts:64 lists both. Best done before the template is used, as it changes the served contract; dropping a never-sent shape later would break no response.

- E080.c [hardening, S] The type of a Run update's condition accepts an empty list of statuses, which would write nothing and die. || run.repository.ts 'readonly status: ReadonlyArray<Run['status']>'; the callers read pass the status just read. The entry itself says 'Speculative, not owed'. Drop.

- E082.a [tooling, owner, S] The project's Claude settings (.claude/settings.json) pin the `opus` alias to Opus 5.6; once Claude Code is 2.1.354 or later the pin is said to be needless and would hold agents on an old model when the next Opus comes. || .claude/settings.json at the revision: "ANTHROPIC_DEFAULT_OPUS_MODEL": "claude-opus-5-6". `claude --version` gives 2.1.352 and `brew info --cask claude-code` gives 2.1.352 (2026-12-26), so the condition to remove it is not met yet.

- E086.a [design, owner, L] A future idea of the owner: a generic table or base object for asynchronous work with the Run's four statuses, for other domains to build on. || lab.md:12866 (part 54): 'which a generic table, or a generic object a table is built from, will give other domains later'. git grep -iE 'asynchronous work|generic (table|object)' 351f33e4aa -- docs/knowledge finds nothing, so the roadmap does not hold it. No second domain needs it yet, so it fits the roadmap's 'Ideas to weigh' in one line.

- E089.a [hardening, M] The chat's repositories decode database rows as `unknown`, so a wrong change of what a read nests is caught only by the database tests, not by the type checker. || application/core/chat/infra/data/chat.repository.ts: `SchemaRowCodec.decodeUnknownMany(Chat)(rows)`, and the same form in message.repository.ts and run.repository.ts. The message read is partly typed by `MessageRead` and `toRow`. A mismatch fails at the first read, which the repository e2e covers; the entry itself calls it speculative.

- E092.a [cleanup, S] The Run's repository reads one row with a different query style than the chat's and the message's repositories, which use Drizzle's relational queries. || run.repository.ts `getOne`: `db.select().from(runs).where(DbFilter.encode(runs, Where.encode(where))).limit(1)`. chat.repository.ts and message.repository.ts read by `db.query.<t>.findMany`. Behaviour is the same, and `DbFilter` would stay for the update and the count in any case.

- E097.a [cleanup, S] The test helper `encodeRow` (packages/testing/schema.test-util.ts) returns a function that every caller calls at once, so its last empty call is noise. || packages/testing/schema.test-util.ts:45 is still `(model) => (value) => () => …`. Its four callers write `encodeRow(…)(value)()`: chat.model.test.ts:15, message.model.test.ts:33, run.model.test.ts:43, chat.test-util.ts:57. The false doc was fixed ('a read of one row that finds `value`').

- E101.a [hardening, owner, S] The chat's title is made from a message read without checking that the user wrote it (title-chat.use-case.ts), while the reply's read checks that. || title-chat.use-case.ts: `messages.getOne({ chatId: where.chatId, id: where.id, userId: where.userId })` with no `author`; reply-to-message.use-case.ts passes `author: 'user'`. Theoretical: the only production sender, ask-message.use-case.ts:94 `new ChatInitialized(ids)`, always names the user's message it just stored.

- E108.a [rule-text, owner, M] Docs for people (architecture.md's 'Where things live' table, the README's pictures, database.md's Run diagram) name classes and files that every rename makes false, against the project's own rule; either rewrite them by role or let the rule allow it there. || docs/knowledge/architecture.md, 'Where things live', still lists files such as `application/core/chat/domain/run/run-policy.ts`. database.md, 'A Run's life', names `RunFactory.createFirstRun` in its diagram. .misc/readme/build.py `module_design` names `ReplyToMessageUseCase.reply`. The rule one-home-per-requirement: 'never an instance a rename would make false'. The names I compared are correct today; the cost is extra edits at each rename.

## done (83)

- E001.b [upstream, S] After a change of package.json alone, a local make typecheck keeps its old answer until node_modules/.cache/tsc is deleted; this is a TypeScript bug. || docs/knowledge/tooling.md:834 now tells the trap and the way out: "rm -rf node_modules/.cache/tsc: an incremental tsc -b keeps its old answer after a change of package.json alone (microsoft/TypeScript#64838)".

- E002.a [tooling, L] Moving to TypeScript 7.1.2 gave 34 type errors. || package.json:42 `"typescript": "7.1.2"`; head commit 351f33e4aa "Bump TypeScript to 7.1.2 (L31) (#212)".

- E006.a [tooling, S] Effect.all(Arr.map(ids, …)) passes the language service's own check. || bunfig.toml no-restricted-syntax: `CallExpression[callee.object.name='Effect'][callee.property.name='all'] > CallExpression.arguments:first-child[callee.property.name='map']…`; my plant of that form was refused.

- E010.a [tooling, S] A lint zone let any *.layer.ts of an app import the database layer. || Struck in the entry itself; the zones of bunfig.toml hold none on apps and kernel/data (removed on part 499).

- E011.c [rule-text, S] The Purpose of the rule one-source-per-fact should take the same edit as its third point. || .claude/rules/principles/simplicity.md, one-source-per-fact: "a copy the product's code cannot avoid is caught by its comparison".

- E014.b [tooling, S] After an error of the tool itself, the migration and API-client checks printed misleading advice. || Makefile:76-77 is `bunx drizzle-kit generate … | grep '"status":"no_changes"'` and :87-88 `$(API_CLIENT) | diff shared/api.generated.ts -`; neither prints advice.

- E019.a [hardening, S] The user's usage period and the global budget's day had the same type, so one could be passed for the other. || Both classes now carry `{ readonly brand: unique symbol }`; a probe handing the term to UserLlmUsageState.build fails: TS2322 "Type 'LlmUsageGlobalBudgetTerm' is not assignable to type 'LlmUsagePeriod'". The policy's narrower argument stays open as E013.b.

- E020.d [cleanup, S] "Newest first" was written twice, and an open question stood on a lone date in a query. || kernel/data/data-entity-order.ts holds one `EntityOrder.latest`; the entry itself says both ended with L14.

- E025.a [cleanup, S] The order "newest first" was defined twice, with an unclear name. || kernel/data/data-entity-order.ts: one `EntityOrder.latest = { createdAt: 'desc', id: 'desc' }`, used by chat.repository.ts:31 and message.repository.ts:62; the tie by id has a case, chat.repository.e2e.ts:193.

- E025.b [rule-text, S] A write rule left open whether a lost race may get a typed answer. || .claude/rules/principles/writes.md, concurrent-rule-is-a-guard-in-the-write, no longer holds the clause (git grep "typed answer" finds none there); .claude/rules/data/repositories.md write-names-its-rows says "No typed error of the write stands in for the defect".

- E026.i [question, S] After the dev start command changed, `make app-start` had not been run for real. || lab.md, L19's Notes: 'The test by hand of part 477 is done … The journey works as processes and as Lambdas (`MODE=stack` …)', started by `make app-start`; its report is research/manual-test/report.md.

- E027.h [question, S] The price refresh command (`make llm-prices`) had not been run after its code was renamed. || research/manual-test/report.md:28 'the first run stored claude-sonnet-5-5 and claude-haiku-5-5; the second printed `unchanged`', run in L19, after L12.

- E029.a [rule-text, S] A line of application/CLAUDE.md described rule groups in words that repeated a rule and were false of the context cutter. || The line now reads 'A group that cuts a list of records is `<Model>Cutter`.' (714ca947b3, L19.4).

- E029.d [rule-text, S] Two rules disagreed on whether an update may take a list of records that each hold their own values. || units.md:71-73 now binds only 'the read or the delete of a set a caller needs', and repositories.md:66 says 'An update of a list is one such write a record, under one condition for all'.

- E029.g [rule-text, S] The naming rule used the word 'factory' without saying what it means there. || names.md:83 now reads 'in a group of the domain's pure rules, a factory (it makes a model's values) among them'.

- E029.i [rule-text, S] It was unclear whether a login credential, saved by its own statement beside its user, belongs to the user's repository. || records.md:24-27 'written only in a transaction that writes its parent's record (a credential stored with its user, …), is part of the parent's kind of record' (d67fbff819, L19.11).

- E030.a [hardening, S] The kernel's data entry exposed the table relations and the migrations to every service, with no instruction against using them. || kernel/data/index.ts exports only `type { SelectOptionsOf }` of relations and no migrations, which have their own entry; application/CLAUDE.md bars it: 'nor its `/migrations` entry'.

- E032.e [rule-text, S] Repositories merge the caller's condition with the record's key, which a rule seemed to forbid. || models.md:53-55 (`storage-crossed-in-one-place`) allows it: 'a where written as a literal … by a service for its storage (a record key and the status it read, the fields of the where it was given), is a where of its own'.

- E032.f [rule-text, S] A test double in the chat's tests looks at a field of the query it is given, which a rule seemed to forbid. || The double still compares (chat-repository.test-fake.ts:123 `message.author === where.author`), but that rule excludes a value 'that never reaches storage, crosses nothing' (models.md:51-52).

- E035.a [docs, S] Two docs (a comment in packages/aws/queue/queues.ts and architecture.md) named a `poll` method on the queue handlers that does not exist. || queues.ts:66 now 'as `map` and `fromConfig` require them'; architecture.md:340 lists '`handle`, `provide`, `map`, each pair, `fromConfig`' and gives `poll(url)` to a pair, which has it (queues.ts:141).

- E035.e [test, S] A test double for refused queue sends always named the same queue in its error. || chat-queue.test-fake.ts:24-30 `({ queueName }) => … new QueueError({ …, queue: queueName })`.

- E036.a [docs, S] application/CLAUDE.md and kernel/CLAUDE.md still described the user module by classes that were removed. || No `Store` in either file; application/CLAUDE.md: 'A module's repository answers the model through `SchemaRowCodec`, with no entity'.

- E036.b [cleanup, S] The database test files kept the suffix `.entity.e2e.ts` after their entities were removed, and tooling.md described it. || kernel/data/__e2e__/chat/{chat,message,run}.table.e2e.ts; `git grep 'entity\.e2e'` outside the tickets hits only the review-brief example (E026.g).

- E036.c [docs, S] A shared test helper, `encodeRow`, was described as a stand-in for a repository method that no longer exists. || packages/testing/schema.test-util.ts:44 'A helper: a read of one row that finds `value`, encoded as `model`'s row.'; testing.md no longer names it.

- E036.d [rule-text, S] The rule on repository writes did not say what saving a secret-bearing row (a credential) should return. || repositories.md:71-73 'A write of a row no model declares, whose value must stay out of a trace (a credential stored beside its customer), takes that row alone and returns nothing.'

- E037.a [docs, S] application/CLAUDE.md and kernel/CLAUDE.md still described the usage module by Stores and entities that the code no longer has. || No `Store` in either file; kernel/CLAUDE.md: 'its repository sits in the module that writes it'. The question of running the replays stands in the roadmap's 'From rules-cleanup'.

- E041.b [hardening, S] The shared row decoder compiled even when its body returned the undecoded row. || schema-row-codec.ts:131-134 `<A>(model: … readonly Type: A) => (row: Option.Option<unknown>): Effect.Effect<Option.Option<A>>` (4484e9169b, L8.8 'Hold an unknown row's decode to its type').

- E041.f [rule-text, S] Four lines of the drafted rule depended on whether a repository's insert and update always accept one record or a list. || Decided in repositories.md:29-30: 'an insert and an update take one record or a list by overloads, whether or not a caller hands a list yet'.

- E042.a [design, S] A new Run status could be added without anyone deciding whether it counts as active, because the list of active statuses was written in two places of the chat module. || application/core/chat/domain/run/run.model.ts:127-137: `activeRuns = [QueuedRun, StartedRun]`, `finishedRuns = [CompletedRun, FailedRun]`, `Run = Model.Union([...activeRuns, ...finishedRuns])`, ActiveRun built from the first list. ChatPolicy.ensureNoActiveRun (chat-policy.ts:18-23) is a total Run.match, so a new status fails to compile there. Taken by the owner in part 357.

- E043.c [rule-text, S] The rules and the module guide disagreed on whether a user with its stored credential is an aggregate. || application/CLAUDE.md, Roles and rules: `The one aggregate is chat's Chat with Message and Run … User's User, its credential a row of the same kind of record`; .claude/rules/principles/records.md one-repository-per-record says the credential is part of the parent's kind of record.

- E043.d [cleanup, S] The check that a language model's answer is finished handed its value back, although a check should return nothing. || kernel/llm/llm-call.ts:94-104: `ensureFinished … : Result.Result<void, LlmError>`

- E045.b [cleanup, S] The field `summarised` of a context cut had an unclear name. || application/core/chat/domain/chat-context/chat-context-cutter.ts:10-15: the cut's fields are `toSummarise` and `remain`

- E045.c [cleanup, S] The type ReplyMessageWhere did not match its use case's name. || application/core/chat/use-cases/reply-to-message.use-case.ts: `export type ReplyToMessageWhere`; the lab's L19.17 is the rename

- E045.d [question, S] The name RefreshLlmPriceUseCase was on the list of doubtful names. || lab.md:6345: `the owner's yes of part 414 answers it, so the name leaves the list`; the class stands in application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:18

- E045.i [cleanup, S] Two worktree checks in the scripts, ensureStage and ensureListed, returned a value where a check should return nothing. || scripts/worktree/worktree-policy.ts: `ensureStage = (stage: string): Result.Result<void, StageInvalidError>`; the class has no ensureListed

- E048 [question, S] `make app-start` prints the local development database's address with its password, and it was unknown whether a real deploy prints it too. || The line is found and is on purpose: runtime/app.stack.ts, databaseOutputByKind: a tree's stage shows `its URL in full, to connect and run queries while debugging; a deploy its endpoint alone, so the master password never reaches its outputs or CI's log`. The rule secret-is-redacted (.claude/rules/effect/schemas.md:81-91) allows such an output.

- E050 [rule-text, S] The naming rule said a `diff` returns what to create and what to update, while the price comparison returned only one list. || .claude/rules/principles/names.md: `diff(wanted, stored) returns what the wanted values add and what they change`; LlmPriceChanges.diff returns `{ added, changed }` (application/supporting/usage/domain/llm-price/llm-price-changes.ts:10-13, :41)

- E052.c [rule-text, S] Two places choose behaviour through a table of functions, which the rule on choices did not clearly allow. || .claude/rules/principles/choices.md: `Behaviour over a plain key … is a table checked total where one call fits every row … or each row runs as it is (an effect, a config)`; owner's word in part 298, item 4 (`A table whose rows are functions or effects stands`)

- E056 [rule-text, S] A rule told agents to hand-write the reading of a setting behind an on/off toggle, although a shared reader exists. || .claude/rules/effect/modules.md:36-37 `a setting read only while its toggle is on: the one reader the project's instructions name`; application/CLAUDE.md:67-68 `ConfigToggle.build (packages/config) reads one behind a toggle`

- E057 [docs, S] The AWS doc promised that a repair restores everything after the local emulator restarts, although the repair had failed for the test stack. || docs/knowledge/aws.md:147-148 `where a repair fails, make reset is the way back`, and :181 names the failure: `after a restart of floci the repair fails with InvalidVpcID.NotFound … make reset, then the command again, at the cost of the tree's dev data`

- E059.b [rule-text, S] The rule file on argument shapes loaded on kernel/, packages/ and runtime/ code, where it cannot apply. || .claude/rules/principles/arguments.md paths: application/**, apps/**, kernel/data/**, scripts/**; packages and runtime are gone, and of the kernel only data/ (which has a repository) is left. module-flows.md is narrowed too.

- E059.c [cleanup, S] Three kernel integration tests were named .entity.e2e.ts while their sources are .table.ts. || git ls-tree: kernel/data/__e2e__/chat/{chat,message,run}.table.e2e.ts

- E061.a [docs, S] A record that 46 older items of the list were checked and 38 left it; it asks for nothing itself. || The entry's own text; the items it sends on are E062 and E080 (RunUpdateWhere.status), judged there.

- E062.a [cleanup, M] Usage's two per-stage settings sat beside the services and were each read as a union of two shapes. || application/supporting/usage/infra/settings/{user-llm-usage-limit,llm-usage-global-budget}.ts use ConfigToggle.build; packages/config/config-toggle.ts is Config.flatMap with Bool.match

- E062.b [docs, S] application/CLAUDE.md listed buildEntity and <Name>Object for user and usage, which no code has. || git grep buildEntity and the <Name>Object spelling in application/CLAUDE.md at the revision: no line; its Data section now says 'answers the model through SchemaRowCodec, with no entity'

- E062.c [docs, S] application/CLAUDE.md said a where's key is required by a type called Keyed, while usage used another way. || git grep Keyed at the revision over CLAUDE.md files, .claude, docs/knowledge, kernel, application: none; the where is now LlmUsagesWhere = Pick<LlmUsage,'userId'> & ... in infra/data/llm-usage.repository.ts

- E062.d [cleanup, M] The price update and the usage and user inserts returned nothing, against the rule that a write returns what it stored. || llm-price.repository.ts update 'returns the price with updatedAt moved to now'; the inserts of usage, price and user end in 'return given'. insertCredential returns nothing by write-names-its-rows' own Applicability (a value that must stay out of a trace).

- E062.e [bug, S] A hand-kept list of the columns a price update writes could silently drop a field added later. || llm-price.repository.ts: '.set(Struct.omit(row, ['id']))'; git grep setColumns over application, kernel, docs/knowledge, .claude: none

- E062.g [cleanup, L] The code of usage, user and identity was to be brought to two reworded rules (total choices, library functions for a shape). || Steps L4, L6 and L12 rebuilt the modules, and L16 ('The three modules' 20 departures from the chat') audited them again; the example it gave, the settings, now uses ConfigToggle

- E063.b [cleanup, S] Two row schemas of the kernel's tables, CredentialColumns and ChatColumns, were read by tests alone. || git grep 'CredentialColumns|ChatColumns' at the revision, docs and repos excluded: no match

- E064.a [test, S] The chat's integration tests compared rows read back from Postgres as model objects instead of through their schema. || run.repository.e2e.ts and chat.repository.e2e.ts now use assertSchemaEquals on reads and updates (bf8ec1343d L19.21 'Compare a stored read by its schema'); the deepStrictEqual left there is on raw rows, counts and values handed back, as the rule allows

- E064.b [cleanup, S] The chat's repositories wrapped a database step in DbQuery.orDie(...) instead of piping it. || All three chat repositories write '.pipe(DbQuery.orDie)' or pass it as a pipe step (d5b3566fb7 L19.17)

- E064.c [test, S] No test failed when an unset active-Runs limit stopped meaning 'no limit'. || packages/config/__tests__/config-toggle.test.ts: '{ env: { COUNT: 'abc' }, name: 'the toggle is unset' }' expects none; the `{}` rows are gone from user-run-limit.test.ts

- E066.a [cleanup, S] The chat's controller took ids by position rather than one where object. || The entry says closed; user-chat-controller.ts:65 'getRun: (where: UserRunWhere)'

- E068.a [cleanup, S] Two small repository predicates, hasAuthor and hasStatusIn, held one idea twice. || git grep: hasStatusIn is gone; hasAuthor alone at application/core/chat/infra/data/message.repository.ts:36

- E072.c [test, S] Test doubles for the limits were copied in both the ask's and the retry's test files. || Both files import limitsPassing, BudgetsPassingTest and UsagesRefusingTest from #testing/chat/chat-limiter.test-fake, stubChatRead from chat-repository.test-fake and idsOf from chat.test-util

- E073.a [cleanup, L] The modules usage and user kept an older folder layout and the .service suffix. || git ls-tree: application/generic/user/{domain,infra/data,services,use-cases}, application/supporting/usage/{domain,infra,services,use-cases}, no .service file (9cd132c24a L12.2, 3af241f1aa L12.3)

- E075.a [tooling, L] The lab skill was to get lighter and stricter ways of working (commits and reviews per step). || The entry: landed as L2.82, replays declined (part 210); git log on .claude/skills/lab shows c2c6c44aa9 L2.82 and 33dfe6006d L3.30; the sizes are the table in review.md

- E075.b [question, S] It was not yet shown that the owner's messages reach the main session while an implementer agent builds in the background, and that the agent can then be stopped. || The lab holds evidence for both halves. The words reach the session: lab.md:13234, part 226, answers "(2) and (3) came while the build ran: they are gathered in L3's Notes and built after its review", L3's code pass being the first step built this way (:16476). A background agent can be stopped: lab.md:4043, a `shaper` "was stopped and resumed by the main session". Only the stop of an `implementer` as such is not on record; it is the same mechanism and no code depends on it, so the line can go. (corrected by the verifier; the researcher had: step.md:27 says it runs 'in the background, so the owner's words reach you'. lab.md:14111 and :14126 show research workflows stopped and restarted on his words, not an implementer. The session transcripts, or one deliberate stop, would tell. No code depends on it.)

- E077.a [docs, S] A line of apps/CLAUDE.md on what the web may import could be read two ways. || apps/CLAUDE.md:41-42 'only `@app-template/packages/ui` and, in `vite.config.ts` alone, its `/config`'

- E078.a [docs, S] The roadmap named types and folders the chat's remodel removed. || git grep 'AggregateChatWhere|ReplyChatWhere|ContextChatWhere|services/facade|services/chat/' in docs/knowledge at the revision: none

- E078.b [docs, S] The roadmap pointed at a wrong line of reply-to-message.use-case.ts. || The ':143' anchor is gone; the only one left is roadmap.md:1056 'reply-to-message.use-case.ts:53', which lands in the contract of reply, some lines above the type it is about

- E079.a [test, S] No unit test checked that the ask and the retry read the chat by its owner. || The first case of ask-message and retry-message.use-case.test.ts: 'assert.deepStrictEqual(yield* chats.reads, [{ id: chat.id, userId: owner }])'

- E080.a [cleanup, S] The active-Runs limit setting was read as two shapes, so a missing count blamed the wrong key. || application/core/chat/infra/settings/user-run-limit.ts uses ConfigToggle.build; config-toggle.test.ts: 'a toggle on without its setting', path 'COUNT'

- E080.d [rule-text, S] A rule on transactions had to say that a single write opens none. || .claude/rules/principles/writes.md, flow-commits-whole-or-writes-nothing: 'A write that commits alone is that one statement, with no transaction opened.'

- E085.b [design, S] Use one filter type, not two, for a Run's two guarded writes. || application/core/chat/infra/data/run.repository.ts holds one `export interface RunUpdateWhere { readonly status: ReadonlyArray<Run['status']> }`, taken by the one `update`.

- E087.a [docs, S] The database doc described a Run's read filter by a type and fields the code does not have. || git grep RunEntitySelectWhere 351f33e4aa over application, kernel, packages, docs/knowledge finds nothing. The Guards section of docs/knowledge/database.md now describes `RunRepository.update(run, where?)`.

- E088.a [docs, S] Five items of the roadmap's Later were outdated by the chat remodel and left as written. || I read the five places at 4170f6e7b2^ against roadmap.md at the revision. The newness item now names `AskMessageUseCase.ask` alone. The retry-race item was rewritten for the one insert. The `AggregateChatWhere`/`ReplyChatWhere` item is gone. The `LlmError` item now cites the module's entry. The README image item was rewritten (roadmap.md:1078).

- E088.b [docs, S] The roadmap's item on `AskMessageUseCase.layerNoDeps` claimed one can build an ask with no limits, which stopped being true. || The roadmap's Later, 'From `spend-limits`', now says: 'Every construction of the ask now requires the Runs' limiter, so none runs without the limits'. Its other half, the module's entry, stands there.

- E090.b [rule-text, S] The service roles `Reader` and `Summariser` were not in the project's list of role names. || application/CLAUDE.md, Roles and rules: '`Reader`, it reads stored records as they are and hands them on, deriving nothing (`read`); `Summariser`, it asks the language model for a summary and returns it (`summarise`)'.

- E090.d [rule-text, S] No rule stated the owner's decision that a unit using a repository is a service, not a static function handed the repository. || .claude/rules/principles/services.md:49 (`unit-closes-over-its-own-dependencies`): 'A static that is handed a repository to read or write through takes a dependency from its caller, so it becomes a service built over that repository'.

- E091.a [bug, S] An update of a Run could silently drop a column missing from a hand-kept list, while answering it as written. || run.repository.ts `updateOne`: `SchemaRowCodec.makeUpdate(Run.cases[run.status])(run)` then `.set(Struct.omit(row, ['id']))` and `.returning()`. The columns come from the model and the answer from the stored row; `setColumns` and `RunStatement` no longer exist.

- E091.b [bug, S] An update of a chat had the same gap between its list of columns and its type. || chat.repository.ts `updateOne`: `SchemaRowCodec.makeUpdate(Chat)(chat)` writes the whole row; `ChatSet` and `ChatStatement` are not found by git grep in the code.

- E095.a [design, S] Updating a chat could not return the updated chat without a second read. || chat.repository.ts `updateOne` ends `return new Chat({ ...chat, updatedAt: set.updatedAt })`, and `renameChat` in user-chat-controller.ts returns that answer.

- E096.a [cleanup, S] Three types repeated one derivation: what an insert takes for a Run, a message and a chat. || packages/schema/schema-model.ts:34 `export type InsertOf<M>`, used as `RunInsert`, `MessageInsert` and `ChatInsert` = `InsertOf<typeof …>` in the three repositories.

- E098.a [docs, S] A roadmap item pointed at the wrong line of ask-message.use-case.ts. || The roadmap now cites '`ask-message.use-case.ts`, its `layerNoDeps`', with no line number.

- E098.b [docs, S] A roadmap item pointed at the wrong lines of kernel/data/relations.ts. || The roadmap cites `kernel/data/relations.ts:11-28`; at the revision `defineRelations(` opens at line 11 and closes at line 28.

- E102.a [design, S] The unit that decided how a Run starts built one outcome itself and left the other to its caller. || application/core/chat/domain/run/run-pickup.ts `RunPickup.startOrAbandonRun` makes both outcomes: `queued → RunFactory.moveToStarted`, `started → RunFactory.moveToFailed`. `RunStart` is gone.

- E103.a [question, S] The name `queueRun` for the step that stores a message with its Run awaited the owner's word. || Struck in the list. The step is now `storeMessage` in ask-message.use-case.ts and the domain's act `MessageAdmission.createUserMessage`.

- E105.a [cleanup, S] The step name `queueMessage` read like the glossary's 'queue message'. || Struck in the list. No `queueMessage` in application/core/chat/use-cases/ask-message.use-case.ts; the names there are `storeMessage` and `MessageAdmission.createUserMessage`.

- E106.a [design, S] The chat's business actions were written in two different forms. || chat-ask.ts, chat-retry.ts, run-start.ts and message-reply.ts are gone. The three acts that can refuse have one form, a static answering a `Result`: `MessageAdmission.createUserMessage`, `RunRetry.createQueuedRun`, `RunPickup.startOrAbandonRun`. Checks sit in `ChatPolicy` and `RunPolicy`.

- E107.a [rule-text, S] A retry opened a database transaction around a single insert, and no rule said whether that is wanted. || retry-message.use-case.ts calls `yield* runs.insert(queued)` with no transaction. The rule flow-commits-whole-or-writes-nothing now says 'A write that commits alone is that one statement, with no transaction opened'.

- E110.a [docs, S] It was written nowhere which refusal a user gets first when both the chat is busy and a limit is reached. || The doc of `ask` in ask-message.use-case.ts: 'reads the chat, checks it, then the limits on an ask'. A case holds it: ask-message.use-case.test.ts:86 'refused by its chat's Run in work is RunActiveError, before a limit the user has reached'.

## falseNow (21)

- E013.c [tooling, S] make fmt writes /* empty */ into an empty catch {}, which silences the lint for empty blocks. || bunfig.toml no-restricted-syntax now refuses any catch: `{ selector = "TryStatement[handler]", message = "write Effect.try or Result.try over the call that throws" }`.

- E014.c [tooling, S] The Makefile's new SHELL setting made recipes read $BASH_ENV. || `grep '^SHELL' Makefile` finds nothing at the revision.

- E020.b [cleanup, S] Some repositories' update takes forms no production code calls (a list of chats or Runs, one single price). || .claude/rules/data/repositories.md:29 now asks for both forms: "an insert and an update take one record or a list by overloads, whether or not a caller hands a …".

- E025.i [cleanup, S] An index on Runs keeps a time column no query needs. || application/core/chat/infra/data/message.repository.ts:62 `userMessageRun: { orderBy: EntityOrder.latest }` reads a message's Runs newest first again, the order runs_user_message_id_created_at_index (run.table.ts:93) serves.

- E026.a [test, S] A test comparing the inspector port in the Makefile with the code stayed green over a misspelt variable name. || runtime/__tests__/common holds only current-stage.test.ts at the revision; `git log -- runtime/__tests__/common/app-process.test.ts` ends at 932c323305 'L27.2 Remove the tests of files that are no code'.

- E027.f [docs, S] Two roadmap lines carried old folder paths. || roadmap.md:1011 and :1119 no longer hold such anchors. A check of the paths quoted in Later found no missing project file but `apps/api/layer.ts` and `apps/workers/layer.ts`, which that item itself reports, and two shortened paths.

- E033.a [edge-case, M] After a hidden retry completes, the chat still reads as failed, so another retry can be stored for a message already answered. || The fix that let a hidden Run complete was taken out on the owner's word (d1b4ceb40f, L14.12), so no worker answers such a Run. What happens instead is the first item of the roadmap's 'From chat-domain-unions', which also names this cost under its first way out.

- E035.c [edge-case, S] The settings writer warned about a temporary file it had never made. || config-writer.ts:106 `Effect.onError(() => fs.remove(temporary).pipe(Effect.ignore))` logs nothing (626f56f57f, L14.15).

- E041.a [hardening, S] The compiler was said not to check that the Run and message repositories really return the variant their types promise. || Probed in my copy: with the variant check removed, `make typecheck` fails with TS2375 at run.repository.ts(96,7) and TS2322 at message.repository.ts(91,3). The inserts state `Effect.fn.Return<G>` and return what they were given.

- E041.c [cleanup, S] Seven drafted patches of an audit needed formatting before they could be applied. || They are diff files under the ticket's research/generics/, not code; the entry itself ends the matter: 'are formatted when folded'.

- E041.d [rule-text, S] Two drafted edits of one rule touch the same lines, so one had to be redrawn over the other. || The drafts' base has moved: `repository-question-is-a-where` was rewritten by L19.11 and later commits. Whether the drafted rule `answer-type-follows-the-argument` still lands is a separate choice; no such rule exists at the revision, and typescript.md:80 `generic-carries-the-variant` covers the subject.

- E043.a [cleanup, S] Fold a function that matched a Run's status a second time (RunFactory.buildStartOutcome under ChatAggregate.startReply). || Neither ChatAggregate nor buildStartOutcome is found by git grep in application, kernel, packages, apps or scripts at the revision; the one match is RunPickup.startOrAbandonRun (application/core/chat/domain/run/run-pickup.ts:24-41).

- E049.b [docs, S] Help texts and comments in the Makefile and scripts/stage say 'the e2e tests' for the run. || The wording is right by the project's own definition, docs/knowledge/glossary.md:633-636: `"the e2e tests" are the tests of both levels it runs`. The texts stand at Makefile:166, scripts/stage/test-e2e.command.ts:16, scripts/stage/stage.service.ts:51.

- E062.h [question, S] kernel/config/config-stage.ts picks the kind of a stage by a ternary, to be judged against the rule on total choices. || config-stage.ts: '/^(prod|pr-\d+)$/.test(stage) ? 'deploy' : 'dev'' over a plain string; lab.md:4764 'It can go ... A stage's name is an open set', for which the rule allows a default

- E083.a [docs, S] A design sketch in the lab's own record (lab.md, section Fit) still shows an older wire format with `null` fields, though later decisions replaced it. || The entry itself settles it: 'L2's Shape is its home from then; Fit is not redrawn.' The sketch is still in lab.md (Fit, `assistantMessageId: Schema.Null.pipe(...)`), a record of the past. The built wire has no null: ApiRun in apps/web/shared/api.generated.ts:4 gives `assistantMessageId` to the completed variant alone.

- E085.a [design, S] An idea declined earlier, to weigh again: make the unit that writes a Run (`RunWrite`) a service of its own. || git grep -E 'RunWrite\b' 351f33e4aa over application, kernel, packages, apps, docs/knowledge and .claude finds nothing. Writes go through `RunRepository` (application/core/chat/infra/data/run.repository.ts), already a Context.Service.

- E085.c [design, S] The list of a Run's active statuses is written both in the database table's file and in the domain model. || Both still exist (kernel/data/chat/run.table.ts:98 and application/core/chat/domain/run/run.model.ts:145 `ActiveRun.discriminants`), but the project's instructions now ask for it. application/CLAUDE.md, Modules: domain/ imports 'never the kernel, so a value its table declares (a limit, an enum's values) the model declares again'.

- E090.a [cleanup, S] The service `RunSend` had a name that ends in no known role word. || git grep RunSend 351f33e4aa over application, kernel, packages, apps, docs/knowledge finds nothing; the entry says it went in L2.65.

- E090.c [cleanup, S] The statement builder `ChatStatement.update` declared its type in an unusual place because the type checker refused the normal one. || git grep -E 'ChatStatement|RunStatement|LlmPriceStatement' 351f33e4aa over application, kernel, packages finds nothing; the statement classes are gone.

- E100.a [cleanup, S] The chat factory's `title` and `cut` returned a type wide enough to hide a wrong field. || Struck in the list. `ChatSet` is not found by git grep in the code; a title is written as `new Chat({ ...chat, title: Option.some(proposed) })` in title-chat.use-case.ts.

- E104.a [docs, S] One old commit of the lab has a message line longer than the allowed width. || git log of 11f0d1d51b (L2.49) still shows an 81-character body line, but nothing is left to do. The lab skill, rail 5: 'A commit the owner has seen is never amended, squashed or rebased'. The lab reaches main as a squash whose body is the PR's description, so the line does not reach it.

## duplicate (26)

- E015.e [test, S] The client of Anthropic's pricing page is not tested for its URL or for a page answered with a bad status. || docs/knowledge/roadmap.md, spend-limits, Tests: "LlmPricePageClient.read is tested over a page it is answered, not for its URL or a non-200 dying".

- E016.a [test, S] The success path of the queue client built from settings has no test. || docs/knowledge/roadmap.md:1164: "MessageQueue.layerClientFromConfig's success path has no case".

- E025.c [edge-case, L] In a rare order of retries a chat can be blocked, or an answered message can be answered and billed a second time. || docs/knowledge/roadmap.md, From chat-domain-unions, first item: "A chat is blocked for good in a rare case … Left by the owner as a rare case", its ways out naming the second billing.

- E027.e [docs, M] The script that draws the README's images (.misc/readme/build.py) still uses the modules' old folder names. || Roadmap Later, 'From spend-limits › The docs': 'Two of the README's images draw the older folders (`.misc/readme/build.py`)'.

- E031.a [edge-case, M] Two asks in one chat at the same instant answer the loser with a bare 500 instead of a 409. || Roadmap Later, 'From reply-run' (2026-11-13) 'Two asks or two retries of one chat …'. The owner's part 425, 'So ui will block it', rules the kind out.

- E031.b [edge-case, M] A second delivery of a message while the first worker is still answering marks the live Run as failed and throws the paid reply away. || Roadmap Later, 'From the design audit of 2026-11-19' (2026-11-21): 'a copy delivered while the first is still handled fails a live Run'. The code is unchanged at run-pickup.ts:35-36.

- E031.c [edge-case, S] The title job pays for a model call before it checks that the chat is still untitled. || Same as E028.d (title-chat.use-case.ts:53).

- E039.c [edge-case, S] A user's message containing `</message>` can forge extra turns in the text sent for a chat summary; it affects only that user's own chat. || Roadmap Later, 'From context-window' (2026-11-26) 'A message's text goes into a summary's transcript unescaped'. Still true at chat-assistant.llm.ts:73. That line says 'Claimed by a review, not run', which a run has since replaced: correct the words there.

- E040.a [edge-case, S] A title job that is delivered twice or loses its race pays for the language model again. || Same as E028.d (title-chat.use-case.ts:53 before :62).

- E044 [docs, L] Audit the project's glossary and the words the rules define, as a ticket of its own. || docs/knowledge/roadmap.md:829-834, From chat-domain-unions: `The glossary's two homes, a ticket of its own by the owner's word … The audit of the words goes with it`

- E045.e [design, owner, M] RunNotFoundError names two failures: a Run that does not exist, and one that exists but is no longer active. || Still true (run.model.ts:28-48, two `where` shapes with two texts), but the lab's Later says it in full in another entry, lab.md:16497: `RunNotFoundError names two failures …`. That entry is not in this batch, so weigh it there.

- E055.a [edge-case, M] A usage saved just after its billing period ended counts in no period. || docs/knowledge/roadmap.md:1028 `a usage whose period was read before endsAt and inserted after counts in no period`; the code still reads so, application/supporting/usage/services/user-llm-usage-calculator.ts:24-28

- E055.b [bug, M] A billed answer with a stop reason the usage table does not know (`compaction`, or none) is not recorded. || docs/knowledge/roadmap.md:948 `A compaction answer (BetaStopReason), billed, dies in the meter with no row`; still true, llm-usage.model.ts:35-44. That line does not name `null`; one word could be added. The owner keeps this case open (roadmap:941).

- E055.c [edge-case, S] A price of $0 on Anthropic's pricing page would be stored, making that model free and unlimited. || docs/knowledge/roadmap.md:1001 `A cell of $0 / MTok passes the page's pattern and stores a free model`; still true, llm-price-page.client.ts:26

- E055.d [hardening, S] The pricing page's columns are read by position, so a reordered table would store wrong prices without an error. || docs/knowledge/roadmap.md:1004 `The page's columns are read by position`; still true, llm-price-page.client.ts:19-24

- E055.e [edge-case, S] If the pricing page listed a model's long-prompt price first, that higher price would be stored. || docs/knowledge/roadmap.md:1006 `A model's first row wins`; still true, llm-price-page.client.ts:109

- E055.f [bug, M] If reading a model's price from the database fails, the record of an already billed reply is lost. || docs/knowledge/roadmap.md:953 `A price read that fails inside the meter loses an answered reply's row and fails the Run`; still true, user-llm-usage-meter.ts:71-79. The owner keeps this case open (roadmap:941).

- E063.a [design, owner, M] The secret a browser is recognised by is typed as any redacted text, with no schema for its format (application/generic/identity/domain/user-secret/user-secret.model.ts). || Still true (UserSecret = Redacted.Redacted<string>), and already in roadmap.md Later, 'From the sweep of chat-domain-unions': 'Identity's `UserSecret` has no schema (any cookie text is hashed and looked up)'

- E067.a [hardening, M] A new chat command that queues a Run gets no spend or Run limit unless its author remembers to call the limiter; the type checker does not remind them. || Still true (ask-message.use-case.ts calls limiter.ensureWithinLimits by hand); roadmap.md Later, 'From spend-limits', The chat and usage code: 'an operation added to the use case gets them only if its author writes the limiter's line'

- E071.a [edge-case, owner, M] The events that ask a worker for a reply carry the message's id but no Run's id, so a late or repeated delivery can act on a later retry's Run. || Still true: chat.events.ts 'const ids = { chatId, messageId, userId }'. The harm is in roadmap.md Later, 'From the design audit of 2026-11-19' (2026-11-21): 'a failed Run's event delivered again after a retry fails the retry's Run'. That entry does not list 'the event carries the Run's id' as a way out; add those words there if wanted.

- E071.b [hardening, owner, L] Nothing reads the dead-letter queues, so a message that failed three times stays there and its Run stays active. || roadmap.md Later, 'From queue-events': 'nothing reads a dead-letter queue ... Deferred by the owner on 2026-12-16'

- E072.d [edge-case, M] Two asks of one chat at the same moment can both pass the check, and the second gets a bare 500 instead of a 409. || roadmap.md Later, 'From reply-run' (2026-11-13): 'both pass their check ... so the client gets a bare `500`, not a `409`'. Also of the kind the owner ruled out (races the UI blocks).

- E087.b [docs, S] The README's architecture picture (.misc/readme/build.py) places repositories in the kernel's data box, though the modules' repositories now sit in each module's infra/data/. || .misc/readme/build.py:412 still draws 'tables, entities, repositories,'. Already in the roadmap's Later, 'From `spend-limits`', The docs (roadmap.md:1078): 'The rings (`architecture`) list "tables, entities, repositories" in the data box'.

- E109.a [edge-case, S] Same case as E093: a context cut in a chat with no completed reply summarises all messages, keeps them all and so grows the prompt. || Duplicate of E093. The cutter case it asks for exists: application/core/chat/__tests__/domain/chat-context/chat-context-cutter.test.ts:155 'summarises every message when no completed Run wrote one'.

- E111.a [design, S] The database table's type for a Run's usage accepts a negative token count, which the domain models refuse. || Still so: kernel/data/chat/run.table.ts:30-39 uses `Schema.Int`, run.model.ts:20-24 `Schema.Natural`. Already in the roadmap's Later (roadmap.md:764): 'Values with no one owner cross the modules: … the kernel still declares a copy that accepts a negative'.

- E112.a [design, L] Give a message's text its own branded type instead of a plain string, together with token counts and money. || Already in the roadmap's Later (roadmap.md:774): 'A message's text as a branded schema (about 14 signatures of the chat module take a plain `string` …): to weigh with the token counts and `Nanousd`'.

## other (0)

## unverified (69)

- batch 1: E002.e: the bundle's growth is taken from the lab's note, not measured.

- batch 1: E005.a: that make fmt deletes the disable comment was not re-run; only the lint option was read.

- batch 1: E005.b: it.prop, it.effect['skip'], live.only and effect.only were not planted. E005.c: the 'three more spellings' are not named in the entry and were not looked for.

- batch 1: E003.b: Stream.provide was planted only in packages/, where strictEffectProvide is off, so the gap in application/ rests on the entry.

- batch 1: E012.b: 'x && new A()', 'import type', 'import(variable)', '.push' and a limit held in a constant were not settled one by one.

- batch 1: E008.a: neither the emulator's death for memory nor the hang of alchemy drift --repair was reproduced (no Docker allowed).

- batch 1: E009.a and E020.a: read from scripts/worktree/worktree.service.ts, not run.

- batch 1: E011.b: the script's behaviour without the settings file was read, not run.

- batch 1: E013.a: the timeout with the release removed is the entry's scratch run; I saw only that no case names an empty receive.

- batch 1: E014.a: lychee's behaviour on the three anchors was not re-run (needs Docker).

- batch 1: E015.c: that HandledQueue.consume has no case rests on a grep, not on reading every queue test.

- batch 1: E017.b: that doubled calls stay green was not re-run.

- batch 1: E017.d: the rule's example was not compiled over a union.

- batch 1: E020.h: which clause of worktree.model.ts the list means was guessed, as the cited line moved.

- batch 1: E022.a, E022.b, E022.f, E022.h: the repeats are taken from the research file; I opened run.repository.ts, chat.repository.ts in part, e2e.test-setup.ts and the two web files, not every place.

- batch 1: E023.a: where the type error lands was read from the types, not compiled.

- batch 1: E024: the entry's 'other paths: gaps' are not named in it, so they were not judged.

- batch 1: E007 and E025.l are weighed by the owner's words in lab.md (parts 499, 425, 430); for 425 and 430 I relied on the entry's own reference and did not open those parts.

- batch 2: E026.d: that floci picks Postgres 18 without the parameter group rests on the lab's research; I did not read floci's source or run the e2e.

- batch 2: E026.e: that nothing needs the required bound is the review's claim; I did not probe a simpler type.

- batch 2: E026.i and E027.h: taken from lab.md and the manual test's report; I did not run either command.

- batch 2: E026.j: no later web build found by a search of lab.md, the workflows and the Makefile; a run recorded elsewhere would change it.

- batch 2: E034.a, E034.b, E034.c: the ends are the lab reviews' runs; I read the present code and did not rerun them.

- batch 2: E034.d: read from Alchemy's vendored drift.ts and our scripts; no interrupted deploy was staged. That exactly `creating` or `updating` rows count as unchecked comes from the lab's review.

- batch 2: E038.a: no answer of the owner on `insertWith` was found by search; one worded otherwise could exist.

- batch 2: E039.a: that no model has an insert form narrower than its read form rests on a grep for `Model.Field(` alone.

- batch 2: E039.c: that the forged message was run is the entry's own statement.

- batch 2: E041.c and E041.d: the drafted diffs were not opened, nor was `bun fmt` run on them.

- batch 3: Everything was read at 351f33e4aa; no probe, type check, lint or test was run.

- batch 3: E042.c: that `{ orderBy: {} }` compiles was not compiled here.

- batch 3: E045.a: LlmUsageLimit standing for a budget, and the anonymous shapes of `reply` in the assistant adapter, were not opened in their own files. The review that raised the names was read in part.

- batch 3: E047.a: the type check passing with optional bounds is the lab's record (lab.md:4755), not rerun.

- batch 3: E047.b: whether the stack can run each app's own `dev` script under `alchemy dev` was never run.

- batch 3: E048: that a deploy prints no password is read from runtime/app.stack.ts; no deploy output was seen. The e2e stack returns its URL as an output (runtime/app.e2e.stack.ts:30); whether Alchemy prints that one masked was not checked.

- batch 3: E052.d: that both trees get one stage name is the lab's run in a scratch repository, plus reading here. That one tree cannot lose the other's database is the lab's reading of Alchemy's code, not checked here.

- batch 3: E052.e: the search for an event snapshot covered the chat's queue and test folders and the roadmap, not every test.

- batch 3: E052.j: the empty panel on a defect is read from AsyncResult's types.

- batch 3: E053.c: the loss of hand-added keys is read from the code, not run.

- batch 3: E057: the repair of the app stack after an emulator restart is still unrun, as the entry says; the doc now covers a failed repair either way.

- batch 4: Read only: no probe, typecheck, lint or test was run; every status comes from git at 351f33e4aa.

- batch 4: E062.g: that usage, user and identity hold no remaining departure from the two rules rests on the lab's steps L4, L6, L12 and L16, not on my own rule-by-rule read.

- batch 4: E072.e: the four commit messages (L2.66, L2.67, L2.70, L2.71) and the present description of the lab's PR were not opened; the entry's account of them is taken as written.

- batch 4: E075.a: that the replays were declined is as lab.md says; the session itself was not checked.

- batch 4: E076.b: that vitejs/vite#23757 is still open and still crashes the pinned Vite was not run; the marker in packages/ui/index.ts says so.

- batch 4: E080.c: not every caller of RunRepository.update was opened; the ask's passes [message.run.status].

- batch 4: E070.a and E071.a: that the roadmap has no such item, or has it only by its consequence, was read in the Later section and by searching the folder names and 'Run id', not by reading every ticket entry above it.

- batch 5: E082: that Claude Code's model page says `opus` resolves to Opus 5.6 from v2.1.354 is the entry's claim; I did not open the page.

- batch 5: E099: how the model answers two user texts merged in one turn was not run (no live call). apps/web has no chat page at the revision (its features/ holds only health), so the path through the UI is what a chat page would allow, not one seen.

- batch 5: E093 and E109: that a regular user cannot reach the case is my reading of the limits (1,000,000 tokens, cut at 0.8, 20,000 characters a message as the roadmap states it); the api's contract file was not opened.

- batch 5: E104: that the lab reaches main as a squash with the PR's description rests on the rule squash-merge-with-the-description; the merge has not happened.

- batch 5: E108: I read parts of the three docs, not every line, so 'correct today' covers only the names I compared with the code.

- batch 5: E088: I compared the five places by reading them; whether each remaining roadmap item is itself still true was outside this batch. The `LlmError` item (roadmap.md:1054) cites line numbers I did not check.

- batch 5: No probe, type check or test was run; every status comes from reading at 351f33e4aa.

- verify 1: Every verdict rests on reading the code at 351f33e4aa; no probe, type check or test was run.

- verify 1: E014.b: beside the item, drizzle-kit's JSON mode builds an {status:'error'} envelope (repos/drizzle/drizzle-kit/src/cli/errors.ts:277). If it prints that to stdout, `make migration-check` would fail with its cause swallowed by the grep. Where the envelope is printed was not read.

- verify 1: E025.c: one path to a second billed reply seems left in the code, read only: retry A is stored and answered whole while retry B, dated later, still waits in the limits' check; B's Run is then stored as the message's newest and is answered again. It needs a whole model reply inside one limits' check, so it is of the kind the owner ruled out. The roadmap names this cost only under a way out.

- verify 1: E031.c and E040.a: E028.d, the item they point to, is already planned in docs/knowledge/roadmap.md, security-hardening (33), so all three may leave the list.

- verify 1: E041.b: that a body returning the undecoded row fails to compile is concluded from the types, not from a compile.

- verify 1: E075.b: that the L3 build of lab.md:13234 ran as a background implementer is inferred from lab.md:16476 and the skill's step.md; the session transcripts were not opened.

- verify 2: No e2e case was run, and `make app-start`, `make llm-prices` and floci were not started: E026.i and E027.h rest on the lab's own report of 2026-12-25 plus a diff of the start path since then.

- verify 2: E034.c: the deletion of a nested worktree was not reproduced; it rests on reading worktree-policy.ts and worktree.service.ts and on the L7 review's shown run.

- verify 2: E028.d, E033.a and E040.b are read from the code, not run.

- verify 2: E035.d: the interrupt landing on the rename was not reproduced.

- verify 2: E088.a: the README images the rewritten item describes were not opened.

- verify 3: E014.a: that lychee still passes a wrong-case anchor, an anchor on a non-Markdown file and a {#custom-id} was not re-run (needs Docker); only the unchanged command was read.

- verify 3: E022.c: that Postgres refuses U+0000 in the jsonb columns `context` and `failure`, and that a model ever writes one, was not run by me nor by the review that raised it.

- verify 3: E048: read from runtime/app.stack.ts; no deploy was run to see its printed outputs.

- verify 3: E052.d: what two live trees on one stage do to each other's database was not run; the lab's second reader refuted a loss by reading Alchemy's code.

- verify 3: E062.g: the usage, user and identity modules were not audited again file by file; the verdict rests on the settings, the greps and L16's record.
