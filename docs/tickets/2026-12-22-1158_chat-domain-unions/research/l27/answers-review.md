# Review of the four answers of part 485 (L27.6, L24.13, L22.11, L22.12)

9 findings from 2 of 2 passes; second reader: 5 confirmed (0 for the owner), 4 refuted, 0 unsettled

## refutedOrCorrected

- T1 [rules-text] strict line-read-two-ways-has-an-example .claude/rules/principles/simplicity.md:56 — The two halves of the third point overlap and leave a gap. `scripts/**/*.ts` is code and also "a script". `runtime/` holds both deployed Lambda files and `AppProcess.buildCommand`, which serves only a tree's local run. `apps/rest-api/openapi.json` is not code that runs and is in neither half, or is "a doc" (docs/knowledge/glossary.md:375 calls it "the OpenAPI document"). Input: an agent reads runtime/common/app-process.ts:9-10 ("The app's `dev` script holds the same words"). Wrong outcome: taking `runtime/` for the product's code, it writes back the comparing test L27 removed on the owner's word. Input: an agent reads the snapshot as a doc. Wrong outcome: the point no longer asks for the openapi test the lab keeps, and only `removed-case-leaves-its-claim-proven` stands before its removal. — claimed — second reader: refuted: Neither input reads two ways at the real places. (1) runtime/common/app-process.ts:9-10 names the other holder of the words: the app's `dev` script in package.json. That is literally "a script", which the second half exempts, and AppProcess.buildCommand only starts a developer's processes. `scripts/**/*.ts` is not "code the product runs" in the ordinary sense, and is "a script". (2) apps/rest-api/openapi.json is not "such a copy", meaning one kept by hand because a reader cannot reach the source. It is derived from the one definition: openapi.test.ts writes it from `Api` through toMatchFileSnapshot (`make api-snapshot`, Makefile:93-94), and glossary.md:374-376 says "the OpenAPI document its test writes from it". The new point neither asks for that test nor drops it, and removed-case-leaves-its-claim-proven (strict) guards its removal. What remains is a theoretical gap: a copy in deploy-time stack code is not clearly in either half. My search of runtime, scripts, kernel, packages and apps for wording that marks a copy ("holds the same", "in step", "copy of") found no such place besides AppProcess, but it was a word search, not a full read. — fix: None needed. Optional, only if the owner is editing the line anyway: "a copy in a tool's configuration, a script, a Makefile or a doc" -> "any other copy (in a tool's configuration, a script, a Makefile or a doc)", which closes the theoretical gap without new terms. (small)

- T2 [rules-text] strict line-read-two-ways-has-an-example .claude/rules/principles/simplicity.md:58 — "needs no such test" can be read as "not owed" or as "not written". Input: an agent adds a key to the Makefile and, being careful, adds a test that compares it with the code. Outcome: the text allows it, though the owner's words were "We should test application code and not "miscs" like". The storage-constraint point beside it uses the closed form, "no test compares it with the model's rule". — claimed — second reader: refuted: "Needs no such test" has one plain reading: the rule does not ask for the test. The next point of the same rule uses the same form ("needs no comparing test", simplicity.md:61-62). The brief says the diff the owner answered "ok" to already read "needs none", so the strength of the wording is his. An unasked test of this kind is not left open either: test-checks-a-requirement (strict) refuses a case that "restates the code (a wiring, a constant ...)". The storage-constraint point uses the closed form because it states a different thing: that is no copy at all. — fix: None. If the owner wants a ban in this rule too, "needs no such test" -> "takes no such test". (small)

- C3 [the-other-three] form subject-line commit 3137fc4d7f, subject — "Raise checkout in Claude's two" stops before its noun, so `git log --oneline` does not say what was changed. — n/a — second reader: refuted: The subject does read cut short, but it breaks no clause of `subject-line`. It is imperative, capitalised, has no trailing period and is 30 characters, within the 50. The finding rests on the rule's Purpose, which adds no obligation (`rule-is-one-trait`). The message's first line names both workflow files, and the diff is two lines. — fix: None required. If the commit is ever rewritten for another reason, "Raise checkout in Claude's two workflows" reads better. (small)

