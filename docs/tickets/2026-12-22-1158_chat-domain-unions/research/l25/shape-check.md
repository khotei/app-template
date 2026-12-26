# L25, the check of its Shape

One read-only workflow over `c0aa794b74` drew the Shapes of L25 and L26 together: for each a `shaper`
(`opus high`) drafted it from the research of part 476, a Rules reviewer (`opus medium`) and a Design
reviewer (`opus high`) read it, each applying its diff in a copy and planting breaks, and the `shaper`
revised it. Eight agents for the two steps, 1,939,989 tokens; the machine slept from about 00:37 to
07:57 of 2026-12-26 while it ran. Its answer for this step:
L25 diagnostics: 15 findings from 2 of 2 checkers; second draft written as diagnostics-shape-v2.md; taken 15, declined 3; questions for the owner: 2. The second draft is the step's Shape in
`lab.md`; its diff is `diagnostics-v2.diff`, one diff a commit under `commits/`.

## The findings

- R1 [rules] library-facts-from-the-pinned-version; .claude/CLAUDE.md:86-87 (strict) Eight on the ambient; Assumed: apps/e2e counts as source; docs/knowledge/tooling.md:663, docs/knowledge/architecture.md:646, tsconfig.base.json:41 — The three texts say tests are exempt from the ambient ban but for application/ and the two contracts. Date.now() planted in apps/e2e/api/zq.e2e.ts is refused with TS377066, although .claude/CLAUDE.md calls apps/e2e the system test level and the order says every folder but tests. — shown — fix: Add apps/e2e/**/*.ts to the include of the tests' override, or keep it held and name apps/e2e in the three texts and in Decision 11.

- R2 [rules] library-facts-from-the-pinned-version (strict) preferEffectRecord; docs/knowledge/tooling.md:645-649 — The bullet says each message names the call to write, Struct.keys for Object.keys. The gate prints 'Consider effect/Record.keys instead of native Object.keys', while the clause it holds asks for Struct.keys, the only form in the tree. An agent that follows the message writes what the rule's text does not ask for. — shown — fix: Say in the bullet and in Decision 5 that the message names Record.keys and that effect-module-for-the-shape asks for Struct.keys.

- R3 [rules] one-home-per-requirement (strict) strictEffectProvide, onExitFailureToOnError, catchRefailToTapError; Decisions, 'Where a ban is wider than its clause' — Three bans are wider than the clause cited and the list omits them. strictEffectProvide refuses Layer.effect(this, this.make.pipe(Effect.provide(Store.layer))), a closed construction that meets unit-closes-over-its-own-dependencies. onExitFailureToOnError refuses a failure-only onExit in a flow with no write. catchRefailToTapError refuses a catch that logs nothing. — shown — fix: Add three Decisions lines. Cite layers-are-statics-of-their-service (layer closed by Layer.provide) for the first and the opening of effect-module-for-the-shape for the other two, and correct the links in tooling.md.

- R4 [rules] claim-only-what-was-seen (strict) Decisions, 'Where a ban is narrower'; docs/knowledge/tooling.md:657-658 — Two forms of the held clauses pass and are not named: Effect.catchTag that logs and fails again with the same error passes catchRefailToTapError, and Effect.onExit over Exit.match that acts on failure alone passes onExitFailureToOnError. — shown — fix: Add both forms to the list and to tooling.md, or open the list with 'among others'.

- R5 [rules] claim-only-what-was-seen (strict) The bans' tables and Decision 1, clause citations — The Shape cites .claude/CLAUDE.md:58 for 'The library for a capability' and :62 for 'an error a tagged error'. At c0aa794b74 they are at :77 and :82; :58 is the list of file suffixes. — shown — fix: Correct both line numbers before the commit messages copy them.

- R6 [rules] library-facts-from-the-pinned-version (strict) newPromise; docs/knowledge/tooling.md:618 — The message of newPromise recommends Effect.async, which effect@4.2.1 does not have: writing it gives TS2551 and TS377052 'Renamed to callback'. Neither the Shape nor tooling.md says so. — shown — fix: Add to the tooling.md bullet that at this pin the call is Effect.callback.

- R7 [rules] effect-module-for-the-shape: never JSON.stringify for a log's text (strict) globalJson and globalJsonInEffect; Decision 10 — All of kernel/ is left out for one line, so a log's text built by JSON.stringify anywhere in the kernel passes. With kernel/ in the include the only refusal is kernel/llm/llm.client.ts:91, and one @effect-diagnostics-next-line globalJson:off directive above it makes the typecheck exit 0 with no change of behaviour. The draft does not offer this option. — shown — fix: Put both options to the owner: kernel/ held with one directive and its reason (the first such comment in the tree, which group 5 may restrict), or kernel/ left out as drawn. — for the owner

