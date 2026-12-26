# The review of the draft Shape of L6 (`user` with `identity`)
Rules and Design, each a `reviewer` on `opus high` in a fresh context, each followed by a second
reader (a `researcher` on `opus high`) told to refute its findings; four agents, 899,483 tokens,
about 11 minutes after the session's restart, 2026-12-23, on `refactor/chat-domain-unions-L4`,
given the review of L4's draft ([../l4/usage-shape-review.md](../l4/usage-shape-review.md)).
Kept as the agents returned it: first each finding in one line with the second reader's
verdict, then each pass's report whole, then each verdict whole. The decisions on the findings
are in `lab.md`, not here.

## Rules: 12 findings
- R1 [strict] application/generic/identity/use-cases/recognise-user.use-case.ts:23 (draft, Decisions 1 and 2, rows 4 and 8) — RecogniseUserUseCase calls RegisterUserUseCase, against the owner's decision that a use case is the top level of execution and that what a use case calls is a service. The draft names no bend and says nothing is first of its kind, though no use case in application/ calls another today. — cites two-rules-pull-apart: the message "names both rules, or the line the owner's instruction bends, and what the losing side costs"; lab.md:868 (parts 75, 77); command-runs-in-its-use-case pulls the other way — PARTLY: RecogniseUserUseCase does take and call RegisterUserUseCase. No use case calls another today, and the draft names neither the owner's sentence nor this first case: it says `first of its kind`: none. What does not hold is that this plainly goes against a settled decision. Parts 75 and 77 answered where chat's shared inner classes go (reader, summariser, limiter), inside one module. The L3 rules written later let a use case call a module's published unit, 'a module's own use case included', though only for a use case above modules whose writes span two or more, which this one is not. So this is an unsettled reading for the owner, not a proven break of a rule line. — fix note: Naming the tension and asking the owner holds. The service option has costs to state: a new role noun must join the closed list first (name-carries-its-role), and the service would open the transaction. records.md:41 bars a handler, an actor's unit and a repository from that but does not name a service. The keep option should cite module-flows.md:34-36 as its nearest support.
- R2 [strict] application/generic/identity/domain/identity/identity.model.ts, UserSecret (draft, Decision 5) — UserSecret stays a bare Redacted<string> although the new use case takes it and its doc states a format. Decision 5 closes the roadmap item without naming the strict rule, and its reason answers the check, not the brand. — cites invariant-lives-in-the-schema: "a brand is `Schema.brand` ... where ... a port or a use case takes the value" — PARTLY: True: UserSecret stays `Redacted.Redacted<string>`, the new use case takes it, its doc states a format, and Decision 5 answers only the check, naming neither the strict rule nor the brand. Not shown: that the clause settles it towards a brand. What `recognise` and `authenticate` take is any cookie text, which has no constraint of its own. Only the secret `generateSecret` makes has the documented format. — fix note: Naming the rule holds. The first option does not end the difference by the letter: the use case would still take the presented text as a plain unbranded type, and `recognise` returns either secret, so its result widens to the plain type. The brand would then live only between generateSecret and its hash. The second option, an Applicability detail for a credential as presented, needs the owner's word and is the one that ends the clause.
- R3 [form] application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:47 — The case checks only that one credential was registered, where today's test compares the stored hash with the hash of the secret returned. A use case that registers one secret's credential and returns another secret passes every unit test, and the user is never recognised again. — cites rule-tested-once-at-its-lowest-unit: an outer unit's test checks "what it hands its boundaries" — CONFIRMED — fix note: Holds: with the proposed comparison the draft passes 5 of 5 identity cases and the mutant fails 1 of 5. It repeats the hash formula in a second test, which the rule's Applicability allows as one whole value compared. The harm is wider than the unit suite only on paper: apps/e2e/api/identity.e2e.ts:10-20 (recognise, then get) should catch the mutant (read, not run).
- R4 [strict] docs/tickets/2026-12-22-1158_chat-domain-unions/research/l6/user-identity-shape-draft.md, 'Docs and instructions' and 'Commits'; application/CLAUDE.md:31, :102 — The plan edits two CLAUDE.md files inside the build's commits without naming the No-go line (sibling R3; the shaper's brief reads the No-gos as L1 to L3 only). Its table also misses application/CLAUDE.md:31 and :102, which speak of chat alone and become incomplete after this step (sibling R7). — cites lab.md:25: "No edit of a rule or a `CLAUDE.md` line before the code is accepted"; lab.md:777; line-sits-in-its-layer: "A fact states what is"; toolkit-replays-on-the-owners-word — PARTLY: True: the plan edits application/CLAUDE.md and kernel/CLAUDE.md inside the build's commits without naming lab.md:25, and its table omits application/CLAUDE.md:31 and :102, which speak of chat alone. Those two lines become incomplete, not false. Not shown: that the No-go still binds L6. The code it waited for was accepted (parts 230, 231), and the shaper's brief told the shaper the No-gos bound L1 to L3. The rule on replays asks its question once the change lands, so a Shape that does not mention it breaks nothing. — fix note: One line naming lab.md:25 and asking the owner is enough, and matches how the main session took L4's R3 (lab.md:698-700). Adding :31 and :102 holds; L4 changes the same two lines first, so the text should be drawn on top of L4's. Moving the edits after acceptance would leave false lines in the commits, against one-change-per-commit.
- R5 [form] application/generic/identity/services/identity-authenticator.ts:25 (draft, Assumed 2, Q1) — generateSecret is not a verb of the Authenticator role. The Assumed line charges only option (b) with a change to the closed list, though option (a) changes it too, and Q1 does not say the role line gains a verb for making secrets. — cites name-carries-its-role: "its methods use that row's verbs"; application/CLAUDE.md:58-59 — PARTLY: True: the Authenticator line lists only `authenticate` and the verb of a credential's first use, so generateSecret is a new verb for the role. The Assumed line charges a change of the closed list to option (b) alone, and Q1 says only that the line changes. But the draft does state the new verb: its docs table gives the line's text after this step as '(`authenticate`), and makes a new one (`generateSecret`)'. The two costs also differ: (b) adds a role to the list, (a) adds a verb to an existing row. — fix note: Holds and is cheap: move the table's wording into Q1 and Assumed 2 so the owner's yes covers the verb. No code changes.
- R6 [form] application/generic/user/infra/data/user.repository.ts:26 (draft, Assumed 3) — insertCredential answers nothing. That no model declares the row is no exception the rule gives, and the lab lists user's inserts as open against this clause. — cites write-names-its-rows: an insert returns "the record as stored ..., else the fields the write generated ..., with an insert's given fields"; lab.md:1363 — CONFIRMED — fix note: The code fix works: in a temp copy, `DbQuery.orDie, (stored, fields) => Effect.as(stored, fields)` with return type UserCredentialFields type-checked, linted clean and passed the unit tests, once the recorder in register-user.use-case.test.ts also returned the fields. Its cost: no caller reads that answer. The other end, a detail in the rule, needs the owner's word.
- R7 [form] application/generic/user/infra/data/user.repository.ts:42 — DbQuery.orDie(db.insert(users).values(row)) wraps the step, where the file's other two methods pass it as a further argument. Same break as sibling R19; chat has it in seven places. — cites plumbing-sits-on-the-step-it-serves: "never a wrapper call around the step" — CONFIRMED — fix note: Holds: `yield* db.insert(users).values(row).pipe(DbQuery.orDie)` type-checked with effect-tsgo, linted clean and passed the unit tests in a temp copy. Behaviour is unchanged.
- R8 [form] application/generic/user/__e2e__/infra/data/user.repository.e2e.ts:88 — A literal is spread into a literal (`...{ hash, kind: 'secret' }`) for nothing. — cites minimal-inside-each-unit: "the plainest form" — CONFIRMED — fix note: Holds; no behaviour change.
- R9 [form] application/generic/user/__e2e__/infra/data/user.repository.e2e.ts:21, :22, :28 — The seven cases sit straight under describe('UserRepository') with no suite per method, unlike chat's three repository e2e files. The first case makes a second write among its checks. Same kind as sibling R18. — cites .claude/CLAUDE.md:90-92: "`describe('<Unit>')` with a `describe('<method>')` each"; case-reads-whole: "The act is one call of the code under test" — CONFIRMED — fix note: The describes hold. The split needs no new read-back case: the case at :36 already compares a stored user, read by getOne, with the one insert returned, so the first case can just drop its second write and read. The case at :94 acts by its own statement on the table, not by a repository method, so its suite has to be chosen.
- R10 [form] application/generic/identity/__tests__/testing/identity.test-fixture.ts:7; application/generic/user/__tests__/testing/user.test-fixture.ts:7 — The same user ada, with one id and one createdAt, is built in two new fixture files. Same kind as sibling R16. — cites fixture-is-a-default-and-its-variants: "each value of a model's test data is defined once"; test-support-lives-with-its-users: "it moves, once, to the shared support nearest both files" — CONFIRMED — fix note: Holds: in a temp copy, a './user/testing' export plus an index.ts exporting `ada`, re-exported by identity's fixture, type-checked, linted clean and passed 12 of 12 unit tests. It adds one more file, the entry's index.ts, besides the exports line.
- R11 [form] application/generic/identity/__tests__/testing/identity.test-fixture.ts:6; application/generic/user/__tests__/testing/user.test-fixture.ts:12; application/generic/user/infra/data/user.repository.ts:14; application/generic/user/domain/user/user.model.ts:11 — Four docs say a user "signed in" or "signs in with" a credential, where the project defines a user as recognised by its secret, never an account. The phrase is older; the draft writes it into four docs. — cites one-concept-one-form: "A word the project's instructions define means only what that line says"; .claude/CLAUDE.md: "recognised by its user secret, never an account or a session" — PARTLY: The four docs do say a user signs in or signed in, against the project's own words: a user is recognised by its secret, and the glossary says 'there is nothing to sign in to'. The cited rule reaches this weakly: its Subject is a new name or signature, and these are doc comments. One of the four, user.model.ts:11, is a sentence moved from today's UserStore. — fix note: The rewording holds and changes nothing else. The same phrase also stands in identity.model.ts:23, a file the draft edits, and in apps/api/__tests__/testing/api.test-layer.ts:58, so fixing only the four leaves two forms. The stronger source to cite is glossary.md:19.
- R12 [form] application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:12; application/generic/identity/__tests__/services/identity-authenticator.test.ts:22 — Both recorders stand in for a service and return `mock`, where the line gives `{ ..., layer }` and chat's recorder of a service, recordChatAssistant, returns a layer. — cites application/CLAUDE.md:117: "a recorder `record<Thing>()` → `{ …, layer }`, a repository's `record<Entity>Writes(…)`" — CONFIRMED — fix note: Holds: with both recorders returning Layer.mock(...) and layerIdentityTest taking layers, as ChatLeaves does, the temp copy type-checked, linted clean and passed 12 of 12 unit tests. The fix therefore also edits identity.test-layer.ts and the cases that pass a bare object. Rewording the line instead would leave chat's and usage's recorders outside it and needs the owner's word.
### Rules: tags
- [against intent] Decision 2: the user and its credential are stored by a use case, RegisterUserUseCase, not by the repository — command-runs-in-its-use-case; lab.md:868: "a use case is the top level of execution; a class with I/O that any use case may call is a service"
- [open] Assumed: who makes a new secret (generateSecret on the authenticator, or a new hashing service) — one-source-per-fact; name-carries-its-role; application/CLAUDE.md:58-59
- [open] [Q:ai] Q2: is UserSecretBytes folded into the authenticator's file — minimal-inside-each-unit: "whether two units hold one purpose is the owner's judgement"
- [decided] Decision 5: UserSecret keeps no schema — invariant-lives-in-the-schema: "where ... a port or a use case takes the value"
- [decided] Assumed: insert() takes nothing and insertCredential answers nothing — write-names-its-rows; repository-question-is-a-where
- [decided] Decision 1: POST /identity is a command, so it gets a use case — command-runs-in-its-use-case (strict)
- [decided] [Q:ai] Q1: does recognise become RecogniseUserUseCase, with the Authenticator line changed — command-runs-in-its-use-case (strict); difference-ends-in-rule-or-code
- [decided] Decision 3: the credential row gets no model and no repository of its own — one-repository-per-record: "A stored row that no model declares and that is written only with its parent's record ... (a credential stored with its user ...)"
- [decided] Decision 4: UserSecretHash, a branded string checked as 64 lower-case hex digits — invariant-lives-in-the-schema; one-source-per-fact: "A storage constraint that backs a model's rule is no copy"
- [decided] Decision 6: IdentityUnknownError gets a message — error-carries-what-its-readers-read
- [decided] Assumed: what user publishes for the read (UserReader, or UserRepository itself) — unit-keeps-one-purpose: "a published surface that keeps inner units out of its callers' reach"; application/CLAUDE.md, role Reader
- [decided] Assumed: the use case's name, RecogniseUserUseCase — name-carries-its-role: "`<Verb><Object>UseCase`, its one method that verb"; .claude/CLAUDE.md: "A user is an anonymous browser recognised by its user secret"
Second reader on the tags: Two tags I would change.

