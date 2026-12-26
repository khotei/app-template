# L23 build review

17 findings from 3 of 3 passes; second reader: 15 confirmed (0 for the owner), 2 refuted, 0 unsettled or unread; of a kind never deferred: 0

## neverDeferred

## refutedOrCorrected

- R6 [rules] doc doc sentence the range left stale (brief: README.md and .misc/readme/build.py too) README.md:213 — "rules held by review over the build's few guards" no longer describes a build with 32 import zones; the same words stand in .misc/readme/build.py:384, :640 and :648-649 ("a few guards in the build", "a new constraint is a rule a reviewer holds") and in .misc/readme/principles.svg:3 and :46. The implementer listed README.md:213 and build.py for Later. — shown — second reader: refuted: The words are there (README.md:213, build.py:640, :648-649, principles.svg:3, :46, :50), but they are not false at 7c936b4a2a. build.py:649 names the guards as tools: `bun lint`, the isolated linker and `tsc -b`. The range adds no guard: architecture.md's Boundary guards table has the same six rows at 61cdf455e9 and at 7c936b4a2a, and only the import/no-restricted-paths row got wider. 'A new constraint is a rule a reviewer holds' is still what .claude/CLAUDE.md:48-49 says ('A constraint beyond them is a rule held by review') and what difference-ends-in-rule-or-code asks ('No end is a new hook, lint rule or check script'); these zones came as the owner's own order. The figure of the range that names the zones, architecture.svg with build.py:431, was updated. What is left is a wish for a different emphasis, which the implementer already put in Later. — fix: None needed in this step; leave the Later item, whose wording is a matter of taste. (small)

- H3 [hunt] bug zone 10: "a service, a use case and a controller import of the kernel /data and /llm/model"; docs/knowledge/architecture.md:86 bunfig.toml:74 — The message and the table read as an allow-list, but `from` lists what is refused: a service importing a new kernel part (`@app-template/kernel/mail`, planted) passes, while infra/data/, domain/ and the entries refuse it. The Shape's "How the zones stay true" does not say that services, use cases and controllers stay open to a new part. — shown — second reader: refuted: The plant behaves as claimed: a service importing a planted @app-template/kernel/mail passes, while infra/data/ is refused. But it is the Shape's stated choice. Its Assumed line reads: 'an allow-list wherever the line says only, no part or lowest (4 to 9, 12, 20, 21a, 24, 25) …; a deny-list where the line names what is refused (10, 13)'. The line zone 10 restates, application/CLAUDE.md:25-28, is such a list: of /llm only /model, neither /config nor aws/queue, not /migrations; it does not forbid a new kernel part to a service. The Shape's 'A new kernel part or package: closed by itself to …' lists the closed folders and leaves services/, use-cases/ and controllers/ out, so it claims nothing false. At 7c936b4a2a the kernel's only parts are config, data and llm, so the message and architecture.md:86 are true of every kernel import that exists. — fix: None in this step. Whether a kernel part yet to come is closed to services by default is a new line for application/CLAUDE.md first, then a zone. (small)

## questionsForTheOwner

## unverified

- intent not judged: make check and the e2e run (forbidden here); the implementer's own list of 90 and 53 probes, not available to me (I ran 82 forbidden ones from the Shape's table, one more for workers/testing, and none of the 53 allowed ones apart from the clean tree); the messages' probes of svc/ and of a glob except; the lab.md notes; the rule files as a Rules pass.

- rules not judged: The full set of 90 forbidden and 53 allowed probes (not replanted; I planted 21 files of my own); make check, make test-unit and the e2e run (not run); the lint counts per commit that the messages state; whether an upstream issue exists for the WORKAROUND; runtime/CLAUDE.md past line 40; workflow/pull-requests.md and workflow/agents.md are inconclusive, as the range holds no PR and no spawn report.

- hunt not judged: make check, the e2e run and CI on Linux (not run, by the limits); the native source of import/no-restricted-paths, which is not on this machine (its page was read); .misc/readme/architecture.svg against a rebuild by build.py; the commit messages' own probe counts (86, 90, 53), as I used plants of my own; the drawn diffs L23.2.diff to L23.4.diff, biome.md and request.md parts 476 to 485, taken from the brief; the rule files under .claude/rules/ beyond test-support-stays-in-tests and those loaded by themselves.

## confirmed

- I1 [intent] doc Shape L23.3: architecture.md's rows of the kernel say what the zones hold (the implementer's named deviation) docs/knowledge/architecture.md:92 — The row 'rest of kernel' gives kernel/data a ✓ and says a part beside another is left to import/no-cycle or review. kernel/config importing kernel/data is refused by zone 20. /data sits beside /config at the bottom (architecture.md:144), so 'a part above /config' does not cover it. — shown — second reader: confirmed: architecture.md:92 covers /config and ticks kernel/data, and its last column speaks only of 'a part above /config'. A planted kernel/config/zz1.ts with `import type { EntityOrder } from '#kernel/data/data-entity-order'` passes make typecheck (exit 0). `bun lint --all` refuses it: 'kernel/config is at the bottom: it imports no kernel part'. Lines 144-148 of the same file put /data beside /config and say the zone refuses any other part there. The zone is right; the row is false. Same defect as R2. — fix: docs/knowledge/architecture.md:92, one edit for I1 and R2. kernel/data cell: '✓, but in `/config`'. Last column: 'TS2307, a module, `use-cases`; `import/no-restricted-paths`, any part in `/config`; in the others one above or beside: `import/no-cycle` on a cycle, else review'. (small)

