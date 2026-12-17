# Cross-check: the seven rule files read as one set

Lab `rules-cleanup`, L1 final, 2026-12-17. The seven rule files of this folder (`always.md`,
`principles-structure.md`, `principles-roles-naming.md`, `effect.md`, `typescript.md`,
`tests.md`, `data-and-deploy.md`) were read whole, together, after the five per-file passes; the
tree `/Users/v/lab/app-template` (branch `docs/rules-cleanup`, `fc554c4f7a`) was read only.
Written: the seven files (edits), `tiers.md` (table, counts, round 5), `project-lines.md`,
`alignment.md`, `settled-cross.md`, `settled.md`, this file. One slip: a copy of the files was
written to a sibling folder outside this one (`scratchpad/audit/apply-set-before-cross/`) and
removed at once, before any edit; nothing else was written outside this folder.

## 1. Duplicates and pulls across the set (item 1)

Thirteen found and ended; each choice, its other side and cost is a row of `settled-cross.md`.

| # | rules | kind | what changed |
|---|---|---|---|
| 1 | not-found-is-a-value-below-its-reader / error-carries-what-its-readers-read | one requirement twice (the not-found key), and a pull (error-carries asked the key on a credential read, not-found forbids it, strict) | error-carries drops "(for a read by either of several keys, the key it was read by)"; its Applicability: the key of a failure for an absent record is outside it, its text naming the key it carries, else what failed |
| 2 | variation-by-a-closed-key-is-a-total-table / effect-module-for-the-shape | pull (`Match.valueTags` required by one, a "choice between calls" for the other) | total-table's Applicability: a match over a literal key stays a choice; a match over a tagged union's variants, arms one object keyed by the tags and checked total, is such a table |
| 3 | one-source-per-fact / invariant-held-by-the-database | pull ("may be looser" against "a `check` for each check SQL can state") | one-source: "no copy, and no test compares it …; what the storage must declare is outside this rule" |
| 4 | minimal-inside-each-unit / one-source-per-fact | one requirement twice (near-copies become one) | minimal: "merging them into one unit over that value needs no proposal" |
| 5 | started-work-always-ends / delivery-is-safe-to-repeat | one requirement twice (work a dead handling left started), and two readings of "ends it, as the earlier handling would have" | started-work keeps it, "with the failed status, as above"; delivery: requirement cut, Applicability says it is outside |
| 6 | test-support-stays-in-tests / layers-are-statics-of-their-service, minimal-inside-each-unit | pull (Purpose "production runs without its tests' doubles" against `static layerTest` on the class) | test-support: Applicability, a double declared as a variant of its unit's construction is no test support; Purpose: production loads no test support |
| 7 | layers-are-statics-of-their-service / unit-closes-over-its-own-dependencies | pull (`layer` for every service against no closed unwrapped construction) | layers' Applicability: a service whose only closed construction is a wrap has no `layer` |
| 8 | wrap-or-compose-by-who-needs-it / unit-closes-over-its-own-dependencies | one break, two findings (a leftover unwrapped construction) | wrap-or-compose: "Which constructions of the wrapped unit remain is not decided here." |
| 9 | write-names-its-rows / repository-question-is-a-where | one requirement twice (no where matches every row) | write-names drops "never through a filter that could match every row"; the where's type is outside it |
| 10 | behaviour-only-as-asked / comment-says-why | a reading as a ban on a why-comment | "its plan or its message states … (a comment in the code does not count)" |
| 11 | alignment rows at `packages/aws/queue/message-queue.ts:97` | the two target names pull apart | `alignment.md`: the setting change first, the layer named for the source left, not `layerClientFromEnvironment` |
| 12 | placement against the 120-line limit | data-and-deploy's Data section (250 rule-block lines) unsplit; tests' three test-code files unnamed, one about 175 | split named in both placement notes: data 76 / 86 / 89 / 44; tests 99 / 76 / 65 / 97 / 23 / 31 / 16 |
| 13 | project lines A11 (two versions) and the tests pass's `layerNoDeps` line | one fact twice, and a line restating two rules | one A11; the `layerNoDeps` line dropped |

Checked and left (no second requirement, or the narrower rule already names its scope): the
pairs transport / failures-handled (a declared answer), flow-commits / write-opens (who opens the
transaction), fact-sent / effect-write-to-its-follow-up (principle and idiom), status-move /
concurrent-rule / update-writes-only (the write as read, under a guard), record-written /
implied-value / invariant-held (a value other rows imply, a key over the pair), json-schema
annotation / test-checks-a-requirement (the document is an outcome, not restated code),
check-change / claim-only (the narrower names its probe), K7 / minimal's dead code (`kernel/data`'s
entry exports the file part, `kernel/data/index.ts:6`, and K7 states the purpose, so the rule's
"offers on purpose" holds).