1) Decision 2 (stored by a use case): "open", not "against intent". lab.md:868 with request.md parts 75 and 77 settled where chat's shared inner classes go, inside one module. The later rule cross-module-flow-is-one-use-case (principles/module-flows.md:34-36) lets a use case call "a module's own use case included", but only for a flow whose writes span two or more modules. No line settles a use case of one module calling another module's, so the owner picks.

2) Decision 5 (UserSecret keeps no schema): "open", not "decided". The brand clause (effect/schemas.md:23-25) is strict and the draft must name it, but the value the use case takes is any cookie text, with no constraint of its own, and the finding's own first option still leaves that text unbranded. The end is either a code change or an Applicability detail, and the second needs the owner's word (difference-ends-in-rule-or-code). Part 148 (lab.md:996-999) put off the same kind of brand for a message's text.

The other ten tags hold as given. Two carry a condition: in "insert() takes nothing and insertCredential answers nothing" the first half is decided for the pick and the second against it, as the reviewer's note says; and Q1's code side is decided, while the Authenticator line's new text still waits for the owner.

Not checked: whether apps/e2e catches R3's mutant (read, not run), and no e2e or Postgres run was made. All probes ran in a temp copy of HEAD plus the draft's diff, since removed; the tree was not changed.
Not judged: The text of the planned CLAUDE.md and docs/knowledge edits (listed in the draft, not written), so the 120-line limit is unchecked. Rows 11 and 12 were read as a diff, not built on top of L4's draft. The e2e files were type-checked and read, not run. Commit messages and the PR do not exist yet.
## Design: 7 findings
- D1 [wiring] application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:47 (row 8, for identity/use-cases/recognise-user.use-case.ts:27) — The use case's test asserts only that one credential was registered, where today's test compares it with the hash of the returned secret. A use case that registers one generated credential and returns another generated secret compiles and passes every unit case, and the user is stored under a secret nobody holds. — cites application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:88 (today's assertion) — CONFIRMED — fix note: Holds. With the hash comparison the mispaired edit fails (1 failed, 48 passed) and the correct code passes (49 passed); type check and lint are clean. The rule lets a compared whole value include what a lower unit computed, so repeating the SHA-256 in this case breaks no line. The gap is in the unit run only: apps/e2e/api/identity.e2e.ts:11 recognises and then calls `get` with the same cookie jar, so it should also fail on the mistake (read, not run). I did not check the claim that no plain type change makes tsc refuse the mistake.
- D2 [form] docs/tickets/2026-12-22-1158_chat-domain-unions/research/l6/user-identity-shape-draft.md, 'Docs and instructions', the application/CLAUDE.md rows, and 'Visible check' — Sibling of L4's R7. The docs table misses application/CLAUDE.md:109-113 (a bullet that hangs on the removed one and names `Keyed`, which row 12 deletes), :102-103 and :31 (true of chat alone in words, of every module after the step). The visible check's search for `Keyed` does not cover application/CLAUDE.md. — cites application/CLAUDE.md:109: "There, a repository's where is Drizzle's filter, its key required by `Keyed`" — CONFIRMED — fix note: Holds, and matches what L4's Notes decided for R7. Two details. Line :109 loses its antecedent in commit 2, when :104-107 goes, and not only in commit 3 with `Keyed`, so its new text belongs to commit 2. The search's pattern also matches `UserStore` (:73) and `services/facade` (:16), so with application/CLAUDE.md added it prints nothing only once the draft's other edits of that file are made too.
- D3 [form] docs/tickets/2026-12-22-1158_chat-domain-unions/research/l6/user-identity-shape-draft.md, 'Questions', Q1 — Q1's "If no" says only row 8 goes. Then `generateSecret` has no caller outside the authenticator (row 7), the entry's new export has nothing to export (row 9) and the whole of row 10 goes, so the owner is shown a smaller choice than it is. Q1 also does not name `generateSecret` as a new verb of the Authenticator role. — cites rows 7, 9 and 10 of the draft; application/CLAUDE.md:58-59; name-carries-its-role — CONFIRMED — fix note: Holds; it changes only the question's text. It should say that the rest of row 7 (the move, the folded `UserSecretBytes`) and row 9's message stay on a "no". The rule asks that the verb be on the role's line, which the docs table already does; no rule line asks that the question name it, so that half is a matter of what the owner sees.
- D4 [form] application/generic/user/infra/data/user.repository.ts:42 — Sibling of L4's R19. `DbQuery.orDie(db.insert(users).values(row))` wraps the step it serves; the same file's other two methods attach it as a further argument. — cites plumbing-sits-on-the-step-it-serves: "never a wrapper call around the step" — CONFIRMED — fix note: Holds and keeps behaviour: `DbQuery.orDie` takes the effect as its one argument (packages/db/db-query.ts), so `.pipe` applies the same function. The draft's own e2e already pipes it on an insert (user.repository.e2e.ts:101-107). I did not run it against Postgres.
- D5 [form] application/generic/user/__e2e__/infra/data/user.repository.e2e.ts:21 — Sibling of L4's R18. The file puts every case straight under describe('UserRepository') and names the method in the title; chat's repository e2e has a describe per method. — cites .claude/CLAUDE.md: "`describe('<Unit>')` with a `describe('<method>')` each"; application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:43, :77 — CONFIRMED — fix note: Holds, with one case that fits no method: the one at :94 writes by its own statement because the repository takes no such hash, so it tests the table's check and not `insertCredential`. `backend-behaviour-proven-on-the-backend` allows such a statement; the revision has to say where the case sits. The case at :22 covers `insert` and `getOne` together and fits under describe('insert'), as chat's at :43-60 does.
- D6 [Strong] application/generic/user/__e2e__/infra/data/user.repository.e2e.ts:88 — The credential is written as a spread of an inline object literal, which does nothing. — cites minimal-inside-each-unit: "the plainest form" — CONFIRMED — fix note: Holds; no behaviour changes. By the rule's Tier the plainest body is form, so this is a small line fix rather than a "Strong" one.
- D7 [Worth exploring] kernel/data/user/user.table.ts:34-36 (row 12) — Row 12 lists what loses its last user and leaves out `CredentialColumns`: after the draft only its own e2e reads it, and its comment "the row its insert takes whole" describes no code. `ChatColumns` is already in the same state. — cites minimal-inside-each-unit (dead code goes with its tests); neighbour kernel/data/chat/chat.table.ts:46 — PARTLY: The main part holds: after the draft no production code reads `CredentialColumns`, only its table's e2e does, and row 12 does not list it. `ChatColumns` is in the same state today. The part on the comment is overstated: the insert still takes exactly those three columns, so "the row its insert takes whole" stays true of the shape; what ends is that the insert is typed by it. The clause on dead code is form, and such code goes without a proposal. — fix note: Removal holds and fits row 12. It does not depend on L4, as only `user` reads the type. The e2e must stay, since it proves the cascade a foreign key's case must show; only its use of the schema goes. An `assert.deepStrictEqual(rows, [])` there departs from the form clause of `effect-test-comparators`, which asks a storage read to be encoded through the read's shape. docs/knowledge/architecture.md:332 says a table comes with "its `<Name>Columns`", so that line needs a look; docs/knowledge/database.md:18 already limits it to where a neighbour nests it. The other option, keeping dead code as an L5 item, is the weaker end for code this step itself leaves unused.
Not judged: The rule files' globs of row 11 beyond their search; the docs/knowledge/* edits, which have no text yet; whether each of the three commits is green alone; the shaper's Postgres runs and the e2e, not rerun; the draft on top of L4's code, read only for Keyed, FilterOf and CredentialColumns; apps/rest-api/identity/ and apps/e2e/, read as callers only.

---

# The Rules pass: its report, whole

# Rules pass: the draft Shape of L6 (`user` with `identity`)

Judged on `refactor/chat-domain-unions-L4` at `9467f2c1dd`. I judged the draft's rows and its diff `research/l6/user-identity-draft.diff`; rows 11 and 12 as the tree stands after L4. Every clause was read from its text (`tier-sets-how-a-rule-is-read`, a pass over accepted code).

**12 findings: 2 strict, 1 instruction-file finding, 9 form.** Three need the owner's word:
- R1: a use case calls another use case.
- R2: `UserSecret` keeps no schema.
- R4: the early `CLAUDE.md` edits.

R3 is a weakened test, shown by a run.

What I ran, in a copy outside the tree, since removed:
- `tsc -b application` on the draft: clean.
- `vitest run --project unit application/generic apps/api` on the draft: 147 passed.
- Two mutation probes (R3) and two type probes (R8).

I did not run the e2e, `make check`, `make lint`, or the draft on top of L4's.

New-file line numbers are those of the files the diff creates.

## Findings

### Strict
- `application/generic/identity/use-cases/recognise-user.use-case.ts:23` (Decisions 1 and 2, rows 4 and 8, "`first of its kind`: none") — R1 — `two-rules-pull-apart`: the change's message "names both rules, or the line the owner's instruction bends, and what the losing side costs" — strict.
  - `RecogniseUserUseCase` takes and calls `RegisterUserUseCase`. The owner's decision at `lab.md:868` reads: "a use case is the top level of execution; a class with I/O that any use case may call is a service and sits in the module's `services/`".
  - `command-runs-in-its-use-case` pulls the other way: the use case holds "the transaction it opens".
  - The draft names no bend and says nothing is first of its kind. In `application/` today only `UserChatController` calls a use case; no use case calls another (`git grep "UseCase"` over the sources).
  - Fix: add the bend to Decision 2 with both options and their cost, and put it to the owner. (a) Keep it, by `command-runs-in-its-use-case`. (b) Make the registration a service in `user/services/`, which needs a new role in the closed list. Mark row 8 `first of its kind`.
- `application/generic/identity/domain/identity/identity.model.ts` (Decision 5, `UserSecret`) — R2 — `invariant-lives-in-the-schema`: "a brand is `Schema.brand` … where … a port or a use case takes the value" — strict.
  - The new use case takes `UserSecret`, a bare `Redacted.Redacted<string>`. Its doc states a format ("The 32 random bytes … as base64url") that no schema holds.
  - Decision 5 closes the roadmap item without naming this rule. Its reason (a check would change the route) answers the check, not the brand.
  - Fix: name the rule and end it one of the three ways of `difference-ends-in-rule-or-code`. A form that should keep behaviour (not compiled): `generateSecret` makes a branded secret, while `authenticate` and `recognise` take the presented text under its own plain type. Otherwise ask the owner for an Applicability detail: a credential as presented is open input.

### Instruction files (no Tier)
- draft, "Docs and instructions" and "Commits" — R4 (sibling R3 and R7) — two parts.
  - `lab.md:25`: "No edit of a rule or a `CLAUDE.md` line before the code is accepted", and `lab.md:777`. The plan edits `application/CLAUDE.md` and `kernel/CLAUDE.md` inside the build's commits and does not name that line. L6's shaper brief says the No-gos bound L1 to L3; that is the main session's reading. Row 11 is covered by the owner's word at `lab.md:779`. `one-change-per-commit` (docs with the change) pulls the other way.
  - `line-sits-in-its-layer`: "A fact states what is". The table misses two lines this step leaves incomplete: `application/CLAUDE.md:31` ("chat's `use-cases/` and `controllers/`, import no `@effect/*` package …") and `:102` ("Chat's repositories answer the model through `SchemaRowCodec`, with no entity"). After row 3, user's repository does so too, and both modules have `use-cases/`.
  - Fix: one line in the Shape naming `lab.md:25` and asking the owner; two rows added to the table. State that the replays question is asked once the edits land (`toolkit-replays-on-the-owners-word`).

### Form
- `application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:47` — R3 — `rule-tested-once-at-its-lowest-unit`: an outer unit's test checks "what it hands its boundaries" — form. This is a lost assertion on the security path, worth fixing before the build.
  - The case checks only that one credential was registered (`assert.lengthOf(…, 1)`). Today's test compares the stored hash with the hash of the secret returned.
  - Input: a use case that registers the credential of one generated secret and returns another → the user gets a secret that never recognises them, and no unit test fails.
  - Shown: with that mutant, the draft's unit tests give "147 passed (147)". The same fault in today's `register` fails today's case ("3 failed | 18 passed": one case, listed under three project names).
  - Fix: in this case, compare the registered credential with `[{ hash: <hex SHA-256 of the returned secret>, kind: 'secret' }]`.
- `application/generic/identity/services/identity-authenticator.ts:25` (Assumed 2) — R5 — `name-carries-its-role`: "its methods use that row's verbs"; "a method outside its role's verbs shows a unit doing another role's work" — form.
  - `generateSecret` is not a verb of `Authenticator` (`application/CLAUDE.md:58-59`: "it recognises a caller by a credential (`authenticate`, …)").
  - The Assumed line charges only option (b) with a change to the closed list. Option (a) changes it too, and Q1 asks for the line's edit without saying it gains a verb for making secrets.
  - Fix: say so in Assumed 2 and in Q1, so the owner's yes covers it.
- `application/generic/user/infra/data/user.repository.ts:26` (Assumed 3) — R6 — `write-names-its-rows`: an insert returns "the record as stored …, else the fields the write generated …, with an insert's given fields" — form.
  - `insertCredential` answers nothing. "No model declares the credential row" is not an exception the rule gives, and `lab.md:1363` lists user's inserts as open against this clause. Chat's repositories answer on insert.
  - Fix: return `fields` (`Effect.as(fields)`), or propose a detail to the rule for a child row no model declares.
- `application/generic/user/infra/data/user.repository.ts:42` — R7 (sibling R19) — `plumbing-sits-on-the-step-it-serves`: "never a wrapper call around the step" — form.
  - `yield* DbQuery.orDie(db.insert(users).values(row))` wraps the query. The file's other two methods pass it as a further argument. Chat has the same wrapper in seven places, already the sibling's open item.
  - Fix: `yield* db.insert(users).values(row).pipe(DbQuery.orDie)`.
- `application/generic/user/__e2e__/infra/data/user.repository.e2e.ts:88` — R8 — `minimal-inside-each-unit`: "the plainest form" — form.
  - `...{ hash: …, kind: 'secret' }` spreads a literal into a literal for nothing.
  - Shown: with `hash` and `kind` written as plain keys, `tsc -b application` reports nothing; a control with a wrong `kind` fails with TS2322.
  - Fix: write the two keys in place.
- `application/generic/user/__e2e__/infra/data/user.repository.e2e.ts:21` — R9 (sibling R18) — `.claude/CLAUDE.md:90-92`: "then `describe('<Unit>')` with a `describe('<method>')` each" — no Tier.
  - The seven cases sit straight under `describe('UserRepository')`. Chat's three repository e2e files have a suite per method.
  - In the first case (`:22`) a second write (`insertCredential`, `:28`) sits among the checks, against `case-reads-whole` ("The act is one call").
  - Fix: `describe('insert')`, `describe('insertCredential')`, `describe('getOne')`; split the first case into the insert's result and the read back.
- `application/generic/identity/__tests__/testing/identity.test-fixture.ts:7` and `application/generic/user/__tests__/testing/user.test-fixture.ts:7` — R10 (sibling R16) — `fixture-is-a-default-and-its-variants`: "each value of a model's test data is defined once"; `test-support-lives-with-its-users`: "it moves, once, to the shared support nearest both files" — form.
  - The same user `ada` (same id, same `createdAt`) is built in both new files.
  - Fix: a `/testing` entry for `user`, as chat and usage have, exporting `ada`; identity's fixture imports it. It adds one `exports` line to `application/package.json`.
- `application/generic/identity/__tests__/testing/identity.test-fixture.ts:6`, `application/generic/user/__tests__/testing/user.test-fixture.ts:12`, `application/generic/user/infra/data/user.repository.ts:14`, `application/generic/user/domain/user/user.model.ts:11` — R11 — `one-concept-one-form`: "A word the project's instructions define means only what that line says" — form.
  - These docs say the user "signed in" or "signs in with" a credential. `.claude/CLAUDE.md` says a user is "recognised by its user secret, never an account or a session"; the glossary says "there is nothing to sign in to". The phrase is older, but the draft writes it into four docs.
  - Fix: "recognised by", as in "The credential `ada` is recognised by".
- `application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:12` and `application/generic/identity/__tests__/services/identity-authenticator.test.ts:22` — R12 — `application/CLAUDE.md:117`: "a recorder `record<Thing>()` → `{ …, layer }`, a repository's `record<Entity>Writes(…)`" — no Tier.
  - Both record a service and hand back `mock`, not `layer`. Chat's recorder of a service, `recordChatAssistant`, returns `layer`; its `mock` form belongs to the repositories' recorders.
  - Fix: return `layer: Layer.mock(…)`, or reword the line in the edit this step already makes to that file.

## Sibling findings that do not stand here
- R1 (a case entering at a use case): the draft adds no such e2e; atomicity stays at the public API (`apps/e2e/api/identity.e2e.ts`).
- R4 and R15 (comparators): stored rows go through `assertSchemaEquals`, and no `Error` is compared by `deepStrictEqual`.
- R5 (a double that interprets a query): none.
- D3 (a dropped `Result`): the draft makes no `Result` check.

## Each rule file
- `always/always.md`: R1 (`two-rules-pull-apart`); the other two, none.
- `always/rules-for-rules.md`: R2 and R4 bear on `difference-ends-in-rule-or-code`; else none.
- `data/models.md`: none. The unmodelled credential row is allowed by `one-repository-per-record`.
- `data/repositories.md`: R6. Else none: the where requires the credential, and each write is one statement.
- `data/tables.md`: none; no table changes.
- `deploy/deploy.md`: none.
- `effect/errors.md`: none; the new `message` is what the rule asks.
- `effect/functions.md`, `effect/layers.md`, `effect/modules.md`: none.
- `effect/schemas.md`: R2. `UserSecretHash` meets the rule.
- `principles/arguments.md`: none. `UserCredential` is read as a domain value three units share, not a filter of one unit.
- `principles/business-rules.md`, `principles/choices.md`, `principles/deliveries.md`: none.
- `principles/comments.md`: none; the wording is R11.
- `principles/failures.md`: none; no not-found carries the credential.
- `principles/flows.md`: none; the handler still makes one call.
- `principles/functions.md`: none.
- `principles/imports.md`: none. `entry-import-measures-the-reload`: inconclusive, as `api.layer.ts` takes one more name from an entry it already loads and no measure is given.
- `principles/module-edges.md`, `principles/module-flows.md`, `principles/modules.md`: none; `identity` writes no record of its own.
- `principles/names.md`: R5.
- `principles/records.md`: R1 rests on `command-runs-in-its-use-case`; no break of the file itself.
- `principles/services.md`: none.
- `principles/simplicity.md`: R8. `one-source-per-fact`, none (a check that backs a model's rule is no copy). The fold of `UserSecretBytes` is proposed to the owner, as asked.
- `principles/steps.md`: R7.
- `principles/units.md`: none; `UserReader` is a published surface.
- `principles/words.md`: R11.
- `principles/writes.md`: none.
- `rules-for-rules/layers-and-form.md`: R4.
- `rules-for-rules/set-and-loading.md`: none. Row 11's glob matches only files of `user` and `usage` today (`git ls-files`), so it is dead once both have moved. The length of the edited `application/CLAUDE.md`: inconclusive, its text is not written.
- `tests/backend.md`: none; each constraint keeps its case.
- `tests/cases.md`: R3, R9, R10.
- `tests/doubles.md`: R10.
- `tests/effect.md`, `tests/source.md`, `tests/verdicts.md`: none.
- `typescript/typescript.md`: none.
- `workflow/commit-scope.md`: none against the three commits; its pull with `lab.md:25` is in R4.
- `workflow/commits.md`, `workflow/pull-requests.md`: inconclusive; no message or PR exists yet.
- `workflow/agents.md`: none.
- `workflow/toolkit.md`: the replays question, in R4.
- `CLAUDE.md` files: `.claude/` R9 and R11; `application/` R4, R5 and R12; `kernel/` its line 27 is planned rightly; `apps/`, `packages/`, `scripts/` none.

## Assumed lines, Decisions and questions, by tag

**against intent**
- Decision 2 (a use case stores the user and its credential): follows `command-runs-in-its-use-case`; `lab.md:868` pulls the other way and is not named (R1).

**open**
- Assumed 2 (who makes a new secret): `one-source-per-fact` rules out only a second definition of the hash. Either option changes the closed list of roles or verbs. Needs taste, the owner's.
- Q2 (fold `UserSecretBytes`): `minimal-inside-each-unit` leaves it to the owner ("whether two units hold one purpose is the owner's judgement"). Needs taste.

**decided**
- Decision 5 (`UserSecret` keeps no schema): settled the other way by `invariant-lives-in-the-schema` (R2).
- Assumed 3 (`insertCredential` answers nothing): settled the other way by `write-names-its-rows`, form (R6). The empty `insert()` is right by `repository-question-is-a-where`.
- Decision 1 and Q1 (`recognise` becomes a use case): `command-runs-in-its-use-case`, strict. The edit of `application/CLAUDE.md:58-59` still needs the owner's word (`difference-ends-in-rule-or-code`).
- Decision 3 (no model or repository for the credential): `one-repository-per-record`, "A stored row that no model declares …".
- Decision 4 (`UserSecretHash`): `invariant-lives-in-the-schema`, strict.
- Decision 6 (a `message` on `IdentityUnknownError`): `error-carries-what-its-readers-read`, form.
- Assumed 1 (`UserReader` published, not the repository): `unit-keeps-one-purpose` and the `Reader` role in `application/CLAUDE.md`.
- Assumed 4 (`RecogniseUserUseCase`): `name-carries-its-role` (`<Verb><Object>UseCase`) and `.claude/CLAUDE.md`, "A user is an anonymous browser recognised by its user secret".

Not judged: the text of the planned `CLAUDE.md` and `docs/knowledge/` edits (listed, not written); rows 11 and 12 were read as a diff, not built on L4's draft; the e2e files were type-checked and read, not run.

## The Rules pass: its findings as it structured them

- **R1** [strict] `application/generic/identity/use-cases/recognise-user.use-case.ts:23 (draft, Decisions 1 and 2, rows 4 and 8)`
  - Claim: RecogniseUserUseCase calls RegisterUserUseCase, against the owner's decision that a use case is the top level of execution and that what a use case calls is a service. The draft names no bend and says nothing is first of its kind, though no use case in application/ calls another today.
  - Cites: two-rules-pull-apart: the message "names both rules, or the line the owner's instruction bends, and what the losing side costs"; lab.md:868 (parts 75, 77); command-runs-in-its-use-case pulls the other way
  - Evidence: shown: git grep "UseCase" over application sources outside tests: only UserChatController takes a use case
  - Fix: Name the bend in Decision 2 with both options and their cost and put it to the owner: keep it by command-runs-in-its-use-case, or make the registration a service in user/services/ with a new role. Mark row 8 first of its kind.
- **R2** [strict] `application/generic/identity/domain/identity/identity.model.ts, UserSecret (draft, Decision 5)`
  - Claim: UserSecret stays a bare Redacted<string> although the new use case takes it and its doc states a format. Decision 5 closes the roadmap item without naming the strict rule, and its reason answers the check, not the brand.
  - Cites: invariant-lives-in-the-schema: "a brand is `Schema.brand` ... where ... a port or a use case takes the value"
  - Evidence: read
  - Fix: Name the rule and end it by difference-ends-in-rule-or-code: brand the secret generateSecret makes and give the presented text its own plain type (not compiled), or ask the owner for an Applicability detail that a credential as presented is open input.
- **R3** [form] `application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:47`
  - Claim: The case checks only that one credential was registered, where today's test compares the stored hash with the hash of the secret returned. A use case that registers one secret's credential and returns another secret passes every unit test, and the user is never recognised again.
  - Cites: rule-tested-once-at-its-lowest-unit: an outer unit's test checks "what it hands its boundaries"
  - Evidence: shown: with that mutant, vitest --project unit application/generic apps/api on the draft: 147 passed (147); the same fault in today's code: 3 failed | 18 passed (one case, listed under three project names)
  - Fix: In this case, compare the registered credentials with [{ hash: hex SHA-256 of the returned secret, kind: 'secret' }].
- **R4** [strict] `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l6/user-identity-shape-draft.md, 'Docs and instructions' and 'Commits'; application/CLAUDE.md:31, :102`
  - Claim: The plan edits two CLAUDE.md files inside the build's commits without naming the No-go line (sibling R3; the shaper's brief reads the No-gos as L1 to L3 only). Its table also misses application/CLAUDE.md:31 and :102, which speak of chat alone and become incomplete after this step (sibling R7).
  - Cites: lab.md:25: "No edit of a rule or a `CLAUDE.md` line before the code is accepted"; lab.md:777; line-sits-in-its-layer: "A fact states what is"; toolkit-replays-on-the-owners-word
  - Evidence: read
  - Fix: Add one line to the Shape naming lab.md:25 and asking the owner, add the two lines to the table, and say that the replays question is asked once the edits land. Row 11 is covered by lab.md:779.
- **R5** [form] `application/generic/identity/services/identity-authenticator.ts:25 (draft, Assumed 2, Q1)`
  - Claim: generateSecret is not a verb of the Authenticator role. The Assumed line charges only option (b) with a change to the closed list, though option (a) changes it too, and Q1 does not say the role line gains a verb for making secrets.
  - Cites: name-carries-its-role: "its methods use that row's verbs"; application/CLAUDE.md:58-59
  - Evidence: read
  - Fix: State in Assumed 2 and Q1 that the Authenticator line gains generateSecret, so the owner's yes covers it.
- **R6** [form] `application/generic/user/infra/data/user.repository.ts:26 (draft, Assumed 3)`
  - Claim: insertCredential answers nothing. That no model declares the row is no exception the rule gives, and the lab lists user's inserts as open against this clause.
  - Cites: write-names-its-rows: an insert returns "the record as stored ..., else the fields the write generated ..., with an insert's given fields"; lab.md:1363
  - Evidence: read
  - Fix: Return the given fields (Effect.as(fields)), or propose a detail to the rule for a child row no model declares.
- **R7** [form] `application/generic/user/infra/data/user.repository.ts:42`
  - Claim: DbQuery.orDie(db.insert(users).values(row)) wraps the step, where the file's other two methods pass it as a further argument. Same break as sibling R19; chat has it in seven places.
  - Cites: plumbing-sits-on-the-step-it-serves: "never a wrapper call around the step"
  - Evidence: read
  - Fix: yield* db.insert(users).values(row).pipe(DbQuery.orDie); chat's places stay the sibling's open item.
- **R8** [form] `application/generic/user/__e2e__/infra/data/user.repository.e2e.ts:88`
  - Claim: A literal is spread into a literal (`...{ hash, kind: 'secret' }`) for nothing.
  - Cites: minimal-inside-each-unit: "the plainest form"
  - Evidence: shown: with hash and kind as plain keys, tsc -b application reports nothing; a control with a wrong kind fails with TS2322
  - Fix: Write hash and kind as keys of the argument.
- **R9** [form] `application/generic/user/__e2e__/infra/data/user.repository.e2e.ts:21, :22, :28`
  - Claim: The seven cases sit straight under describe('UserRepository') with no suite per method, unlike chat's three repository e2e files. The first case makes a second write among its checks. Same kind as sibling R18.
  - Cites: .claude/CLAUDE.md:90-92: "`describe('<Unit>')` with a `describe('<method>')` each"; case-reads-whole: "The act is one call of the code under test"
  - Evidence: shown: grep -n "describe(" over application/core/chat/__e2e__ prints a suite per method
  - Fix: Add describe('insert'), describe('insertCredential') and describe('getOne'), and split the first case into the insert's result and the read back.
- **R10** [form] `application/generic/identity/__tests__/testing/identity.test-fixture.ts:7; application/generic/user/__tests__/testing/user.test-fixture.ts:7`
  - Claim: The same user ada, with one id and one createdAt, is built in two new fixture files. Same kind as sibling R16.
  - Cites: fixture-is-a-default-and-its-variants: "each value of a model's test data is defined once"; test-support-lives-with-its-users: "it moves, once, to the shared support nearest both files"
  - Evidence: read
  - Fix: Give user a /testing entry, as chat and usage have, exporting ada, and import it in identity's fixture; one exports line in application/package.json.
- **R11** [form] `application/generic/identity/__tests__/testing/identity.test-fixture.ts:6; application/generic/user/__tests__/testing/user.test-fixture.ts:12; application/generic/user/infra/data/user.repository.ts:14; application/generic/user/domain/user/user.model.ts:11`
  - Claim: Four docs say a user "signed in" or "signs in with" a credential, where the project defines a user as recognised by its secret, never an account. The phrase is older; the draft writes it into four docs.
  - Cites: one-concept-one-form: "A word the project's instructions define means only what that line says"; .claude/CLAUDE.md: "recognised by its user secret, never an account or a session"
  - Evidence: read
  - Fix: Say "recognised by" in the four docs.
- **R12** [form] `application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:12; application/generic/identity/__tests__/services/identity-authenticator.test.ts:22`
  - Claim: Both recorders stand in for a service and return `mock`, where the line gives `{ ..., layer }` and chat's recorder of a service, recordChatAssistant, returns a layer.
  - Cites: application/CLAUDE.md:117: "a recorder `record<Thing>()` → `{ …, layer }`, a repository's `record<Entity>Writes(…)`"
  - Evidence: read
  - Fix: Return layer: Layer.mock(...), or reword the line in the edit this step already makes to that file.

## The Rules pass: its tags

- [against intent] Decision 2: the user and its credential are stored by a use case, RegisterUserUseCase, not by the repository
  - Cites: command-runs-in-its-use-case; lab.md:868: "a use case is the top level of execution; a class with I/O that any use case may call is a service"
  - Note: The pick follows the rule, and the owner's decision pulls the other way without being named, as another use case calls this one (R1).
- [open] Assumed: who makes a new secret (generateSecret on the authenticator, or a new hashing service)
  - Cites: one-source-per-fact; name-carries-its-role; application/CLAUDE.md:58-59
  - Note: One definition of the hash rules out only a copy. Both options change the closed list of roles or verbs. Needs taste, the owner's (R5).
- [open] [Q:ai] Q2: is UserSecretBytes folded into the authenticator's file
  - Cites: minimal-inside-each-unit: "whether two units hold one purpose is the owner's judgement"
  - Note: Needs taste. step-used-once-stays-in-its-flow leans to the fold.
- [decided] Decision 5: UserSecret keeps no schema
  - Cites: invariant-lives-in-the-schema: "where ... a port or a use case takes the value"
  - Note: Settled the other way by a strict clause the draft does not name (R2).
- [decided] Assumed: insert() takes nothing and insertCredential answers nothing
  - Cites: write-names-its-rows; repository-question-is-a-where
  - Note: insert() with no argument is right. insertCredential's empty answer goes against a form clause (R6).
- [decided] Decision 1: POST /identity is a command, so it gets a use case
  - Cites: command-runs-in-its-use-case (strict)
  - Note: The edit of application/CLAUDE.md:58-59 still needs the owner's word.
- [decided] [Q:ai] Q1: does recognise become RecogniseUserUseCase, with the Authenticator line changed
  - Cites: command-runs-in-its-use-case (strict); difference-ends-in-rule-or-code
  - Note: The code side is settled. The owner's word is for the instruction line, which also gains generateSecret (R5).
- [decided] Decision 3: the credential row gets no model and no repository of its own
  - Cites: one-repository-per-record: "A stored row that no model declares and that is written only with its parent's record ... (a credential stored with its user ...)"
  - Note: The rule names this very case.
- [decided] Decision 4: UserSecretHash, a branded string checked as 64 lower-case hex digits
  - Cites: invariant-lives-in-the-schema; one-source-per-fact: "A storage constraint that backs a model's rule is no copy"
  - Note: Strict, and the pick follows it.
- [decided] Decision 6: IdentityUnknownError gets a message
  - Cites: error-carries-what-its-readers-read
  - Note: Form; the text carries no secret.
- [decided] Assumed: what user publishes for the read (UserReader, or UserRepository itself)
  - Cites: unit-keeps-one-purpose: "a published surface that keeps inner units out of its callers' reach"; application/CLAUDE.md, role Reader
  - Note: The pick (a) follows both.
- [decided] Assumed: the use case's name, RecogniseUserUseCase
  - Cites: name-carries-its-role: "`<Verb><Object>UseCase`, its one method that verb"; .claude/CLAUDE.md: "A user is an anonymous browser recognised by its user secret"
  - Note: The pick follows the project's words.

Not judged: The text of the planned CLAUDE.md and docs/knowledge edits (listed in the draft, not written), so the 120-line limit is unchecked. Rows 11 and 12 were read as a diff, not built on top of L4's draft. The e2e files were type-checked and read, not run. Commit messages and the PR do not exist yet.

## The Rules pass: the second reader's verdicts, whole

- **R1**: partly
  - What is true: RecogniseUserUseCase does take and call RegisterUserUseCase. No use case calls another today, and the draft names neither the owner's sentence nor this first case: it says `first of its kind`: none. What does not hold is that this plainly goes against a settled decision. Parts 75 and 77 answered where chat's shared inner classes go (reader, summariser, limiter), inside one module. The L3 rules written later let a use case call a module's published unit, 'a module's own use case included', though only for a use case above modules whose writes span two or more, which this one is not. So this is an unsettled reading for the owner, not a proven break of a rule line.
  - Evidence: Draft recognise-user.use-case.ts:23, :28; user/index.ts:2. `git grep UseCase -- application apps` without tests: in application/ only user-chat-controller.ts:87-88 takes use cases, and no file in chat/use-cases imports one. lab.md:868-871; request.md:1091-1096 (part 75) and :1172-1179 (part 77). principles/module-flows.md, cross-module-flow-is-one-use-case, Requirement and Subject. principles/records.md:34-55: a command is a request 'as a handler receives it' (which registration is not), yet 'the part each module runs is a command of that module'.
  - On the fix: Naming the tension and asking the owner holds. The service option has costs to state: a new role noun must join the closed list first (name-carries-its-role), and the service would open the transaction. records.md:41 bars a handler, an actor's unit and a repository from that but does not name a service. The keep option should cite module-flows.md:34-36 as its nearest support.
- **R2**: partly
  - What is true: True: UserSecret stays `Redacted.Redacted<string>`, the new use case takes it, its doc states a format, and Decision 5 answers only the check, naming neither the strict rule nor the brand. Not shown: that the clause settles it towards a brand. What `recognise` and `authenticate` take is any cookie text, which has no constraint of its own. Only the secret `generateSecret` makes has the documented format.
  - Evidence: Draft identity.model.ts:23-24; recognise-user.use-case.ts:16-18; schemas.md:23-25 (brand clause) and :45 (strict). apps/api/identity/identity.handler.ts passes the `securityDecode` result straight to recognise. Probe in a temp copy: with UserSecret as Schema.Redacted of a branded string, `effect-tsgo -b` fails at identity.handler.ts(32,66), identity-middleware.layer.ts(12,86) and identity-authenticator.ts(53,44): 'Redacted<string>' is not assignable to 'Redacted<string & Brand<"UserSecret">>'. Precedent: lab.md:996-999 (part 148), the owner put off branding a message's text, which a use case also takes. docs/knowledge/roadmap.md:748 leaves UserSecret to 'the lab of the other modules'.
  - On the fix: Naming the rule holds. The first option does not end the difference by the letter: the use case would still take the presented text as a plain unbranded type, and `recognise` returns either secret, so its result widens to the plain type. The brand would then live only between generateSecret and its hash. The second option, an Applicability detail for a credential as presented, needs the owner's word and is the one that ends the clause.
- **R3**: confirmed
  - What is true: The use case's test asserts only that one credential was registered, so a use case that registers one secret's credential and returns another secret passes every unit test. Today's test compares the stored hash with the hash of the returned secret, so the draft loses that check. The link between the two is what this use case hands its boundary, not the authenticator's rule.
  - Evidence: Draft recognise-user.use-case.test.ts:45-47 against today's identity-authenticator.service.test.ts, case 'of an unknown secret creates a user...' (deepStrictEqual on `creates`). Mutant (a second generateSecret whose secret is returned) in a temp copy of the draft: `bun --bun vitest run --project unit application/generic apps/api`: 49 passed (49). The reviewer's 147 is three times that count. I did not run the same fault on today's code.
  - On the fix: Holds: with the proposed comparison the draft passes 5 of 5 identity cases and the mutant fails 1 of 5. It repeats the hash formula in a second test, which the rule's Applicability allows as one whole value compared. The harm is wider than the unit suite only on paper: apps/e2e/api/identity.e2e.ts:10-20 (recognise, then get) should catch the mutant (read, not run).
- **R4**: partly
  - What is true: True: the plan edits application/CLAUDE.md and kernel/CLAUDE.md inside the build's commits without naming lab.md:25, and its table omits application/CLAUDE.md:31 and :102, which speak of chat alone. Those two lines become incomplete, not false. Not shown: that the No-go still binds L6. The code it waited for was accepted (parts 230, 231), and the shaper's brief told the shaper the No-gos bound L1 to L3. The rule on replays asks its question once the change lands, so a Shape that does not mention it breaks nothing.
  - Evidence: lab.md:25, :777, :1195-1203; lab.md:1110 ends only the No-go 'on other modules' at L3, so the instruction-file line is not expressly lifted. user-identity-shaper-brief.md, 'What the owner already decided'. Draft, 'Docs and instructions' table and 'Commits'. application/CLAUDE.md:31, :102. workflow/toolkit.md:34 'once the change lands'. Row 11 is covered by lab.md:779, as the finding says.
  - On the fix: One line naming lab.md:25 and asking the owner is enough, and matches how the main session took L4's R3 (lab.md:698-700). Adding :31 and :102 holds; L4 changes the same two lines first, so the text should be drawn on top of L4's. Moving the edits after acceptance would leave false lines in the commits, against one-change-per-commit.
- **R5**: partly
  - What is true: True: the Authenticator line lists only `authenticate` and the verb of a credential's first use, so generateSecret is a new verb for the role. The Assumed line charges a change of the closed list to option (b) alone, and Q1 says only that the line changes. But the draft does state the new verb: its docs table gives the line's text after this step as '(`authenticate`), and makes a new one (`generateSecret`)'. The two costs also differ: (b) adds a role to the list, (a) adds a verb to an existing row.
  - Evidence: application/CLAUDE.md:58-59; names.md:24-30 (role and verbs, form); draft, 'Docs and instructions' row for :58-59, Assumed 2, Q1.
  - On the fix: Holds and is cheap: move the table's wording into Q1 and Assumed 2 so the owner's yes covers the verb. No code changes.
- **R6**: confirmed
  - What is true: insertCredential answers void. The clause covers every repository write and asks an insert to return at least its given fields; its Applicability gives no exception for a row no model declares. The draft names the departure itself but gives a reason the rule does not hold, and proposes no end for it.
  - Evidence: Draft user.repository.ts:26, :45-49; repositories.md:59-70 and :73-74 (what it returns is form); lab.md:1363 lists user's inserts as open against the clause; draft Assumed 3.
  - On the fix: The code fix works: in a temp copy, `DbQuery.orDie, (stored, fields) => Effect.as(stored, fields)` with return type UserCredentialFields type-checked, linted clean and passed the unit tests, once the recorder in register-user.use-case.test.ts also returned the fields. Its cost: no caller reads that answer. The other end, a detail in the rule, needs the owner's word.
- **R7**: confirmed
  - What is true: The insert wraps its step in DbQuery.orDie(...), while getOne and insertCredential in the same file pass DbQuery.orDie as a further argument of Effect.fn. The clause names a wrapper call around the step as the refused form. Chat does the same in seven places, already an open Later item.
  - Evidence: Draft user.repository.ts:42 against :35 and :48; steps.md:37-39 (form); `git grep DbQuery.orDie`: chat.repository.ts:72, :81, message.repository.ts:109, :126, run.repository.ts:67, :77, :92; lab.md:1369.
  - On the fix: Holds: `yield* db.insert(users).values(row).pipe(DbQuery.orDie)` type-checked with effect-tsgo, linted clean and passed the unit tests in a temp copy. Behaviour is unchanged.
- **R8**: confirmed
  - What is true: The case spreads an object literal into the argument literal, where hash and kind can be plain keys. The nested literal adds nothing.
  - Evidence: Draft user.repository.e2e.ts:87-90; simplicity.md:16-19 (plainest body, form). Temp copy: plain keys gave no error from `effect-tsgo -b` and no lint problem; a control with a wrong kind fails at (87,37), TS2345 in my run (the reviewer cites TS2322).
  - On the fix: Holds; no behaviour change.
- **R9**: confirmed
  - What is true: All seven cases sit directly under describe('UserRepository'), where the project's line asks for a describe per method and chat's three repository e2e files have one. The first case acts by `insert`, then makes a second write, insertCredential, after the act and among its checks. The rule allows a read there, not a write. The flat form is older: today's file has it too.
  - Evidence: Draft user.repository.e2e.ts:21-137 (cases at :22, :36, :50, :62, :82, :94, :118) and :26-32; .claude/CLAUDE.md:90-92; cases.md:78-81, :88-97; `git grep 'describe('` over application/core/chat/__e2e__ shows a suite per method; application/generic/user/__e2e__/data/user.repository.e2e.ts:24 is flat today.
  - On the fix: The describes hold. The split needs no new read-back case: the case at :36 already compares a stored user, read by getOne, with the one insert returned, so the first case can just drop its second write and read. The case at :94 acts by its own statement on the table, not by a repository method, so its suite has to be chosen.
- **R10**: confirmed
  - What is true: The same user `ada`, with the same id and createdAt, is built in both new fixture files. The rules ask for one definition, moved to the shared support nearest both files when a second file needs it. Chat and usage publish a `/testing` entry; user does not.
  - Evidence: Draft identity.test-fixture.ts:7-10 and user.test-fixture.ts:7-10; cases.md:108-113; doubles.md:76-78; application/package.json:25-26. The duplication is older as well: today's identity-authenticator.service.test.ts:15 and user-store.service.test.ts:14 build the same user.
  - On the fix: Holds: in a temp copy, a './user/testing' export plus an index.ts exporting `ada`, re-exported by identity's fixture, type-checked, linted clean and passed 12 of 12 unit tests. It adds one more file, the entry's index.ts, besides the exports line.
- **R11**: partly
  - What is true: The four docs do say a user signs in or signed in, against the project's own words: a user is recognised by its secret, and the glossary says 'there is nothing to sign in to'. The cited rule reaches this weakly: its Subject is a new name or signature, and these are doc comments. One of the four, user.model.ts:11, is a sentence moved from today's UserStore.
  - Evidence: Draft identity.test-fixture.ts:6, user.test-fixture.ts:12, user.repository.ts:14, user.model.ts:11; words.md:39-45, :63 (form); .claude/CLAUDE.md:70; docs/knowledge/glossary.md:19; user-store.service.ts:10, :21; docs/knowledge/roadmap.md:371-411 keeps 'sign-in' for a later, different feature.
  - On the fix: The rewording holds and changes nothing else. The same phrase also stands in identity.model.ts:23, a file the draft edits, and in apps/api/__tests__/testing/api.test-layer.ts:58, so fixing only the four leaves two forms. The stronger source to cite is glossary.md:19.
- **R12**: confirmed
  - What is true: recordRegistrations stands in for RegisterUserUseCase and recordUserReads for UserReader, and both return `mock`. The project's line gives a recorder the shape { ..., layer } and sets only a repository's recorder apart. Both existing recorders of a service, recordChatAssistant and recordBilledOwners, return a layer; the `mock` shape is that of chat's repository recorders.
  - Evidence: Draft recognise-user.use-case.test.ts:12-21 and identity-authenticator.test.ts:22-31; application/CLAUDE.md:117-118 (a fact line, no Tier); chat-assistant.test-fake.ts:15-50; user-llm-usage-meter.test-fake.ts:12-28; chat-repository.test-fake.ts:32-73.
  - On the fix: Holds: with both recorders returning Layer.mock(...) and layerIdentityTest taking layers, as ChatLeaves does, the temp copy type-checked, linted clean and passed 12 of 12 unit tests. The fix therefore also edits identity.test-layer.ts and the cases that pass a bare object. Rewording the line instead would leave chat's and usage's recorders outside it and needs the owner's word.

On the tags: Two tags I would change.

1) Decision 2 (stored by a use case): "open", not "against intent". lab.md:868 with request.md parts 75 and 77 settled where chat's shared inner classes go, inside one module. The later rule cross-module-flow-is-one-use-case (principles/module-flows.md:34-36) lets a use case call "a module's own use case included", but only for a flow whose writes span two or more modules. No line settles a use case of one module calling another module's, so the owner picks.