- C4 [the-other-three] message claim-only-what-was-seen commit 0df8411c9a, message, second Decision paragraph — The message places research/l27/build-review.md "on L23's branch", but the file is in the commit's own tree: `git ls-tree -r 22a59b82c5` lists it, and bec1ce47de, which last touched it, is an ancestor. The pointer sends a reader to a branch he does not need. — shown — second reader: refuted: The statement is true. research/l27/build-review.md exists on chore/chat-domain-unions-L23 (f061816ddc) with the same blob, 25e29befb3, as at 22a59b82c5 and at the base 286bfb19b3. A reader who follows the pointer finds the exact text, and one who opens the path in the commit's own tree finds it too. "On L23's branch" is needless, not false, so claim-only-what-was-seen is not broken. — fix: None. The words can simply be left out where the PR's description repeats the sentence. (small)

## questionsForTheOwner

## unverified

- rules-text not judged: Commits 2 to 4 of the range (bunfig.toml and docs/knowledge/tooling.md, the two workflows, .env.example), which belong to other passes; the owner's words of part 485, taken from the brief as the tree at 22a59b82c5 does not hold them; the message's gate figures other than make doc-lint and make link-check, not rerun.

- the-other-three not judged: .claude/rules/principles/simplicity.md: the wording of commit 1's new rule text, outside this pass's part (only its message, scope and gates were judged). The two Claude workflows running on GitHub: no run allowed. make check's e2e, migration-check and api-client-check: not run by me.

## confirmed

- T3 [rules-text] message claim-only-what-was-seen commit 0df8411c9a, message, second Decision paragraph — The message says a misspelled guard of `make setup` "writes over a main tree's own `STAGE` and `PORT_BASE`". The recipe appends (`>> .env`, Makefile:44 and :47 at 22a59b82c5), and the cited review says the same: the lines were "appended" and the later value is the one read. The owner's own lines stay in the file. A reader would take the cost for a loss of his settings. — shown — second reader: confirmed: The message of 0df8411c9a says a misspelled guard "writes over a main tree's own `STAGE` and `PORT_BASE`". The setup recipe only appends (`>> .env`, both echo lines at 22a59b82c5). The comment above it says the dotenv reader keeps a key's last line, and research/l27/build-review.md (H1) says "appended" and "overrides". So the owner's lines stay in the file and are overridden. The effect on a run is as the message implies; the stated loss of his lines is false. One precision: each guard is separate, so one misspelled guard appends its own key only. — fix: Leave the commit. In the PR's description: "Correction to L27.6: a misspelled guard of `make setup` appends a second `STAGE` or `PORT_BASE` to a main tree's `.env`, which overrides the tree's own; the tree's own line stays in the file." (small)

- T4 [rules-text] message claim-only-what-was-seen commit 0df8411c9a, message, second paragraph and first Decision — The message says the owner gave ""ok" (part 485) to this line, put to him as a diff". By the brief, the diff he saw placed the "unless" clause after "needs none", and the Purpose's clause was added by the session afterwards. The message says neither, so a reader of `git log` takes both texts as approved word for word. — claimed — second reader: confirmed: Confirmed for the wording only, and it rests on the brief: part 485 is not in the tree, so I could not read the diff the owner saw. The message says "ok" was given "to this line, put to him as a diff", while the brief says the `unless` clause stood after "needs none" there and the sentence was rewritten afterwards. The half about the Purpose is refuted: the message gives that change its own `Decision:` paragraph ("the Purpose's last clause changes with the point") and does not attribute it to the owner's ok. Same defect as C2. — fix: One sentence in the PR's description, for T4 and C2 together: "The owner's ok (part 485) was to the meaning of the third point; the session then moved the `unless` clause before the exemption so that it reads one way, and changed the Purpose's last clause to match. Both were told to him." (small)

- T5 [rules-text] doc difference-ends-in-rule-or-code docs/knowledge/roadmap.md:1108 — The open item "`.env.example` copies key names in another language and no test compares them; … so a comparison waits for every setting to be declared — open" still holds the missing test as work to do. The owner declined that test in part 483, and the rule no longer asks for it. The next agent that takes up the open list would write it. The message's search of docs/knowledge/ used three phrases ("compared with", "comparing test", "compares it") that do not match "no test compares them". — shown — second reader: confirmed: docs/knowledge/roadmap.md:1108-1110 still lists, as open work, that no test compares `.env.example` and that "a comparison waits for every setting to be declared". The lab's own record at lab.md:14671 says "`.env.example` gets no test" (part 483), and the changed rule no longer asks for one. The root CLAUDE.md names the roadmap as the open work, so an agent taking it up would build what the owner declined. The difference has been ended, but its open item was not closed. The message's three search phrases do not match "no test compares them". — fix: Delete the item, all three lines of docs/knowledge/roadmap.md:1108-1110, in the lab's next records commit. Its second half (settings no declaration holds) is given only as the reason the comparison waits, so it goes too. (small)

