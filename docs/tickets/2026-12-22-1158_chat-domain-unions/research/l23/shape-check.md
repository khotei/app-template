# L23, the check of its Shape

One read-only workflow over `c0aa794b74`: a `shaper` drafted the Shape (`opus high`) from the research of
part 476, a Rules reviewer (`opus medium`) and a Design reviewer (`opus high`) read it, each applying its
diff in a copy and planting imports, and the `shaper` revised it. Four agents, 921,653 tokens. Its answer:
22 findings from 2 of 2 checkers; the second draft: written; taken 22, declined 0; questions for the owner: 2. The second draft is the step's Shape in `lab.md`; its diff is
[zones-v2.diff](zones-v2.diff), one diff a commit under `commits/`.

## The findings

- R1 [rules] strict: application/CLAUDE.md:23 zone 12 — A module's root index.ts importing drizzle-orm passes, while the line and the zone's own message say only infra/data/ imports it. — shown — fix: Target "./application/*/*/{index.ts,{infra/!(data),services,use-cases,controllers}/**}"; run: the probe is refused and the clean tree is green.

- R2 [rules] strict: application/CLAUDE.md:23-24 zone 8 — infra/data/ importing @app-template/kernel/data/migrations passes, though the line admits only @app-template/kernel/data; the draft does not say so. — shown — fix: from = "./kernel/{!(data)/**,data/data-migrations.ts}" with no except; run: refuses migrations, /config and /llm, passes /data, tree green.

- R3 [rules] strict: one-change-per-commit docs/knowledge/architecture.md:146-149 and :201 — Two sentences the zones make false are left out of the diff: 'review alone refuses ... kernel/data's source importing any part' and 'the stable direction of an import, held by review'. — shown — fix: Edit :201 in L23.2 and :146-149 in L23.3; what stays with review at :146 is /llm reading behind /config's entry (unless question 2 is taken) and a new part beside another.

- R4 [rules] strict: one-change-per-commit docs/knowledge/aws.md:302 — 'while review refuses their /testing there' becomes false: zone 29 refuses @app-template/workers/testing in runtime/. The draft names no change of aws.md. — shown — fix: Name import/no-restricted-paths there, in L23.4.

- R5 [rules] strict: claim-only-what-was-seen, line-read-two-ways-has-an-example Decision 1, .claude/CLAUDE.md:49-50 — The new sentence 'a second module of a type leaves them unseen' says such a module is unguarded; the Shape itself shows its layers, libraries, kernel parts and type held with no line. Only a file behind the entry of another module of the same type is open. — shown — fix: For example: 'folders their paths name: a moved folder, or a module's file to another of its type, may pass.' — for the owner

- R6 [rules] strict: difference-ends-in-rule-or-code zone 26, apps/CLAUDE.md:9-10 — The line says only <app>.layer.ts imports kernel/data, with no exemption; apps/workers/__tests__/testing/workers.test-layer.ts:3 imports it, and the zone exempts tests and apps/e2e under Assumed, without a Decisions entry. — shown — fix: A Decisions entry with old and new text, adding 'its tests and the e2e app aside' to the line. — for the owner

- R7 [rules] strict: one-home-per-requirement zone 29, scripts/CLAUDE.md:20 — 'review alone holds the rest' is false once zone 29 refuses packages/testing in a script; the draft mentions the line only under Later, for another zone. — shown — fix: A Decisions entry: 'review holds the rest but test support'. — for the owner

- R8 [rules] strict: one-change-per-commit Commits L23.2, L23.5, L23.6 — L23.2 adds zones 1 to 19 and leaves .claude/CLAUDE.md:49 speaking of one zone until L23.5, and L23.6 edits the same line again; L23.2 is not whole with its docs. — claimed — fix: Ask Decision 1 before the build and put its line in L23.2.

- R9 [rules] strict: claim-only-what-was-seen Question 1 and Decision 1 — Dropping 'a moved folder or' because the test says it would make the line false: with application/generic/identity/services renamed the test stays green. — shown — fix: Keep the words about a moved folder whichever answer question 1 gets. — for the owner

- R10 [rules] strict: apps/CLAUDE.md:36-38 zone 28 — apps/api/chat/ importing @app-template/application/chat/queues passes, though the line admits only the module's entry and /domain; the Shape's 'Not held by a zone' omits it. — shown — fix: Add "./application/*/chat/infra/**" to from (not run), or add the row to the table.

- R11 [rules] strict: application/CLAUDE.md:19-20 zone 5 — One infra/ folder importing another (infra/data/ importing infra/adapters/) passes, though the line and the message say infra/ imports its domain/; the gap is not stated. — shown — fix: Add a row to 'Not held by a zone', or put a zone for it in question 2.

- R12 [rules] form: comment-says-why the comment above the zones in bunfig.toml — The comment explains a form chosen around a limit of the linter (a glob except does not cross dotted folders) without the project's workaround marker, so a search at the next Bun bump misses it. — claimed — fix: Open that sentence with WORKAROUND(no issue):