2) Decision 5 (UserSecret keeps no schema): "open", not "decided". The brand clause (effect/schemas.md:23-25) is strict and the draft must name it, but the value the use case takes is any cookie text, with no constraint of its own, and the finding's own first option still leaves that text unbranded. The end is either a code change or an Applicability detail, and the second needs the owner's word (difference-ends-in-rule-or-code). Part 148 (lab.md:996-999) put off the same kind of brand for a message's text.

The other ten tags hold as given. Two carry a condition: in "insert() takes nothing and insertCredential answers nothing" the first half is decided for the pick and the second against it, as the reviewer's note says; and Q1's code side is decided, while the Authenticator line's new text still waits for the owner.

Not checked: whether apps/e2e catches R3's mutant (read, not run), and no e2e or Postgres run was made. All probes ran in a temp copy of HEAD plus the draft's diff, since removed; the tree was not changed.

---

# The Design pass: its report, whole

# Design pass over the draft Shape of `user` with `identity` (L6)

**The shape holds.** Units, layers, transaction and entries follow the chat module. No existing unit has a new unit's purpose. I found one wiring mistake worth settling before the build, one gap in the docs plan, and five small ones.

**Settle first: D1.** The draft drops the one unit assertion that ties the secret handed to the browser to the credential stored for it. With the two mispaired, `tsc` and all 49 unit cases of the two modules and the api stay green. The user is then stored under a secret nobody holds. Today's test fails on the same mistake.

