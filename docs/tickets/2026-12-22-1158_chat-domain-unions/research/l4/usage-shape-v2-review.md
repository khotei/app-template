# The review of what the revision of L4's Shape (`usage`) added
Rules and Design, each a `reviewer` on `opus high` in a fresh context, each followed by a second
reader (a `researcher` on `opus high`) told to refute its findings; four agents, 622,586 tokens,
152 tool calls, about 13 minutes, 2026-12-23, on `refactor/chat-domain-unions-L4`. Its range is
what the revision [usage-shape-v2.md](usage-shape-v2.md) added to the draft the first review
([usage-shape-review.md](usage-shape-review.md)) read. Kept as the agents returned it: first
each finding in one line with the second reader's verdict, then each pass's report whole, then
each verdict whole. The decisions on the findings are in `lab.md`, not here.

## Rules: 8 findings
- R1 [strict] .claude/rules/data/models.md:33-34 — Question 3 cuts the allowance for "the columns a write may set" from one-source-per-fact, but stored-record-declared-once still accepts that list as the storage's own type. After the cut one rule calls the list a copy and the other blesses it. — cites rules-agree-where-they-meet: "they never ask for different things in one case" — PARTLY: The leftover is real. After question 3's cut, models.md:33-34 still names "the columns a write may set" among the storage's own types, a form the owner dropped (parts 103 and 104). The strict contradiction does not hold. That bullet only says such types, typed from the table, are not hand-written shapes under stored-record-declared-once. It does not say they are no copy under one-source-per-fact, and after the cut that rule says nothing of the list either way. — fix note: The fix holds and breaks no other line I found; ChatSet, LlmPriceSet and the like stay covered by the bullet before it ("a type derived from the field list"). It is a further rule edit, so it needs the owner's yes inside question 3. Present it as removing a stale example, not as resolving a contradiction.
- R2 [strict] usage-shape-v2.md Decision 1 and row 7 (application/supporting/usage/domain/llm-price/llm-price.model.ts:25 in v2) — Model.Field departs from the strict line of effect-model-variants for a field the insert alone sets. The side taken is right, but the pull is given neither a rule edit nor a Later item. — cites difference-ends-in-rule-or-code: "A pull of two rules ends only in their text"; effect-model-variants — PARTLY: True: v2 declares an insert-only field by Model.Field where the strict line of effect-model-variants names FieldExcept, and the Shape gives that departure neither a rule edit nor a Later item. Not true: that two rules must pull here. FieldExcept followed by Model.fieldEvolve keeps the named helper and closes the write beside an open read. — fix note: No rule edit is needed if the field takes the FieldExcept plus fieldEvolve form; behaviour is the same as v2's. If Model.Field is kept, the proposed text fits: 97 characters on one line, the file's longest being 99, and the file stays at 120 lines. I did not run the evolved field against SchemaRowCodec or the real table.
- R3 [strict] usage-shape-v2.md Decision 8 (packages/config/__tests__/config-toggle.test.ts:19,29,44 in v2) — The test leaves the fromUnknown clause of effect-test-is-an-effect for behaviour-lands-with-its-failing-test. The pick is right, but the pull is given no end in a rule's text or in Later. — cites difference-ends-in-rule-or-code: "A pull of two rules ends only in their text"; effect-test-is-an-effect — PARTLY: True: ConfigToggle's test leaves the fromUnknown clause, and the Shape gives that no end in a rule or in Later. Not true: that the pick is right or that the rules pull. `ConfigProvider.fromUnknown(undefined)` models an environment with no variable: today's union body fails under it and the new body gives none. The case can therefore fail first while staying on fromUnknown. — fix note: Do not add the proposed line to tests/effect.md: it would write an exception for a case the present clause already serves. Change the test instead: `fromUnknown(env)` with `env: undefined` for the no-variable row, and reword the comment at lines 10-11. Decision 8 then goes. One detail: under fromUnknown the old body names a missing key as "Missing key", while the new body's error text is the same under both providers.
- R4 [strict] application/CLAUDE.md:73-74 in v2 (row :75-77 of the Shape's table, commit 3) — The new clause "; one behind a toggle is read through `ConfigToggle` (`packages/config`)" names an instance that no rule asks the project's instructions to name, and that a rename would make false. The three settings beside a new one already show it. — cites one-home-per-requirement: "never an instance a rename would make false ... a line a rename would force to change is cut"; line-earns-its-place — CONFIRMED — fix note: The cut holds; the rest of the settings line stays true from commit 1, so commit 3 edits no CLAUDE.md. Its cost: effect-module-for-the-shape tells an agent to write `Config.flatMap` with `Boolean.match`, so a new module may write another inline copy unless the search one-source-per-fact asks for finds ConfigToggle. The alternative, the rule asking for the named reader, needs the owner's word.
- R5 [strict] usage-shape-v2.md "Docs and instructions": application/CLAUDE.md :16-21 and :26-28, architecture.md :32 and :331, glossary Facade, all at commit 1 — These lines drop usage from the older layout at commit 1, while the Shape keeps its Stores, data/ and refresher until commits 4 and 5, so the instructions are false for four commits. The new wording of architecture.md:331 on what decode refuses is also early, as decode becomes a Result only in commit 5. — cites one-change-per-commit: "its tests and docs with it"; line-sits-in-its-layer — CONFIRMED — fix note: The direction holds, but "paths alone" must cover usage's half of application/CLAUDE.md:16-21 and :26-28 too: commit 1 already moves `adapters/`, the settings and five services, so today's words on them become false there. Commit 1 needs a short interim text for usage's mixed state, within the 120-line limit, and commit 5 drops it. architecture.md:331 still needs its path changed in commit 1, as the Shape says doc-lint refuses the old one.
- R6 [strict] usage-shape-v2.md question 1, the proposed detail for .claude/rules/tests/backend.md — "enters at the unit its process calls" reads two ways: an order for every case of such a flow, a repository's own round trip included, or a permission for its atomicity and race cases. It cannot go in as written. — cites line-read-two-ways-has-an-example: "one example shows the reading meant" — CONFIRMED — fix note: The replacement settles order against permission. Two points: its last sentence repeats the Requirement ("entering at code that talks to the backend") and can go; and its example is not in the form the cited rule names (`wrong → right` in the line, or a diff after the block). It needs the owner's word, as question 1 already asks.
- R7 [strict] usage-shape-v2.md question 2, the proposed detail for .claude/rules/data/repositories.md — Its examples (an amount and its currency, the lines of one address) are values whose parts mean nothing apart, while the case to settle is four prices of one listing that can each change alone. A reader can fairly rule that case out, so it cannot go in as written. — cites line-read-two-ways-has-an-example: "one example shows the reading meant" — CONFIRMED — fix note: The replacement covers the case but is wider: any fields one outside read gives together count as one value, so an import that also carries fields a user edits here could overwrite a rival's edit. Bound it to fields that only that source writes. It drops the amount-and-currency case, which the Shape's text covered, and its example is not in the `wrong → right` form either. It needs the owner's word.
- R8 [form] In v2 under application/supporting/usage/: __tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts:14, __tests__/services/user-llm-usage-calculator.test.ts:45, __e2e__/infra/data/llm-usage.repository.e2e.ts:139-146 — The revision adds the shared fixtures oneUsd and noTotals, yet two unit tests still write LlmUsageLimit.make(1_000_000_000) and the repository's e2e writes the zero totals again. — cites fixture-is-a-default-and-its-variants: "each value of a model's test data is defined once"; test-support-lives-with-its-users: "The shared support is searched before any helper, double or fixture is written" — PARTLY: The three literals are there, and all three stood at HEAD; the revision added the shared fixtures without using them there. It holds clearly for user-llm-usage-calculator.test.ts:45, which already imports from that fixture file and restates `oneUsd`. It is weak for the policy test: its `limit` is one constant the file's cases share, which the rule allows, and a rule typed over a pick takes plain values. It does not hold for the e2e: its zero totals are an expected value, which a test states by value. — fix note: Take it for the calculator test. For the policy test it is optional and harmless, though its boundary cases read against the visible number. Leave the e2e row as it is: its sibling rows state their totals by value too. No behaviour changes either way. Form only.
### Rules: tags
- [against intent] [Q:ai] Question 3: the fact lines change in the commit that makes them false, and the rule edits land in the step's last commit — one-change-per-commit ("its tests and docs with it"); docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:25 "No edit of a rule or a `CLAUDE.md` line before the code is accepted."
- [pull] Decision 2: one reader of a setting behind a toggle, ConfigToggle in packages/config, also serving chat's setting — one-source-per-fact ("It has one definition, which every other place reads"); .claude/skills/lab/SKILL.md:61 "at most one module, with its callers in the apps and any module that cannot change apart from it"; .claude/skills/lab/SKILL.md:18 "only the owner's explicit word lifts one, for one step"
- [open] Decision 5 and [Q:ai] Question 1: an atomicity case that enters at a use case — backend-behaviour-proven-on-the-backend ("never at a unit between them"); difference-ends-in-rule-or-code ("each end that edits a rule is made on the owner's word")
- [open] [Q:ai] Question 2: may an update write all four prices when one changed — update-writes-only-what-it-changes ("only the fields it changes"); difference-ends-in-rule-or-code
- [decided] Decision 1: a price's model is closed at the write by Model.Field — invariant-lives-in-the-schema over effect-model-variants, by two-rules-pull-apart step 3
- [decided] Decision 8: ConfigToggle's own test reads through ConfigProvider.fromEnv — behaviour-lands-with-its-failing-test (strict) over a form clause of effect-test-is-an-effect, by two-rules-pull-apart step 3
- [decided] Decision 9: LlmPriceRepository.update keeps update(set, where), answering updatedAt alone — write-names-its-rows ("else the fields the write generated (`{ updatedAt }`)"); the lab's Knowledge, parts 99 to 107
- [decided] [N:ai] Assumed: the toggle's reader is ConfigToggle.build — one-concept-one-form; verb-marks-the-kind-of-work; neighbour packages/config/config-fields.ts:42
- [decided] [N:ai] Assumed: LlmPriceFields and LlmModelPrice both stay — one-source-per-fact ("Two definitions that only look alike, each changed for its own reason, are two facts"); argument-shapes-derive-from-the-model
Second reader on the tags: Two I would change, both in their ground rather than the word `decided`.
(1) Decision 8: `decided`, but the other way. Its premise that only `fromEnv` lets the case fail first is false: `ConfigProvider.fromUnknown(undefined)` fails today's union body and passes the new one (probe; repos/effect/packages/effect/src/ConfigProvider.ts:797-831). So .claude/rules/tests/effect.md:27-28 and behaviour-lands-with-its-failing-test both hold, two-rules-pull-apart does not apply, and the test should use `fromUnknown`.
(2) Decision 1: closing the model at the write stays `decided` by invariant-lives-in-the-schema, but not by two-rules-pull-apart step 3. `Model.FieldExcept([...])` followed by `Model.fieldEvolve({ insert, jsonCreate })` satisfies .claude/rules/data/models.md:70-71 as well (probe), so the spelling with `Model.Field` alone is not what the lines pick.
One remark without a change: Decision 2's `pull` sets a rule against a rail of the lab skill, not against a second rule or a CLAUDE.md line, so two-rules-pull-apart does not strictly cover it. lab.md (L4 Notes, D6) already makes it a row the owner can strike, so it reaches him either way.
I would keep the other six tags.
Not judged: That each of the six commits is green, and the type check, lint, unit tests, e2e and races the Shape reports: none rerun. Commit messages and the PR: not written yet. docs/knowledge/* beyond its facts and line references, as it binds no agent. Whether the proposed rule texts change what an agent does: no replay run.
## Design: 4 findings
- D1 [strict] application/CLAUDE.md:16-21, :26-28; docs/knowledge/architecture.md:32 (Shape, 'Docs and instructions', commit 1) — Commit 1 writes the final text saying only `user` keeps `data/` and `services/facade/`, while `usage` still holds `data/`, `services/<model>/` and `services/facade/llm-price-refresher.service.ts` until commits 4 and 5. In commits 1 to 4 the file contradicts itself (`:16` against the later bullet 'In user's and usage's `data/`'), and question 3's promise that a line changes in the commit that makes it false is not kept. — cites one-change-per-commit: "one deliverable unit of change and meaning, its tests and docs with it" — CONFIRMED — fix note: The fix holds and breaks no rule line I found. Room exists: the rebuilt file is 117 lines at c1 and c2 and 118 at c3 and c4, under the cap of 120. Two places the fix text does not name need the same split: the import bullet `:26-28`, because usage's `data/` and `services/llm-price/` still import by the older layout until commit 5, and architecture.md:32. The wording 'usage still holds `data/`, `services/<model>/`, `services/facade/`' stays true through commit 4, as the price half remains.
- D2 [Strong] application/supporting/usage/infra/data/llm-price.repository.ts:14 and application/supporting/usage/domain/llm-price/llm-price.model.ts:37 (draft) — `LlmPriceFields` and `LlmModelPrice` have the same shape since Decision 1 closed `model` at the insert, and the page's prices go straight into `prices.insert`. One type in the domain, imported by the repository, does the job, as row 3 already does for `LlmUsageFields`. — cites Shape's new Assumed line '`LlmPriceFields` and `LlmModelPrice` both stay'; row 3 as the neighbour — CONFIRMED — fix note: The fix holds, with no change of behaviour (types only). The home fits argument-shapes-derive-from-the-model: its Applicability puts a shape 'a group and an adapter share' in the model's file, which overrides the general 'declared in the file of the unit that takes it'; here the page client makes it and `LlmPriceChanges` takes it. Row 3 is a neighbour for the reuse, not for the place: `LlmUsageFields` sits in its group's file because one group makes it. Rows 7, 8 and 9 and the Assumed line of the Shape must change with it. Cost: a later column the page does not list would have to be omitted for the page again.
- D3 [form] application/supporting/usage/infra/settings/user-llm-usage-limit.ts, comment on layerFromConfig (draft) — The comment says 'Both are read as the layer is built', but while the toggle is off the dollars are never read, as `ConfigToggle.build`'s own comment says. A deployer who sets the dollars with the toggle off is told the key is bound when the code never reads it. — cites packages/config/config-toggle.ts, comment on build: "none while the toggle is `false` or unset, `setting` never read" — CONFIRMED — fix note: The proposed sentence is true in both states and keeps the fact the Shape promised to keep (usage-shape-v2.md:165). It is a comment only, so no behaviour changes, and it adds a why, as comment-says-why (form) asks. The grade form is right.
- D4 [form] application/CLAUDE.md:67-69 (the Shape says it needs no change) — The Aggregates line ends 'usage appends each row alone'. After Decision 3 the price refresh is a command whose use case writes several price rows in one transaction and updates rows in place, so the line is untrue for prices. It was loose before this step, which is the one that makes the refresh a use case. — cites application/CLAUDE.md: "usage appends each row alone"; Shape Decision 3 and row 11 — PARTLY: The substance holds: 'usage appends each row alone' is untrue for prices, since the refresh writes several price rows in one transaction and updates rows in place, and the drafted instructions leave the line as it is. Two points are off. The cited place is wrong: the Aggregates line is `application/CLAUDE.md:72-74`, while the Shape's '`:67-69` need no change' covers the end of the rule-groups bullet (`<Model>State`), so the Shape never speaks of the Aggregates line. And the step does not make the line untrue: today's `LlmPriceRefresher` already creates and updates in one transaction, as the finding half admits with 'loose before this step'. — fix note: The proposed text is true of the code after commit 5 and matches architecture.md:232 as the draft rewrites it. Commit 5 is the right commit for its second half, as the use case first exists there, and the final file has room at 114 of 120 lines. It should be anchored to `:72-74`. It is a `CLAUDE.md` fact line, so it falls under the Shape's question 3 (the Intent's No-go on instruction edits) and needs a row in that table, which now lists ten.
Not judged: `make check` whole, `make test-e2e` on the emulator, `apps/e2e` and `make llm-prices` against the live page (none run); Alchemy's config hook (not run); L6's `user-identity-commit1.diff` alone on top of this revision; the wording of the `docs/knowledge/` edits beyond the lines named in the report; the tests against the rules under `tests/`, which the Rules pass owns.

---

# The Rules pass: its report, whole

# Rules pass over the revised Shape of L4 (`usage`), revision only

What I read and ran:
- The Shape v2 with its two diffs, against the first draft.
- Both diffs applied to a copy of `HEAD` in my own temp directory. They applied cleanly, and the tree was not touched.
- Every clause read from its text, as this pass brings accepted code in line with the rules.
- In paths below, `v2:` means the file as the diffs leave it.

**Result:** 8 findings, 7 strict and 1 form. None of the 28 earlier fixes is missing from the v2 code or breaks its behaviour as read. The findings sit in the instruction texts, their order in the commits, and two rule pulls left without an end.

## Findings

- **R1** `.claude/rules/data/models.md:33-34` — `rules-agree-where-they-meet`: "they never ask for different things in one case" — strict.
  - Question 3 cuts "A narrower list a lower layer keeps as its own check (the columns a write may set) is no copy" from `one-source-per-fact`. `stored-record-declared-once` still accepts "the columns a write may set" as the storage's own type. After the cut, one rule calls that list a copy and the other blesses it.
  - Shown: `git grep "columns a write may set|may set"` over v2 still returns `models.md:33-34`.
  - Fix: the same question also drops it there, leaving "(the entity, the storage's filter), are the storage's side, not shapes of the model."
- **R2** Shape, Decision 1 and row 7 (`v2:application/supporting/usage/domain/llm-price/llm-price.model.ts:25`) — `difference-ends-in-rule-or-code`: "A pull of two rules ends only in their text" — strict.
  - `Model.Field` departs from the strict line of `effect-model-variants` for "a field the insert alone sets". The side taken is right. The Shape names the departure but gives it neither a rule edit nor a `Later` item.
  - Fix, on the owner's yes, in place because the file is at its 120 lines: "written inline;" becomes "written inline; narrower at its write than at its read, `Model.Field` over the same variants;". Otherwise a `Later` item naming the rule and the file.
- **R3** Shape, Decision 8 (`v2:packages/config/__tests__/config-toggle.test.ts:19,29,44`) — `difference-ends-in-rule-or-code`, the same line — strict.
  - The case leaves the form clause of `effect-test-is-an-effect` ("a value read through `Config` comes from `ConfigProvider.fromUnknown({ … })`") for the strict `behaviour-lands-with-its-failing-test`. The pick is right, but no end is given.
  - Fix, on the owner's yes, in `tests/effect.md` (117 lines, so two more fit): "a case about an environment that holds no variable reads through `ConfigProvider.fromEnv({ env })`, as `fromUnknown({})` finds an empty record there". Otherwise a `Later` item naming both rules and the test.
- **R4** `v2:application/CLAUDE.md:73-74` ("; one behind a toggle is read through `ConfigToggle` (`packages/config`)") — `one-home-per-requirement`: "never an instance a rename would make false … a line a rename would force to change is cut" — strict.
  - No rule asks the project's instructions to name this unit. The three settings beside a new one already show it (`line-earns-its-place`).
  - Fix: cut the clause; commit 3 then edits no `CLAUDE.md`. If the owner wants it kept, the toggle clause of `effect-module-for-the-shape` must first ask for "the reader the project's instructions name".
- **R5** Shape, "Docs and instructions", rows `:16-21` and `:26-28` at commit 1, with `architecture.md:32` and the glossary's Facade — `one-change-per-commit`: "its tests and docs with it"; `line-sits-in-its-layer` — strict.
  - These lines drop `usage` from the older layout at commit 1. The Shape also says "The Stores, `data/` and the refresher stay until commits 4 and 5". From commit 1 to commit 5 the instructions deny folders the module still has. This breaks the Shape's own rule in question 3, "The fact lines change in the commit that makes them false".
  - The same holds for the wording of `architecture.md:331` that the page client dies on a page `LlmPricePage.decode` refuses: `decode` becomes a `Result` only in commit 5.
  - Fix: commit 1 changes paths alone. The usage half of these lines, and the new wording of `:331`, move to commit 5.
- **R6** Shape, question 1's text — `line-read-two-ways-has-an-example`: "one example shows the reading meant" — strict.
  - "A flow no public API reaches … enters at the unit its process calls" can be read as an order for every case of that flow, a repository's own round trip included, or as a permission for its atomicity and race cases.
  - Fix: the replacement text below.
- **R7** Shape, question 2's text — `line-read-two-ways-has-an-example` — strict.
  - The case to settle is four prices of one listing, each of which can change alone. The examples (an amount and its currency, the lines of one address) are values whose parts mean nothing apart. A reader can fairly rule the four prices out.
  - Fix: the replacement text below.
- **R8** `v2:application/supporting/usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts:14`, `v2:…/__tests__/services/user-llm-usage-calculator.test.ts:45`, `v2:…/__e2e__/infra/data/llm-usage.repository.e2e.ts:139-146` — `fixture-is-a-default-and-its-variants`: "each value of a model's test data is defined once"; `test-support-lives-with-its-users`: "The shared support is searched before any helper, double or fixture is written" — form.
  - The revision adds the shared `oneUsd` and `noTotals`. The first two files still write `LlmUsageLimit.make(1_000_000_000)`, and the third writes the zero totals again.
  - Fix: import the two fixtures in the three files.

## The instruction texts: can each go in as written?

| Text | As written? | Text that can go in |
|---|---|---|
| `application/CLAUDE.md:16-21`, `:26-28` | words yes, at commit 5 and not 1 (R5) | the same |
| `application/CLAUDE.md:31`, `:54-55`, `:63-64`, `:84`, `:102-103`, `:104-108`, `:109-113` | yes | the same |
| `application/CLAUDE.md:75-77` | first half yes, toggle clause no (R4) | "… left open by every service layer and provided by the process's composition root." |
| `kernel/CLAUDE.md:27` | yes | the same |
| Question 1, `tests/backend.md` | no (R6) | below |
| Question 2, `data/repositories.md` | no (R7) | below |
| Question 3's cut, `principles/simplicity.md` | yes, together with `models.md:33-34` (R1) | the cut, plus "(the entity, the storage's filter)" |

**Question 1:**
> The atomicity or the race of a flow no public API reaches (a command an operator runs, a job on a schedule) may enter at the unit its process calls, everything beneath it real but the outside systems that are no backend: `RefreshRatesUseCase` over the real repositories, the supplier's client doubled. A repository's own cases enter at the repository.

**Question 2:**
> Fields that one read of an outside source gives together (a supplier's unit, bulk and freight price of one product) are one value here: an update that changes one of them writes them all and no other field, as a mix of two reads is a state the source never held.

- Line counts in v2: `application/CLAUDE.md` 114, `kernel/CLAUDE.md` 41, `tests/backend.md` 54, `data/repositories.md` 115, `data/models.md` 120. All are within the limit of 120. Question 2's replacement is the same length as the proposal.
- The two details of questions 1 and 2 land in commit 6, after commit 5 writes the code that needs them. On the owner's yes they are better placed in commit 5, so no commit holds code its rules refuse.

## The six commits

- The order is sound, and each commit is one unit of meaning, except for the facts in R5.
- That each is green was not run by me.

## The 28 earlier findings

- The fixes marked "fixed" that touch code, tests or instruction lines are present in v2, by reading.
- D5 (not taken), D7 (roadmap), and R1, R3 and R6 of that review (put to the owner) are recorded as such.
- The only side effects I found are R1, R4, R5 and R8 above, plus the two pulls without an end, R2 and R3.

## Each rule file

| File | Result |
|---|---|
| `always/always.md` | none; `two-rules-pull-apart` applied in the tags |
| `always/rules-for-rules.md` | R2, R3, R4 |
| `data/models.md` | R1, R2 |
| `data/repositories.md` | R7 |
| `data/tables.md` | none |
| `deploy/deploy.md` | none |
| `effect/errors.md`, `functions.md`, `layers.md`, `modules.md`, `schemas.md` | none |
| `principles/simplicity.md` | R1 |
| `principles/`: `arguments`, `business-rules`, `choices`, `comments`, `deliveries`, `failures`, `flows`, `functions`, `imports`, `module-edges`, `module-flows`, `modules`, `names`, `records`, `services`, `steps`, `units`, `words`, `writes` | none |
| `rules-for-rules/layers-and-form.md` | R5, R6, R7 |
| `rules-for-rules/set-and-loading.md` | R1, R4 |
| `tests/backend.md` | R6 |
| `tests/cases.md`, `tests/doubles.md` | R8 |
| `tests/effect.md` | R3 |
| `tests/source.md`, `tests/verdicts.md` | none |
| `typescript/typescript.md` | none |
| `workflow/commit-scope.md` | R5; inconclusive on "green", as no commit exists to run |
| `workflow/commits.md`, `workflow/pull-requests.md` | inconclusive: no message or PR is written yet |
| `workflow/agents.md`, `workflow/toolkit.md` | none |
| `CLAUDE.md` of the root, `scripts/`, `packages/`, `kernel/` | none |
| `application/CLAUDE.md` | R4, R5 |

## Tags

**against intent**
- Question 3, instruction lines inside the build's commits. `one-change-per-commit` asks for a unit "its tests and docs with it". `docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:25` says "No edit of a rule or a `CLAUDE.md` line before the code is accepted." The Shape names the line and asks. The owner's yes should be recorded as lifting that No-go for this step. The rule cut inside it needs his separate word.

**pull**
- Decision 2, `ConfigToggle` reaching chat and `packages/config`. `one-source-per-fact` asks for "one definition, which every other place reads". `.claude/skills/lab/SKILL.md:61` limits a step to "at most one module, with its callers in the apps and any module that cannot change apart from it", and `:18` says "only the owner's explicit word lifts one, for one step". The Shape offers the strike but does not name the rail. It should, so a yes lifts it openly.

**open**
- Decision 5 and question 1: a new entry in a strict rule needs the owner's word. Today's line is "never at a unit between them" (`backend-behaviour-proven-on-the-backend`).
- Question 2: an exception to the strict `update-writes-only-what-it-changes` needs the owner's word. The Shape's race runs are the harm shown; I did not rerun them.

**decided**
- Decision 1: `invariant-lives-in-the-schema` over `effect-model-variants`, by `two-rules-pull-apart` step 3. Its end is missing (R2).
- Decision 8: `behaviour-lands-with-its-failing-test` over a form clause, by the same step. Its end is missing (R3).
- Decision 9: `write-names-its-rows`, "else the fields the write generated (`{ updatedAt }`)", and the owner's parts 99 to 107.
- Assumed `ConfigToggle.build`: `one-concept-one-form`, with the neighbour `packages/config/config-fields.ts:42`.
- Assumed `LlmPriceFields` and `LlmModelPrice` both stay: `one-source-per-fact`, "Two definitions that only look alike, each changed for its own reason, are two facts", and `argument-shapes-derive-from-the-model`.

Not judged: that each of the six commits is green, and the type check, lint, unit tests, e2e and races the Shape reports (none rerun); commit messages and the PR (not written yet); `docs/knowledge/*` beyond its facts and line references (it binds no agent); whether the proposed rule texts change what an agent does (no replay run).

## The Rules pass: its findings as it structured them

- **R1** [strict] `.claude/rules/data/models.md:33-34`
  - Claim: Question 3 cuts the allowance for "the columns a write may set" from one-source-per-fact, but stored-record-declared-once still accepts that list as the storage's own type. After the cut one rule calls the list a copy and the other blesses it.
  - Cites: rules-agree-where-they-meet: "they never ask for different things in one case"
  - Evidence: shown: git grep -nE "columns a write may set|may set" over a copy of HEAD with both v2 diffs applied still returns .claude/rules/data/models.md:33-34
  - Fix: The same question also drops it there: "(the entity, the storage's filter), are the storage's side, not shapes of the model."
- **R2** [strict] `usage-shape-v2.md Decision 1 and row 7 (application/supporting/usage/domain/llm-price/llm-price.model.ts:25 in v2)`
  - Claim: Model.Field departs from the strict line of effect-model-variants for a field the insert alone sets. The side taken is right, but the pull is given neither a rule edit nor a Later item.
  - Cites: difference-ends-in-rule-or-code: "A pull of two rules ends only in their text"; effect-model-variants
  - Evidence: read
  - Fix: On the owner's yes, edit models.md in place (it is at 120 lines): "written inline;" becomes "written inline; narrower at its write than at its read, `Model.Field` over the same variants;". Otherwise a Later item naming the rule and the file.
- **R3** [strict] `usage-shape-v2.md Decision 8 (packages/config/__tests__/config-toggle.test.ts:19,29,44 in v2)`
  - Claim: The test leaves the fromUnknown clause of effect-test-is-an-effect for behaviour-lands-with-its-failing-test. The pick is right, but the pull is given no end in a rule's text or in Later.
  - Cites: difference-ends-in-rule-or-code: "A pull of two rules ends only in their text"; effect-test-is-an-effect
  - Evidence: read
  - Fix: On the owner's yes, add to tests/effect.md (117 lines): "a case about an environment that holds no variable reads through `ConfigProvider.fromEnv({ env })`, as `fromUnknown({})` finds an empty record there". Otherwise a Later item naming both rules and the test.
- **R4** [strict] `application/CLAUDE.md:73-74 in v2 (row :75-77 of the Shape's table, commit 3)`
  - Claim: The new clause "; one behind a toggle is read through `ConfigToggle` (`packages/config`)" names an instance that no rule asks the project's instructions to name, and that a rename would make false. The three settings beside a new one already show it.
  - Cites: one-home-per-requirement: "never an instance a rename would make false ... a line a rename would force to change is cut"; line-earns-its-place
  - Evidence: shown: grep -n toggle -r .claude/rules returns only effect/modules.md:35-36, which names Config.flatMap and asks for no project unit
  - Fix: Cut the clause; commit 3 then edits no CLAUDE.md. To keep it, the toggle clause of effect-module-for-the-shape must first ask for "the reader the project's instructions name", on the owner's word.
- **R5** [strict] `usage-shape-v2.md "Docs and instructions": application/CLAUDE.md :16-21 and :26-28, architecture.md :32 and :331, glossary Facade, all at commit 1`
  - Claim: These lines drop usage from the older layout at commit 1, while the Shape keeps its Stores, data/ and refresher until commits 4 and 5, so the instructions are false for four commits. The new wording of architecture.md:331 on what decode refuses is also early, as decode becomes a Result only in commit 5.
  - Cites: one-change-per-commit: "its tests and docs with it"; line-sits-in-its-layer
  - Evidence: read: the Shape's commit 1 ("The Stores, `data/` and the refresher stay until commits 4 and 5") against its own docs table
  - Fix: Commit 1 changes paths alone. The usage half of these lines and the new wording of architecture.md:331 move to commit 5.
- **R6** [strict] `usage-shape-v2.md question 1, the proposed detail for .claude/rules/tests/backend.md`
  - Claim: "enters at the unit its process calls" reads two ways: an order for every case of such a flow, a repository's own round trip included, or a permission for its atomicity and race cases. It cannot go in as written.
  - Cites: line-read-two-ways-has-an-example: "one example shows the reading meant"
  - Evidence: read
  - Fix: "The atomicity or the race of a flow no public API reaches (a command an operator runs, a job on a schedule) may enter at the unit its process calls, everything beneath it real but the outside systems that are no backend: `RefreshRatesUseCase` over the real repositories, the supplier's client doubled. A repository's own cases enter at the repository."
- **R7** [strict] `usage-shape-v2.md question 2, the proposed detail for .claude/rules/data/repositories.md`
  - Claim: Its examples (an amount and its currency, the lines of one address) are values whose parts mean nothing apart, while the case to settle is four prices of one listing that can each change alone. A reader can fairly rule that case out, so it cannot go in as written.
  - Cites: line-read-two-ways-has-an-example: "one example shows the reading meant"
  - Evidence: read
  - Fix: "Fields that one read of an outside source gives together (a supplier's unit, bulk and freight price of one product) are one value here: an update that changes one of them writes them all and no other field, as a mix of two reads is a state the source never held."
- **R8** [form] `In v2 under application/supporting/usage/: __tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts:14, __tests__/services/user-llm-usage-calculator.test.ts:45, __e2e__/infra/data/llm-usage.repository.e2e.ts:139-146`
  - Claim: The revision adds the shared fixtures oneUsd and noTotals, yet two unit tests still write LlmUsageLimit.make(1_000_000_000) and the repository's e2e writes the zero totals again.
  - Cites: fixture-is-a-default-and-its-variants: "each value of a model's test data is defined once"; test-support-lives-with-its-users: "The shared support is searched before any helper, double or fixture is written"
  - Evidence: shown: git grep -nE "LlmUsageLimit\.make\(1_000_000_000\)|costNanousd: 0," over the v2 copy returns these places beside __tests__/testing/llm-usage.test-fixture.ts:38,44
  - Fix: Import oneUsd and noTotals from #testing/usage/llm-usage.test-fixture in the three files.

## The Rules pass: its tags

- [against intent] [Q:ai] Question 3: the fact lines change in the commit that makes them false, and the rule edits land in the step's last commit
  - Cites: one-change-per-commit ("its tests and docs with it"); docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:25 "No edit of a rule or a `CLAUDE.md` line before the code is accepted."
  - Note: The Shape names the No-go and asks. Record the owner's yes as lifting it for this step. The cut in simplicity.md needs his separate word and must also reach models.md:33-34 (R1). The details of questions 1 and 2 are better in commit 5, with the code that needs them.
- [pull] Decision 2: one reader of a setting behind a toggle, ConfigToggle in packages/config, also serving chat's setting
  - Cites: one-source-per-fact ("It has one definition, which every other place reads"); .claude/skills/lab/SKILL.md:61 "at most one module, with its callers in the apps and any module that cannot change apart from it"; .claude/skills/lab/SKILL.md:18 "only the owner's explicit word lifts one, for one step"
  - Note: The Shape offers a strike but does not name the rail it bends. Name it, so the owner's yes lifts it openly for this step.
- [open] Decision 5 and [Q:ai] Question 1: an atomicity case that enters at a use case
  - Cites: backend-behaviour-proven-on-the-backend ("never at a unit between them"); difference-ends-in-rule-or-code ("each end that edits a rule is made on the owner's word")
  - Note: Needs the owner's word on the rule. Part 262 leans towards (a). The proposed text needs the replacement in R6.
- [open] [Q:ai] Question 2: may an update write all four prices when one changed
  - Cites: update-writes-only-what-it-changes ("only the fields it changes"); difference-ends-in-rule-or-code
  - Note: Needs the owner's word on the exception. The harm rests on the Shape's race runs, which I did not rerun. The proposed text needs the replacement in R7.
- [decided] Decision 1: a price's model is closed at the write by Model.Field
  - Cites: invariant-lives-in-the-schema over effect-model-variants, by two-rules-pull-apart step 3
  - Note: The pick stands. The pull has no end in the rule's text or in Later (R2).
- [decided] Decision 8: ConfigToggle's own test reads through ConfigProvider.fromEnv
  - Cites: behaviour-lands-with-its-failing-test (strict) over a form clause of effect-test-is-an-effect, by two-rules-pull-apart step 3
  - Note: The pick stands. The pull has no end in the rule's text or in Later (R3).
- [decided] Decision 9: LlmPriceRepository.update keeps update(set, where), answering updatedAt alone
  - Cites: write-names-its-rows ("else the fields the write generated (`{ updatedAt }`)"); the lab's Knowledge, parts 99 to 107
  - Note: The kept form follows both the rule and the owner's earlier word.
- [decided] [N:ai] Assumed: the toggle's reader is ConfigToggle.build
  - Cites: one-concept-one-form; verb-marks-the-kind-of-work; neighbour packages/config/config-fields.ts:42
  - Note: ConfigFields.build beside it also returns Configs, and whileOn starts with no verb.
- [decided] [N:ai] Assumed: LlmPriceFields and LlmModelPrice both stay
  - Cites: one-source-per-fact ("Two definitions that only look alike, each changed for its own reason, are two facts"); argument-shapes-derive-from-the-model
  - Note: One is what an insert takes, derived from the variant. The other is what the page lists, shared by a group and an adapter.

Not judged: That each of the six commits is green, and the type check, lint, unit tests, e2e and races the Shape reports: none rerun. Commit messages and the PR: not written yet. docs/knowledge/* beyond its facts and line references, as it binds no agent. Whether the proposed rule texts change what an agent does: no replay run.

## The Rules pass: the second reader's verdicts, whole

- **R1**: partly
  - What is true: The leftover is real. After question 3's cut, models.md:33-34 still names "the columns a write may set" among the storage's own types, a form the owner dropped (parts 103 and 104). The strict contradiction does not hold. That bullet only says such types, typed from the table, are not hand-written shapes under stored-record-declared-once. It does not say they are no copy under one-source-per-fact, and after the cut that rule says nothing of the list either way.
  - Evidence: .claude/rules/data/models.md:33-34; .claude/rules/principles/simplicity.md:65; .claude/rules/rules-for-rules/set-and-loading.md:20 ("never ask for different things in one case"); lab.md:1014-1015. `git grep -nE "a write may set" -- .claude '*CLAUDE.md'` returns only those two rule lines. `git grep setColumns` over the code finds only usage's price entity and repository, which v2 removes.
  - On the fix: The fix holds and breaks no other line I found; ChatSet, LlmPriceSet and the like stay covered by the bullet before it ("a type derived from the field list"). It is a further rule edit, so it needs the owner's yes inside question 3. Present it as removing a stale example, not as resolving a contradiction.
- **R2**: partly
  - What is true: True: v2 declares an insert-only field by Model.Field where the strict line of effect-model-variants names FieldExcept, and the Shape gives that departure neither a rule edit nor a Later item. Not true: that two rules must pull here. FieldExcept followed by Model.fieldEvolve keeps the named helper and closes the write beside an open read.
  - Evidence: .claude/rules/data/models.md:70-71; v2 llm-price.model.ts, field `model`; usage-shape-v2.md:42-45; repos/effect/packages/effect/src/schema/Model.ts exports fieldEvolve, VariantSchema.ts:457 and its body after FieldExcept. Probe outside the tree on the installed effect, `Schema.String.pipe(Model.FieldExcept(['update','jsonUpdate']), Model.fieldEvolve({ insert: () => LlmModel, jsonCreate: () => LlmModel }))`: insert refuses 'zz', select accepts it, update lacks the field. tsc rejected 'zz' at insert (its @ts-expect-error was used); its only errors were the probe's missing `console` type.
  - On the fix: No rule edit is needed if the field takes the FieldExcept plus fieldEvolve form; behaviour is the same as v2's. If Model.Field is kept, the proposed text fits: 97 characters on one line, the file's longest being 99, and the file stays at 120 lines. I did not run the evolved field against SchemaRowCodec or the real table.
- **R3**: partly
  - What is true: True: ConfigToggle's test leaves the fromUnknown clause, and the Shape gives that no end in a rule or in Later. Not true: that the pick is right or that the rules pull. `ConfigProvider.fromUnknown(undefined)` models an environment with no variable: today's union body fails under it and the new body gives none. The case can therefore fail first while staying on fromUnknown.
  - Evidence: .claude/rules/tests/effect.md:27-28 (form); .claude/rules/tests/source.md:15; v2 packages/config/__tests__/config-toggle.test.ts:10-11, 19, 29, 44; repos/effect/packages/effect/src/ConfigProvider.ts:797-831 (an undefined root gives no node). Probe with HEAD's union body (the dollars' schema replaced by a number) and v2's body. No variable: fromUnknown(undefined) old FAIL "Expected object", new none; fromUnknown({}) old none, new none; fromEnv({}) old FAIL, new none. For the other five environments, old and new succeed or fail alike under both providers.
  - On the fix: Do not add the proposed line to tests/effect.md: it would write an exception for a case the present clause already serves. Change the test instead: `fromUnknown(env)` with `env: undefined` for the no-variable row, and reword the comment at lines 10-11. Decision 8 then goes. One detail: under fromUnknown the old body names a missing key as "Missing key", while the new body's error text is the same under both providers.
- **R4**: confirmed
  - What is true: The clause names one class of the project, `ConfigToggle`, which a rename would make false. No rule asks the project's instructions to name a reader of toggled settings, so the "unit of infrastructure a rule asks for" exception does not cover it.
  - Evidence: usage-instructions-v2.diff, hunk for application/CLAUDE.md, "one behind a toggle is read through `ConfigToggle` (`packages/config`)"; rules-for-rules.md, one-home-per-requirement, the clause on "a stable anchor ... never an instance a rename would make false". `git grep -n "instructions name" -- .claude/rules` shows requests for the transaction opener, the tagging function and the never-filled field, none for a setting's reader. .claude/rules/effect/modules.md:35-36 is the only toggle line.
  - On the fix: The cut holds; the rest of the settings line stays true from commit 1, so commit 3 edits no CLAUDE.md. Its cost: effect-module-for-the-shape tells an agent to write `Config.flatMap` with `Boolean.match`, so a new module may write another inline copy unless the search one-source-per-fact asks for finds ConfigToggle. The alternative, the rule asking for the named reader, needs the owner's word.
- **R5**: confirmed
  - What is true: The Shape schedules these lines for commit 1 while usage's Stores, `data/` and the refresher in `services/facade/` stay until commits 4 and 5. From commit 1, architecture.md:32 (only user and identity keep the older cut) and the glossary's Facade (only in user and identity) are false. application/CLAUDE.md:16-21 and :26-28 stop describing usage's remaining older folders, while its lines 104-113 still do. The new wording of architecture.md:331 also describes `decode` as a refusal before it becomes a Result in commit 5.
  - Evidence: usage-shape-v2.md:305-306, :330, :335, :423, :427; the matching hunks of usage-instructions-v2.diff; HEAD application/supporting/usage/index.ts:1 (the refresher in services/facade); HEAD llm-price-page.client.ts, where `decode` is an Effect ending in Effect.orDie; commit-scope.md:4-5 ("its tests and docs with it"). The Shape's own question 3 says a fact line changes "in the commit that makes them false".
  - On the fix: The direction holds, but "paths alone" must cover usage's half of application/CLAUDE.md:16-21 and :26-28 too: commit 1 already moves `adapters/`, the settings and five services, so today's words on them become false there. Commit 1 needs a short interim text for usage's mixed state, within the 120-line limit, and commit 5 drops it. architecture.md:331 still needs its path changed in commit 1, as the Shape says doc-lint refuses the old one.
- **R6**: confirmed
  - What is true: "A flow no public API reaches ... enters at the unit its process calls" can be read as an order for every test under that flow or as a permission for its atomicity and race cases. The first reading would refuse the Shape's own LlmPriceRepository e2e, whose `selectMany` and writes only the refresh calls. The line gives no example that picks a reading.
  - Evidence: usage-shape-v2.md:384; usage-instructions-v2.diff, hunk for tests/backend.md; .claude/rules/tests/backend.md:28-38 (the Requirement lists a repository's round trip, a race and atomicity apart); .claude/rules/rules-for-rules/layers-and-form.md:76-82; v2 __e2e__/infra/data/llm-price.repository.e2e.ts enters at the repository.
  - On the fix: The replacement settles order against permission. Two points: its last sentence repeats the Requirement ("entering at code that talks to the backend") and can go; and its example is not in the form the cited rule names (`wrong → right` in the line, or a diff after the block). It needs the owner's word, as question 1 already asks.
- **R7**: confirmed
  - What is true: The proposed detail opens with "Fields that state one value", and both its examples are values whose parts mean nothing apart. The case it must settle is four prices of one model, each of which can change alone. The words "any of them wrong beside another's older one" can be stretched to that case, but a reader can fairly exclude it, and no example shows which reading is meant.
  - Evidence: usage-shape-v2.md:394-405; usage-instructions-v2.diff, hunk for data/repositories.md; .claude/rules/data/repositories.md:87-95; .claude/rules/rules-for-rules/layers-and-form.md:76-82. The race runs behind the harm are the Shape's claim; I did not rerun them.
  - On the fix: The replacement covers the case but is wider: any fields one outside read gives together count as one value, so an import that also carries fields a user edits here could overwrite a rival's edit. Bound it to fields that only that source writes. It drops the amount-and-currency case, which the Shape's text covered, and its example is not in the `wrong → right` form either. It needs the owner's word.
- **R8**: partly
  - What is true: The three literals are there, and all three stood at HEAD; the revision added the shared fixtures without using them there. It holds clearly for user-llm-usage-calculator.test.ts:45, which already imports from that fixture file and restates `oneUsd`. It is weak for the policy test: its `limit` is one constant the file's cases share, which the rule allows, and a rule typed over a pick takes plain values. It does not hold for the e2e: its zero totals are an expected value, which a test states by value.
  - Evidence: v2 llm-usage.test-fixture.ts:34-44; llm-usage-totals-policy.test.ts:13-14; user-llm-usage-calculator.test.ts:4, 45; llm-usage.repository.e2e.ts, the 'no usage as zero of each' row. `git grep "LlmUsageLimit.make(1_000_000_000)\|calls: 0" HEAD` shows the same literals before the revision. .claude/rules/tests/cases.md:108-116; .claude/rules/tests/doubles.md:78; .claude/rules/principles/simplicity.md:69-70.
  - On the fix: Take it for the calculator test. For the policy test it is optional and harmless, though its boundary cases read against the visible number. Leave the e2e row as it is: its sibling rows state their totals by value too. No behaviour changes either way. Form only.

On the tags: Two I would change, both in their ground rather than the word `decided`.
(1) Decision 8: `decided`, but the other way. Its premise that only `fromEnv` lets the case fail first is false: `ConfigProvider.fromUnknown(undefined)` fails today's union body and passes the new one (probe; repos/effect/packages/effect/src/ConfigProvider.ts:797-831). So .claude/rules/tests/effect.md:27-28 and behaviour-lands-with-its-failing-test both hold, two-rules-pull-apart does not apply, and the test should use `fromUnknown`.
(2) Decision 1: closing the model at the write stays `decided` by invariant-lives-in-the-schema, but not by two-rules-pull-apart step 3. `Model.FieldExcept([...])` followed by `Model.fieldEvolve({ insert, jsonCreate })` satisfies .claude/rules/data/models.md:70-71 as well (probe), so the spelling with `Model.Field` alone is not what the lines pick.
One remark without a change: Decision 2's `pull` sets a rule against a rail of the lab skill, not against a second rule or a CLAUDE.md line, so two-rules-pull-apart does not strictly cover it. lab.md (L4 Notes, D6) already makes it a row the owner can strike, so it reaches him either way.
I would keep the other six tags.

---

# The Design pass: its report, whole

# Design pass: the revised Shape of L4 (`usage`), only what the revision added or changed

**Verdict.** The revision holds. All six commits are green in the order given, both races come out as the Shape says, and I found no fix of the 28 that is missing or breaks anything else. There are four findings. None is a bug in the running code:
- D1 (strict): commit 1 writes instruction lines that stay false until commit 5.
- D2 (`Strong`): `LlmPriceFields` and `LlmModelPrice` can be one type.
- D3 and D4 (form): two sentences say something untrue.

Everything ran in my own copy, `/private/tmp/claude-501/s/081770698815/scratchpad/design-pass-l4/w`. The Postgres container I started is removed. I changed nothing in the project's tree. Paths below are under ``, and `usage/…` means `application/supporting/usage/…` as the draft leaves it.

## 1. Wiring that still compiles

There is no new finding here. I probed four mistakes on the final state:

| Mistake | tsc | What catches it |
|---|---|---|
| The script does not provide `LlmPricePageClient` | refused, TS377004 | tsc |
| `UserLlmUsageLimit` reads the other setting's toggle key | passes | one case of `user-llm-usage-limit.test.ts` |
| `storePrices` drops the diff's `update` half | passes | one case of `refresh-llm-price.use-case.test.ts` |
| The user limiter drops the `Result` | passes | its refusal case (the decided D3 of the first review, not raised again) |

## 2. Library constructs built by hand

None. `ConfigToggle.build` is `Config.flatMap` over `Config.schema`. The library documents choosing which settings to read by one variable as a use of `Config.flatMap` (`repos/effect/packages/effect/src/Config.ts:214`). `Config.option` does not replace it, because it has no toggle key.

## 3. Findings

- `application/CLAUDE.md:16-21`, `:26-28`; `docs/knowledge/architecture.md:32` (**D1**) — `one-change-per-commit`: "one deliverable unit of change and meaning, its tests and docs with it" — strict — the Shape gives these lines their final text in commit 1. That text says only `user` keeps `data/` and `services/facade/`. In my commits 1 to 3 `usage` still holds `data/` (four files), `services/llm-price/`, `services/llm-usage/` and `services/facade/llm-price-refresher.service.ts`; after commit 4 the price half remains.
  - Input → wrong outcome: an agent working at commits 1 to 4 reads at `:16` that `usage` has no `data/`, and at `:101` (`:102` from commit 3) "In user's and usage's `data/`". The file contradicts itself, and question 3's own promise ("change in the commit that makes them false") is not kept.
  - Shown: `git ls-tree` and `git show <commit>:application/CLAUDE.md` on each rebuilt commit.
  - Fix: commit 1's text also names what `usage` still holds (`data/`, `services/<model>/`, `services/facade/`), and commit 5 writes the final text. The glossary's Facade entry, also in commit 1, takes the same split.
- `usage/infra/settings/user-llm-usage-limit.ts`, the comment on `layerFromConfig` (**D3**) — form — "Both are read as the layer is built" is untrue while the toggle is off. `ConfigToggle.build`'s own comment says "`setting` never read", and its test passes with the toggle `false` beside an unreadable value.
  - Input → wrong outcome: a deployer sets `USER_SPEND_LIMIT_USD` with the toggle off and reads that Alchemy's hook binds both keys; the code never reads the dollars.
  - Read, with the toggle's test passing. I did not run Alchemy's hook.
  - Fix: "The toggle, and the dollars once it is on, are read as the layer is built, so …".
- `application/CLAUDE.md:67-69` (**D4**) — form — the Shape says these lines need no change. They end "usage appends each row alone", beside "each command's writes in its use case" for chat. After Decision 3 the price refresh is a command whose use case writes several price rows in one transaction and updates rows in place.
  - The line was already loose before this step. The step makes the refresh a use case, so this is where to correct it.
  - Read.
  - Fix: "usage appends each `LlmUsage` alone, and its price refresh's writes sit in its use case".

## 4. The three claims

**(a) Each new unit follows the neighbour its row names.** Yes, with these divergences:

| Row | Neighbour | Divergence and reason |
|---|---|---|
| 4 `ConfigToggle.build` | `packages/config/config-fields.ts:42` | `build` there returns a record of `Config`s, here one `Config`. Same verb, same kind of result. |
| 5 the three settings | `user-run-limit.ts:16` | none; the neighbour moves to the new form too |
| 7 `LlmPrice.model` | none named | `Model.Field` has no other use in production code (`git grep`: one test). Decision 1 gives the reason, and it holds: `FieldExcept` applies one schema to every variant. |
| 8 `LlmPriceSet`, `update` | `chat.repository.ts:26,71-90` | all four prices are required, where `ChatSet` is `RequireAtLeastOne`. That is question 2. |
| 9 `LlmPriceDiff` | `chat-context-cutter.ts:10` | none: an exported interface beside its group |
| 10 `LlmPricePage.decode` | `chat-assistant.llm.ts` | a pure `Result`, turned into an `Effect` at the client's one call |
| 11 the use case | `ask-message.use-case.ts:48,58` | none in `storePrices`, piped through `transaction.run`. It leaves its adapter open, as `title-chat.use-case.ts:69-72` does. |
| 12 the entry and the script | `chat/index.ts` | none |

**(b) No existing unit already has a new unit's purpose.** I ran `git grep -nw '<name>' -- '*.ts' ':!repos'` on the tree:

| Unit | Command's output |
|---|---|
| `ConfigToggle`, `LlmPriceDiff`, `LlmPriceSet`, `LlmPriceUpdateWhere`, `LlmUsageFields`, `LlmPriceChanges`, `RefreshLlmPriceUseCase` | nothing |

Two searches by purpose:
- `git grep -nE "Schema.Literal\(false\)|withDecodingDefault\(Effect.succeed\(false\)\)|_ENABLED"`, tests left out, finds only the three settings `ConfigToggle` replaces.
- `git grep -nE "interface \w+(Diff|Changes|Cut|Plan)\b|type \w+(Diff|Changes)\b"` finds only chat's `ChatContextCut`. That one is a cut of messages, not a comparison.

**(c) Names of module services.** `RefreshLlmPriceUseCase` (row 11) is verb, noun and role, as `name-carries-its-role` asks and as `ReplyToMessageUseCase` is. `LlmPriceRepository`, `LlmUsageRepository` and `LlmPricePageClient` keep their names. No other module service is new or renamed. `ConfigToggle` is a package's rule group, not a module service.

## 5. Candidates

### D2. One type for a new price — `Strong` — `usage/infra/data/llm-price.repository.ts:14`, `usage/domain/llm-price/llm-price.model.ts:37`

This answers the new `Assumed:` line "`LlmPriceFields` and `LlmModelPrice` both stay". Decision 1 closed `model` at the insert, which made the two shapes equal. The page's prices go straight into `prices.insert(price)`, so they are the insert's argument. Row 3 already settles the same case the other way for `LlmUsageFields`: the type sits in the domain, and the repository imports it.

Before:
```ts
// llm-price.model.ts
export type LlmModelPrice = Types.Simplify<
  Pick<LlmPrice, keyof LlmTokenPrices> & { readonly model: LlmModel }
>
// llm-price.repository.ts
export type LlmPriceFields = Types.Simplify<
  Omit<(typeof LlmPrice)['insert']['~type.make.in'], 'createdAt' | 'id' | 'updatedAt'>
>
```
After:
```ts
// llm-price.model.ts, the only one; the page client, the diff, the repository and the fixture import it
export type LlmPriceFields = Types.Simplify<
  Omit<(typeof LlmPrice)['insert']['~type.make.in'], 'createdAt' | 'id' | 'updatedAt'>
>
```
Shown: applied in my copy, six files, +15 −20. Type check exit 0, lint and format clean, 353 unit tests of `application` and `scripts` pass. It loses nothing in safety: tsc refuses a missing column in both forms. The gain is one name fewer to learn.

I have no other candidate worth your time.

## 6. The six commits, each built and run in order

I rebuilt each commit from `f0ec6f42c6` as the Shape describes it. The gate was the type check, `bun lint`, `bun fmt --check`, `doc-lint` and the whole unit project.

| Commit | Type check, lint, format, doc-lint | Unit tests | Usage, chat and `kernel/data` e2e on Postgres |
|---|---|---|---|
| 1 | clean | 550 passed (before its docs lines were applied) | 61 passed |
| 2 | clean | 551 passed | 61 passed |
| 3 | clean | 548 passed | 61 passed |
| 4 | clean | 543 passed | 60 passed |
| 5 | clean | 539 passed | 60 passed |
| 6 | clean (rule files only) | 539 passed | not run again: no code changes |

- **Commit 1** is green only with its `architecture.md:331` and `:343` lines in it, as the Shape says. Commit 4 likewise needs `:333`.
- **Commit 4** needs a transitional meter. It reads the new `LlmUsageRepository` and still `LlmPriceStore`, and its test holds its own two stored prices, as the price fixture arrives in commit 5. Commit 5 rewrites those lines. The Shape does not mention this; it is small and breaks nothing.
- On the final state `make link-check` reported 0 errors, and `make migration-check` and `make api-client-check` printed no difference.

## 7. The two races, on Postgres 18, five runs each

Both refreshes were held at a barrier until each had read the stored prices.

| Case | Result, 5 of 5 |
|---|---|
| Both change one stored price, all four written | both succeed; one listing stands whole (`2000 / 20000`) |
| Same, only the changed price written | both succeed; the row mixes the two (`3000 / 20000`), a price neither listing held |
| Both on an empty table | one creates both prices, the other dies; two rows stored |
| Two stored models, both changed by each refresh | both succeed; both rows from the same listing |

Decision 4 and question 2's table are both confirmed. With `transaction.run` taken out of the use case, the new atomicity case fails, so it does test the transaction.

## 8. The 28 findings

I checked each "fixed" row against the code, and each is there.
- **By a run:** R1's case (red without the transaction), R9 and D8 (TS377004 without the client), D3 (the user limiter's case goes red; I did not drop the budget limiter's check, only saw its new case pass), R2 (with a union body like today's in `ConfigToggle`, the empty environment's case and the `yes` case fail; the Shape says three fail, and my body was not its exact one).
- **By reading the code:** R4, R5, R8, R10 to R19, D1, D2, D4, D6, D9.
- **R7:** the exact lines are written and apply; D1 and D4 above are about their timing and one line left out.
- **R3, R6, D5, D7:** with the owner or on the roadmap, as the Shape says.

The proposed rule texts of questions 1 and 2 match what the runs show. The line cut from `one-source-per-fact` has no other mention in `.claude/rules` (`git grep "columns a write may set"`: that line alone), and no list of that kind is left after commit 5.

## 9. What this changes for L6's draft

- **It still fits.** `user-identity-draft.diff` and then `user-identity-leftovers.diff` apply on top of this revision. Type check, lint and format are clean, and 544 unit tests pass.
- **`doc-lint` then fails** at `docs/knowledge/architecture.md:332` and `:333`, which name `user/data/` files. L6 lists both lines but has not drafted them; they must land in its commit 2.
- **`application/CLAUDE.md` line numbers in L6's table are stale:** the file is 114 lines after L4, not 120.
- **Less to delete:** the `Set` and `<Name>Statement` words are already gone from the bullet on `user`'s `data/`, and the `Where.encode` bullet stands alone and stays.
- **L6's question 1 keeps its precedent:** the price refresh is a use case, and `Refresher` leaves the role list. L6's change to the `Authenticator` clause now edits a reflowed bullet.
- **If D1 is taken,** L6 is not affected: the final text is the same.

Not judged: `make check` whole, `make test-e2e` on the emulator, `apps/e2e` and `make llm-prices` against the live page (none run); Alchemy's config hook (not run); L6's `user-identity-commit1.diff` alone on top of this revision; the wording of the `docs/knowledge/` edits beyond the lines named here; the tests against the rules under `tests/`, which the Rules pass owns.

## The Design pass: its findings as it structured them

- **D1** [strict] `application/CLAUDE.md:16-21, :26-28; docs/knowledge/architecture.md:32 (Shape, 'Docs and instructions', commit 1)`
  - Claim: Commit 1 writes the final text saying only `user` keeps `data/` and `services/facade/`, while `usage` still holds `data/`, `services/<model>/` and `services/facade/llm-price-refresher.service.ts` until commits 4 and 5. In commits 1 to 4 the file contradicts itself (`:16` against the later bullet 'In user's and usage's `data/`'), and question 3's promise that a line changes in the commit that makes it false is not kept.
  - Cites: one-change-per-commit: "one deliverable unit of change and meaning, its tests and docs with it"
  - Evidence: shown: git ls-tree of application/supporting/usage and git show <commit>:application/CLAUDE.md on each of the rebuilt commits 1 to 4
  - Fix: Commit 1's text also names what `usage` still holds (`data/`, `services/<model>/`, `services/facade/`); commit 5 writes the final text. The glossary's Facade entry takes the same split.
- **D2** [Strong] `application/supporting/usage/infra/data/llm-price.repository.ts:14 and application/supporting/usage/domain/llm-price/llm-price.model.ts:37 (draft)`
  - Claim: `LlmPriceFields` and `LlmModelPrice` have the same shape since Decision 1 closed `model` at the insert, and the page's prices go straight into `prices.insert`. One type in the domain, imported by the repository, does the job, as row 3 already does for `LlmUsageFields`.
  - Cites: Shape's new Assumed line '`LlmPriceFields` and `LlmModelPrice` both stay'; row 3 as the neighbour
  - Evidence: shown: applied in my copy, six files, +15 -20; type check exit 0, lint and format clean, 353 unit tests of application and scripts passed
  - Fix: Declare `LlmPriceFields` (from the insert variant) in llm-price.model.ts, drop `LlmModelPrice`, and import the one type in the page client, `LlmPriceChanges`, the repository, the fixture and the use case's test.
- **D3** [form] `application/supporting/usage/infra/settings/user-llm-usage-limit.ts, comment on layerFromConfig (draft)`
  - Claim: The comment says 'Both are read as the layer is built', but while the toggle is off the dollars are never read, as `ConfigToggle.build`'s own comment says. A deployer who sets the dollars with the toggle off is told the key is bound when the code never reads it.
  - Cites: packages/config/config-toggle.ts, comment on build: "none while the toggle is `false` or unset, `setting` never read"
  - Evidence: read; the config-toggle test with the toggle `false` beside an unreadable value passes. Alchemy's config hook was not run
  - Fix: Write: 'The toggle, and the dollars once it is on, are read as the layer is built, so a Lambda's init reads them at the plan and Alchemy's config hook binds the deployer's into it.'
- **D4** [form] `application/CLAUDE.md:67-69 (the Shape says it needs no change)`
  - Claim: The Aggregates line ends 'usage appends each row alone'. After Decision 3 the price refresh is a command whose use case writes several price rows in one transaction and updates rows in place, so the line is untrue for prices. It was loose before this step, which is the one that makes the refresh a use case.
  - Cites: application/CLAUDE.md: "usage appends each row alone"; Shape Decision 3 and row 11
  - Evidence: read: usage/use-cases/refresh-llm-price.use-case.ts, storePrices piped through transaction.run
  - Fix: Write: 'usage appends each `LlmUsage` alone, and its price refresh's writes sit in its use case', in commit 5.

Not judged: `make check` whole, `make test-e2e` on the emulator, `apps/e2e` and `make llm-prices` against the live page (none run); Alchemy's config hook (not run); L6's `user-identity-commit1.diff` alone on top of this revision; the wording of the `docs/knowledge/` edits beyond the lines named in the report; the tests against the rules under `tests/`, which the Rules pass owns.

## The Design pass: the second reader's verdicts, whole

- **D1**: confirmed
  - What is true: The Shape's table puts the final text of `:16-21` and `:26-28` (and architecture.md:32, glossary Facade) in commit 1, while its own commit list keeps the Stores, `data/` and the refresher until commits 4 and 5. So in commits 1 to 4 the text says only `user` holds `data/` and only user and identity hold `services/facade/`, which is false of `usage`, and `application/CLAUDE.md:16` contradicts the later 'In user's and usage's `data/`' bullet of the same file. Question 3's promise is half kept: line 16 does turn false in commit 1 (`adapters/` and most of the facade move), but the parts about `data/`, `services/<model>/` and `services/facade/` are rewritten before they are false.
  - Evidence: usage-shape-v2.md:305-306, :330, :335 (all commit 1), :413 (the promise), :423-427 (what each commit moves). The reviewer's rebuilt commits in /private/tmp/claude-501/s/081770698815/scratchpad/design-pass-l4/w: `git ls-tree` of c1 13b59ade77, c2 5329156fd6 and c3 c409eeb62a lists data/llm-price.*, data/llm-usage.*, services/facade/llm-price-refresher.service.ts, services/llm-price/, services/llm-usage/; c4 39a8b2b19d still lists data/llm-price.*, the refresher and services/llm-price/. `git show <c>:application/CLAUDE.md`: line 16 '`user` holds `domain/`, `data/`…' beside line 101 (c1, c2) or 102 (c3, c4) 'In user's and usage's `data/`'. c5's file equals the shaper's final file (diff empty). Rule: .claude/rules/workflow/commit-scope.md, one-change-per-commit, strict, 'its tests and docs with it'. The owner's `Knowledge` was searched by keyword only; nothing found that settles it.
  - On the fix: The fix holds and breaks no rule line I found. Room exists: the rebuilt file is 117 lines at c1 and c2 and 118 at c3 and c4, under the cap of 120. Two places the fix text does not name need the same split: the import bullet `:26-28`, because usage's `data/` and `services/llm-price/` still import by the older layout until commit 5, and architecture.md:32. The wording 'usage still holds `data/`, `services/<model>/`, `services/facade/`' stays true through commit 4, as the price half remains.
- **D2**: confirmed
  - What is true: The two types are identical, not merely similar, once Decision 1 closes `model` at the insert, and the listed prices flow unchanged from `page.read()` through `LlmPriceChanges.diff` into `prices.insert`. The Shape keeps both by its own `Assumed` pick, marked as not yet reviewed, so no decision of the owner that I found settles it. This is a design judgement, not a rule break: no rule forbids two names for one shape.
  - Evidence: usage-shape-v2.md:374-376 (the Assumed line), :196-198, :217-224, :252-253. Probe in a temp copy of the shaper's tree, `const same: Equal<LlmModelPrice, LlmPriceFields> = true`: the type check raised no type error on it; with `= false` it failed with TS2322 "Type 'false' is not assignable to type 'true'". The reviewer's change (commit 4b39158248 in design-pass-l4/w, 6 files, +15 -20) applied to that copy: type check over all workspaces printed no error, `bun lint application` no problems in 143 files, `bun fmt --check` clean, unit tests of application and scripts 55 files, 353 passed. Neighbours: `RunFields` (application/core/chat/domain/run/run.model.ts:128) and `MessageFields` (message.model.ts:68) sit in the model's file and the chat's repositories or domain groups import them.
  - On the fix: The fix holds, with no change of behaviour (types only). The home fits argument-shapes-derive-from-the-model: its Applicability puts a shape 'a group and an adapter share' in the model's file, which overrides the general 'declared in the file of the unit that takes it'; here the page client makes it and `LlmPriceChanges` takes it. Row 3 is a neighbour for the reuse, not for the place: `LlmUsageFields` sits in its group's file because one group makes it. Rows 7, 8 and 9 and the Assumed line of the Shape must change with it. Cost: a later column the page does not list would have to be omitted for the page again.
- **D3**: confirmed
  - What is true: The draft comment says both keys are read as the layer is built, but `ConfigToggle.build` reads the dollars only through `Config.flatMap` when the toggle is `true`. While it is off or unset, `USER_SPEND_LIMIT_USD` is never loaded, so Alchemy's hook, which sets a key only when it is loaded at the plan, does not bind it. The first sentence of the same comment is right.
  - Evidence: Draft infra/settings/user-llm-usage-limit.ts, doc of `layerFromConfig`; packages/config/config-toggle.ts, doc and body of `build` (both in usage-shape-v2.diff). Probe with a recording ConfigProvider over the draft's `layerFromConfig`: `{ENABLED:'false', USD:'junk'}` gave none and loaded only [USER_SPEND_LIMIT_ENABLED]; an empty environment the same; `{ENABLED:'true', USD:'1'}` loaded both keys. Hook read, not run: repos/alchemy/packages/alchemy/src/Platform.ts:621-634, `ctx.set(key, …)` sits inside the provider's load of that path. Today's code, probed the same way, also does not load the dollars while the toggle is `false`, and its comment says only 'read as it is built'.
  - On the fix: The proposed sentence is true in both states and keeps the fact the Shape promised to keep (usage-shape-v2.md:165). It is a comment only, so no behaviour changes, and it adds a why, as comment-says-why (form) asks. The grade form is right.
- **D4**: partly
  - What is true: The substance holds: 'usage appends each row alone' is untrue for prices, since the refresh writes several price rows in one transaction and updates rows in place, and the drafted instructions leave the line as it is. Two points are off. The cited place is wrong: the Aggregates line is `application/CLAUDE.md:72-74`, while the Shape's '`:67-69` need no change' covers the end of the rule-groups bullet (`<Model>State`), so the Shape never speaks of the Aggregates line. And the step does not make the line untrue: today's `LlmPriceRefresher` already creates and updates in one transaction, as the finding half admits with 'loose before this step'.
  - Evidence: `git show HEAD:application/CLAUDE.md`: :65-69 rule groups, :72-74 'Aggregates: … usage appends each row alone.'; usage-shape-v2.md:316; usage-instructions-v2.diff shows the Aggregates bullet only as unchanged context. Draft use-cases/refresh-llm-price.use-case.ts, `storePrices` with `transaction.run` as its last argument over `prices.insert` and `prices.update`. Today: application/supporting/usage/services/facade/llm-price-refresher.service.ts, `prices.create` and `prices.update` piped through `transaction.run`; llm-price-store.service.ts inserts all new rows in one statement. docs/knowledge/architecture.md:232 already words it narrowly: 'a usage is appended alone'.
  - On the fix: The proposed text is true of the code after commit 5 and matches architecture.md:232 as the draft rewrites it. Commit 5 is the right commit for its second half, as the use case first exists there, and the final file has room at 114 of 120 lines. It should be anchored to `:72-74`. It is a `CLAUDE.md` fact line, so it falls under the Shape's question 3 (the Intent's No-go on instruction edits) and needs a row in that table, which now lists ten.

On the tags: none