- C1 [the-other-three] message claim-only-what-was-seen commit 7952205630, message, Decision paragraph; docs/knowledge/tooling.md:40 — The message says an OR that would replace a stored 0 or an empty text is still refused. A union that holds a boolean beside another primitive escapes: `(o: { u?: boolean | number }) => o.u || 3` and `(o: { w?: boolean | string }, x: string) => o.w || x` pass with the option and are refused without it, so a stored 0 or '' is replaced and the lint says nothing. tooling.md does not mention the case, and the owner was told only of `o.on || true`. — shown — second reader: confirmed: Rerun in my copy with `bun lint` on a scratch file. With the option on, `(o: { readonly u?: boolean | number }) => o.u || 3` and `(o: { readonly w?: boolean | string }, x: string) => o.w || x` pass, while a plain `number` and a plain `string` are refused. With `boolean = false` all are refused. So the message's "an OR that would replace a stored 0 or an empty text is still refused" is false for a union that holds a boolean. tooling.md:40-42 is true but leaves the case out. My grep of `||` in the product's TypeScript showed no such OR today, so the cost is latent. — fix: PR description: "Correction to L24.13: an OR on a type that holds a boolean beside a number or a text (`boolean | number`) passes too, so there a stored 0 or '' is replaced and the lint is silent." In docs/knowledge/tooling.md:42, `So `o.on || true`, always true, passes too.` -> `So `o.on || true`, always true, passes too, and so does an OR on a `boolean | number`, which replaces a 0.` Tell the owner this second cost; the option itself is decided. (small)

- C2 [the-other-three] message claim-only-what-was-seen commit 0df8411c9a, message, 'The owner's words' paragraph — The message says the owner's "ok" was "to this line, put to him as a diff". By the brief, the diff he saw had other wording (the "unless" clause fell after "needs none") and did not hold the Purpose's clause. A reader takes the committed text, the Purpose included, as what he approved. — claimed — second reader: confirmed: The same defect as T4, with the same limit: it rests on the brief's account of the diff, and its Purpose half does not hold because the message presents that change as the session's own Decision. Count it once. — fix: The one sentence given under T4 settles both. (small)

## secondReaderReport

Five of the nine findings are confirmed, and they are four defects, since T4 and C2 are one. Four are refuted: T1, T2, C3 and C4. No confirmed finding asks for a change to the rule's text, the lint option, the workflows or `.env.example`.

**What to do**
- The PR's description needs three short corrections:
  - T3: `make setup` appends and overrides; it does not write over the tree's own lines.
  - T4 and C2: the owner's ok was to the meaning, and the clause was reordered afterwards.
  - C1: an OR on `boolean | number` or `boolean | string` passes the lint too.
- The next records or docs commit needs two small edits:
  - T5: delete the item at docs/knowledge/roadmap.md:1108-1110.
  - C1: extend one sentence at docs/knowledge/tooling.md:42.
- The owner should be told C1's second cost, since he was told only of `o.on || true`. The option stays decided.

**Optional wording for the owner**
T1 and T2 each carry an optional wording for the rule's third point. Neither is needed for the line to read one way at the places the findings cite.

**What I ran**
In my copy, /private/tmp/claude-501/s/964436684703/scratchpad/owner-answers-review/second-reader:
- `bun lint` on a scratch file, with the option on and off. The file is removed and bunfig.toml restored.
- `make doc-lint`, piped through `tail`: it printed no finding. The exit code I captured was the pipe's, so I do not claim the gate's own code.

**What I could not check**
- Part 485 of request.md is not in the tree at 22a59b82c5, so T4 and C2 rest on the brief's account of the diff the owner saw.
- I did not run the `make setup` recipe, which the limits forbid. T3 is from reading the recipe and the recorded review.
- Local refs show 3137fc4d7f only on chore/chat-domain-unions-L27.6 and on no remote branch. I did not ask the remote.
- I did not run `make review-rules`. I read whole the rules the findings name or that I cite, not every rule file listed for the six files.

Not judged: .github/workflows/claude.yml, .github/workflows/claude-code-review.yml and .env.example were read as a diff only, as no finding concerns their content.

## report: rules-text

# Rule-text pass (T) over 0df8411c9a, L27.6: `one-source-per-fact`