- I2 [intent] doc The implementer's named deviation, held to L24's guard docs/knowledge/architecture.md:669 — The sentence says import/no-extraneous-dependencies refuses the root's devDependencies, which every workspace resolves. It refuses only a value import: an import type of vitest in application/ passes both bun lint and make typecheck. Row :644 of the same file says 'a value import'. L23.2's message states it without the limit too. — shown — second reader: confirmed: architecture.md:668-670 says import/no-extraneous-dependencies refuses the root's devDependencies, with no limit. In application/core/chat/services/, `import type { Mock } from 'vitest'` passes `bun lint --all` and make typecheck (exit 0), while `import { vi } from 'vitest'` is refused by that rule. The guard's own row, :644 (the finding's evidence says 'Row :644'), says 'a value import', so the file contradicts itself. L23.2's message (35a2ecabc1, the Decision on three texts) omits the limit too. — fix: docs/knowledge/architecture.md:669-670: '…which every workspace resolves and `import/no-extraneous-dependencies` refuses in a value import, an `import type` of one passing.' The commit is pushed, so its message stays, and the PR description states the limit. (small)

- I3 [intent] doc Shape, 'Not held by a zone': db, aws and ui importing one another stay with review (part 485) docs/knowledge/architecture.md:643 — The guard's row says the zones refuse 'in kernel/, packages/ and apps/, a part above or beside'. A package beside another passes, which contradicts row :93 of the same file. — shown — second reader: confirmed: architecture.md:643 lists 'in kernel/, packages/ and apps/, a part above or beside' as caught. packages/aws/queue/zz4.ts with `export * from '#db/db-query'` gets no lint finding and typechecks. The Shape's 'Not held by a zone' leaves that import to review, and row :93 says the same. The missing zone is already decided; the false sentence is not. It is one part of R1. — fix: Covered by R1's replacement of the same cell. (small)

- I4 [intent] doc Shape, 'Not held by a zone': testing importing more than schema stays with review; packages/CLAUDE.md:9 docs/knowledge/architecture.md:93 — The packages' row names who refuses a package beside db, aws or ui, but not testing importing more than schema. No zone refuses that import, so the row leaves the case without a guard. — shown — second reader: confirmed: packages/CLAUDE.md:8-9 makes `testing` test support over `schema`. packages/testing/zz5.ts with `export * from '#db/db-query'` gets no lint finding and typechecks. Row :93's last column names a package above schema or config and one beside db, aws or ui, so this case has no guard named. The text it replaced ('a package above it: import/no-cycle on a cycle, else review') covered it. The missing zone is decided; the row's gap is not. Same defect as R3. — fix: docs/knowledge/architecture.md:93, end of the last column, one edit for I4 and R3: 'one beside `db`, `aws` or `ui`, or one but `schema` in `testing`: `import/no-cycle` on a cycle, else review'. (small)

- I5 [intent] message claim-only-what-was-seen commit e4ff4151b9, third Decision — The Decision lists the other api folders, the packages beside one another, what apps/queues takes and a file behind /config's entry, and calls them 'those twelve zones'. They are ten (4 + 4 + 1 + 1). The .util that never imports a model and the web's packages/ui/config outside vite.config.ts are not named as left with review. — shown — second reader: confirmed: The third Decision of e4ff4151b9 names four kinds left with review and calls them 'those twelve zones'. L23.6.diff holds 12 zones: 4 api folders, 4 packages, apps/queues, kernel/llm behind /config's entry, a domain .util importing a model, and the web's packages/ui/config outside vite.config.ts. The message names the first ten; the last two are missing, and L23.2's 'Not caught' list does not name them either. The count is right and the list is short: a small false fact under claim-only-what-was-seen. — fix: The commit is on origin/chore/chat-domain-unions-L23, so its message stays. State it in the next text the trunk keeps, the PR description: 'Review also holds the other two of the twelve zones left out: a domain `.util` importing a model, and the web's `packages/ui/config` outside `vite.config.ts`.' (small)

- R1 [rules] doc doc sentence false at 7c936b4a2a (brief: a sentence of a doc that is false); kernel/CLAUDE.md: "besides packages, a table imports only tables" docs/knowledge/architecture.md:643 — The zones' row of the guards table lists as caught four kinds of import that pass: a package beside another (packages/aws/queue importing #db/db-query), an api folder importing a root file (apps/api/health importing #api/api.layer), a table importing a package (allowed, and done by the tree's tables), and test support in application/use-cases/. A reader who trusts the row skips the review that alone holds the first, second and fourth. — shown — second reader: confirmed: All four examples pass `bun lint --all`: packages/aws/queue importing #db/db-query; apps/api/health importing #api/api.layer; a kernel/data/chat table importing @app-template/packages/schema (allowed by kernel/CLAUDE.md, 'besides packages'); application/use-cases importing @app-template/packages/testing. The cell at :643 says each is caught ('a part above or beside', 'a table's import but a table', 'anywhere, test support in production code'). The Shape lists the first, second and fourth as not held, so the zones are as decided and only the cell is false. One limit on the finding: application/use-cases/ does not exist yet, so its fourth example misleads nobody until that folder is created. The cell also omits an app's tests from the kernel/data clause (see R4). — fix: docs/knowledge/architecture.md:643, replace from 'in `kernel/`, `packages/` and `apps/`, a part above or beside' up to 'test support in production code' with: 'in `kernel/`, another part in `/config` and in `/data` (whose tests take `/config`), a queue in `/data`, and in a table a file of the data layer but a table; in `packages/`, a package above `schema` or `config`; in `apps/`, `kernel/data` outside an app's `<app>.layer.ts` and its tests, a module's file but its model entry in the API contract, and in `apps/api/chat/` another folder's or a root file, or another module; test support in production code, but in `application/use-cases/`'. This also closes I3. (small)

- R2 [rules] doc doc sentence false at 7c936b4a2a; contradicts docs/knowledge/architecture.md:146-148 and the kernel/config zone of bunfig.toml docs/knowledge/architecture.md:92 — The row 'rest of kernel', which includes /config, gives a tick for kernel/data, but the zone refuses kernel/config importing kernel/data, and the same file's lines 146-148 say so. The tick predates the range; the zone makes it false. — shown — second reader: confirmed: Same row and same defect as I1, shown by the same plant. The tick in the kernel/data cell predates the range, but the range rewrote the row's last column and added the zone that contradicts the tick. — fix: The single edit given under I1. (small)

- R3 [rules] doc doc sentence incomplete at 7c936b4a2a; packages/CLAUDE.md: "`testing` is test support over `schema`" docs/knowledge/architecture.md:93 — The packages row no longer says who refuses `packages/testing` importing more than `schema`: it names only a package above schema or config and one beside db, aws or ui. The replaced text covered it ('a package above it: import/no-cycle on a cycle, else review'). The import passes the lint, so review alone holds it. — shown — second reader: confirmed: Same cell and same defect as I4, shown by the same plant. The replaced text did cover the case. — fix: The single edit given under I4. (small)