- R8 [rules] toolkit-replays-on-the-owners-word (strict) Decision 1; commit L25.4 — L25.4 edits application/CLAUDE.md, and the Shape plans no question to the owner on whether to run the replays once the change lands, nor names their cost. — claimed — fix: Add one line under Commits: after L25.4 lands, ask the owner about the replays, with their cost.

- D1 [design] intent Decision 8, question 2, commit L25.7 — errorPayloadShadowsName is held back for a question, but the owner already took group 4, which reads 'Groups 1a and 1b (20 names)', and it is one of the 20. No run shows it forces a change: 0 findings on the tree, and it refused planted Data.TaggedError, Schema.TaggedError and Data.Error classes with a field called name (TS377145 three times). — shown — fix: Add it to the base map in L25.3 and drop question 2 and commit L25.7.

- D2 [design] design, Strong tsconfig.base.json, the two ring overrides; Decisions 9 and 10 — The ring is a list of what is held, so JSON.stringify for a log's text (a strict clause in every folder) passes in apps/api, apps/workers, packages/, runtime/, scripts/ and kernel/, and a layer provided per request passes in apps/api/chat. Decision 10 also drops all of kernel/ for one line, kernel/llm/llm.client.ts:91, against the owner's 'in the same ring'. The inverse (the three names in the base map, off for tests, apps/e2e, *.main.ts, packages, runtime and scripts for strictEffectProvide, and for the two files that use raw JSON) gave exit 0 on the clean tree, refused the planted breaks in those folders, and let a main piped through provide, scoped and runMain pass. — shown — fix: Write the three names in the base map with overrides that switch them off by name; a new contract then joins one list instead of three. If the owner keeps his ring as he named it, still put kernel/ in the globalJson list and let off kernel/llm/llm.client.ts alone. — for the owner

- D3 [design] false red tsconfig.base.json, the tests' override of the eight ambient names; the Assumed line on apps/e2e — new Date('2026-10-18T00:00:00.123Z') in apps/e2e/api/zz.e2e.ts is refused (TS377068), while the same line in kernel/data/__e2e__/ passes. The owner said 'every folder but tests', and .claude/CLAUDE.md lists 'system, apps/e2e' among the test levels. — shown — fix: Add apps/e2e/**/*.ts to the include of that override. The neighbour override for anyUnknownInErrorContext leaves apps/e2e out, so name the difference in the commit.

- D4 [design] false green, undocumented docs/knowledge/tooling.md, the new bullets on what passes — The lists of what review still holds leave out the likeliest forms, each seen to pass: a loop that binds the yielded value before it pushes, Bun.randomUUIDv7(), a destructured randomUUID, { ...process.env }, new AbortController() in Effect.callback and Effect.sync, const { parse } = JSON, a JSON or provide helper in packages/, and Effect.provide(layer) held in a constant. — shown — fix: Add these forms to the bullets, or say that the lists are examples and not whole.

- D5 [design] duplicate For Later, the overlap with group 5 — Only no-restricted-properties is named as a repeat. The research's group 5 selectors for Effect.Do, Effect.all over a mapped list, extends Error and JSON.stringify in a log also repeat names this step turns on (read in report-bun-lint.md, group 2). — claimed — fix: Name all of them in the For Later item, so the group 5 step does not add a second ban for one line.

- D6 [design] missed built-in For Later, 'Bun.env and const { X } = process.env pass every gate' — bun/no-env-at-module-scope refuses Bun.env['B'] read at a module's top level and finds 0 places on the tree. Its help also names import.meta.env and the env of node:process. It stands in the research's group 3, and a search of L24's second draft found no mention of it. — shown — fix: Name the rule in that For Later item as what closes the gap at module scope.

- D7 [design] ban that earns little The bans table: effectDoNotation, abortControllerInEffect, allOfMapToForEach — A one-line search of the branch's .ts history finds Effect.Do and new AbortController in no commit. abortControllerInEffect misses Effect.callback and Effect.sync, where such a controller would be built. allOfMapToForEach sees only the native .map, which the rules bar anyway; Effect.all(ids.map( appears in 2 commits, Effect.all(Arr.map( in none. — shown — fix: Keep them, as the owner picked them, and say in the commit what each misses; or drop effectDoNotation and abortControllerInEffect on his word. — for the owner