Five findings: two on the rule's wording (for the owner), two on the commit's message, one stale roadmap item. The file holds its limits, and no other rule, `CLAUDE.md`, skill or agent definition repeats or contradicts the new point.

## Does the third point read one way
Its two halves read clearly for the plain cases: a copy in `application/`, or a copy in the Makefile. Between them they do not (T1).

| Case | "code the product runs" | the exempt half | Reads |
|---|---|---|---|
| `application/`, `kernel/`, the product's `packages/` | yes | no | one way: the test is owed and stays |
| `scripts/**/*.ts`, an Effect CLI run by make | it is code | "a script"; `scripts/CLAUDE.md` itself says "a script runs Alchemy's CLI as a child process" | two ways, exempt the likelier |
| `runtime/` | its Lambda files run in production | `runtime/common/app-process.ts:9-10` serves a tree's local run alone and "holds the same words" as the `dev` scripts | two ways |
| `apps/rest-api/openapi.json` | it is JSON, not run | `docs/knowledge/glossary.md:375` calls it "the OpenAPI document" | in neither half, or "a doc" |

- **Could an agent delete the openapi test by it?** Not by this text alone. `removed-case-leaves-its-claim-proven` (strict) still asks for another case that turns red, and `research/l27/misc-tests.md` found none. But the point no longer asks for that test, so the reason for it stands only in the message of 932c323305.
- **A test of a copy in `kernel/` or `packages/`?** No. Those are code the product runs, and the first half still orders the test. Code of `packages/` that only tools or tests use falls under T1.
- **Could an agent still write a test of a Makefile?** Yes. "Needs no such test" lifts the duty and forbids nothing (T2).

## The points beside it, and the Purpose
- **Unexported library pattern:** agrees. "Unlike that later check" still points at the last sentence of the third point, which stayed in place.
- **Storage constraint:** agrees. It is "no copy", so the third point never reaches it.
- **A test's expected value:** agrees, for the same reason.
- **Second point:** agrees. It still lets a tool's configuration keep a copy. The third point now says only that such a copy takes no test.
- **Purpose:** it matches the narrowed point and adds no obligation. It gives no reason why a tool's copy is exempt, so it does not settle the cases of T1. The wording proposed under T1 makes that unnecessary.

## Search of the set at 22a59b82c5
I ran `git grep` for compared, comparing, copy, copies, one-source-per-fact, "a test compares", test-checks-a-requirement, removed-case-leaves-its-claim-proven and "the product" over `.claude` and every `CLAUDE.md`. Lines that meet the point:
- `.claude/rules/tests/cases.md:18`, `test-checks-a-requirement`: no case "restates the code (a wiring, a constant, …)". It pulls the same way as the exemption. No contradiction, no repeat.
- `.claude/rules/tests/levels.md:49`, `removed-case-leaves-its-claim-proven`: "each behaviour the case claimed has another case that turns red". It is about removals, the point is about what is owed. A later removal of a tool's comparing test would still have to pass it. No contradiction.
- `.claude/rules/tests/source.md`, `behaviour-lands-with-its-failing-test`: a change of "configuration or structure that alters no behaviour owes no new test". Agrees.
- `.claude/CLAUDE.md`, "`.env.example` lists every variable the code reads … nothing checks it against the code". Agrees.
- `application/CLAUDE.md`, "a value its table declares (a limit, an enum's values) the model declares again". Agrees.
- `.claude/agents/reviewer.md:93` and `.claude/skills/lab/SKILL.md:91` name `test-checks-a-requirement` by id only.
- Outside the instructions, `docs/knowledge/architecture.md:133`, `:473`, `:507` and `docs/knowledge/database.md:45` link the rule for the model and table case and stay true. `docs/knowledge/roadmap.md:1108` does not (T5).

## The commit's message
- **`difference-ends-in-rule-or-code`:** held. It names the rule and the point, quotes the replaced line and the replaced Purpose clause, and names the third end.
- **`claim-only-what-was-seen`:** the rule's examples are shown by 932c323305, and the message openly says that the configuration and the doc were not. Two statements are off (T3, T4).
- **Form:** no body line passes 72 characters (`awk`); the subject, `Decision:` paragraphs, reading order and `Refs:` are in place.
- **One change per commit:** the commit edits the one file.