- R4 [rules] doc doc sentence false at 7c936b4a2a; contradicts apps/CLAUDE.md:9-10 ("its tests and `e2e` aside") docs/knowledge/architecture.md:94 — The rows of apps/api (:94) and apps/workers (:98) still allow kernel/data in `<app>.layer.ts` only and name the zone as refusing the rest. apps/CLAUDE.md now leaves an app's tests aside, the zone passes them, and apps/workers/__tests__/testing/workers.test-layer.ts:3 imports it. — shown — second reader: confirmed: Rows :94 and :98 allow kernel/data in '`<app>.layer.ts` only' and name the zone as refusing the rest. `import { DatabaseClient } from '@app-template/kernel/data'`, re-exported from apps/api/__tests__/health/ and apps/workers/__tests__/, passes lint and typecheck. The same line in apps/api/, apps/api/health/ and apps/workers/ is refused. apps/CLAUDE.md:9-10 now says 'its tests and `e2e` aside', and apps/workers/__tests__/testing/workers.test-layer.ts:3 imports it. Other rows (the API contract) write 'its tests aside' where they mean it, so these two read as binding tests. The cell text predates the range; L23.3 changed the CLAUDE.md line and the guard beside it and left the cell behind. — fix: docs/knowledge/architecture.md:94 and :98, kernel/data cell: '`<app>.layer.ts` and its tests only'. (small)

- R5 [rules] doc doc sentence false at 7c936b4a2a (a row's 'Refused by' against the zones) docs/knowledge/architecture.md:89 — The row of a module's index.ts gives import/no-restricted-paths the kernel and a package only and leaves the rest of the ✗ to review, but a zone also refuses an entry that imports a file behind another module's entry. — shown — second reader: confirmed: architecture.md:89 gives import/no-restricted-paths 'the kernel and a package' and leaves 'the rest of the ✗' to review. At 7c936b4a2a a planted application/core/zz/index.ts importing #usage/infra/data/llm-usage.repository is refused by zone 17 ('of another module import an entry, never a file behind it'). The cell is wrong in a second way too: application/generic/zy/index.ts exporting from @app-template/application/chat is refused by zone 14. What stays with review is another module's entry of the same or a more stable type, use-cases, and which of its own files the entry takes. — fix: In the last cell of architecture.md:89 write: `import/no-restricted-paths`, the kernel, a package, a file behind another module's entry and a module of a less stable type; review, the rest of the ✗. (small)

- H1 [hunt] bug zones 5, 6 and 7: "never a layer above it/them"; docs/knowledge/architecture.md:110-111 bunfig.toml:69 — A layer can take a type of a layer above through its own module's entry: `import type { UserChatController } from '@app-template/application/chat'` in application/core/chat/services/ or infra/adapters/ passes zones 5 to 7 (bunfig.toml:69-71), the whole lint and tsc. import/no-cycle ignores type imports. The Shape's "Not held by a zone" does not list it, and architecture.md:111 says the zones hold the order of the layers. — shown — second reader: confirmed: Planted `import type { UserChatController } from '@app-template/application/chat'` in chat's services/, infra/adapters/ and use-cases/: no finding from bun lint --all, and make typecheck is clean. A value import of it in a new services/ file that nothing imports yet passes too; import/no-cycle can see it only once it closes a loop. So architecture.md:110-111, 'the zones of import/no-restricted-paths hold the order of the layers', is too strong for infra/, services/ and use-cases/. domain/ is held, as zone 1 also refuses the module's root files. The Shape's 'Not held by a zone' does not list it; its For Later names only import cycles through `import type`, a neighbouring case. The import itself breaks architecture.md:108-109 ('never its entry'), so review still has a line to refuse it by. — fix: In architecture.md, after 'hold the order of the layers and both of these', add: 'but for a layer above taken through the module's own entry, which `import/no-cycle` refuses on a cycle of values and review otherwise'. No new zone: a glob cannot tell a module's own index.ts from another's, so it would take one zone per module, beyond the 31 agreed. (small)

- H2 [hunt] bug zone 12: "only a module's infra/data/ imports drizzle-orm"; application/CLAUDE.md:23 bunfig.toml:76 — `import { eq } from 'drizzle-orm'` passes in a file directly in infra/ (application/core/chat/infra/z6.ts) and in a module-root file other than index.ts (application/core/chat/z20.ts), as `infra/!(data)/**` matches only folders. The Shape does not list it. The tree has no such file and the module layout names none. — shown — second reader: confirmed: `import { eq } from 'drizzle-orm'` passes in application/core/chat/infra/z6.ts and application/core/chat/z20.ts, while the same import in infra/adapters/ is refused. The zone's message ('only a module's infra/data/ imports drizzle-orm'), the Shape's row 12 ('drizzle-orm in a module, its entry too, outside infra/data/') and application/CLAUDE.md:23 all say it is refused, and 'Not held by a zone' does not list it. No such file exists today and the module layout names none, so the harm is only to a future misplaced file. The finding's own fix has a side effect: with `./application/*/*/{*,…}` the first two stars also match application/use-cases/__tests__/ and __e2e__/, so a drizzle import in a test there, which passes today, became refused (seen). — fix: bunfig.toml:76, the line written with the three subdomain folders, as zone 29 does:
{ target = "./application/{core,supporting,generic}/*/{*,infra/{*,!(data)/**},!(domain|infra|__*__)/**}", from = "./node_modules/.bun/drizzle-orm@*/**", message = "only a module's infra/data/ imports drizzle-orm" },
Seen in a plain copy and in one under .claude/worktrees/wt/: refuses infra/z6.ts, chat/z20.ts and infra/adapters/. Seen in the worktree copy: also refuses services/ and a module's index.ts, and passes infra/data/, a module's __tests__/ and application/use-cases/__tests__/ and __e2e__/. Clean plain tree: 'No problems in 385 files', bun fmt --check clean. (small)