## Taken

- R1: rerun, confirmed (Date.now() in apps/e2e/api was TS377066). apps/e2e/**/*.ts joined the include of the tests' entry; tooling.md, architecture.md and the map's comment say so (Decision 13).
- R2: confirmed. tooling.md and Decision 5 say the message names Record.keys while the rule and the tree write Struct.keys.
- R3: all three refusals reproduced. Decisions 8 and 9 added with the clauses the reviewer named; tooling.md links layers-are-statics-of-their-service and says the two forms hold in any flow.
- R4: both forms seen to pass; added to the list and to tooling.md, which now says 'among others'.
- R5: confirmed at c0aa794b74 (lines 77 and 82); all citations corrected.
- R6: confirmed (Effect.async is TS2551, TS377052 says it was renamed to callback). In the table and in tooling.md.
- R7: confirmed. kernel/ now stands in the globalJson scope, and the one line opts out by a comment with its reason; typecheck exits 0 and the unit case that compares the counted bytes with the sent ones is green. Leaving kernel/ out is option (c) of question 2.
- R8: a paragraph under Commits: after L25.4 the session asks about the replays, with their cost and a recommendation of no.
- D1: errorPayloadShadowsName is in the base map in L25.3; the old question 2 and the old L25.7 are gone. Seen refusing all three kinds of error class; Decision 10 says it holds no clause.
- D2: confirmed by the 25-folder matrix. The inverse goes past the ring the owner ordered, so it is built and seen green as an optional commit, L25.7, and put as question 2 with yes as the pick. Its fallback (kernel/ held, one line let off) is in the main diff, and the three names now share one list.
- D3: the same change as R1; the difference from the anyUnknownInErrorContext entry is named in Decision 13 and in L25.4's message.
- D4: each form seen to pass and added to the bullets, which now read as examples ('among others').
- D5: For Later names all five repeats of group 5.
- D6: rule run in the copy: it refuses Bun.env, a destructured or spread process.env and node:process env at a module's top level, 0 places on the tree. Named in that For Later item.
- D7: history searched again (Effect.Do 0 commits, AbortController 0, Effect.all(ids.map( 2, Effect.all(Arr.map( 0). Both names kept, as the owner picked them; Decision 11 and the commit messages say what they miss.

## Declined, whole or in part

- No finding was declined whole.
- D2, in part: the inverse is not made the default diff, because the order names the ring; it waits on question 2.
- D7, in part: effectDoNotation and abortControllerInEffect are not dropped and no question is spent on them: the owner picked the group with them in it, and they cost 0 findings.

## Unverified and not judged

- - `make check` whole, the e2e run and a deploy were not run. The one code change is a comment.
- That CI's runner prints the same: the errors were read on this machine alone.
- Each probe was seen in one folder, but for the nine breaks of the 25-folder matrix.
- That `unknown` errors still pass in tests, and that two dependent `catchTag` pass `multipleCatchTag`, were seen on the first draft, not repeated.
- What the replays cost is the rule's own words, not measured.
- That a misspelt name fails is the research's run, not repeated here.
- Wall-clock times are noise at the load of 21 to 27: 4.4 to 10.3 s for all three configs. CPU time is level: 17.1 to 17.8 s before, 17.1 to 17.2 s after, 17.2 to 18.1 s with L25.7.
- Slip: a mistyped command left one empty file I created, `/var/folders/n9/dm75mwxs46n1rslzxnvp2lj00000gn/T/x`, outside my directory. I left it, since the brief bars removing anything there. The L22-gates worktree is unchanged, still at c0aa794b74 with a clean status.
- My copy is `/private/tmp/claude-501/s/964436684703/scratchpad/diagnostics/shaper-v2/tree`.
- rules not judged: The planted break of errorPayloadShadowsName (its config line is not in the diff; only its count, 0, was run); the typecheck times and the two logs of question 2 (not rerun); bun lint and the unit tests per commit (run on the whole diff only); make check, the e2e run and CI (barred here); the commit messages, not written yet; the rails of the lab skill (searched for a few words, not read whole).
- design not judged: The wording of docs/knowledge/tooling.md and architecture.md beyond what finding D4 names; application/CLAUDE.md beyond the deletion, which question 1 puts to the owner. Not run: make link-check, the refusal of Effect.scoped before runMain under the draft's own config (the shaper's run), and the claim that a provided layer is built again at each run.