## Rules, each read whole
- always: T3, T4. rules-for-rules: T5.
- layers-and-form: T1, T2; `rule-reads-whole-alone` and `rule-is-one-trait`, none.
- set-and-loading: none. 96 lines of 120, and the scope covers the tests where the point can be broken.
- toolkit: none on the text. `toolkit-replays-on-the-owners-word` has the owner asked once the change lands, and the roadmap already lists that question for this lab.
- commits, commit-scope: none. agents: none. pull-requests: inconclusive, as no PR is in this part of the range.
- simplicity, tests/cases, tests/levels, tests/checks, tests/source: read for agreement, none beyond T1 and T2.

## Runs
In my copy, `/private/tmp/claude-501/s/964436684703/scratchpad/owner-answers-review/rules-text`: `make doc-lint` exit 0; `make link-check` 0 errors; `simplicity.md` is 96 lines, none over 100 characters.

Not judged: commits 2 to 4 of the range (other passes); the owner's words of part 485, which the tree does not hold and I took from the brief; the message's own gate figures (582 unit cases and the rest), not rerun here except `make doc-lint` and `make link-check`.

## report: the-other-three

Pass C over 286bfb19b3..22a59b82c5: commits 2, 3 and 4, and the range as a whole. Four small findings, all in texts. No gate is red, no edit falls outside the four subjects, and no comment in .env.example is false.

My copy: /private/tmp/claude-501/s/964436684703/scratchpad/owner-answers-review/reviewer-C (an archive of 22a59b82c5, installed there).

## Findings

- `7952205630` message, `Decision:` paragraph (and `docs/knowledge/tooling.md:40-42`) — claim-only-what-was-seen — strict — the message says "an OR that would replace a stored 0 or an empty text is still refused". That fails for a mixed union. `(o: { u?: boolean | number }) => o.u || 3` and `(o: { w?: boolean | string }, x: string) => o.w || x` pass with the option, and both are refused without it. A stored 0 or '' is then replaced and the lint says nothing. — shown: `bun lint` on one probe file, with the range's bunfig.toml and with the option taken out.
- `0df8411c9a` message, "The owner's words" paragraph — claim-only-what-was-seen — strict — it says his "ok" was "to this line, put to him as a diff". By the brief, the diff he saw had other wording (the "unless" clause fell after "needs none"), and the Purpose's clause was not in it. The message states neither. — claimed (from the brief; part 485 is not in the tree).
- `3137fc4d7f` subject — subject-line — form — "Raise checkout in Claude's two" stops before its noun, so `git log --oneline` does not say what was changed. "Raise checkout in Claude's two workflows" is 40 characters, inside the 50.
- `0df8411c9a` message, second `Decision:` — claim-only-what-was-seen — strict — it places research/l27/build-review.md "on L23's branch". The file is in the commit's own tree, so the pointer sends a reader to a branch he does not need. — shown: `git ls-tree -r 22a59b82c5` lists it, and bec1ce47de, which last touched it, is an ancestor of 22a59b82c5.

## Commit 2, the lint option

`bun lint` in my copy; "without" is the same file with the option taken out of bunfig.toml.

| Probe | With the option | Without |
|---|---|---|
| `m.failed \|\| force`, `failed?: boolean` | passes | not run by me; the message reports it refused |
| `o.on \|\| true`, `on?: boolean` | passes | not run by me; the message reports it refused |
| `o.v \|\| x`, `v: boolean \| null` | passes | not run |
| `o.w \|\| x`, `w?: boolean`, `x: string` | passes | refused |
| `o.size \|\| 20`, `size?: number` | refused | refused |
| `o.s \|\| 'x'`, `s?: string` | refused | not run |
| `o.n \|\| 1n`, `n?: bigint` | refused | not run |
| `o.u \|\| 3`, `u?: boolean \| number` | **passes** | refused |
| `o.w \|\| x`, `w?: boolean \| string` | **passes** | refused |

- So a string and a bigint operand stay refused, as the option names boolean alone. The gap is a union that holds a boolean beside another primitive.
- The new sentence of tooling.md is true for ORs of booleans, its `o.on || true` included. It does not mention the mixed union. Its middle ("as in `message.failed || force` a `??` would change the answer") takes a second reading.
- No other sentence went false. `git grep` for `prefer-nullish`, `=== true ||` and `ignorePrimitives` outside docs/tickets and repos finds only the Makefile, bunfig.toml and that paragraph. The Makefile's `FMT_LEAVES` comment ("`||` made `??` keeps a 0 and an empty text") still holds, and its `--rule '…: off'` still silences the rule now that it has options.
- check-change-seen-failing: met by the message's `o.size || 20`, which I saw refused too.