How I checked: the draft's code was type-checked, linted and unit-tested in a clone of the shaper's copy in my own temp directory, since removed. The unchanged draft gave a clean `bunx tsc -b`. I started no Postgres container, ran no e2e and changed nothing in the tree. Paths starting `user/` and `identity/` stand for `application/generic/user/` and `application/generic/identity/`; lines are the draft's.

## Wiring that still compiles

- **D1** `identity/__tests__/use-cases/recognise-user.use-case.test.ts:47`, for `identity/use-cases/recognise-user.use-case.ts:27` (row 8). The case now asserts only that one credential was registered.
  - Input: `register` takes `credential` from one `generateSecret()` and `secret` from another.
  - Outcome: the browser gets a secret whose hash is stored nowhere, so the next request is a 401 and the next `POST /identity` makes another user.
  - Shown: that edit gave `tsc -b` exit 0 and `vitest run --project unit application/generic apps/api` 49 passed. The same mistake put into today's `identity-authenticator.service.ts` fails today's case at `identity-authenticator.service.test.ts:88`.
  - By reading only, `apps/e2e/api/identity.e2e.ts` would catch it (`get answers the identity recognise gave`), but that needs a stage.
  - No plain type change makes `tsc` refuse it: any two calls give two well-typed pairs. The assertion must hold it.