- H4 [hunt] bug zone 26: "of an app only its <app>.layer.ts imports kernel/data"; apps/CLAUDE.md:9-10 bunfig.toml:91 — Any `*.layer.ts` at an app's root passes, not only <app>.layer.ts: apps/api/z8.layer.ts importing EntityOrder from @app-template/kernel/data is not refused. The Shape does not list it. A glob cannot repeat the app's folder name, so holding it exactly would take a line per app. — shown — second reader: confirmed: apps/api/z8.layer.ts importing EntityOrder from @app-template/kernel/data passes bun lint --all and make typecheck, against zone 26's message, the Shape's row 26 ('outside its <app>.layer.ts and its tests') and apps/CLAUDE.md:9-10. Only the app's root is open: apps/api/health/z8b.layer.ts is refused. The Shape shows the glob `!(*.layer).ts` but does not name this gap under 'Not held by a zone'. No such file exists today. It can be held in the one line, without a line per app, by naming the two files; loosening the message instead would make it say something other than apps/CLAUDE.md. — fix: bunfig.toml:91:
{ target = "./apps/!(e2e)/{!(api.layer|workers.layer).ts,!(__tests__|__e2e__)/**}", from = "./kernel/data", message = "of an app only its <app>.layer.ts imports kernel/data" },
Seen: refuses apps/api/z8.layer.ts in a plain copy and in one under .claude/worktrees/wt/; clean tree 'No problems in 385 files' in both. Cost: a new app whose layer reads the data adds its name here, and is told so by a refusal, not by silence. Remaining gap: apps/api/workers.layer.ts would pass. The cheaper alternative is the finding's changed message. (small)

- H5 [hunt] doc a sentence of a doc that is false at 7c936b4a2a; it contradicts the rows at :92, :93 and :96 docs/knowledge/architecture.md:643 — The guard's row says the zones catch "in kernel/, packages/ and apps/, a part above or beside". A part beside another passes for most of them: packages/db importing #aws/queue/queue-error, packages/aws importing #db/index, kernel/llm importing a new kernel/mail, and apps/api/usage/ importing #api/health/health.handler. The table above it rightly leaves these to review. — shown — second reader: confirmed: architecture.md:643 says the zones catch 'in kernel/, packages/ and apps/, a part above or beside'. Planted and passing both bun lint --all and make typecheck: packages/db importing #aws/queue/queue-error, packages/aws importing #db/db-query, apps/api/usage/ importing #api/health/health.handler, and kernel/llm importing a planted kernel/mail. The rows at :92, :93 and :96 of the same file rightly give these to review or to import/no-cycle, and the Shape's question 2, declined by the owner, leaves them out. That the zones do not exist is decided; the finding is the false sentence. — fix: In architecture.md:643 replace 'in `kernel/`, `packages/` and `apps/`, a part above or beside, a table's import but a table,' with: 'in `kernel/`, another part in `/config` and `/data`; in `packages/`, a package above `schema` or `config`; in `apps/`, what the contract and the api's `chat/` may not take; a table's import but a table,'. Keep the rest of the cell. (small)

- H6 [hunt] doc a list of a doc that is incomplete at 7c936b4a2a; bunfig.toml:68 (zone 4), application/CLAUDE.md:29-31 "nothing else" docs/knowledge/architecture.md:667 — The list of what no zone sees names "a Node built-in" alone. A Bun module resolves to no file either: `import { Database } from 'bun:sqlite'` and an import of `bun` pass in domain/ and in a service, and tsc resolves them through the `bun` types. — shown — second reader: confirmed: In domain/, `import { Database } from 'bun:sqlite'`, `import { file } from 'bun'` and `import { readFileSync } from 'node:fs'` all pass bun lint --all and make typecheck; bun:sqlite passes in services/ too. application/CLAUDE.md:29-31 allows domain/ 'nothing else'. The list at architecture.md:666-668 of what no zone sees names 'a Node built-in' alone, and the Shape's 'Not held by a zone' names only 'a node: module'. No zone can hold it, as the import resolves to no file, so the sentence is the thing to correct. — fix: architecture.md:667: 'a Node built-in' becomes 'a Node or Bun built-in'. (small)

## secondReaderReports

All nine findings are confirmed, and they come down to six distinct defects. I1 and R2 are one, I4 and R3 are one, and I3 is part of R1. All are small and none needs the owner. Five are sentences of docs/knowledge/architecture.md that say more or less than the zones hold. The sixth is a commit message that lists ten of twelve zones (I5).

No finding shows a zone behaving wrongly. Each import that passed is allowed, or is one the Shape's "Not held by a zone" leaves to review. No line of bunfig.toml or of a CLAUDE.md needs a change.

**What ran**
- I worked in my own copy of 7c936b4a2a, /private/tmp/claude-501/s/964436684703/scratchpad/l23-review/second-reader. The clean tree's `bun lint --all` exits 0.
- I planted 15 files at once. `make typecheck` exits 0 with all of them in place, once the plant in kernel/config named an export that exists.
- `bun lint --all` refused five:
  - kernel/config importing kernel/data;
  - kernel/data from apps/api/, apps/api/health/ and apps/workers/;
  - a value import of vitest in a service.
- The other ten passed, among them every import that I2, I3, I4, R1 and R4 say passes.
- I applied the architecture.md edits given in the fixes together in that copy: `make doc-lint` and `make link-check` exit 0. The plants and those edits are still there.

**Applying the fixes**
- Five places of architecture.md change: :92, :93, :94 with :98, :643, and :669-670. One docs commit holds them.
- The two message facts go into the PR description, as the commits are already on origin/chore/chat-domain-unions-L23: the two unnamed zones (I5), and the value-import limit that L23.2's message leaves out (I2).

**Not checked**
- I made no second copy under a .claude/worktrees/ folder, so the plants ran only under a path with no dotted folder. None of the zones involved uses a glob in `except`, the form the Shape says fails there.
- I did not check that make typecheck covers the planted application/use-cases/ file, a folder that does not exist in the tree. Its lint result does not depend on that.
- I did not open the PR, so I do not know whether its description already states the two message facts.