## Commit 3, checkout

- All four `actions/checkout@` lines of .github name 3d3c42e5aac5ba805825da76410c181273ba90b1 with `# v7.0.1`: ci.yml:39 and :65, claude.yml:30, claude-code-review.yml:32.
- The only input of the two raised steps is `fetch-depth: 1`. actions.md records the inputs and defaults of v4.4.0 and v7.0.1 as identical, the one difference being node20 to node24.
- `git grep -E '11d5960a|v4\.4\.0'` outside docs/tickets and repos finds nothing.
- The message matches actions.md and says plainly that checkout v7.0.1 with claude-code-action has not been seen running. I checked nothing against GitHub.

## Commit 4, the three names

- **APP_MODE:** true word by word. The default `dev` is `defaultAppMode` (kernel/config/config-stage.ts:18, :31). The scripts pass the mode in the environment of Alchemy's `dev` alone (scripts/stage/stage-command.ts:45-48). "Over any value here" holds, as `loadConfigProvider` puts the shell before `.env` when no `--env-file` is given.
- **INSPECT_PORT:** true. Makefile:127 and :130 hand base + 2 and base + 3. Both `dev` scripts read `${INSPECT_PORT:-0}`. "The script takes it from its shell" was shown by a scratch `dev` script beside a `.env` holding 4999: it printed 0, and 3002 with that in the shell.
- **WORKER_QUEUE:** true. runtime/templates/lambda-worker.template.ts:60 sets it on each worker's Lambda, and runtime/apps/workers.app.ts:38 reads it.
- **Groups:** WORKER_QUEUE sits rightly under "The apps". APP_MODE and INSPECT_PORT sit under "Written by make", though make and the scripts hand them over and never write them into the file. Each comment says so, and the group still names the right source, so I raise no finding.
- **Root CLAUDE.md** on .env.example ("lists every variable the code reads, commented, grouped by where its value comes from; nothing checks it"): stays true for these names. A search of the `Config` and `ConfigFields` readers found no other name missing. `SCHEMA_VERSION` is set by the stack, and I found no code that reads it.

## The range as a whole

- **Edits:** six files, +29 -11, each belonging to one of the four subjects.
- **Statements replaced:** the comparing-test line and the last clause of the Purpose in simplicity.md, and the old `=== true ||` advice in tooling.md. Each is replaced in place and none is lost.
- **Gitmoji and type:** `:memo:` docs, `:rotating_light:` chore (lint), `:construction_worker:` ci and `:wrench:` chore (configuration) are all pairs of the root CLAUDE.md's list.
- **Message form:** bodies are wrapped at 72 characters. Subjects are within 50 past the prefix, round id and source. `Refs:` is the last paragraph before the trailer. Each message gives a reading order and its decisions with their costs.
- **Part 485:** three messages cite it, and request.md at 22a59b82c5 ends its record of these parts at 484. The brief says the tree does not hold it yet, so it must land with the lab's notes.

Gates in my copy, each exit 0: `make lint` (385 files), `bun fmt --check` (421 files), `make typecheck`, `make doc-lint`, `make link-check` (0 errors), `make sh-lint`, `make test-unit` (95 files, 582 passed).

## Rule files

The eleven that `make review-rules` lists for the six files, each read whole, plus simplicity.md, which the range edits:

- always/always.md: claim-only-what-was-seen, three findings; library-facts-from-the-pinned-version, none; two-rules-pull-apart, none.
- always/rules-for-rules.md: none.
- principles/comments.md: none.
- rules-for-rules/layers-and-form.md: none on commits 2 to 4; whether the new text of simplicity.md reads two ways is inconclusive here, as commit 1's wording was not my part.
- rules-for-rules/set-and-loading.md: none; `make doc-lint` holds the 120-line limit.
- tests/checks.md: none.
- workflow/agents.md: none.
- workflow/commit-scope.md: none.
- workflow/commits.md: one, form (subject-line).
- workflow/pull-requests.md: inconclusive, as there is no PR in the range.
- workflow/toolkit.md: inconclusive; toolkit-replays-on-the-owners-word asks the owner about the replays once the rule change lands, which the range cannot show.
- principles/simplicity.md: none as a rule binding these files.

Not judged: .claude/rules/principles/simplicity.md, the wording of commit 1's new rule text (outside this pass's part; only its message, scope and gates were judged); the two workflows running on GitHub (no run allowed); make check's e2e, migration-check and api-client-check (not run by me).