```ts
// before
assert.lengthOf(yield* registered.credentials, 1)
// after: type check and lint clean, 12 cases pass, and it fails on the mispaired edit
const digest = yield* Effect.promise(() =>
  crypto.subtle.digest('SHA-256', new TextEncoder().encode(Redacted.value(secret))),
)
assert.deepStrictEqual(yield* registered.credentials, [
  { hash: UserSecretHash.make(Hex.encode(new Uint8Array(digest))), kind: 'secret' },
])
```

Two other slips are refused by `tsc`: a misspelt `credentials` key in `UserWhere`, and a `kind` the database enum lacks.

## Constructs of the library built by hand

None. `SecureRandom.randomBytes` with `Base64Url.encode`, `Digest.digestHex` and `Schema.isPattern` are the library's own. `new TextEncoder()` is the form the library's own example uses (`repos/effect/packages/effect/src/crypto/Digest.ts:124`), and I found no UTF-8 helper in `Schema.ts` or `SchemaGetter.ts`.

## Gaps in the plan

- **D2** (sibling of L4's R7) The docs table, `application/CLAUDE.md` rows. It misses three places this step makes false or incomplete:
  - `:109-113`, the bullet "There, a repository's where is Drizzle's filter, its key required by `Keyed`". It hangs on the bullet at `:104-107` that goes, and names a type row 12 deletes. Its half on what `Where.encode` and `DbFilter.encode` do is still true and must survive.
  - `:102-103`, "Chat's repositories answer the model … with no entity", then true of every module.
  - `:31`, "`services/`, and chat's `use-cases/` and `controllers/`, import no `@effect/*`", then also `user`'s and `identity`'s.
  - The visible check would not catch the first: its search for `Keyed` covers `application/generic apps kernel packages`, not `application/CLAUDE.md`.
- **D3** Question Q1, "If no". It says only that row 8 goes. In that case `generateSecret` has no caller outside the authenticator (row 7), the entry's new export has nothing to export (row 9), and all of row 10 goes. The owner should see the real size of "no".

## Claim 1: each new unit against its neighbour

| Row | Divergence | Reason |
|---|---|---|
| 1 `UserSecretHash` | none | same form as `ChatTitle` |
| 2 `UserCredential` | a plain interface; the named neighbour `User` is a `Model.Class` | no model declares the credential row. The true precedent is today's `user-store.service.ts:11`; name that one |
| 3 `UserRepository` | `getOne` is a pipeline, chat's is a generator | its not-found carries no key, so no later step reads the where |
| 3 | `insertCredential` returns nothing | stated under Assumed |
| 3 | `insert` wraps its step in `DbQuery.orDie(…)` | copies chat, against the rule: D4 |
| 4 `RegisterUserUseCase` | the transaction is on the whole function, in `AskMessageUseCase` on an inner step | no read or send around the writes |
| 5 `UserReader` | forwards one call; `ChatContextReader` joins two reads | a published surface that hides the raw inserts, which `unit-keeps-one-purpose` allows |
| 6 `user/index.ts` | exports no where type, chat's entry does | its methods take `UserCredential`, published by the models' entry |
| 7 `IdentityAuthenticator` | none in form | |
| 8 `RecogniseUserUseCase` | not uninterruptible, `AskMessageUseCase` is | its follow-up is the response's cookie, outside the use case. The draft lists the abort gap as today's |
| 9, 10 | none | `ApiServicesLayer` merges closed layers as at `api.layer.ts:40` |

## Claim 2: no existing unit has the purpose

`git grep -nw <name> -- '*.ts' ':!repos'`, one per unit, on this branch:
- `RegisterUserUseCase`, `RecogniseUserUseCase`, `UserReader`, `UserSecretHash`, `UserCredentialFields`, `generateSecret`: no output.
- `UserCredential`, `UserWhere`: only today's `user-store.service.ts`, its entry and the two modules' tests, all replaced by the draft.

By purpose:
- `git grep -nE "class [A-Za-z]+(Reader|Authenticator|UseCase) " -- '*.ts' ':!repos'` prints `ChatContextReader`, chat's four use cases and today's `IdentityAuthenticator`.
- `git grep -nE "query\.users|insert\((users|credentials)\)" -- '*.ts' ':!repos' ':!*__e2e__*'` prints only `user/data/user.repository.ts:26`, `:30` and `:34`.
- `git grep -nE "digestHex|randomBytes\(|0-9a-f\]\{64\}" -- '*.ts' ':!repos'` prints today's authenticator and `kernel/data/user/user.table.ts:11`. That pattern is the storage check `one-source-per-fact` does not count as a copy.

## Claim 3: names

- `UserReader.read`, `RegisterUserUseCase.register`, `RecogniseUserUseCase.recognise`, and `UserRepository.insert`, `.insertCredential` and `.getOne` follow `name-carries-its-role`.
- `IdentityAuthenticator.generateSecret` is outside its role's verbs today: `application/CLAUDE.md:58-59` gives the role `authenticate` and "the verb of a credential's first use". The draft changes that line. Q1 should name the new verb, as it is part of what the owner approves.

I weighed moving `generateSecret` to a unit of its own and do not propose it. Issuing and checking share one hash form, and a split needs a third unit to hold that hash.

## Form breaks shared with L4

- **D4** (L4's R19) `user/infra/data/user.repository.ts:42` — `plumbing-sits-on-the-step-it-serves` — form — `yield* DbQuery.orDie(db.insert(users).values(row))` becomes `yield* db.insert(users).values(row).pipe(DbQuery.orDie)`. Type check and lint pass.
- **D5** (L4's R18) `user/__e2e__/infra/data/user.repository.e2e.ts:21` — `.claude/CLAUDE.md`: "`describe('<Unit>')` with a `describe('<method>')` each" — the file has no `describe` per method, chat's has (`chat.repository.e2e.ts:43`, `:77`). Group the cases and drop the method's name from the titles.

L4's R1, R4, R15 and D3 do not stand here:
- No e2e case enters at a use case.
- Errors and stored rows use the right comparators.
- No check returns a `Result`.

## Candidates

### D6. Write the credential as a plain literal — Strong
`user/__e2e__/infra/data/user.repository.e2e.ts:88`. The spread of an inline object does nothing. Type check and lint pass without it.

```ts
// before
...{ hash: UserSecretHash.make('0123456789abcdef'.repeat(4)), kind: 'secret' },
userId: ada.id,
// after
hash: UserSecretHash.make('0123456789abcdef'.repeat(4)),
kind: 'secret',
userId: ada.id,
```

### D7. Say what becomes of `CredentialColumns` — Worth exploring
`kernel/data/user/user.table.ts:34-36`. Row 12 lists what loses its last user and leaves this out. After the draft only `kernel/data/__e2e__/user/user.table.e2e.ts` reads it, and its comment "the row its insert takes whole" describes no code. `ChatColumns` is already in the same state (`kernel/data/chat/chat.table.ts:46`, read only by its e2e), so this may be better settled once for both in L5.

```ts
// before: production code kept for one e2e
export const CredentialColumns = createSelectSchema(credentials)
export type CredentialColumns = typeof CredentialColumns.Type
// after: both lines go; the e2e writes a plain row and compares
assert.deepStrictEqual(rows, [])
```

The removal type-checks and lints; the changed e2e was not run. It bends the form clause of `effect-test-comparators` on rows read from storage, though here the row list is empty. If it stays, correct the comment.

No other candidate: I found no narrower interface and no copy per case. The one fold, `UserSecretBytes`, is already put to the owner as Q2.

Not judged: the rule files' globs of row 11 beyond their search; `docs/knowledge/*` edits, which have no text yet; whether each of the three commits is green alone; the shaper's Postgres runs and the e2e; the draft on top of L4's code, read only for `Keyed`, `FilterOf` and `CredentialColumns`; `apps/rest-api/identity/` and `apps/e2e/`, read as callers only.

## The Design pass: its findings as it structured them

- **D1** [wiring] `application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:47 (row 8, for identity/use-cases/recognise-user.use-case.ts:27)`
  - Claim: The use case's test asserts only that one credential was registered, where today's test compares it with the hash of the returned secret. A use case that registers one generated credential and returns another generated secret compiles and passes every unit case, and the user is stored under a secret nobody holds.
  - Cites: application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:88 (today's assertion)
  - Evidence: shown: in a temp clone of the draft, `credential` and `secret` taken from two generateSecret() calls: `bunx tsc -b` exit 0, `bun --bun vitest run --project unit application/generic apps/api` 49 passed; the same mistake in today's identity-authenticator.service.ts fails today's case (1 failed, 3 passed)
  - Fix: Assert that the registered credential is the hex SHA-256 of the returned secret, as today's case does. Tried: type check and lint clean, 12 cases pass, and the case fails on the mispaired edit. No plain type change makes tsc refuse the mistake.
- **D2** [form] `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l6/user-identity-shape-draft.md, 'Docs and instructions', the application/CLAUDE.md rows, and 'Visible check'`
  - Claim: Sibling of L4's R7. The docs table misses application/CLAUDE.md:109-113 (a bullet that hangs on the removed one and names `Keyed`, which row 12 deletes), :102-103 and :31 (true of chat alone in words, of every module after the step). The visible check's search for `Keyed` does not cover application/CLAUDE.md.
  - Cites: application/CLAUDE.md:109: "There, a repository's where is Drizzle's filter, its key required by `Keyed`"
  - Evidence: shown: `grep -n "user\b\|user's\|identity\|[Cc]hat's\|Keyed\|entity\|Store" application/CLAUDE.md` lists :31, :102 and :109, none of them in the draft's table
  - Fix: Add the three places with their new text, keeping the half of :109-113 on what `Where.encode` and `DbFilter.encode` do, and add application/CLAUDE.md to the visible check's search.
- **D3** [form] `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l6/user-identity-shape-draft.md, 'Questions', Q1`
  - Claim: Q1's "If no" says only row 8 goes. Then `generateSecret` has no caller outside the authenticator (row 7), the entry's new export has nothing to export (row 9) and the whole of row 10 goes, so the owner is shown a smaller choice than it is. Q1 also does not name `generateSecret` as a new verb of the Authenticator role.
  - Cites: rows 7, 9 and 10 of the draft; application/CLAUDE.md:58-59; name-carries-its-role
  - Evidence: read
  - Fix: State under Q1 what rows 7, 9 and 10 become on a "no", and name the added verb in the question.
- **D4** [form] `application/generic/user/infra/data/user.repository.ts:42`
  - Claim: Sibling of L4's R19. `DbQuery.orDie(db.insert(users).values(row))` wraps the step it serves; the same file's other two methods attach it as a further argument.
  - Cites: plumbing-sits-on-the-step-it-serves: "never a wrapper call around the step"
  - Evidence: shown: `yield* db.insert(users).values(row).pipe(DbQuery.orDie)` in a temp clone: `bunx tsc -b` and `bun lint` clean
  - Fix: `yield* db.insert(users).values(row).pipe(DbQuery.orDie)`
- **D5** [form] `application/generic/user/__e2e__/infra/data/user.repository.e2e.ts:21`
  - Claim: Sibling of L4's R18. The file puts every case straight under describe('UserRepository') and names the method in the title; chat's repository e2e has a describe per method.
  - Cites: .claude/CLAUDE.md: "`describe('<Unit>')` with a `describe('<method>')` each"; application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:43, :77
  - Evidence: read
  - Fix: Group the cases under describe('insert'), describe('insertCredential') and describe('getOne'), and drop the method's name from the titles.
- **D6** [Strong] `application/generic/user/__e2e__/infra/data/user.repository.e2e.ts:88`
  - Claim: The credential is written as a spread of an inline object literal, which does nothing.
  - Cites: minimal-inside-each-unit: "the plainest form"
  - Evidence: shown: with plain `hash`, `kind` and `userId` fields in a temp clone, `bunx tsc -b` and `bun lint` clean
  - Fix: Write `hash: …, kind: 'secret', userId: ada.id` as plain fields.
- **D7** [Worth exploring] `kernel/data/user/user.table.ts:34-36 (row 12)`
  - Claim: Row 12 lists what loses its last user and leaves out `CredentialColumns`: after the draft only its own e2e reads it, and its comment "the row its insert takes whole" describes no code. `ChatColumns` is already in the same state.
  - Cites: minimal-inside-each-unit (dead code goes with its tests); neighbour kernel/data/chat/chat.table.ts:46
  - Evidence: shown: `git grep -n CredentialColumns` in the draft's copy prints only user.table.ts and __e2e__/user/user.table.e2e.ts; removing it with a plain-row e2e type-checks and lints; that e2e was not run
  - Fix: Remove it with its e2e in plain form, or keep it, correct its comment and name it as an L5 item together with `ChatColumns`.

Not judged: The rule files' globs of row 11 beyond their search; the docs/knowledge/* edits, which have no text yet; whether each of the three commits is green alone; the shaper's Postgres runs and the e2e, not rerun; the draft on top of L4's code, read only for Keyed, FilterOf and CredentialColumns; apps/rest-api/identity/ and apps/e2e/, read as callers only.

## The Design pass: the second reader's verdicts, whole

- **D1**: confirmed
  - What is true: The use case's unknown-secret case checks only that the returned secret differs from the one sent and that one credential was registered. Nothing compares the credential with the returned secret, so a use case that pairs a credential with another secret passes every unit case of application/generic and apps/api. Today's case compares the two and fails on the same mistake. Which secret goes with which credential is what the use case hands its boundary, so `rule-tested-once-at-its-lowest-unit` puts the check at this unit; the authenticator's own case covers only `generateSecret`.
  - Evidence: Read: draft application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts:45-47; use-cases/recognise-user.use-case.ts:26-30; HEAD application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:79-90; .claude/rules/tests/cases.md, rule-tested-once-at-its-lowest-unit. Run in my own copy of the draft, credential and secret taken from two generateSecret() calls: `bunx tsc -b` exit 0; `bun --bun vitest run --project unit application/generic apps/api`: 49 passed. The same mistake in a copy of today's service: 1 failed, 3 passed, at line 88.
  - On the fix: Holds. With the hash comparison the mispaired edit fails (1 failed, 48 passed) and the correct code passes (49 passed); type check and lint are clean. The rule lets a compared whole value include what a lower unit computed, so repeating the SHA-256 in this case breaks no line. The gap is in the unit run only: apps/e2e/api/identity.e2e.ts:11 recognises and then calls `get` with the same cookie jar, so it should also fail on the mistake (read, not run). I did not check the claim that no plain type change makes tsc refuse the mistake.
- **D2**: confirmed
  - What is true: The draft's docs table has no row for application/CLAUDE.md:109-113, :102-103 or :31, and its visible check searches only application/generic, apps, kernel and packages. Line :109 opens with "There", which points at the bullet :104-107 the draft removes, and it names `Keyed`, which row 12 deletes, so it becomes false. Lines :31 and :102-103 stay true but become incomplete: they speak of chat's `use-cases/` and repositories, while user and identity then have the same.
  - Evidence: Read: application/CLAUDE.md:29-34, :102-113; the draft's 'Docs and instructions' table (its application/CLAUDE.md rows are :7, :22, :26-28, :16-18, :29, :58-59, :62-63, :83, :104-107, :73) and 'Visible check'. Run: `git grep -n -E "Keyed|FilterOf"` outside repos/ and docs/tickets/ prints application/CLAUDE.md:109 as the only instruction line. lab.md, L4 Notes: R7 is decided as "the Shape gives the new text of each `CLAUDE.md` line".
  - On the fix: Holds, and matches what L4's Notes decided for R7. Two details. Line :109 loses its antecedent in commit 2, when :104-107 goes, and not only in commit 3 with `Keyed`, so its new text belongs to commit 2. The search's pattern also matches `UserStore` (:73) and `services/facade` (:16), so with application/CLAUDE.md added it prints nothing only once the draft's other edits of that file are made too.
- **D3**: confirmed
  - What is true: Q1's "If no" names only row 8 and an Applicability line. On a "no", `generateSecret` has no caller outside the authenticator, so that part of row 7 goes. In row 9 the use case's export goes and the `UserSecret` export loses its only outside reader, while the new error message stays. Both changes of row 10 only provide and call the use case, so row 10 goes whole. Q1's own text mentions the `Authenticator` line but not the added verb; the draft names `generateSecret` elsewhere (the docs table, an `Assumed` line and 'What is added').
  - Evidence: Read: the draft's Q1, rows 7-10, docs table row for application/CLAUDE.md:58-59 and second `Assumed` line. user-identity-draft.diff: the hunks of apps/api/api.layer.ts and apps/api/identity/identity.handler.ts hold only the RecogniseUserUseCase import, provision and call; `UserSecret` from the entry is imported only by apps/api/__tests__/identity/identity.handler.test.ts. application/CLAUDE.md:58-59; .claude/rules/principles/names.md, name-carries-its-role ("its methods use that row's verbs").
  - On the fix: Holds; it changes only the question's text. It should say that the rest of row 7 (the move, the folded `UserSecretBytes`) and row 9's message stay on a "no". The rule asks that the verb be on the role's line, which the docs table already does; no rule line asks that the question name it, so that half is a matter of what the owner sees.
- **D4**: confirmed
  - What is true: Line 42 passes the insert into `DbQuery.orDie(...)`, a wrapper call around the step, while `getOne` and `insertCredential` in the same file attach `DbQuery.orDie` as a further argument of `Effect.fn`. The rule's text forbids the wrapper and no Applicability line exempts it. Chat has the same form in seven places, but this pass reads form clauses from their text, so chat's side does not excuse it.
  - Evidence: Read: draft application/generic/user/infra/data/user.repository.ts:33-49; .claude/rules/principles/steps.md:33-46; lab.md L4 Notes (R12 to R19 "Fixed in the draft") and Later (chat's seven places, open). Run in my copy with `db.insert(users).values(row).pipe(DbQuery.orDie)`: `bunx tsc -b` exit 0, `bun lint` "No problems in 370 files".
  - On the fix: Holds and keeps behaviour: `DbQuery.orDie` takes the effect as its one argument (packages/db/db-query.ts), so `.pipe` applies the same function. The draft's own e2e already pipes it on an insert (user.repository.e2e.ts:101-107). I did not run it against Postgres.
- **D5**: confirmed
  - What is true: All seven cases sit straight under describe('UserRepository') with no describe per method, against the root CLAUDE.md line; chat's repository e2e groups by method. The second half is too wide: only three titles name the method (:22, :36, :50), the other four begin "dies", "accepts" or "rejects". Today's file has the same flat form, so the draft carries it over.
  - Evidence: Read: draft application/generic/user/__e2e__/infra/data/user.repository.e2e.ts:21-137; .claude/CLAUDE.md, the line on a test file's parts; application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:42-43, :77; user-identity-draft.diff, the deleted user.repository.e2e.ts. lab.md L4 Notes: R18, the same break, is fixed in the draft.
  - On the fix: Holds, with one case that fits no method: the one at :94 writes by its own statement because the repository takes no such hash, so it tests the table's check and not `insertCredential`. `backend-behaviour-proven-on-the-backend` allows such a statement; the revision has to say where the case sits. The case at :22 covers `insert` and `getOne` together and fits under describe('insert'), as chat's at :43-60 does.
- **D6**: confirmed
  - What is true: The call spreads an inline `{ hash, kind }` literal into the object beside `userId`. The spread adds nothing: the same three plain fields type-check and hand over the same value. The other cases spread `buildCredential(...)`, a call's result, where a spread is needed.
  - Evidence: Read: draft application/generic/user/__e2e__/infra/data/user.repository.e2e.ts:87-90, beside :28 and :41. .claude/rules/principles/simplicity.md:13-46. Run in my copy with plain `hash`, `kind` and `userId` fields: `bunx tsc -b` exit 0, `bun lint` clean.
  - On the fix: Holds; no behaviour changes. By the rule's Tier the plainest body is form, so this is a small line fix rather than a "Strong" one.
- **D7**: partly
  - What is true: The main part holds: after the draft no production code reads `CredentialColumns`, only its table's e2e does, and row 12 does not list it. `ChatColumns` is in the same state today. The part on the comment is overstated: the insert still takes exactly those three columns, so "the row its insert takes whole" stays true of the shape; what ends is that the insert is typed by it. The clause on dead code is form, and such code goes without a proposal.
  - Evidence: Run: `git grep -n CredentialColumns` in my copy of the draft, over kernel, application, apps, packages, scripts and runtime: only kernel/data/user/user.table.ts:35-36 and kernel/data/__e2e__/user/user.table.e2e.ts:9, :14, :30. `git grep -n -E "CredentialColumns|ChatColumns"` in the tree: `ChatColumns` only in chat.table.ts:46-47 and kernel/data/__e2e__/chat/chat.entity.e2e.ts:9, :70. Read: draft user.repository.ts:14-15, :45-49; simplicity.md:13-46. Removal with a plain-row e2e in my copy: `bunx tsc -b` exit 0, `bun lint` clean; that e2e was not run.
  - On the fix: Removal holds and fits row 12. It does not depend on L4, as only `user` reads the type. The e2e must stay, since it proves the cascade a foreign key's case must show; only its use of the schema goes. An `assert.deepStrictEqual(rows, [])` there departs from the form clause of `effect-test-comparators`, which asks a storage read to be encoded through the read's shape. docs/knowledge/architecture.md:332 says a table comes with "its `<Name>Columns`", so that line needs a look; docs/knowledge/database.md:18 already limits it to where a neighbour nests it. The other option, keeping dead code as an L5 item, is the weaker end for code this step itself leaves unused.

On the tags: none
