# The review of what the revision of L6's Shape (`user` with `identity`) added
Rules and Design, each a `reviewer` on `opus high` in a fresh context, each followed by a second
reader (a `researcher` on `opus high`) told to refute its findings; four agents, 913,422 tokens,
161 tool calls, about 17 minutes, 2026-12-23, on `refactor/chat-domain-unions-L4`. Its range is
what the revision [user-identity-shape-v2.md](user-identity-shape-v2.md) added to the draft the
first review ([user-identity-shape-review.md](user-identity-shape-review.md)) read. Kept as the
agents returned it: first each finding in one line with the second reader's verdict, then each
pass's report whole, then each verdict whole. The decisions on the findings are in `lab.md`,
not here.

## Rules: 7 findings
- R1 [strict] .claude/rules/principles/records.md:56-57 (user-identity-rule-v2.diff; the Shape's question 1) — The proposed line, "A use case of one module that needs another module's command calls that module's use case", also covers two cases other rules send elsewhere: a use case that writes its own module's records too (that flow belongs above the modules) and a flow that needs no answer (that is an event). "As a use case above modules does" also restates a clause of another rule. — cites rules-agree-where-they-meet: "they never ask for different things in one case"; cross-module-flow-is-one-use-case; sync-call-or-event: "Otherwise an event"; one-home-per-requirement (module-flows.md:35, "a module's own use case included") — PARTLY: The event case and the restatement hold. "Needs another module's command" does not carry the condition of `sync-call-or-event` ("needs the answer or must not finish without the work"), so the line also orders a call where that strict rule asks for an event. "As a use case above modules does" paraphrases "a module's own use case included". The own-writes case is already excluded by the bullet directly above the new line ("A command whose writes span two modules is outside this rule"); it is misread only if the new line is taken without that bullet. — fix note: The proposed fix does not hold as worded. "Needs the answer" copies half of `sync-call-or-event`'s condition and drops "or must not finish without the work", so it is itself a partial second copy (`one-home-per-requirement`). A text that leaves the when and the who to the other rules avoids this: "Where a use case calls another module's command, it calls that module's use case; inside one module a use case calls no other use case." The bullet above keeps the own-writes case out. Any version is a rule edit and needs the owner's yes on question 1.
- R2 [strict] user-identity-shape-v2.md:254 (Commits, in order, 3) — The first use case that calls a use case is written in commit 2 (commit 1 still calls UserStore), but the rule line that allows it lands in commit 3, beside the removal of two unused types, which is another meaning. — cites one-change-per-commit: "one deliverable unit of change and meaning, its tests and docs with it" — CONFIRMED — fix note: Holds. The remark on L4 is true of usage-shape-v2.md:414 but already settled: lab.md, L4's Notes, "The details of questions 1 and 2 move to commit 5, with the code that needs them." So this fix makes L6 follow the decision taken for L4; nothing new to ask there. If the owner answers no to L4's question 3, the line waits with the others.
- R3 [strict] application/package.json:27 (row 10; commit 1) — The revision adds the entry "./user/testing" to the manifest's exports, an import boundary that refuses code, and neither the Shape nor its visible check names a probe seen refused. — cites check-change-seen-failing: "each ban the change can affect is seen failing on one probe"; .claude/CLAUDE.md lists `package.json` `exports` among the checks that refuse code — CONFIRMED — fix note: Holds and changes no behaviour.
- R4 [form] kernel/data/__e2e__/user/user.table.e2e.ts:26-27 — The moved case "accepts a hash over every lower-case hex digit" sets its user and makes its act with no blank line between them. It is the case the roadmap's L12 item records as open, and the instructions diff deletes that item as ended. — cites case-reads-whole: "with a blank line between each part it has"; docs/knowledge/roadmap.md:1145-1146 — CONFIRMED — fix note: Holds: a blank line moves and nothing else changes. It also matches the two other cases of the same file, which put the user's insert directly under `const db`. The tier is form, and the neighbour chat.entity.e2e.ts joins the two in its cases at :26 and :40, but a pass that brings accepted code in line reads the clause from its text.
- R5 [form] application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:57-64; application/generic/identity/__tests__/services/identity-authenticator.test.ts:73-82 — The fix of the first review's R3 copied the steps that hash a secret by Web Crypto and hex-encode it into a second test file. The comment that says why the service's Digest is not used stayed in the first file only. — cites test-support-lives-with-its-users: "A helper is written only where the cases of two or more test files would each repeat its steps without it, and then once, in the shared test support" — CONFIRMED — fix note: Holds. `hashOf(secret)` fits the naming rule, whose example for a test's helper is `totalsOf(rows)`. The file would be `identity.test-util.ts`, a suffix on the closed list. The helper must keep Web Crypto and not take the service's `Digest`, or the check stops being independent. The literal `sentSecretHash` in the authenticator's test can stay.
- R6 [strict] application/CLAUDE.md:55-56 as the Shape words it (commit 1) — In "it recognises a caller by a credential (`authenticate`) and makes a new one (`generateSecret`)", "one" can be read as a new caller, which is the work of RegisterUserUseCase, not of this role. — cites line-read-two-ways-has-an-example — PARTLY: The grammar does allow "one" to mean a caller. But the nearest noun is "credential", and the method named in the same clause, `generateSecret`, shows that a secret is made, not a user. A reader is unlikely to apply the line the second way, so this is a wording improvement more than a strict break. — fix note: Harmless and clearer. The cited rule literally asks for an example, not a rewording, but a line that no longer reads two ways needs none. "Makes a new credential (`generateSecret`)" is enough: the glossary calls the secret itself the credential, so "a new credential with its secret" gives the word a second sense. If taken, the wording under question 3 and in the docs table changes with it.
- R7 [form] application/CLAUDE.md:104 on the full stack (:118 in the tree today) — The revised glossary says an entity is the bucket's record alone and a table's record has none, but this line still names a repository's recorder `record<Entity>Writes(…)`. The docs table misses it. — cites rules-agree-where-they-meet: "a word keeps one sense across the set"; docs/knowledge/glossary.md, Entity, as user-identity-instructions-v2.diff words it — PARTLY: The line does stay as `record<Entity>Writes(…)` on the full stack, and the Shape's docs table does not list it, while the revised glossary keeps Entity for the bucket's record and the recorders are named for models (`recordChatWrites`, `recordMessageWrites`, `recordRunWrites`). The cited clause fits loosely: its Subject is two rules and the words they share, whereas here a `CLAUDE.md` line meets a glossary entry written for people. The word also survives elsewhere: kernel/CLAUDE.md:26 on the same stack still says `data/<topic>/<entity>.table.ts`. — fix note: `record<Model>Writes(…)` is right, matches `<Model>Policy` and `<Model>Factory` in the same file, and changes no behaviour. Alone it does not give the word one sense: kernel/CLAUDE.md:26 sits in the paragraph the same diff rewrites and keeps `<entity>` for a table. architecture.md defines its own `<entity>` placeholder at :481, so it can stay.
### Rules: tags
- [pull] Decision 2 and question 1: identity's use case calls user's use case — .claude/rules/principles/records.md:42 "Every write of an aggregate's records but a plain act's is a step of such a use case"; lab.md:1060 (parts 75, 77) "a class with I/O that any use case may call is a service"
- [pull] Decision 8: the instruction lines change in the build's commits — lab.md:25 "No edit of a rule or a `CLAUDE.md` line before the code is accepted"; one-change-per-commit "its tests and docs with it"
- [open] Assumed 2: who makes a new secret, `generateSecret` on the authenticator — name-carries-its-role; one-source-per-fact rules out only a second definition of the hash
- [open] Question 2: `UserSecretBytes` folded into the authenticator's file — minimal-inside-each-unit: "whether two units hold one purpose is the owner's judgement"
- [open] Decision 9: no new security hole, loss of stored data or irreversible contract — no line settles it; .claude/skills/lab/SKILL.md:150 asks that such a case be named
- [decided] Decision 6: `UserSecret` keeps no schema — invariant-lives-in-the-schema: "a brand is `Schema.brand` … where … a port or a use case takes the value"
- [decided] Decision 1 and question 3: `recognise` becomes `RecogniseUserUseCase`, and the `Authenticator` line gains `generateSecret` — command-runs-in-its-use-case, strict; name-carries-its-role
- [decided] Decision 3: the user and its credential are two writes in one transaction, ordered by `RegisterUserUseCase` — write-opens-no-transaction: "Rows that must commit together are one write per table"; command-runs-in-its-use-case
- [decided] Decision 4: the credential row gets no model and no repository — one-repository-per-record: "A stored row that no model declares and that is written only with its parent's record"
- [decided] Decision 5: `UserSecretHash`, a branded string of 64 lower-case hex digits — invariant-lives-in-the-schema, strict
- [decided] Decision 7: `IdentityUnknownError` gets a `message` — error-carries-what-its-readers-read, form
- [decided] Assumed 1: `user` publishes `UserReader`, not `UserRepository` — unit-keeps-one-purpose: "a published surface that keeps inner units out of its callers' reach"; the `Reader` role in application/CLAUDE.md
- [decided] Assumed 3: `insert()` takes nothing and `insertCredential` answers its fields — write-names-its-rows: "with an insert's given fields"; repository-question-is-a-where
- [decided] Assumed 4: the name `RecogniseUserUseCase` — name-carries-its-role: `<Verb><Object>UseCase`; .claude/CLAUDE.md: "A user is an anonymous browser recognised by its user secret"
Second reader on the tags: One tag I would change. Decision 2 with question 1: `open` (needs taste), not `pull`. `.claude/agents/reviewer.md` gives `pull` to two lines that pull apart where `two-rules-pull-apart` leaves the pick to the owner, and that rule does so only where both losses are concrete harm; here both options keep the same transaction inside `user`, so neither loss is one. No line settles the pick either: `command-runs-in-its-use-case` says a use case orders the writes, not who may call that use case, and lab.md:1060-1062 places shared classes in `services/`. The second reader of the first review also said `open` (user-identity-shape-review.md:38). The outcome is the same: question 1 still goes to the owner. The other tags I would leave as they are. Decision 9 is a statement rather than a pick, as its note says, so its tag carries no choice.
Not judged: The docs/knowledge/ text of commit 1 (named in the Shape's table, not written out). application/generic/user/__e2e__/infra/data/user.repository.e2e.ts and kernel/data/__e2e__/user/user.table.e2e.ts were type-checked and read, not run.
## Design: 5 findings
- D1 [Strong] application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:57; application/generic/identity/__tests__/services/identity-authenticator.test.ts:74 — The fix of R3 copied the Web Crypto steps that build a secret's expected credential into a second test file. Two files now repeat the same helper steps. — cites test-support-lives-with-its-users (form): "A helper is written only where the cases of two or more test files would each repeat its steps without it, and then once, in the shared test support" — CONFIRMED — fix note: Holds. The expected value stays independent of the service's Digest, `.test-util` is on the closed suffix list, and chat already has chat.test-util.ts. Two details. In commit 1 UserSecretHash does not exist yet and UserCredential comes from user's root entry, so the helper returns a plain string hash there and changes its import and gains UserSecretHash.make in commit 2. The comment 'by Web Crypto, apart from the service's Digest' moves to the helper's doc.
- D2 [Strong] Shape, Commits, in order, item 3 — Commit 3 holds two unrelated changes: the dead types Keyed and FilterOf removed, and the rule line of question 1. The rule line explains a call that first appears in commit 2; in commit 1 RecogniseUserUseCase still calls UserStore.create. — cites one-change-per-commit (strict): "one deliverable unit of change and meaning" — PARTLY: Commit 3 does hold two unrelated things: the removal of Keyed and FilterOf, and question 1's rule line. The rule line describes a use case calling another module's use case, which first appears in commit 2, since commit 1's RecogniseUserUseCase calls UserStore.create. Row 12 can move to commit 2, which removes the last user of both types. The proposed separate commit for the rule line does not hold: its precedent, commit 6 of L4's v2 Shape, was replaced by the main session's decision at L4.9, which moves the details of L4's questions 1 and 2 to commit 5, 'with the code that needs them'. — fix note: Row 12, with its architecture.md line on Keyed, into commit 2: holds. For the rule line, following L4.9 means commit 2 as well, on the owner's yes, beside the call it explains; commit 3 then disappears. A separate rule commit would be green too, but L4 and L6 would then follow two practices. The Tier line names 'whole and green, one author a commit' as strict and does not name the 'one unit of meaning' part, so the grade is open to reading.
- D3 [form] kernel/data/data-where.ts:72; packages/schema/schema-row-codec.ts:92; docs/knowledge/architecture.md:334 — These three texts say a service encodes the where or codes the rows. UserStore is the last service that does once L4 is built, so commit 2 makes them false, and no row or docs line of the Shape covers them. — cites comment-says-why: a comment a change makes wrong goes; L5's finding kernel-5 — PARTLY: Two of the three texts become wrong with commit 2. Where's class doc says a service's where is one 'which its repository takes as Drizzle's filter object', and SchemaRowCodec's doc says 'How a service codes a model's rows'. After L4 and L6 only repositories do either. The architecture.md line, 'a service's where as its repository's filter', can still be read as true, because a service still passes the where that becomes the filter; it is imprecise rather than false. The two docs are already only half true today, as chat's repositories encode and code rows themselves. No row or docs line of the Shape covers any of the three. — fix note: Rewording in commit 2 holds and changes no behaviour. Leaving it to L5's unit 3 needs an explicit addition: that unit takes 'kernel-5 (three docs)' (research/l5/report.md:100), which leaves out the Where doc, and kernel-5 never named the other two texts. A wording with no caller in it, such as kernel-5's 'a where of model values, as Drizzle's filter object', does not go stale when the caller changes. comment-says-why covers comments in code only, so it does not bind the architecture.md line; that one is a docs fix by judgement.
- D4 [strict] Shape, Docs and instructions — The Shape says all lines are written out in user-identity-instructions-v2.diff, but that diff holds only the final text. Commit 1's wording of application/CLAUDE.md:16-20 and :25-26 stands only in the table, and its lines in architecture.md, glossary.md and roadmap.md are only described. — cites claim-only-what-was-seen — PARTLY: The sentence 'All are written out in user-identity-instructions-v2.diff' is false for commit 1's interim text. The interim wording of application/CLAUDE.md :16-20 and :25-26 is written only in the Shape's table. The interim architecture.md lines ('the older cut names user alone') and the glossary's Facade entry ('names user alone') are only described. But not all of commit 1's docs lines are missing: the Authenticator line, the glossary's Identity entry and the roadmap's recorders' item are in the diff, in wording that already fits commit 1. — fix note: Holds, and matches the decision on L4's R5 with D1 (lab.md:765-767): commit 1 writes an interim text, a later commit the final one. Only the missing pieces need writing or handing over: application/CLAUDE.md :16-20 and :25-26, already worded in the table, and the architecture.md and Facade lines.
- D5 [Worth exploring] Shape, Questions, question 3 "If no" and question 1 (b) — The cost of a no lists rows and omits the docs lines that fall with them. For question 3 these are the Authenticator line and the glossary's Identity entry; for question 1 (b), the lines that name RegisterUserUseCase. — cites Shape, question 3 and question 1; the lines in application/CLAUDE.md:55-56 and :66, docs/knowledge/architecture.md:167 and :229, docs/knowledge/database.md:174 and :318, docs/knowledge/glossary.md:37-38 — PARTLY: Neither question's cost of a no names the docs lines that would change with it. Question 1 (b) lists only rows 4, 6 and 8 with their tests, while five lines name RegisterUserUseCase. Question 3's 'If no' lists rows 7 to 10 and omits the glossary's Identity entry, which names RecogniseUserUseCase. The Authenticator line is not really hidden: question 3 itself asks whether that line gains the verb, so a no plainly takes it back. — fix note: One sentence in each question holds and breaks no rule. It is a completeness gap that changes neither recommendation, and the finding cites no rule. Under a no to question 3 the glossary's Identity entry would keep `recognise` on the authenticator. Under question 1 (b) the five lines would name the new service instead of going away, and question 1's rule line would not be written.
Not judged: make test-e2e, apps/e2e and the full make check (they need a stage); commit 1 with its docs lines (no diff holds them); question 1's rule line as an instruction to an agent (no replay run).

---

# The Rules pass: its report, whole

# Rules pass: what the revision of L6's Shape added or changed

**7 findings: 4 strict, 3 form.** None asks for a redraw. Two are in the rule line of question 1 and where it lands. Two are test form. Two are single words of `application/CLAUDE.md`. One is a missing probe. Every clause was read from its text (`tier-sets-how-a-rule-is-read`, a pass over accepted code).

Of the 17 findings that section 3 of the Shape does not leave to the owner or outside the step, the code fixes all as their second readers said. R3's and R9's fixes each leave a new form break (R5 and R4 below), and R5's wording reads two ways (R6 below).

## What I ran

All in clones outside the tree, since removed. The e2e was not run.

| Tree | Type check, lint, format, doc-lint | Unit |
|---|---|---|
| L4's two diffs + `user-identity-commit1-v2.diff` | clean | 540 passed |
| L4's two diffs + rows 1 to 10 + instructions + row 11, without row 12 (commit 2 as its own tree, which the Shape lists as unverified) | clean | 544 passed |
| The whole stack, all six diffs | type check and lint clean; doc-lint gave only links into `docs/tickets/`, which that copy lacks | 544 passed |

- Commit 1 was checked as code only. The text of its `docs/knowledge/` lines is not written out anywhere, so I could not build that part.
- Mispaired `credential` and `secret` (two `generateSecret()` calls): type check passes, 1 failed, 48 passed. R3 with D1 is fixed.
- `git grep -nE "UserStore|UserEntity|Keyed|FilterOf|services/facade" -- application apps kernel packages` on the whole stack prints nothing.

## Findings

### Strict
- **R1** `.claude/rules/principles/records.md:56-57` (`user-identity-rule-v2.diff`) — `rules-agree-where-they-meet` — strict. "Needs another module's command" also covers two cases that other rules send elsewhere:
  - The use case writes its own module's records too. `cross-module-flow-is-one-use-case` puts that flow above the modules.
  - The flow needs no answer. `sync-call-or-event` says "Otherwise an event".
  - "As a use case above modules does" also restates `module-flows.md:35`, "a module's own use case included" (`one-home-per-requirement`).
  - Fix: the text under "The proposed texts".
- **R2** Shape, "Commits, in order", 3 — `one-change-per-commit`: "one deliverable unit of change and meaning, its tests and docs with it" — strict. The first use case that calls a use case is written in commit 2; commit 1 still calls `UserStore`. The line that allows it lands in commit 3, beside the removal of two unused types. Fix: on a yes to question 1, put the line in commit 2. L4's Shape also keeps its rule edits for the last commit, so the owner's answer to its question 3 should cover both.
- **R3** `application/package.json:27` — `check-change-seen-failing` — strict. The new `"./user/testing"` entry changes an import boundary in a manifest, and neither the Shape nor its visible check names a probe. Fix: one line in commit 1. I saw the probe refuse: with the entry added, an import of `@app-template/application/user/testing/user.test-fixture` gives TS2307.
- **R6** `application/CLAUDE.md:55-56` (commit 1) — `line-read-two-ways-has-an-example` — strict. In "it recognises a caller by a credential (`authenticate`) and makes a new one (`generateSecret`)", "one" can be a new caller. Registering a caller is `RegisterUserUseCase`'s work. Fix: "and makes a new credential with its secret (`generateSecret`)".

### Form
- **R4** `kernel/data/__e2e__/user/user.table.e2e.ts:26-27` — `case-reads-whole`: "with a blank line between each part it has" — form. The "accepts a hash" case sets its user and makes its act with no blank line between. This is the case the roadmap's L12 item records as open (`user.repository.e2e.ts:92-102`, checked at `b90981661c`). The revision moves it unchanged and deletes the item as ended. Fix: move the user's insert up beside `const db`, then a blank line, then the credential's insert. `kernel/data/__e2e__/chat/chat.entity.e2e.ts:26` has the same form and is outside the range.
- **R5** `application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:57-64` and `…/services/identity-authenticator.test.ts:73-82` — `test-support-lives-with-its-users`: "where the cases of two or more test files would each repeat its steps without it, and then once" — form. The fix of R3 copied the Web Crypto digest and its hex encoding into a second file; the comment that says why it avoids the service's `Digest` stayed in one. Fix: one helper in `identity/__tests__/testing/`, named for what it gives (`hashOf(secret)`), with that comment as its doc.
- **R7** `application/CLAUDE.md:104` on the full stack — `rules-agree-where-they-meet`: "a word keeps one sense across the set" — strict by its Tier, graded form here because only a name's spelling is at stake. The revised glossary says a table's record has no entity, but this line still names a repository's recorder `record<Entity>Writes(…)`. Fix: `record<Model>Writes(…)`, in commit 2.

## The proposed texts, by the `rules-check` questions

| Text | Can it go in as written? |
|---|---|
| `application/CLAUDE.md:16-20` and `:25-26` (commit 1) | yes |
| `:55-56` (commit 1) | no: R6 |
| `:7`, `:16-20`, `:21`, `:25-26`, `:27` (commit 2) | yes |
| `:60-61`, `:70`, `:81`, `:99-100`, `:101-103` (commit 2) | yes |
| `:104`, not in the Shape's table | needs R7's word |
| `kernel/CLAUDE.md:27` | yes |
| Row 11, the glob out of four rule files | yes: `git ls-files ':(glob)application/*/*/data/**'` prints nothing after commit 2 |
| The line of `command-runs-in-its-use-case` | no: R1 and R2 |

The rule's line that can go in, in a neutral domain and naming no other rule:

> A use case that writes no record of its own module, and whose flow needs the answer of another module's command, calls that module's use case; inside one module a use case calls no other use case.

`application/CLAUDE.md` ends at 106 lines, `kernel/CLAUDE.md` at 40 and `records.md` at 76, each within 120.

## Each rule file

- `always/always.md`: none. The bend of parts 75 and 77 is now named and asked.
- `always/rules-for-rules.md`: R1 (`one-home-per-requirement`). The rest, none.
- `data/models.md`, `data/tables.md`: none. The table's hash check stays right, as no schema runs at the credential's write.
- `data/repositories.md`: none. `insertCredential` now answers its fields.
- `deploy/deploy.md`: none.
- `effect/errors.md`, `effect/functions.md`, `effect/layers.md`, `effect/modules.md`: none.
- `effect/schemas.md`: none new. `UserSecret` is decided.
- `principles/arguments.md`, `business-rules.md`, `choices.md`, `comments.md`, `deliveries.md`, `deployed-names.md`: none.
- `principles/failures.md`, `flows.md`, `functions.md`: none.
- `principles/imports.md`: none. `entry-import-measures-the-reload` is inconclusive, as before: no measure is given.
- `principles/module-edges.md`, `modules.md`: none.
- `principles/module-flows.md`: none in the code. R1 is the pull with its two rules.
- `principles/names.md`: none.
- `principles/records.md`: R1.
- `principles/services.md`, `simplicity.md`, `steps.md`, `units.md`, `words.md`, `writes.md`: none.
- `rules-for-rules/layers-and-form.md`: R6.
- `rules-for-rules/set-and-loading.md`: R1, R7.
- `tests/backend.md`: none. Each constraint keeps its case.
- `tests/cases.md`: R4.
- `tests/checks.md`: R3.
- `tests/doubles.md`: R5.
- `tests/effect.md`, `tests/source.md`, `tests/verdicts.md`: none.
- `typescript/typescript.md`: none.
- `workflow/agents.md`: none.
- `workflow/commit-scope.md`: R2. The code of commits 1 and 2 was seen green under the checks above.
- `workflow/commits.md`, `workflow/pull-requests.md`: inconclusive. No message or PR exists yet.
- `workflow/toolkit.md`: none. The replays question is owed once the lines land.
- `.claude/CLAUDE.md`, `apps/CLAUDE.md`, `packages/CLAUDE.md`, `scripts/CLAUDE.md`: none. `kernel/CLAUDE.md`: none. `application/CLAUDE.md`: R6, R7.

## `Assumed:` lines, Decisions and questions, by tag

**pull**
- Decision 2 and question 1 (a use case calls another module's use case). `records.md:42`, "Every write of an aggregate's records but a plain act's is a step of such a use case", against `lab.md:1060`, "a class with I/O that any use case may call is a service". The first review tagged it `against intent`; the bend is now named, so it is the owner's pick.
- Decision 8 (instruction lines in the build's commits). `lab.md:25`, "No edit of a rule or a `CLAUDE.md` line before the code is accepted", against `one-change-per-commit`, "its tests and docs with it". Named, and it follows L4's question 3.

**open**
- Assumed 2 (who makes a new secret): holds. Taste, the owner's.
- Question 2 (the fold of `UserSecretBytes`): holds. `minimal-inside-each-unit`: "whether two units hold one purpose is the owner's judgement". Taste.
- Decision 9 (nothing of a kind never deferred): a statement, not a pick; no line settles it. I found nothing in the range that contradicts it.

**against intent**: none.

**decided**
- Decision 6 (`UserSecret` keeps no schema): holds. `invariant-lives-in-the-schema` settles it the other way. The main session keeps it as an open item, and the reworded roadmap item names the rule.
- Decision 1 and question 3 (`recognise` becomes a use case): holds. `command-runs-in-its-use-case`, strict. The new verb on the `Authenticator` line still needs the owner's yes, which the question now asks for.
- Decision 3 (two writes, ordered by the use case): holds. `write-opens-no-transaction`: "Rows that must commit together are one write per table".
- Decision 4 (no model or repository for the credential): holds. `one-repository-per-record`.
- Decision 5 (`UserSecretHash`): holds. `invariant-lives-in-the-schema`.
- Decision 7 (the error's `message`): holds. `error-carries-what-its-readers-read`.
- Assumed 1 (`UserReader`): holds. `unit-keeps-one-purpose`, "a published surface that keeps inner units out of its callers' reach".
- Assumed 3 (what the two inserts take and answer): decided, and the pick now follows the line. `write-names-its-rows`: "with an insert's given fields".
- Assumed 4 (`RecogniseUserUseCase`): holds. `name-carries-its-role`.

Not judged: the `docs/knowledge/` text of commit 1 (named in the table, not written out); `application/generic/user/__e2e__/infra/data/user.repository.e2e.ts` and `kernel/data/__e2e__/user/user.table.e2e.ts` were type-checked and read, not run.

## The Rules pass: its findings as it structured them

- **R1** [strict] `.claude/rules/principles/records.md:56-57 (user-identity-rule-v2.diff; the Shape's question 1)`
  - Claim: The proposed line, "A use case of one module that needs another module's command calls that module's use case", also covers two cases other rules send elsewhere: a use case that writes its own module's records too (that flow belongs above the modules) and a flow that needs no answer (that is an event). "As a use case above modules does" also restates a clause of another rule.
  - Cites: rules-agree-where-they-meet: "they never ask for different things in one case"; cross-module-flow-is-one-use-case; sync-call-or-event: "Otherwise an event"; one-home-per-requirement (module-flows.md:35, "a module's own use case included")
  - Evidence: read
  - Fix: Write instead: "A use case that writes no record of its own module, and whose flow needs the answer of another module's command, calls that module's use case; inside one module a use case calls no other use case."
- **R2** [strict] `user-identity-shape-v2.md:254 (Commits, in order, 3)`
  - Claim: The first use case that calls a use case is written in commit 2 (commit 1 still calls UserStore), but the rule line that allows it lands in commit 3, beside the removal of two unused types, which is another meaning.
  - Cites: one-change-per-commit: "one deliverable unit of change and meaning, its tests and docs with it"
  - Evidence: shown: git apply of user-identity-commit1-v2.diff in a clean copy; its recognise-user.use-case.ts takes UserStore, and that of user-identity-v2.diff takes RegisterUserUseCase
  - Fix: On a yes to question 1, put the rule's line in commit 2 and leave commit 3 to row 12 with its docs line. L4's Shape also keeps its rule edits for its last commit, so the owner's answer to L4's question 3 should cover both.
- **R3** [strict] `application/package.json:27 (row 10; commit 1)`
  - Claim: The revision adds the entry "./user/testing" to the manifest's exports, an import boundary that refuses code, and neither the Shape nor its visible check names a probe seen refused.
  - Cites: check-change-seen-failing: "each ban the change can affect is seen failing on one probe"; .claude/CLAUDE.md lists `package.json` `exports` among the checks that refuse code
  - Evidence: shown: with the entry added, effect-tsgo -b on a file importing '@app-template/application/user/testing/user.test-fixture' gives error TS2307
  - Fix: Add one line to commit 1: the deep import behind the new entry is probed, refused with TS2307, and reverted.
- **R4** [form] `kernel/data/__e2e__/user/user.table.e2e.ts:26-27`
  - Claim: The moved case "accepts a hash over every lower-case hex digit" sets its user and makes its act with no blank line between them. It is the case the roadmap's L12 item records as open, and the instructions diff deletes that item as ended.
  - Cites: case-reads-whole: "with a blank line between each part it has"; docs/knowledge/roadmap.md:1145-1146
  - Evidence: shown: git show b90981661c:application/generic/user/__e2e__/data/user.repository.e2e.ts, lines 92-102, the commit that wrote the item, is this case
  - Fix: Put the user's insert beside `const db = yield* DatabaseClient`, then a blank line, then the credential's insert; the roadmap item then ends truly. The neighbour kernel/data/__e2e__/chat/chat.entity.e2e.ts:26 has the same form and is outside the range.
- **R5** [form] `application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:57-64; application/generic/identity/__tests__/services/identity-authenticator.test.ts:73-82`
  - Claim: The fix of the first review's R3 copied the steps that hash a secret by Web Crypto and hex-encode it into a second test file. The comment that says why the service's Digest is not used stayed in the first file only.
  - Cites: test-support-lives-with-its-users: "A helper is written only where the cases of two or more test files would each repeat its steps without it, and then once, in the shared test support"
  - Evidence: shown: grep for `digest = yield` and `Hex.encode` in application/generic/identity/__tests__ prints both files
  - Fix: One helper in application/generic/identity/__tests__/testing/, named for what it gives (`hashOf(secret)`), its doc saying it hashes by Web Crypto, apart from the service's Digest; both cases call it.
- **R6** [strict] `application/CLAUDE.md:55-56 as the Shape words it (commit 1)`
  - Claim: In "it recognises a caller by a credential (`authenticate`) and makes a new one (`generateSecret`)", "one" can be read as a new caller, which is the work of RegisterUserUseCase, not of this role.
  - Cites: line-read-two-ways-has-an-example
  - Evidence: read
  - Fix: "it recognises a caller by a credential (`authenticate`) and makes a new credential with its secret (`generateSecret`);"
- **R7** [form] `application/CLAUDE.md:104 on the full stack (:118 in the tree today)`
  - Claim: The revised glossary says an entity is the bucket's record alone and a table's record has none, but this line still names a repository's recorder `record<Entity>Writes(…)`. The docs table misses it.
  - Cites: rules-agree-where-they-meet: "a word keeps one sense across the set"; docs/knowledge/glossary.md, Entity, as user-identity-instructions-v2.diff words it
  - Evidence: shown: grep for `<Entity>` on the full stack prints application/CLAUDE.md:104
  - Fix: `record<Model>Writes(…)`, in commit 2 with the other lines that lose the entity.

## The Rules pass: its tags

- [pull] Decision 2 and question 1: identity's use case calls user's use case
  - Cites: .claude/rules/principles/records.md:42 "Every write of an aggregate's records but a plain act's is a step of such a use case"; lab.md:1060 (parts 75, 77) "a class with I/O that any use case may call is a service"
  - Note: The first review tagged it `against intent`; the bend is now named and asked, so the pick is the owner's. The proposed rule line needs R1's text.
- [pull] Decision 8: the instruction lines change in the build's commits
  - Cites: lab.md:25 "No edit of a rule or a `CLAUDE.md` line before the code is accepted"; one-change-per-commit "its tests and docs with it"
  - Note: New line. Both are named, and it follows the owner's answer to L4's question 3.
- [open] Assumed 2: who makes a new secret, `generateSecret` on the authenticator
  - Cites: name-carries-its-role; one-source-per-fact rules out only a second definition of the hash
  - Note: Holds. Needs taste, the owner's.
- [open] Question 2: `UserSecretBytes` folded into the authenticator's file
  - Cites: minimal-inside-each-unit: "whether two units hold one purpose is the owner's judgement"
  - Note: Holds. Needs taste, the owner's.
- [open] Decision 9: no new security hole, loss of stored data or irreversible contract
  - Cites: no line settles it; .claude/skills/lab/SKILL.md:150 asks that such a case be named
  - Note: A statement rather than a pick. Nothing read in the range contradicts it.
- [decided] Decision 6: `UserSecret` keeps no schema
  - Cites: invariant-lives-in-the-schema: "a brand is `Schema.brand` … where … a port or a use case takes the value"
  - Note: Holds: settled the other way by the rule. Already decided by the main session as an open item, and the reworded roadmap item names the rule, so no finding.
- [decided] Decision 1 and question 3: `recognise` becomes `RecogniseUserUseCase`, and the `Authenticator` line gains `generateSecret`
  - Cites: command-runs-in-its-use-case, strict; name-carries-its-role
  - Note: Holds for the use case. The verb on the closed list still needs the owner's yes, which the question asks for; its wording is R6.
- [decided] Decision 3: the user and its credential are two writes in one transaction, ordered by `RegisterUserUseCase`
  - Cites: write-opens-no-transaction: "Rows that must commit together are one write per table"; command-runs-in-its-use-case
  - Note: Holds.
- [decided] Decision 4: the credential row gets no model and no repository
  - Cites: one-repository-per-record: "A stored row that no model declares and that is written only with its parent's record"
  - Note: Holds.
- [decided] Decision 5: `UserSecretHash`, a branded string of 64 lower-case hex digits
  - Cites: invariant-lives-in-the-schema, strict
  - Note: Holds.
- [decided] Decision 7: `IdentityUnknownError` gets a `message`
  - Cites: error-carries-what-its-readers-read, form
  - Note: Holds.
- [decided] Assumed 1: `user` publishes `UserReader`, not `UserRepository`
  - Cites: unit-keeps-one-purpose: "a published surface that keeps inner units out of its callers' reach"; the `Reader` role in application/CLAUDE.md
  - Note: Holds.
- [decided] Assumed 3: `insert()` takes nothing and `insertCredential` answers its fields
  - Cites: write-names-its-rows: "with an insert's given fields"; repository-question-is-a-where
  - Note: Decided as before; the revised pick now follows the line.
- [decided] Assumed 4: the name `RecogniseUserUseCase`
  - Cites: name-carries-its-role: `<Verb><Object>UseCase`; .claude/CLAUDE.md: "A user is an anonymous browser recognised by its user secret"
  - Note: Holds.

Not judged: The docs/knowledge/ text of commit 1 (named in the Shape's table, not written out). application/generic/user/__e2e__/infra/data/user.repository.e2e.ts and kernel/data/__e2e__/user/user.table.e2e.ts were type-checked and read, not run.

## The Rules pass: the second reader's verdicts, whole

- **R1**: partly
  - What is true: The event case and the restatement hold. "Needs another module's command" does not carry the condition of `sync-call-or-event` ("needs the answer or must not finish without the work"), so the line also orders a call where that strict rule asks for an event. "As a use case above modules does" paraphrases "a module's own use case included". The own-writes case is already excluded by the bullet directly above the new line ("A command whose writes span two modules is outside this rule"); it is misread only if the new line is taken without that bullet.
  - Evidence: .claude/rules/principles/records.md:54-55 (the bullet above the new line) and user-identity-rule-v2.diff; .claude/rules/principles/module-flows.md, `sync-call-or-event` Requirement and `cross-module-flow-is-one-use-case` Requirement ("a module's own use case included"). Both rule files have the same `paths:`, so they load together. Read, no replay run.
  - On the fix: The proposed fix does not hold as worded. "Needs the answer" copies half of `sync-call-or-event`'s condition and drops "or must not finish without the work", so it is itself a partial second copy (`one-home-per-requirement`). A text that leaves the when and the who to the other rules avoids this: "Where a use case calls another module's command, it calls that module's use case; inside one module a use case calls no other use case." The bullet above keeps the own-writes case out. Any version is a rule edit and needs the owner's yes on question 1.
- **R2**: confirmed
  - What is true: In commit 1 `RecogniseUserUseCase` calls `UserStore`; the call to `RegisterUserUseCase` first appears when commit 2 re-points identity. The Shape puts the rule line in commit 3, beside the removal of `Keyed` and `FilterOf`, which is another meaning. No rule forbids commit 2's code meanwhile (only the lab's Knowledge pulls against it), so what breaks is the line landing apart from the code it describes, not a red commit.
  - Evidence: user-identity-shape-v2.md, "Commits, in order" 2 and 3; user-identity-commit1-v2.diff:533, :553, :575 (`UserStore`); user-identity-v2.diff:549, :569, :591 (`RegisterUserUseCase`); .claude/rules/workflow/commit-scope.md, `one-change-per-commit`.
  - On the fix: Holds. The remark on L4 is true of usage-shape-v2.md:414 but already settled: lab.md, L4's Notes, "The details of questions 1 and 2 move to commit 5, with the code that needs them." So this fix makes L6 follow the decision taken for L4; nothing new to ask there. If the owner answers no to L4's question 3, the line waits with the others.
- **R3**: confirmed
  - What is true: Row 10 adds `"./user/testing"` to the manifest's `exports`, which the root `CLAUDE.md` lists among the checks that refuse code, and neither the commits nor the visible check names a probe. The gap is in the plan alone: the entry is right, and the deep import behind it is refused. The rule asks for the probe before the change lands, so a line in commit 1 or in its message is enough.
  - Evidence: .claude/rules/tests/checks.md:26-41 (Subject: "an import boundary in a package manifest"; the file loads on `application/package.json`). Own probe in a clone of the shaper's copy, since removed: a file in apps/api importing both specifiers, `effect-tsgo -b` printed only `apps/api/__tests__/identity/probe.test.ts(1,29): error TS2307: Cannot find module '@app-template/application/user/testing/user.test-fixture'`; the import of `@app-template/application/user/testing` resolved. Precedent in this lab: the message of 86f26c6974 (L1.2) records such a probe, refused with TS2882.
  - On the fix: Holds and changes no behaviour.
- **R4**: confirmed
  - What is true: The moved case has a blank line after `const db`, then the user's insert and the credential's insert with none between them. The user's insert is what the case sets ("a row written first") and the credential's insert is its act, so the rule asks for a blank line there. It is the same case the roadmap's L12 item names, and the instructions diff deletes that item.
  - Evidence: kernel/data/__e2e__/user/user.table.e2e.ts:22-29 in the shaper's copy; .claude/rules/tests/cases.md, `case-reads-whole`, Requirement and its second Applicability item; docs/knowledge/roadmap.md:1145-1146; `git show b90981661c:application/generic/user/__e2e__/data/user.repository.e2e.ts`, where "accepts a credentials.hash of every hex digit" starts at line 93; user-identity-instructions-v2.diff, the roadmap hunk removing "L12: a case with no blank line before its act".
  - On the fix: Holds: a blank line moves and nothing else changes. It also matches the two other cases of the same file, which put the user's insert directly under `const db`. The tier is form, and the neighbour chat.entity.e2e.ts joins the two in its cases at :26 and :40, but a pass that brings accepted code in line reads the clause from its text.
- **R5**: confirmed
  - What is true: Both test files hold the same steps: `crypto.subtle.digest('SHA-256', new TextEncoder().encode(Redacted.value(secret)))` inside `Effect.promise`, then `Hex.encode(new Uint8Array(digest))`. The comment "by Web Crypto, apart from the service's Digest" is only in the authenticator's test. The rule asks for one helper in the shared support once a second file repeats the steps.
  - Evidence: In the shaper's copy: application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts and application/generic/identity/__tests__/services/identity-authenticator.test.ts, read whole. On HEAD `git grep crypto.subtle` prints one file, so the second copy is new. .claude/rules/tests/doubles.md:61, `test-support-lives-with-its-users`, first and second items.
  - On the fix: Holds. `hashOf(secret)` fits the naming rule, whose example for a test's helper is `totalsOf(rows)`. The file would be `identity.test-util.ts`, a suffix on the closed list. The helper must keep Web Crypto and not take the service's `Digest`, or the check stops being independent. The literal `sentSecretHash` in the authenticator's test can stay.
- **R6**: partly
  - What is true: The grammar does allow "one" to mean a caller. But the nearest noun is "credential", and the method named in the same clause, `generateSecret`, shows that a secret is made, not a user. A reader is unlikely to apply the line the second way, so this is a wording improvement more than a strict break.
  - Evidence: user-identity-instructions-v2.diff, the `Authenticator` hunk of application/CLAUDE.md; docs/knowledge/glossary.md:24-26 (the user secret is "the credential the api issues to a user"); .claude/rules/rules-for-rules/layers-and-form.md:76, `line-read-two-ways-has-an-example`. Read; no replay with an agent was run.
  - On the fix: Harmless and clearer. The cited rule literally asks for an example, not a rewording, but a line that no longer reads two ways needs none. "Makes a new credential (`generateSecret`)" is enough: the glossary calls the secret itself the credential, so "a new credential with its secret" gives the word a second sense. If taken, the wording under question 3 and in the docs table changes with it.
- **R7**: partly
  - What is true: The line does stay as `record<Entity>Writes(…)` on the full stack, and the Shape's docs table does not list it, while the revised glossary keeps Entity for the bucket's record and the recorders are named for models (`recordChatWrites`, `recordMessageWrites`, `recordRunWrites`). The cited clause fits loosely: its Subject is two rules and the words they share, whereas here a `CLAUDE.md` line meets a glossary entry written for people. The word also survives elsewhere: kernel/CLAUDE.md:26 on the same stack still says `data/<topic>/<entity>.table.ts`.
  - Evidence: grep for `<Entity>` and `<entity>` in the full-stack copy: application/CLAUDE.md:104, kernel/CLAUDE.md:26, docs/knowledge/architecture.md:481, :486, :487, :497, :499, :537; application/core/chat/__tests__/testing/chat-repository.test-fake.ts:32, :78, :112; .claude/rules/rules-for-rules/set-and-loading.md:17, `rules-agree-where-they-meet`.
  - On the fix: `record<Model>Writes(…)` is right, matches `<Model>Policy` and `<Model>Factory` in the same file, and changes no behaviour. Alone it does not give the word one sense: kernel/CLAUDE.md:26 sits in the paragraph the same diff rewrites and keeps `<entity>` for a table. architecture.md defines its own `<entity>` placeholder at :481, so it can stay.

On the tags: One tag I would change. Decision 2 with question 1: `open` (needs taste), not `pull`. `.claude/agents/reviewer.md` gives `pull` to two lines that pull apart where `two-rules-pull-apart` leaves the pick to the owner, and that rule does so only where both losses are concrete harm; here both options keep the same transaction inside `user`, so neither loss is one. No line settles the pick either: `command-runs-in-its-use-case` says a use case orders the writes, not who may call that use case, and lab.md:1060-1062 places shared classes in `services/`. The second reader of the first review also said `open` (user-identity-shape-review.md:38). The outcome is the same: question 1 still goes to the owner. The other tags I would leave as they are. Decision 9 is a statement rather than a pick, as its note says, so its tag carries no choice.

---

# The Design pass: its report, whole

# Design pass: the revision of L6's Shape (`user` with `identity`)

Paths are under ``. A line in a file the Shape adds or edits is its line with the six diffs applied. I judged only what the revision added or changed. The code holds: every commit is green and all 19 findings end as the table says. Five findings remain: two on tests and commits, three on texts the step leaves false or unwritten. None changes behaviour.

## What I ran

I ran everything in temp copies of `2caf1d0b3c`, since removed. The branch moved during the pass. `git diff --stat 2caf1d0b3c HEAD` lists 9 files; the four in the tail I read are this step's ticket files.

| Tree, on L4's two diffs | tsc, `bun lint`, `bun fmt --check` | Unit | `doc-lint`, `migration-check`, `api-client-check` | e2e on my own Postgres 18 |
|---|---|---|---|---|
| commit 1 (`user-identity-commit1-v2.diff`) | clean | 87 files, 540 passed | clean | 10 passed |
| commit 2 (rows 1 to 10, instructions, row 11, **without row 12**) | clean | 89 files, 544 passed | clean | 11 passed |
| all six diffs | clean | 89 files, 544 passed | clean | 11 passed |

- **Both items the Shape left unverified now pass:** commit 2 on its own, and the e2e on top of L4's code. The e2e count includes two throwaway cases over the real layers: a round trip of `recognise`, and a refused credential that leaves no user row. The container is removed.
- **Two limits of these runs.** Commit 1 ran without its docs lines, because no diff holds them (D4). Commit 2 ran with `architecture.md` already free of `Keyed`, which the Shape puts in commit 3.
- **Row 11 cannot wait, as the Shape says.** With the glob put back in `models.md`, `doc-lint` reports `unmatched-filter … application/*/*/data/**`.
- **R3's fix works.** With credential and secret taken from two `generateSecret()` calls, tsc passes and the unknown-secret case fails (1 failed, 11 passed in `application/generic`).

## Wiring mistakes and hand-built constructs

- **Wiring: none found.** `api.layer.ts:40-41` provides both units.
- **The new `application/CLAUDE.md` line on a child condition is safe.** It reads "a condition on a child row under its relation's name". `Where.encode` does not encode inside a relation's object. In a probe, tsc refused an `Option`, a list, a `DateTime` and a range nested there (4 × TS2322), so no later where can pass one through unseen.
- **Hand-built constructs: none.** `Digest.digestHex`, `SecureRandom.randomBytes`, `Base64Url`, `Schema.isPattern` and `Schema.brand` are the library's.

## The three claims

**1. Each new unit follows its row's neighbour: yes, with these divergences.**

| Unit | Divergence | Reason |
|---|---|---|
| `UserSecretHash` | in `.util.ts`; `ChatTitle` is in `.model.ts` | `application/CLAUDE.md` puts value schemas in `.util` |
| `UserRepository.getOne` | a lambda with steps; `ChatRepository.getOne` is a generator | its error carries no key, so no later step reads the where; same form as `LlmUsageRepository.selectOne` |
| `insertCredential` | the only `(stored, fields) => Effect.as(stored, fields)` in the tree | `effect-function-form` asks for later steps as further arguments |
| `RegisterUserUseCase` | `transaction.run` on the whole method; `AskMessageUseCase` puts it on an inner function | the whole command is the two writes |
| `UserReader.read` | takes a credential; `ChatContextReader.read` takes a where | it keeps the relation's name inside `user` |
| `"./user/testing"` | exports `ada` by name; the chat and `usage` entries use `export *` | `credential` has no outside reader |
| `RecogniseUserUseCase` | calls another module's use case | `first of its kind`, question 1 |

**2. No existing unit has a new unit's purpose: holds.** Run on the full stack:

```
git grep -nP "export (class|const|type|interface) <Name>\b" -- '*.ts'
  UserReader            application/generic/user/services/user-reader.ts:7
  RegisterUserUseCase   application/generic/user/use-cases/register-user.use-case.ts:9
  RecogniseUserUseCase  application/generic/identity/use-cases/recognise-user.use-case.ts:9
  UserSecretHash        application/generic/user/domain/user/user.util.ts:9,12
  UserCredential        application/generic/user/domain/user/user.model.ts:12
  UserCredentialFields  application/generic/user/infra/data/user.repository.ts:15
  UserWhere             application/generic/user/infra/data/user.repository.ts:10

git grep -nP "export class \w+(Reader|Registrar|Authenticator|UseCase)\b" -- 'application/**/*.ts'
  readers: ChatContextReader, UserReader; authenticator: IdentityAuthenticator; no Registrar

git grep -nP "sha256|randomBytes\(" -- '*.ts'
  identity-authenticator.ts:39 and :51 only

git grep -nP "\bada\b" -- '*.ts' | grep export
  user.test-fixture.ts:7, its entry index.ts:1, and adaClaims (identity.test-fixture.ts:8)
```

`UserCredentialFields` has the same three fields as the kernel's `CredentialColumns`. That is D7, already decided.

**3. Names follow `name-carries-its-role`: yes.**
- `UserReader` (row 5) is `<Model><Role>` with the verb `read`.
- `RegisterUserUseCase` (row 4) and `RecogniseUserUseCase` (row 8) are `<Verb><Object>UseCase` with that one verb.
- `IdentityAuthenticator` (row 7) keeps its role. `generateSecret` is a new verb for it, and question 3 asks for that.

## Changes to the shape

### D1. One helper for the credential of a secret — Strong
`application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:57` and `application/generic/identity/__tests__/services/identity-authenticator.test.ts:74`

The fix of R3 copied the Web Crypto steps into a second test file. The second readers allowed the repeated hash as an expected value. They did not weigh the helper clause of `test-support-lives-with-its-users`, a form rule:
- **Requirement:** "A helper is written only where the cases of two or more test files would each repeat its steps without it, and then once, in the shared test support".
- **Purpose:** "each fact of the support has one definition, found in one place instead of a near copy."

```ts
// before, in both files
const digest = yield* Effect.promise(() =>
  crypto.subtle.digest('SHA-256', new TextEncoder().encode(Redacted.value(secret))),
)
… { hash: UserSecretHash.make(Hex.encode(new Uint8Array(digest))), kind: 'secret' }
```
```ts
// after: identity/__tests__/testing/identity.test-util.ts
/** A helper: the credential `secret` is stored as, hashed by Web Crypto, apart from the service's `Digest`. */
export const buildCredential = (secret: UserSecret): Effect.Effect<UserCredential> => …
// in each case
assert.deepStrictEqual(yield* registered.credentials, [yield* buildCredential(secret)])
```

I built it: tsc and lint are clean, 12 of 12 cases pass in `application/generic`, and the mispaired code still fails 1. The two test files lose 21 lines and gain 6. It belongs in commit 1, where both files first appear.

### D2. The rule's line leaves commit 3 — Strong
Shape, "Commits, in order", item 3

Commit 3 holds two unrelated changes: two dead types removed, and the rule line of question 1. `one-change-per-commit` (strict: whole and green) asks for "one deliverable unit of change and meaning". The rule line explains a call that first appears in commit 2. In commit 1, `RecogniseUserUseCase` still calls `UserStore.create`. L4's Shape gives its rule lines a commit of their own (its commit 6).

```
before  2. user in chat's layout: rows 1-6, 11
        3. what no longer has a user: row 12 + the rule's line
after   2. user in chat's layout: rows 1-6, 11, 12
        3. the rule: question 1's line, on your yes
```

Row 12 can join commit 2, because that commit takes the last user of `Keyed` and `FilterOf`. The end state is the green tree I ran. If row 12 stays apart, commit 2 is still green, and the rule line needs a fourth commit.

## Texts the step leaves false or unwritten

- **D3.** `kernel/data/data-where.ts:72`, `packages/schema/schema-row-codec.ts:92`, `docs/knowledge/architecture.md:334` — `comment-says-why` (a comment a change makes wrong goes) — form. All three say a **service** encodes the where or codes the rows. `UserStore` is the last service that does, once L4 has moved `usage`'s. After commit 2 only repositories call `Where.encode`: `git grep -nP "Where\.encode\("` outside tests prints only `infra/data/` files. No row or docs line covers these three. L5's finding kernel-5 called the first one half true only because `user` and `usage` still did it. Fix: change the three lines in commit 2 ("a repository's"), or name them for L5's unit 3.
- **D4.** Shape, "Docs and instructions" — `claim-only-what-was-seen` — strict. "All are written out in `user-identity-instructions-v2.diff`" is not true of commit 1. The diff holds the final text only. Commit 1's three `application/CLAUDE.md` lines stand in the table, where `:16-20` and `:25-26` have a wording the diff lacks. Its lines in `architecture.md`, `glossary.md` and `roadmap.md` are only described. Shown: a `grep` for the added line with "`data/` (entities" finds nothing in the diff. Fix: say so, and either write those lines or give them to the implementer as commit 1's own work.
- **D5.** Shape, question 3, "If no" — the cost lists rows but no docs. A no also takes back the `Authenticator` line (`application/CLAUDE.md:55-56`) and the glossary's Identity entry, which names `RecogniseUserUseCase.recognise`. Question 1's (b) omits the lines that name `RegisterUserUseCase` in the same way: `application/CLAUDE.md:66`, `architecture.md:167` and `:229`, `database.md:174` and `:318`. Fix: one sentence in each question.

## The questions and Decisions as they now read

- **Question 1:** the recommendation is sound. The Applicability of `command-runs-in-its-use-case` already says "the part each module runs is a command of that module". Its second half also holds today: the Shape's search finds no use case that calls another inside one module. The line fits the file, and `doc-lint` passes with it.
- **Question 2:** the fold is as described. `UserSecretBytes` is one line with one caller, and the comment about hashing the text, not the bytes, moves with it.
- **Decisions 2, 6 and 8, and the four `Assumed:` lines,** agree with the code.

## The 19 findings

R3 to R12 and D1 to D6 are fixed in the code or the text, and no fix changed behaviour. R3's fix brings D1 above; R4's leaves D4; R5's leaves D5. R1, R2 and the old D7 end as decided.

## Where this Shape meets L5

- **Unit 3** (`kernel/` with `runtime/`):
  - kernel-5: after L6 its fourth text, on `Where`, is wholly stale (D3); it also carries the `ChatColumns` question the Shape's `Later` line joins.
  - kernel-14: `tooling.md`'s "an entity's `.entity.e2e.ts`", which L6 leaves.
  - kernel-4: its clause at `application/CLAUDE.md:34` moves to `:27`.
- **Unit 2** (`packages/`): packages-17 cites `packages/db/db-filter.ts:31-34`, which row 12 moves up by 9 lines.
- **Unit 4** (`apps/`): apps-19 cites `apps/api/identity/identity.handler.ts:18`. Row 10 edits that file, but not that doc.

Not judged: `make test-e2e`, `apps/e2e` and the full `make check` (they need a stage); commit 1 with its docs lines (no diff holds them); question 1's rule line as an instruction to an agent (no replay run).

## The Design pass: its findings as it structured them

- **D1** [Strong] `application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:57; application/generic/identity/__tests__/services/identity-authenticator.test.ts:74`
  - Claim: The fix of R3 copied the Web Crypto steps that build a secret's expected credential into a second test file. Two files now repeat the same helper steps.
  - Cites: test-support-lives-with-its-users (form): "A helper is written only where the cases of two or more test files would each repeat its steps without it, and then once, in the shared test support"
  - Evidence: shown: grep for crypto.subtle over application, packages and apps prints these two files only. With the helper built in a temp copy, tsc and bun lint are clean, 12 of 12 cases pass in application/generic, and the mispaired use case still fails 1.
  - Fix: Add buildCredential(secret) in application/generic/identity/__tests__/testing/identity.test-util.ts, hashed by Web Crypto, and compare with it in both cases, in commit 1.
- **D2** [Strong] `Shape, Commits, in order, item 3`
  - Claim: Commit 3 holds two unrelated changes: the dead types Keyed and FilterOf removed, and the rule line of question 1. The rule line explains a call that first appears in commit 2; in commit 1 RecogniseUserUseCase still calls UserStore.create.
  - Cites: one-change-per-commit (strict): "one deliverable unit of change and meaning"
  - Evidence: shown: user-identity-commit1-v2.diff applied, its recognise-user.use-case.ts yields UserStore. Commit 2 without row 12 on L4's diffs: tsc, lint, fmt, doc-lint clean, 544 unit cases passed; the full stack is equally green. L4's Shape gives its rule lines a commit of their own.
  - Fix: Put row 12 in commit 2, which takes the last user of both types, and give the rule line a commit of its own on the owner's yes.
- **D3** [form] `kernel/data/data-where.ts:72; packages/schema/schema-row-codec.ts:92; docs/knowledge/architecture.md:334`
  - Claim: These three texts say a service encodes the where or codes the rows. UserStore is the last service that does once L4 is built, so commit 2 makes them false, and no row or docs line of the Shape covers them.
  - Cites: comment-says-why: a comment a change makes wrong goes; L5's finding kernel-5
  - Evidence: shown: git grep -nP "Where\.encode\(" outside tests on the full stack prints only infra/data/ files; on HEAD it also prints user-store.service.ts:36 and usage's two Stores
  - Fix: Reword the three lines to name the repository in commit 2, or name them for L5's unit 3.
- **D4** [strict] `Shape, Docs and instructions`
  - Claim: The Shape says all lines are written out in user-identity-instructions-v2.diff, but that diff holds only the final text. Commit 1's wording of application/CLAUDE.md:16-20 and :25-26 stands only in the table, and its lines in architecture.md, glossary.md and roadmap.md are only described.
  - Cites: claim-only-what-was-seen
  - Evidence: shown: grep for an added line with "data/ (entities" in user-identity-instructions-v2.diff finds nothing; user-identity-commit1-v2.diff touches no Markdown file
  - Fix: Say that the diff is the final text, and write commit 1's lines or hand them to the implementer as commit 1's own work.
- **D5** [Worth exploring] `Shape, Questions, question 3 "If no" and question 1 (b)`
  - Claim: The cost of a no lists rows and omits the docs lines that fall with them. For question 3 these are the Authenticator line and the glossary's Identity entry; for question 1 (b), the lines that name RegisterUserUseCase.
  - Cites: Shape, question 3 and question 1; the lines in application/CLAUDE.md:55-56 and :66, docs/knowledge/architecture.md:167 and :229, docs/knowledge/database.md:174 and :318, docs/knowledge/glossary.md:37-38
  - Evidence: shown: git grep for RegisterUserUseCase and RecogniseUserUseCase on the full stack prints these docs lines
  - Fix: Add one sentence to each question that names the docs lines a no takes back.

Not judged: make test-e2e, apps/e2e and the full make check (they need a stage); commit 1 with its docs lines (no diff holds them); question 1's rule line as an instruction to an agent (no replay run).

## The Design pass: the second reader's verdicts, whole

- **D1**: confirmed
  - What is true: Both test files compute a secret's hex SHA-256 with the same steps: crypto.subtle.digest over the encoded secret, then Hex.encode, then an object of hash and kind 'secret'. On HEAD only one test file does this; the revision's R3 fix adds the second. The rule's Requirement covers it: the cases of two files repeat the steps, so the helper is written once in the shared support. The rule's Tier is form, so 'Strong' is the reviewer's own weight, not a strict break.
  - Evidence: In /private/tmp/claude-501/s/081770698815/scratchpad/user-identity-v2: application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:57-65 and application/generic/identity/__tests__/services/identity-authenticator.test.ts:73-84. `git grep crypto.subtle` on HEAD prints one file, identity-authenticator.service.test.ts:80. Rule: .claude/rules/tests/doubles.md, test-support-lives-with-its-users. Probe in my own copy (removed) with buildCredential in __tests__/testing/identity.test-util.ts, used by both cases: type check exit 0; `bun lint application/generic/identity` no problems in 10 files; vitest over application/generic 12 passed. With credential and secret taken from two generateSecret() calls: type check exit 0, 1 failed and 11 passed, the failure being the unknown-secret case.
  - On the fix: Holds. The expected value stays independent of the service's Digest, `.test-util` is on the closed suffix list, and chat already has chat.test-util.ts. Two details. In commit 1 UserSecretHash does not exist yet and UserCredential comes from user's root entry, so the helper returns a plain string hash there and changes its import and gains UserSecretHash.make in commit 2. The comment 'by Web Crypto, apart from the service's Digest' moves to the helper's doc.
- **D2**: partly
  - What is true: Commit 3 does hold two unrelated things: the removal of Keyed and FilterOf, and question 1's rule line. The rule line describes a use case calling another module's use case, which first appears in commit 2, since commit 1's RecogniseUserUseCase calls UserStore.create. Row 12 can move to commit 2, which removes the last user of both types. The proposed separate commit for the rule line does not hold: its precedent, commit 6 of L4's v2 Shape, was replaced by the main session's decision at L4.9, which moves the details of L4's questions 1 and 2 to commit 5, 'with the code that needs them'.
  - Evidence: user-identity-shape-v2.md:250-254. user-identity-commit1-v2.diff, recognise-user.use-case.ts: `const users = yield* UserStore` and `users.create(credential)`. Last users in the L4 copy: application/generic/user/data/user.entity.ts:5-6,15-16. Rule: .claude/rules/workflow/commit-scope.md, one-change-per-commit. L4 precedent: usage-shape-v2.md:428 (commit 6, 'The rules'); its replacement: lab.md:796-798. Probe in my own copy of the full stack with the three row-12 files put back: type check 0, lint no problems in 369 files, 89 files and 544 unit cases passed, so nothing forces row 12 into a commit of its own. That tree still held the rule line. I did not run doc-lint or the e2e.
  - On the fix: Row 12, with its architecture.md line on Keyed, into commit 2: holds. For the rule line, following L4.9 means commit 2 as well, on the owner's yes, beside the call it explains; commit 3 then disappears. A separate rule commit would be green too, but L4 and L6 would then follow two practices. The Tier line names 'whole and green, one author a commit' as strict and does not name the 'one unit of meaning' part, so the grade is open to reading.
- **D3**: partly
  - What is true: Two of the three texts become wrong with commit 2. Where's class doc says a service's where is one 'which its repository takes as Drizzle's filter object', and SchemaRowCodec's doc says 'How a service codes a model's rows'. After L4 and L6 only repositories do either. The architecture.md line, 'a service's where as its repository's filter', can still be read as true, because a service still passes the where that becomes the filter; it is imprecise rather than false. The two docs are already only half true today, as chat's repositories encode and code rows themselves. No row or docs line of the Shape covers any of the three.
  - Evidence: kernel/data/data-where.ts:72; packages/schema/schema-row-codec.ts:91-94; docs/knowledge/architecture.md:334 as numbered in the full stack. `git grep Where.encode(` and `git grep SchemaRowCodec.` outside tests: on HEAD they print user-store.service.ts:36,37,43 and usage's two Stores beside chat's repositories; on the full stack, only infra/data/*.repository.ts files. L4's and L6's v2 diffs change none of the three lines. kernel-5's second reader called the Where doc 'only half stale' because user and usage still encode in a service (research/l5/kernel.md, kernel-5).
  - On the fix: Rewording in commit 2 holds and changes no behaviour. Leaving it to L5's unit 3 needs an explicit addition: that unit takes 'kernel-5 (three docs)' (research/l5/report.md:100), which leaves out the Where doc, and kernel-5 never named the other two texts. A wording with no caller in it, such as kernel-5's 'a where of model values, as Drizzle's filter object', does not go stale when the caller changes. comment-says-why covers comments in code only, so it does not bind the architecture.md line; that one is a docs fix by judgement.
- **D4**: partly
  - What is true: The sentence 'All are written out in user-identity-instructions-v2.diff' is false for commit 1's interim text. The interim wording of application/CLAUDE.md :16-20 and :25-26 is written only in the Shape's table. The interim architecture.md lines ('the older cut names user alone') and the glossary's Facade entry ('names user alone') are only described. But not all of commit 1's docs lines are missing: the Authenticator line, the glossary's Identity entry and the roadmap's recorders' item are in the diff, in wording that already fits commit 1.
  - Evidence: user-identity-shape-v2.md:151, 157-159, 178-185. In user-identity-instructions-v2.diff the `user` layout bullet (line 18), the older-cut sentence and the Facade entry appear only as removed lines, with no interim replacement; the Authenticator, Identity and roadmap recorders' edits are present as final text. user-identity-commit1-v2.diff has no .md file (0 matches). Rule: .claude/rules/always/always.md, claim-only-what-was-seen, whose Subject includes a report.
  - On the fix: Holds, and matches the decision on L4's R5 with D1 (lab.md:765-767): commit 1 writes an interim text, a later commit the final one. Only the missing pieces need writing or handing over: application/CLAUDE.md :16-20 and :25-26, already worded in the table, and the architecture.md and Facade lines.
- **D5**: partly
  - What is true: Neither question's cost of a no names the docs lines that would change with it. Question 1 (b) lists only rows 4, 6 and 8 with their tests, while five lines name RegisterUserUseCase. Question 3's 'If no' lists rows 7 to 10 and omits the glossary's Identity entry, which names RecogniseUserUseCase. The Authenticator line is not really hidden: question 3 itself asks whether that line gains the verb, so a no plainly takes it back.
  - Evidence: user-identity-shape-v2.md:220-223 and 232-240. `git grep` for the names over docs and CLAUDE.md files on the full stack: RegisterUserUseCase at application/CLAUDE.md:66, architecture.md:167 and :229, database.md:174 and :318; generateSecret at application/CLAUDE.md:51; RecogniseUserUseCase at glossary.md:38. The finding mixes numberings: :55-56 is L4's text, :66 is the full stack's (the same line is :70 in the Shape's table).
  - On the fix: One sentence in each question holds and breaks no rule. It is a completeness gap that changes neither recommendation, and the finding cites no rule. Under a no to question 3 the glossary's Identity entry would keep `recognise` on the authenticator. Under question 1 (b) the five lines would name the new service instead of going away, and question 1's rule line would not be written.

On the tags: none