Not judged: the parts of the range no finding cites (tooling.md, aws.md, scripts/CLAUDE.md, .claude/CLAUDE.md, the readme's picture), as this pass checks the nine findings only.

Six of the eight findings are confirmed (R5, H1, H2, H4, H5, H6) and two refuted (R6, H3). Every confirmed one is small. None needs the owner, and none is a security hole, a loss of data or a contract that cannot change.

**Zones that pass what their message says they refuse**
- H2 is zone 12, `drizzle-orm` in a file directly in `infra/` or at a module's root. H4 is zone 26, any `*.layer.ts` at an app's root.
- Each is closed by a one-line change of the target. I saw both new lines refuse the plants and leave the clean tree green, in a plain copy and in one under `.claude/worktrees/wt/`.
- Do not take H2's proposed fix as written: its `./application/*/*/{*,…}` also matches `application/use-cases/__tests__/` and `__e2e__/`, so a `drizzle-orm` import in a test there becomes refused. The line in my verdict names `{core,supporting,generic}` and does not.
- H4 can be held in the one line by naming the two layer files, so its message can stay as it is.

**Sentences of `docs/knowledge/architecture.md` that are false or incomplete**
- R5 (line 89), H1 (lines 110-111), H5 (line 643) and H6 (line 667). All four are wording, in one file.
- R5's cell is also wrong about a module of a less stable type, which zone 14 refuses; my fix includes it.
- H1 is slightly wider than claimed: a value import through the module's own entry passes too, in a file nothing imports yet.

**Refuted**
- R6: the README and the principles figure count tools (`bun lint`, the linker, `tsc -b`). The guards table has the same six rows before and after the range, and "a new constraint is a rule a reviewer holds" still matches `.claude/CLAUDE.md`. It is already in the implementer's Later.
- H3: the plant passes as described, but the Shape chose a deny-list for zone 10 on purpose, and `application/CLAUDE.md:25-28` does not forbid services a new kernel part.

**How it was checked**
- The plants ran at `7c936b4a2a` in my own copies under `/private/tmp/claude-501/s/964436684703/scratchpad/l23-review/second-reader-b/` (`plain`, `clean`, `.claude/worktrees/wt`), with `bun lint --all`, and `make typecheck` on the first set in `plain`. For the kernel/mail plants I added an `exports` line to `plain`'s `kernel/package.json`.
- With both new zone lines the clean plain copy gives `bun lint --all` "No problems in 385 files" and `bun fmt --check` clean.

**Not checked**
- I did not rerun the reviewers' 376 allowed imports or the implementer's 90 and 53 probes against the two new lines, only my own plants and the clean tree. Rerun those probes once the lines are in.
- `make check`, the unit tests and the e2e run were not run on the changed `bunfig.toml`. I ran `make doc-lint` on the clean copy but its output did not show, so I claim nothing for it.
- The proposed `architecture.md` wordings were not applied or linted.

Not judged: the parts of the range no finding cites (`apps/CLAUDE.md`, `scripts/CLAUDE.md`, `aws.md`, `tooling.md`, `architecture.svg`), as the task was these eight findings only.

## report: intent

# Intent pass (I) over 61cdf455e9..7c936b4a2a

The build matches the Shape and the owner's words. The 31 zones and the three CLAUDE.md hunks are exactly as drawn. I found five small doc and message inaccuracies. No zone is wrong and no edit goes beyond the Shape. None of the findings needs the owner.

## What was checked

- **Zones.** The 35 lines added to `bunfig.toml` (31 zones and 4 comment lines) equal the added lines of the three drawn diffs, in order. Shown by `diff` of the extracted `+` lines, which was empty. Each commit adds its own share: 19, 10 and 2. No zone differs.
- **L24's lines.** All kept: `git diff 61cdf455e9 7c936b4a2a -- bunfig.toml` removes no line. `import/no-extraneous-dependencies` and its comment stand above the zones' comment.
- **Zones refuse what they say.** I planted the 82 forbidden imports I could parse out of the Shape's table, in a copy under `.claude/worktrees/probe`. `bun lint --all` gave exactly one zone finding per file, each with that zone's message, and none on a file I did not plant. `@app-template/workers/testing` in `runtime/common/` is refused by zone 29. The clean tree gives "No problems in 385 files".
- **L23.5 and L23.6 are absent.** The range adds no test file and none of the twelve zones. No sentence of a doc or a CLAUDE.md speaks of either as built. `architecture.md` still says a guard is "never test code of its own". Its rows leave the other api folders, `db`/`aws`/`ui` beside one another, `apps/queues` past the data, and `/llm` behind `/config`'s entry with review.
- **Instruction files.** The only changes are the three hunks of `.claude/CLAUDE.md`, `apps/CLAUDE.md` and `scripts/CLAUDE.md`. Each file is byte-equal to the base with the drawn diff applied. No rule, skill or agent file changed.
- **Docs and `.misc/readme/`.** `architecture.svg`, `build.py` and `aws.md` are as drawn. Running `build.py` in a copy leaves the folder unchanged. The edits that differ from the drawn diffs are six:
  - `tooling.md:613` (the zones and review tell the parts apart): true.
  - `architecture.md:85`, `:88` and `:95` (review alone keeps `use-cases` out): true, as no zone names that folder.
  - `architecture.md:92` (a part beside another): true of a new part, false of `/config` importing `/data` (I1).
  - `architecture.md:669-670` (the root's devDependencies): true of a value import only (I2).
  - The implementer named all six. The `bunfig.toml` comment's place is only the consequence of L24's lines sitting there.
- **Decision 2's fact.** The implementer is right and the Shape is wrong. `git grep -n 'kernel/data' 7c936b4a2a -- apps ':!*.md'` gives `apps/api/api.layer.ts:13`, `apps/workers/workers.layer.ts:6` and `apps/workers/__tests__/testing/workers.test-layer.ts:3`, and nothing in `apps/e2e`. The `apps/CLAUDE.md` line as landed is true. It exempts an app's tests, which one file uses, and `e2e`, which is a permission. It does not claim that `e2e` imports the data layer.
- **Implementer's Later, "a few guards"** (`README.md:213`, `.misc/readme/build.py:384`, `:640`, `:648`). Not false: the zones are entries of one existing guard, and the figure still lists four. No finding.
- **Each commit green alone.** In copies of 35a2ecabc1 and e4ff4151b9, `bun lint --all`, `bun fmt --check`, `make typecheck`, `make doc-lint`, `make link-check` and `make test-unit` all passed. At 7c936b4a2a the same gates passed too. Unit cases: 582 at each of the three.
- **Commit messages.**
  - `:rotating_light:` with `chore` is a listed pair, and the subjects fit the length.
  - The round id, `Refs:` and a reading order are present in each.
  - Each CLAUDE.md line has its Decision naming the owner's part: 482 for `.claude/CLAUDE.md`, 485 for `apps/` and `scripts/`.
  - The cost of having no unit case on the paths is stated in L23.2.
  - The probe counts add up: 46 + 1 (the web's) = 47, + 28 = 75, + 15 = 90. Ten zones in L23.3 is right, as 21a, 21b and 22 are three.
  - That no upstream issue exists is marked unverified.
- **Statements deleted.** Each review-only sentence the diff removes is now said of a zone (`architecture.md` on the subdomain direction, the kernel's parts, "Add a module" step 3, and `aws.md:302`). None is lost. No guard or test was deleted.

## Findings

- `docs/knowledge/architecture.md:92` (I1) — the row "rest of `kernel`" gives `kernel/data` a ✓ and leaves a part beside another to `import/no-cycle` or review — `kernel/config` importing `#kernel/data/data-entity-order` → zone 20 refuses it, while the row reads as allowed. `/data` sits beside `/config` at the bottom (`:144`), so "a part above `/config`" does not cover it. — shown: probe zz20a under `bun lint --all` — say `/config` takes no part, by the zone.
- `docs/knowledge/architecture.md:669` (I2) — "the root's `devDependencies`, which every workspace resolves and `import/no-extraneous-dependencies` refuses" — `import type { Mock } from 'vitest'` in `application/core/chat/services/` → passes `bun lint` and `make typecheck`; only the value import is refused. The guard's own row at `:644` says "a value import". — shown: both planted — write "refuses by a value import". L23.2's message states the same without the limit.
- `docs/knowledge/architecture.md:643` (I3) — the guard's row says the zones refuse "in `kernel/`, `packages/` and `apps/`, a part above or beside" — `packages/aws/queue` importing `#db/db-query` → passes. This contradicts row `:93`, which leaves it to review. — shown: planted — name the parts held.
- `docs/knowledge/architecture.md:93` (I4) — the packages' row names who refuses a package beside `db`, `aws` or `ui`, but not `testing` importing more than `schema` — `packages/testing` importing `#db/db-query` → passes, and the row sends the reader to no guard. — shown: planted — add `testing` to the review clause.
- commit e4ff4151b9 (I5) — its third Decision lists four groups and calls them "those twelve zones". They are ten: four api folders, four packages, `apps/queues`, and `/config`'s entry. The `.util` that never imports a model and the web's `packages/ui/config` are not named. — shown: `git show 7c936b4a2a:…/commits/L23.6.diff | grep '^+.*target ='` — correct it in the next text the trunk keeps.

Not judged: `make check` and the e2e run (forbidden here); the implementer's own list of 90 and 53 probes, which I did not have (I ran 82 from the Shape's table, one more for `workers/testing`, and none of the 53 allowed ones apart from the clean tree); the messages' probes of `svc/` and of a glob `except`; the lab.md notes, which the main session writes; the rule files as a Rules pass.

## report: rules

Rules pass (R), L23, 61cdf455e9..7c936b4a2a. Verdict: no strict rule break. The three CLAUDE.md edits, aws.md, tooling.md and the bunfig.toml comment are true at the head. Six small doc findings: five in the two guard tables of docs/knowledge/architecture.md, one in the README's figures.

Ran, in my own copies of 7c936b4a2a (a plain folder, and one under .claude/worktrees/w/):
- In the worktree-shaped copy, make lint, make doc-lint and make link-check exit 0. `bun lint --all` there: no problems in 385 files.
- In the plain copy I planted 21 probe files. make typecheck printed no "error TS" line over them, so each import resolves to a real file.

FINDINGS
- R1 `docs/knowledge/architecture.md:643` — bug (doc) — the zones' row in the guards table says more is caught than is. An agent who trusts it skips the review the zones do not replace. Four imports it lists as caught pass `bun lint`:
  - "a part above or beside" in packages/ and apps/: packages/aws/queue importing #db/db-query; apps/api/health importing #api/api.layer.
  - "a table's import but a table": a table importing packages/db or packages/config. That is also allowed (kernel/CLAUDE.md, "besides packages, a table imports only tables"), and the tree's tables import packages/db in 6 lines.
  - "anywhere, test support in production code": application/use-cases/ importing packages/testing. L23.4's message says so; the doc does not.
  shown: `bun lint` on the planted files, exit with no finding on these.
- R2 `docs/knowledge/architecture.md:92` — bug (doc) — the "rest of kernel" row gives ✓ for kernel/data, and that row includes /config. The zone at kernel/config refuses kernel/config importing #kernel/data/data-entity-order, and lines 146-148 of the same file say it does. The ✓ was there before; the zone makes it false. shown: `bun lint kernel/config/zzp1.ts`, 1 finding.
- R3 `docs/knowledge/architecture.md:93` — bug (doc) — the packages row names who refuses a package above schema or config, and one beside db, aws or ui, but no longer covers `testing`, which packages/CLAUDE.md puts over schema alone. The old text ("a package above it: cycle, else review") covered it. shown: packages/testing importing #db/db-query passes the lint.
- R4 `docs/knowledge/architecture.md:94` and `:98` — bug (doc) — the api and workers rows still say kernel/data in "`<app>.layer.ts` only", refused by the zone. apps/CLAUDE.md:9-10 now leaves an app's tests aside, the zone passes them, and apps/workers/__tests__/testing/workers.test-layer.ts:3 imports it. Other rows of the table do say "in its tests only". shown: apps/api/__tests__/health importing kernel/data passes the lint.
- R5 `docs/knowledge/architecture.md:89` — bug (doc) — the row of a module's index.ts leaves to review everything but the kernel and a package. An entry importing a file behind another module's entry is refused by a zone. shown: application/core/zz/index.ts importing #usage/infra/data/llm-usage.repository, 1 finding. Harmless direction: review checks what the lint already holds.
- R6 `README.md:213`, `.misc/readme/build.py:384`, `:640`, `:648-649`, `.misc/readme/principles.svg:3`, `:46` — doc — "a few guards" and "a new constraint is a rule a reviewer holds" were left by the range, with 32 zones in the build and a new module, app or kernel part partly held with no edit. The implementer listed README.md:213 and build.py for Later; the exact lines are these.

RULES READ (each whole) AND FINDINGS
- always/rules-for-rules.md: none. A CLAUDE.md names no rule by its file's path in the changed lines. The docs hold facts, not new requirements. The zones' messages repeat CLAUDE.md lines, which is the ordered step.
- always/always.md: none. The library claims I checked hold (below); the commit messages mark the absent upstream issue as unverified.
- workflow/commit-scope.md: none. workflow/commits.md: none (no body line over 74 characters; reading order and Refs present). workflow/pull-requests.md: inconclusive, no PR in the range. workflow/agents.md: inconclusive, no spawn report in the range.
- workflow/toolkit.md: none in the diff. Reminder: three CLAUDE.md files change, so `toolkit-replays-on-the-owners-word` asks the owner about the replays once it lands; the Shape already says so.
- rules-for-rules/layers-and-form.md, set-and-loading.md: none. Each changed CLAUDE.md line states a fact in its own folder's file.
- principles/comments.md: none. The WORKAROUND marker has the root CLAUDE.md's form, `WORKAROUND(no issue):`, says what it works around and when it can go.
- tests/checks.md: none. The messages report one probe per ban; I did not replant all 90.
- deploy/deploy.md: loads on apps/ and scripts/; nothing in the range is its Subject.
- CLAUDE.md files, read against the range: root, application, kernel, packages, apps, scripts: none. runtime/CLAUDE.md: first 40 lines read, none.

LIMITS OF A CLAUDE.md
Root 120 lines, apps 58, scripts 40: within 120. One line is over 100 wide, apps/CLAUDE.md:29 (103 characters); it is the same at 61cdf455e9, outside the range, and make doc-lint passes it.

SENTENCES CHECKED AND TRUE
- .claude/CLAUDE.md:49-50; apps/CLAUDE.md:9-11; scripts/CLAUDE.md:20 (a script importing kernel/llm passes the lint, so review does hold the rest).
- bunfig.toml comment: in the worktree copy, a glob in `from` with a folder or a glob `except` reports the tree's own imports of packages/ui; the pinned page says a glob `except` is matched against the absolute path.
- aws.md:301-303: runtime/common importing @app-template/workers/testing is refused by the zone.
- tooling.md:613 and :777. Also left by the range and still true: tooling.md:572-574 (about the web's zone), :688-692; roadmap.md:94; glossary.md:458-460; README.md:149 and :154.
- architecture.md:108-112, :144-149 (kernel/llm reaching #kernel/config/app-env passes, so review alone holds it), :202-204, :619-624, :666-670.
- Rows 85-88, 90, 91, 95-97, 99-103 of the dependency table: "Refused by" matches the zones as I read them; rows 86 (infra/settings importing kernel/llm), 90 and 97 (apps/queues importing kernel/llm) also by a probe that passed as the row says.
- .misc/readme/architecture.svg: running build.py in my copy changes no tracked file.

Not judged: the full set of 90 forbidden and 53 allowed probes (not replanted); make check, make test-unit and the e2e run (not run); L23's numbers of lint findings per commit; whether an upstream issue exists for the WORKAROUND; runtime/CLAUDE.md past line 40.

## report: hunt

# Hunt pass (H), L23, 61cdf455e9..7c936b4a2a

**Verdict.** I found no zone that refuses an allowed import, and no difference between the plain folder and `.claude/worktrees/`. Every gate I ran is green. What I found is six small gaps: four are forms a zone's message says are refused but that pass, and two are sentences of `architecture.md` that claim more than the zones hold. None is on the clean tree.

My copies are in `/private/tmp/claude-501/s/964436684703/scratchpad/l23-review/hunt/`: `plain/`, `dot/.claude/worktrees/hunt-copy/`, `base/` (61cdf455e9) and `plain-main/`. The scripts and plant lists sit beside them (`plant.py`, `allowed.txt`, `refused.txt`, `refused2.txt`, `real.txt`).

## 1. False refusals on the code as it will grow: none

I planted 376 allowed imports at once. `import/no-restricted-paths` reported 0 in both copies, and `make typecheck` had no TS2307 on them, so each one resolves to a real file. They cover:
- **A whole `application/core/order`:** domain, the four `infra/` folders, services, use cases, a controller, the entry, `__tests__/` with `.test-fake`, `.test-layer` and `.test-fixture`, and `__e2e__/`. Its domain takes `/domain` of chat, usage, user and identity. Its data layer takes `kernel/data`, `packages/db`, `schema` and `drizzle-orm`. Its service takes `kernel/llm/model`.
- **More of `application/`:** a `generic/audit`, and `application/use-cases/` with its `__tests__/` and `__e2e__/`.
- **A new app, `apps/admin`:** its layer, main, handler, tests and `__e2e__/`.
- **A new kernel part and a new package:** the package has a nested entry.
- **Tests and support of the existing parts:** the modules, the kernel, the packages, `api`, `queues`, `rest-api`, `workers`, `web`, `runtime` and `scripts`. `packages/testing` importing `schema` passes, and so does `apps/e2e`.

## 2. Misses

I tried 314 forbidden spellings and 239 were refused.

**Import forms, in `domain/` against `kernel/data`.** `import`, `import type`, `import()`, `export * as`, `export *`, `require()` and a side-effect import are all refused.

**Target paths.** Files directly in the target folder, files two levels down, and folders with a dot in the name (`run.limit/`, `chat.v2/`, `order.v2/`) are held.

**Forms that pass although a message says otherwise, and that the Shape's "Not held by a zone" does not list:**

| Form | Zone (`bunfig.toml` line) | Finding |
|---|---|---|
| a layer taking a type of a layer above through its own module's entry | 69-71 | H1 |
| `drizzle-orm` in a file directly in `infra/`, or in a module-root file other than `index.ts` | 76 | H2 |
| a new kernel part taken by a service | 74 | H3 |
| `kernel/data` in any other root `*.layer.ts` of an app | 91 | H4 |
| `bun:sqlite` or `bun` in `domain/` | 68 | H6 |

**Unlisted misses I noted without raising a finding:**
- `infra/data/` importing another module's entry passes. `application/CLAUDE.md:23-24` counts workspaces, and another module is the same workspace, so no line clearly refuses it.
- `#user/index` used from `identity` passes. It is an entry, spelled with the internal alias.
- A `*.table.ts` directly in `kernel/data/`, or two folders down, passes zone 23. drizzle-kit reads only `kernel/data/*/*.table.ts`, so neither would become a table.
- `apps/api/chat/` importing `@app-template/queues`, `/kernel/config`, `/kernel/llm` or `packages/aws/queue` passes. `architecture.md:96` allows these ("as `apps/api`"); only zone 28's message reads narrower.
- A re-export through an `index.ts` of the same module passes: a service importing `#chat/infra/settings/index`. The rule judges one edge at a time.
- A `.tsx` file at an app's root, and a folder whose name starts with a dot, pass. The tree has neither.

**Misses already listed** in the Shape or in a commit message, seen again:
- the rows of question 2, `application/use-cases/`, one `infra/` folder importing another, and a same-type module's files;
- a `node:` module, and `import('…')` inside a type;
- a package three folders deep, for zone 29;
- a unit test reaching a backend through unit support.

**`architecture.md` step 3 ("Add a module") works as written.** With the two zones it describes for `chat` and `order`, `#chat/services/…`, `#chat/domain/run/run.util` and `#order/services/…` were refused, and the 376 allowed imports still passed.

## 3. Both copies

- The results for the 314 forbidden plants are byte-identical in the two copies (`cmp`). The allowed list gives 0 in both.
- The clean tree gives "No problems in 385 files" in both.
- In the dotted copy, `bun lint --staged` and a lint by absolute path refuse too.
- The Shape left the main checkout holding a worktree inside it as unverified. I tried it: 385 files, no problems, and the inner tree is not linted.

## 4. Interplay

- An import two zones refuse prints both messages, one error each, in the zones' order. Seen in 15 cases. For example, `@app-template/packages/testing` in `domain/` gives "schema alone" and "no test support"; in `apps/web` it gives the web's message and "no test support".
- The web's zone still refuses `db`, `config` and `testing` beside the new ones.
- **Library folders.** `node_modules/.bun` holds `effect@4.2.1`, `type-fest@6.0.3`, `drizzle-orm@1.0.0-rc.6+d0584017c9c62692`, nine `@effect+<name>@…` (seven with a peer hash) and three `@effect-aws+…`.
  - The version and hash suffixes come after the `@`, so no glob misses them.
  - `effect@*` lets no `@effect+…` or `@effect-aws+…` in; both were refused in `domain/`.
  - `drizzle-orm/pg-core` is held like the root import.

## 5. The whole at 7c936b4a2a, plain copy

- `make lint`, `bun fmt --check` (421 files), `make typecheck`, `make doc-lint` and `make link-check` each exit 0.
- `make test-unit` exits 0: 95 files, 582 cases.
- `bun lint --all`, three runs by its own clock. The first run in each copy is cold.

| Copy | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| 7c936b4a2a, plain | 2.97 s | 1.66 s | 1.70 s |
| 7c936b4a2a, dotted | 3.39 s | 1.85 s | 1.74 s |
| 61cdf455e9 | 3.08 s | 1.89 s | 1.91 s |

The zones add no cost I could measure.

## Findings

Every probe named below passed all of `bun lint` and `make typecheck`, except H6's `bun:sqlite` line, which I checked for this rule and for TS2307 only.

- `bunfig.toml:69` (also 70, 71; `docs/knowledge/architecture.md:111`) — "never a layer above it/them" — `import type { UserChatController } from '@app-template/application/chat'` in `application/core/chat/services/` or `infra/adapters/` → passes; `import/no-cycle` ignores types — shown — say in `architecture.md` that review holds a type taken through the module's own entry.
- `bunfig.toml:76` — "only a module's infra/data/ imports drizzle-orm" — `import { eq } from 'drizzle-orm'` in `application/core/chat/infra/z6.ts` or `application/core/chat/z20.ts` → passes — shown — widen the target to `{*,infra/{*,!(data)/**},!(domain|infra|__*__)/**}`.
- `bunfig.toml:74` — "import of the kernel /data and /llm/model" — a service importing a new part `@app-template/kernel/mail` → passes — shown — make the kernel's `from` an allow-list.
- `bunfig.toml:91` — "of an app only its <app>.layer.ts imports kernel/data" — `apps/api/z8.layer.ts` importing `EntityOrder` → passes — shown — say `*.layer.ts` at the app's root in the message.
- `docs/knowledge/architecture.md:643` — false sentence — it says a part "above or beside" is caught in `kernel/`, `packages/` and `apps/`; `packages/db` importing `#aws/queue/queue-error` passes — shown — name the parts held.
- `docs/knowledge/architecture.md:667` — incomplete list — it names "a Node built-in"; `bun:sqlite` in `domain/` passes too — shown — write "a Node or Bun built-in".

Not judged: `make check`, the e2e run and CI on Linux (not run, by the limits); the rule's native source, which is not on this machine (its page was read); `.misc/readme/architecture.svg` against a rebuild by `build.py`; the commit messages' own probe counts (86, 90, 53), as I used plants of my own; the drawn diffs `L23.2.diff` to `L23.4.diff`, `biome.md` and `request.md` parts 476 to 485, which I took from the brief; the rule files under `.claude/rules/` beyond `test-support-stays-in-tests` and those loaded by themselves.