## 2. Five fields, tiers, harm in the Purpose (item 2)

- 105 rules, each with Subject, Requirement, Applicability, Purpose and Tier: a script over the
  seven files' `### ` blocks found 0 missing.
- Each Tier fits `tiers.md`'s definitions (strict: a bug, data, security, an irreversible
  contract, the structure; form: reading and consistency). Counts by the `Tier:` lines: strict 41,
  form 26, split 38.
- A strict clause names its harm in the Purpose: 23 Purposes stated only the gain and now name the
  harm: claim-only-what-was-seen; wrap-provides-the-same-tag; effect-module-for-the-shape (`===` on
  records compares references; `JSON.stringify` throws on a `bigint` and on a cycle, both seen by
  `node -e` printing `TypeError` twice); absence-spelled-by-its-kind (a key set to `undefined`
  overwrites a present value in a spread, seen by the same run printing `{}`);
  error-carries-what-its-readers-read; invariant-lives-in-the-schema; plumbing-is-functions-and-a-preset;
  service-only-for-what-the-context-gives; business-rule-is-pure; module-publishes-a-small-surface;
  method-applies-its-own-rules; domain-lives-in-modules; depend-toward-stability;
  variation-by-a-closed-key-is-a-total-table; transport-stays-in-the-handler;
  one-unit-per-actor-and-aggregate; name-and-body-say-one-thing; not-found-is-a-value-below-its-reader;
  failures-handled-once-in-a-tail; message-names-the-fact; concurrent-rule-is-a-guard-in-the-write;
  unit-test-doubles-only-its-boundaries; stored-record-declared-once. test-support-stays-in-tests'
  Purpose was reworded with row 6 above.

## 3. No application path, symbol or link (item 3)

`grep -nE '\]\(|[a-z-]+\.(ts|tsx|md)\b|/[a-z-]+/'` over the seven files, before this pass: 56
lines (principles-structure 29, principles-roles-naming 20, tests 5, effect 1, data-and-deploy 1);
it misses `**` patterns, so `grep -nE '[a-z]+/\*\*'` was run beside it. This application's hits,
all cleared:

- the `paths:` patterns of this project's folders in every placement note: `effect.md:1`,
  `typescript.md:1`, `principles-structure.md:1,15,21,29-31`, `principles-roles-naming.md:1` and
  its table's "the six code folders' `**/*.ts`" cells, `tests.md:3-17`, `data-and-deploy.md:1`;
  they moved, whole, to `project-lines.md` › Placement, and each note now says the scope in words;
- this lab's work files: `principles-structure.md:5` (`allocation.md`), `:8`
  (`project-lines-structure.md`), `:791` (allocation §1.1, §5 P12), `:806`
  (`settled-structure.md`, `alignment-structure.md`); the preamble's S-ids and the roles
  preamble's P4, P9, C2, C4, C5 (research ids) went with them, the structure table now naming its
  rules.

After: 52 lines match, none this application's: the set's own rule-file names (`units.md`,
`flows.md`, `tests/cases.md`, `effect/modules.md`, `data/tables.md` …) and three neutral examples
(`DELETE /addresses/:id`, `DELETE /orders/:orderId/addresses/:id`, `order-store.service.ts`). No
Markdown link (`grep -c '\]('` → 0 in all seven). A grep for this application's names (`Chat`,
`Llm`, `Run`, `AppEnv`, `RowCodec`, `DbFilter`, `Keyed`, `Transaction`, `floci`, `Messager`,
`Replier`, `@app-template`, `kernel`, `WORKAROUND`, …) finds none inside a rule block.

## 4. Project lines (item 4)

The pattern `project's|its instructions|the project (runs|pins|adopts|uses|keeps)` inside the rule
blocks finds 36 lines; each was read and maps to a line of `project-lines.md`:

| rule-file line | rule | line |
|---|---|---|
| always 7, 46-47 | two-rules-pull-apart, library-facts | definitions of "the project's instructions"; no fact |
| always 34-35, 39 | library-facts-from-the-pinned-version | C6 |
| always 44 | library-facts (a tool kept as an image, at its tag) | C11, which named the emulator but not its pin: the cross-check added the pin (`repos/alchemy/packages/aws/src/Local/Floci.ts:49`) |
| always 59 | claim-only-what-was-seen | C9 |
| structure 230 | dependencies-point-one-way | C1, A1, A3, K1, G1, P2 |
| structure 238 | dependencies-point-one-way (a library's place) | C2 |
| structure 241 | dependencies-point-one-way (an edge the folder names) | A1's last sentence, scripts' kept import row |
| structure 295-296 | files-sit-with-what-changes-with-them | A1, C7 |
| structure 316 | depend-toward-stability | A2 |
| structure 321 | depend-toward-stability (an edge the folder names) | none needed: no such edge exists |
| structure 511 | comment-says-why | new root line (the `WORKAROUND(` marker) |
| structure 599 | new-abstraction-copies-its-precedent | C6 |
| roles 161 | flow-commits-whole-or-writes-nothing | A7 |
| roles 220, 280 | fact-sent-after-its-commit, message-names-the-fact | A9 |
| roles 328-338 | name-carries-its-role | A4, C4 |
| roles 467 | one-concept-one-form | C5 |
| effect 28 | effect-module-for-the-shape | new root line (`type-fest`) |
| effect 60 | effect-module-for-the-shape | A15 |
| effect 266 | service-key-is-unique-by-its-path | C10 |
| tests 107 | backend-behaviour-proven-on-the-backend | C11 |
| tests 182, 285 | case-owns-its-environment, test-support-lives-with-its-users | C7 |
| tests 294 | test-support-lives-with-its-users | no fact ("a library's own test helpers are not the project's") |
| tests 323 | check-change-seen-failing | C9 |
| data 102 | storage-crossed-in-one-place | A8 (rows), K4 (`Where.encode`) |
| data 235 | drizzle-where-is-its-filter | K4 (`DbFilter.encode`) |

`project-lines.md` holds 53 lines: root 13, `application/` 18, `kernel/` 10, `apps/` 7,
`runtime/` 2, `packages/` 1, `scripts/` 2 (kept), plus the Placement table. Merged without
duplicates: C7, C11, A6, A7, A9's neighbours, A11, A12, P4, P6 and the `aggregate` line each came
from two or three passes. Changed here: A11 (two versions merged), C11 (its pin). Dropped: the
tests pass's `layerNoDeps` line (a restatement of two rules).

## 5. Alignment and settled lists (item 5)

- `alignment.md`: 457 places under 27 rules (strict clauses 60, form 397), 439 distinct
  `path:line`, merged by script from the five lists, every row kept and each list's total matched
  (structure 157, roles 14, effect and typescript 111, tests 158, data 17). 18 places sit under two
  rules; one pair pulls (`message-queue.ts:97`, row 11 above), the rest are one change or two
  independent edits. The cross-check's rule edits add no place: rows 1-10 above end at code that
  already holds (3 `Match.valueTags` sites, `db-transaction.ts:22`, `chat-messager.service.ts:129-174`,
  the Run a dead worker left, which `reply` fails).
- `settled.md`: 104 choices, 91 from the passes (data and always 10, structure 13, roles 20,
  effect and typescript 33, tests 15) and 13 of the cross-check; four per-pass rows the
  cross-check touched are named at its head.

## 6. `tiers.md` (item 6)

Table rewritten: 105 rows, each restating the `Tier:` line now in its rule; counts per folder;
a round-5 section lists what moved (static-calls-static strict → split, the descending index
counted as form, callback's strict clause narrowed, the interrupt and the root read joining
strict clauses, the not-found key, test-support's cost, write-names' where) and quotes the
owner's "Form on new code" beside the neighbour test.

## 7. Still reads two ways

- **`aggregate`**: the set uses it for the one writer's aggregate of records (one-owner-per-record,
  the `Aggregator` role) and for the totals verb (verb-marks-the-kind-of-work, the `Store` and
  `Repository` rows), the pun one-concept-one-form bans. The owner chose the verb (settled roles
  row on the `Repository` row); only the project line qualifies it. Left: changing it is the
  owner's word against his own.
- **comment-says-why's role words** ("a fake, a mock, a stub, a recorder, a fixture, a helper")
  against double-is-the-plainest-for-its-job's kinds (stub, recorder, scripted sequence): a doc
  saying "fake" is not refused by either, but a reviewer may hold it to the doubles' vocabulary.
- **repository-question-is-a-where's form clause "no filter after the read"**: after a read with
  a limit, a filter in code returns fewer rows than asked, a wrong answer, which the strict
  definition would cover; tiered form as the data pass left it.
- `tiers.md`'s definition of the form test still states only the neighbour test for accepted
  code; the owner's "Form on new code" is quoted in round 5, not merged into the definition.
- A9 restates fact-sent-after-its-commit's "carrying ids only"; consistent, left as drafted.