- D1 [design] bug: false red zone 29, bunfig.toml:65 — The target application/*/* reads application/use-cases/__tests__ and __e2e__ as <type>/<module>, so the tests of a use case over modules (application/CLAUDE.md:43-44) are refused test support as production code. — shown — fix: Write application/{core,supporting,generic}/* in the target in place of application/*/*. Run in the variant config: silent on these tests, all probes still refused.

- D2 [design] bug: false red zone 26, bunfig.toml:62 (and question 2's apps/queues zone) — An app's integration test apps/<app>/__e2e__/**.e2e.ts importing @app-template/kernel/data or its /testing/e2e is refused, though the project's test levels put a part's integration tests in __e2e__ and zone 29 already treats that folder as tests. No app has one yet. — shown — fix: Exclude !(__tests__|__e2e__) in zone 26 (run, silent) and in the apps/queues zone of question 2.

- D3 [design] rule check-change-seen-failing (strict); design, Strong zones 20, 21, 24, 25, bunfig.toml:56-57 and :60-61 — Zones that say 'imports no part' or 'schema alone' are deny-lists where an allow-list can hold them: a new kernel part is importable from kernel/config and kernel/data, and a new package from schema and config, with the lint green. — shown — fix: from = the parent folder with a path except (./kernel except ./config; ./kernel except ./data and ./config, the queue in a zone of its own; ./packages except ./schema and ./testing; ./packages except ./config, ./schema and ./testing). One line more; 0 findings on the tree and all 72 probes refused, under .claude/worktrees too. Give question 2's db, aws, ui and testing zones the same form.

- D4 [design] bug: false green zone 12, bunfig.toml:48 — drizzle-orm imported in a module's root index.ts passes, though the zone's message and application/CLAUDE.md:23 say only infra/data/ imports it. — shown — fix: Target ./application/*/*/{index.ts,infra/!(data)/**,!(domain|infra|__tests__|__e2e__)/**} (run).

- D5 [design] intent: stale docs docs/knowledge/architecture.md:145-148 and :201 — Two paragraphs the diff leaves become false: 'review alone refuses' kernel/data importing a part or a part importing one beside it, and the direction between subdomain types 'held by review', which zones 14, 15 and 20 to 22 now refuse. — shown — fix: Name import/no-restricted-paths in both paragraphs, in the commit that adds the zones concerned.

- D6 [design] design, Worth exploring zones 5, 6, 7, bunfig.toml:41-43 — The layer zones list the layers above, so a new or renamed module folder (jobs/) is importable from infra/ and services/ unseen. — shown — fix: from = ./application/*/*/!(domain|infra|__*__)/** and likewise for services/ and use-cases/. Same number of lines; run with 0 findings, and jobs/ refused.

- D7 [design] design, Worth exploring: a stated boundary not held beside the web's zone, bunfig.toml:36 — apps/CLAUDE.md:45-46 admits packages/ui/config in vite.config.ts alone; no zone holds it and the Shape does not list it, while architecture.md calls it a way server code reaches the browser that no guard sees. — shown — fix: Add to question 2: target ./apps/web/{!(vite.config).ts,!(__tests__)/**}, from ./packages/ui/config; 0 findings and one probe refused. Update that paragraph of architecture.md with it. — for the owner

- D8 [design] design, Worth exploring question 1, scripts/__tests__/lint-zones.test.ts — The proposed test filters out node_modules paths, so the three library zones, whose silent failure the Shape names as their cost, are never compared; it also reads TOML by a regex. — shown — fix: Decode Bun.TOML.parse by a Schema and scan each path with Bun.Glob, dot: true. Run: green when clean, red on kernel/llm renamed and on a dead drizzle-orm pattern; about 1 s against 0.1 s, so scan only node_modules/.bun for the library paths (that part not run).

- D9 [design] intent: incomplete statement docs/knowledge/architecture.md:642 and :661-666 — The list of import forms no zone sees omits import X = require('…'), import type X = require('…') and import(`…`) with a template literal; bun lint and make typecheck both pass all three. — shown — fix: Name the three forms in the paragraph; a selector that refuses them belongs to group 5.

- D10 [design] intent: incomplete list zones-shape.md, Not held by a zone and How the zones stay true — The lists omit application/use-cases/ (no zone holds any import of it), the web's /config outside vite.config.ts, and the chat's /queues entry in apps/api/chat/, so question 2 is asked on a partial list. — shown — fix: Add the three rows, and say that the change creating application/use-cases/ adds its zones, as a zone for a folder that does not exist is dead.

## Taken

- R1: seen passing in the first draft; zone 12 now takes a module's root index.ts, and the probe is refused.

- R2: seen passing; zone 8's `from` now names every kernel part but data, plus data-migrations.ts. `/data/migrations` is refused, `/data` passes, the tree is green.

- R3: architecture.md:201 is edited in L23.2 and :146-149 in L23.3. What stays with review there is `/llm` behind `/config`'s entry (unless question 2 is taken) and a new part beside another.

- R4: aws.md:302 is edited in L23.4; `@app-template/workers/testing` in runtime/ was seen refused by zone 29.

- R5: Decision 1's line now says exactly what may pass: a moved folder, or a file behind a same-type module's entry.

- R6: a Decisions entry (2) with the old and new text of apps/CLAUDE.md:9-11, in L23.3.

- R7: a Decisions entry (3) with the old and new text of scripts/CLAUDE.md:20, in L23.4.

- R8: each CLAUDE.md line moved into the commit whose zones make it false; the separate docs commit is gone, and the decisions are asked before the build.

- R9: the words on a moved folder stay whichever answer question 1 gets; `services/` renamed in identity alone was seen to leave the test green.

- R10: seen passing; zone 28 now refuses everything of the chat module but its entry and /domain. The same form is used for identity/ and usage/ in question 2.

- R11: taken as a row under 'Not held by a zone' and a Later line, not as a zone. Seen passing, but application/CLAUDE.md:19-20 speaks of infra/ as one folder and does not say whether one of its folders may import another, so there is no line to restate.

- R12: the comment's second sentence opens with `WORKAROUND(no issue):` and says when it can go.

- D1: false red reproduced; zone 29's target now names core, supporting and generic, and tests under application/use-cases/ pass.

- D2: false red reproduced; `__e2e__` is left out in zone 26 and in question 2's apps/queues zone. I did the same in zone 27, where the same false red showed.

- D3: zones 20, 21, 24 and 25 are allow-lists by a path `except`, the queue in a zone of its own (21b). A new kernel part and a new package were seen refused, in a worktree path too. Question 2's four package zones take the same form.

- D4: the same fault as R1, fixed in zone 12; a new module folder importing drizzle-orm is refused too.

- D5: the same two paragraphs as R3, each edited in the commit that adds its zones.

- D6: zones 5, 6 and 7 now refuse every module folder but the ones the line admits; a planted `jobs/` was seen refused by all three.

- D7: added to question 2 as a twelfth zone, seen refusing a page file and passing vite.config.ts and tests; that paragraph of architecture.md changes with it, in L23.6.

- D8: the test decodes `Bun.TOML.parse` by a Schema and compares the library folders too, listing only node_modules/.bun. Seen green when clean, red on seven breaks, 0.13 s. `dot: true` was not needed, as the test lists the source folders and node_modules/.bun by name.

- D9: all three forms were seen passing both the lint and the type check; they are named in architecture.md and in the Shape.

- D10: the three rows are added, and the Shape says that the change creating application/use-cases/ adds its zones. The chat's /queues is now held by zone 28, so question 2 is asked on the full list.

## Unverified

- - `make check` whole and the e2e run; CI's Linux runner; the main checkout, which holds the worktrees inside it.
  - Why `**` passes no dotted folder in an `except`: seen by runs, written nowhere on this machine. That no upstream issue exists, as the marker `no issue` says, was not checked, as no outside site was asked. A Bun upgrade may change this or the pattern forms; no test would tell, only the probes run again.
  - That question 1's test matches as the linter does: it uses `Bun.Glob`; both agreed on today's zones and on the breaks tried.
  - Zone 29 reads a package two folders deep (`aws/queue`), as deep as `packages/CLAUDE.md` lets an entry sit; a third level would pass.
  - Carried from the first draft, not run again: the lint from a subfolder and by `--staged`, `vi.mock` unseen by the rule, the two TS2307 rows, a mixed `from` list, the scripts zone under Later.
  - The lint's memory with the zones was not measured. Its time was: 1.36, 1.30, 1.32 s before; 1.29, 1.30, 1.30 s after; 1.31, 1.29, 1.34 s with question 2.
  - One slip against the limits: a command of mine wrote a gate's output to `/tmp/null_unused`, outside the zones folder, and removed it in the same command. No other file was written outside it, and the L22 worktree's `git status` is clean.
  - My copies are left in `/private/tmp/claude-501/s/964436684703/scratchpad/zones/shaper2/`.

- rules not judged: Zones 2, 3, 5, 6, 7, 9, 11, 14, 15, 18, 19, 20, 24, 25 and 27 by a refusal probe (read only; zone 5 has a pass probe); zones-optional-extra.diff by any probe; each commit green alone (only the whole diff was run); make typecheck, make link-check and make test-unit whole, not run; make doc-lint ran and printed nothing, its exit code not read; the SVG against a rebuild by build.py; the native source of import/no-restricted-paths, which is not on this machine.

- design not judged: The wording of the messages and the text of .claude/CLAUDE.md beyond Decision 1; .misc/readme/ beyond running its build script, which left the same diff; the native rule's source, which is not on this machine (only its page was read); whether ** skips dotted folders by design; question 2's zones beyond 16 imports and the clean tree; one of the Shape's 73 probes, which my parser missed; CI on Linux; the main checkout; make check and the e2e run.
