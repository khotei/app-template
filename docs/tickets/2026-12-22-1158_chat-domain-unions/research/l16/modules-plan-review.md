# The plan check of L16's draft Shape

A `shaper` drew the first draft; Intent (`reviewer`, `opus medium`), Rules and Design (`opus high`)
read it, a second reader (`opus high`) judged every finding, and a `shaper` took the confirmed ones
into the second draft: six agents, 1,411,773 tokens, over the tree at `5f3586821e`. Each finding as
it came, with the second reader's verdict.

**26 findings from 3 of 3 reviewers; second reader: 20 confirmed (4 for the owner), 6 refuted, 0 unsettled; of a kind never deferred: 0; second draft: written**

## Of a kind never deferred

None.

## For the owner

- R2 [rules] rule tier-sets-how-a-rule-is-read (strict)
  /private/tmp/claude-501/s/964436684703/scratchpad/l16/modules-shape.md:18 — The line Decision 1
  proposes for services.md:42-44 ('A client of ours that takes no setting and has one implementation
  is ... closed over') also catches DatabaseClient (kernel/data/database.client.ts:40). Six
  repositories leave it open and the composition roots provide it, so the new line would make all of
  them breaks. — shown — second reader: confirmed: Same defect as D1. As worded, the proposed line
  would ask every repository to close over `DatabaseClient`. Smallest change: narrow it in Decision
  1, for example: 'An adapter a module declares for its own units, which takes no setting and has
  one implementation, is a unit like another: closed over, the shared or platform client under it
  left open.' — fix: Narrow the line: 'A client a module declares for one unit of its own, with no
  setting and one implementation, is closed over by that unit, the platform's client under it left
  open.'

- D1 [design] design unit-closes-over-its-own-dependencies (form)
  .claude/rules/principles/services.md:42 — Strong. usage-03, Decision 1: the proposed rule line ('a
  client of ours that takes no setting and has one implementation is closed over') is also true of
  DatabaseClient (kernel/data/database.client.ts:40), which every repository of the chat leaves open
  and the composition root provides (apps/api/api.layer.ts:48). As worded it turns every
  repository's layer into a break. The new doc on RefreshLlmPriceUseCase.layer has the same hole: it
  names only HttpClient as left open. — shown — second reader: confirmed: One defect with R2: the
  proposed rule line also catches `DatabaseClient`. The doc on `layer` states nothing false; naming
  `DatabaseClient` there is optional. Smallest change: word the rule line by the module's own
  adapter, the shared or platform client under it left open. — fix: Word the line by what sets the
  page client apart: 'An adapter of the unit's own module that takes no setting is a unit like
  another: closed over, the shared or platform client under it left open.' Say the same in the doc
  on layer, naming HttpClient and DatabaseClient as left open.

- D2 [design] design
  application/supporting/usage/domain/llm-usage-global-budget/llm-usage-global-budget.model.ts:4 —
  Worth exploring. names-04, Decision 2 says option (a) 'is the chat's form exactly', and it is not.
  In the chat the value and its refusal share a stem (RunLimit, RunLimitReachedError) and the
  setting adds who (UserRunLimit). In the draft the value is LlmUsageBudget while the refusal is
  LlmUsageGlobalBudgetReachedError and the setting LlmUsageGlobalBudget, in a folder
  llm-usage-budget/ beside llm-usage-global-budget-term/. The owner is asked for a new domain word
  on that sentence, and the audit's own two fixes are not among his options. — n/a — second reader:
  confirmed: The first half is one defect with I5 and R7. The second also holds: the owner is asked
  for a new domain word without the audit's two alternatives. Smallest change: correct the sentence
  and list them as (c), the value named `LlmUsageGlobalBudget` with the setting renamed, and (d),
  the refusal beside the term with no brand, keeping (a) as the recommendation. — fix: Keep (a) as
  the recommendation, but correct the sentence (the chat's place and kind; the refusal keeps
  'Global' because its tag is served) and list (c) the value named LlmUsageGlobalBudget with the
  setting renamed, read in 7 files, and (d) the refusal moved beside LlmUsageGlobalBudgetTerm with
  no brand.

- D3 [design] design composed-function-states-its-type (form)
  application/supporting/usage/domain/user-llm-usage/user-llm-usage-state.ts:17 — Strong. usage-11
  is left on neighbours of another kind and with no line written. The draft says the chat's statics
  are 'inferred too', but all 19 arrow statics of the chat's rule groups state their return type,
  ChatContextFactory.createChatContext, internal to its module, included. The inferred ones are two
  text helpers in a .util file and two aliases of a library predicate. Usage infers 7 of 10, three
  of its own rule-group statics stating theirs. The rule's Applicability and the template pull
  apart, and the owner is not told. — shown — second reader: confirmed: The rule's Applicability
  still backs leaving them, so building the seven unasked would go against a recorded reason. But
  the row's 'inferred too' hides that every rule-group function the chat writes out states its type.
  Smallest change: put the count in the row, and turn the Assumed line into a question: leave the
  seven, or state them and edit the rule's Applicability for a rule group's static. — fix: Put it as
  a Decision: state the seven return types in a commit of their own and propose that the rule's
  Applicability leave out a rule group's static. If the owner says no, write one Later line that
  names the pull.

## Confirmed

- I1 [intent] intent /private/tmp/claude-501/s/964436684703/scratchpad/l16/modules-shape.md:141 —
  The "Beside L14" paragraph was measured against rare-cases.diff, which no longer exists; L14.7
  settled on rare-cases-v2.diff. Over v2 the nine commits apply in either order, but
  after-l14/commit-after-L14.diff is refused (refresh-llm-price.use-case.test.ts:106), so the
  refresh's part of usage-12, names-02 and usage-13 has no working diff. The counts of 590 unit and
  69 Postgres cases and the four shared files are stale. — shown — second reader: confirmed: Same
  defect as R3. The nine commits still go with L14 in either order, but the after-L14 commit does
  not apply on v2, so its part of usage-12, names-02 and usage-13 has no working diff. Smallest
  change: redraw after-l14/commit-after-L14.diff over rare-cases-v2.diff, name v2 in the 'Beside
  L14' paragraph, list the five shared files, and measure the counts again (595 unit cases before
  the last commit). I did not rerun the 69 Postgres cases. — fix: Redraw the after-L14 commit over
  rare-cases-v2.diff and measure the paragraph's counts and shared files again.

- I2 [intent] intent /private/tmp/claude-501/s/964436684703/scratchpad/l16/modules-shape.md:28 —
  Decision 2 tells the owner that L16.3 "can be struck alone". It cannot: without it L16.6 and L16.7
  do not apply, and L16.7's budget limiter test uses LlmUsageBudget, which only L16.3 declares. —
  shown — second reader: confirmed: L16.3 cannot be struck alone: a no to Decision 2 needs L16.6 and
  L16.7 redrawn. Smallest change: say that in Decision 2 in place of 'which can be struck alone', or
  move L16.3 after L16.7 and redraw it there. — fix: Say that a no to Decision 2 redraws L16.6 and
  L16.7, or order L16.3 after them.

- I3 [intent] intent /private/tmp/claude-501/s/964436684703/scratchpad/l16/modules-shape.md:11 —
  usage-03 is left because "The reason still holds", but the notes record no reason, only an open
  roadmap item (lab.md:6313). lab.md:1273-1275 records the opposite end once taken in L4's review
  (the use case leaves LlmPricePageClient open and the script provides it), which the draft does not
  mention to the owner. — shown — second reader: confirmed: The records hold an open question, not a
  reason: 'takes no setting, one implementation' is the draft's own argument. L4's main session once
  picked the opposite end, and the code built in L4 did not carry it out. Smallest change: in
  Decision 1, replace 'The reason still holds' with 'the reason, the draft's own, is …', and add
  that L4's review once chose to open the client (lab.md:1273-1275) and that this was not built. —
  fix: Mark the reason as the draft's own and cite lab.md:1273-1275 in Decision 1 beside the
  recommendation.

- I5 [intent] intent /private/tmp/claude-501/s/964436684703/scratchpad/l16/modules-shape.md:28 — "It
  is the chat's form exactly" overstates names-04. The chat pairs RunLimit with
  RunLimitReachedError; the draft pairs LlmUsageBudget with LlmUsageGlobalBudgetReachedError, beside
  LlmUsageGlobalBudgetTerm. The owner is asked to pick a new domain word on a parallel that is not
  exact. — claimed — second reader: confirmed: One defect with R7 and the first half of D2. The
  place and the setting follow the chat, but the refusal does not share the value's stem. Smallest
  change: 'It is the chat's form but for one name: the refusal keeps `Global`, as its tag is
  served.' — fix: Say in Decision 2 that the refusal keeps Global because its tag is served, so the
  pair differs from the chat's there.

- I6 [intent] doc application/supporting/usage/domain/llm-usage-limit/llm-usage-limit.model.ts:5 —
  L16.3 leaves LlmUsageLimit's doc as "The most a spend may reach before an ask is refused", written
  when it typed both the user's limit and the global budget. After the split it is one user's limit
  only; the diff narrows the glossary's Limit entry but not this line. — claimed — second reader:
  confirmed: Same defect as the first half of D5: after L16.3 the value is one user's limit alone
  and its doc still speaks of any spend. Smallest change, in L16.3: 'The most a user's spend may
  reach in a period before an ask is refused, in billionths of a dollar.' — fix: In L16.3, narrow
  the doc to a user's spend in a period, e.g. "The most a user's spend may reach in a period before
  an ask is refused, in billionths of a dollar."

- I7 [intent] intent /private/tmp/claude-501/s/964436684703/scratchpad/l16/modules-shape.md:37 — The
  reason for moving UserSecret now does not answer the corrected claim. The second reader said to
  wait because after a fold of UserSecretBytes only a type alias and a constant remain and the case
  for a folder is weak; the draft answers only that the folders' names would not change. — claimed —
  second reader: confirmed: The move is sound, but the written reason passes over the reader's
  argument. The reason that holds is names-03: once the file is identity-claims.model.ts, a folder
  named for that model (`files-sit-with-what-changes-with-them`) no longer fits `UserSecret` and its
  byte count, whatever becomes of the fold. Smallest change: put that sentence in the Assumed line.
  The diff stays. — fix: Give the reason that holds: names-03 renames the file for IdentityClaims,
  so UserSecret and its byte count must leave it now whatever the fold's answer.

- R1 [rules] test test-checks-a-requirement (strict)
  application/supporting/usage/__tests__/domain/llm-usage-budget/llm-usage-budget.model.test.ts:7 —
  (line of the draft, L16.3) The new LlmUsageBudget check has a case for the refused zero and none
  for the least budget accepted, where the rule asks a limit at both edges and the chat's
  run-limit.model.test.ts:7 shows both. A budget of 0.000000001 under a schema wrongly tightened to
  more than 1 000 000 nanousd is refused and no test fails. — shown — second reader: confirmed: The
  new check is tested only at the first value refused. Smallest change: add to L16.3 the case 'takes
  one nanousd, the least a budget allows' in llm-usage-budget.model.test.ts, and raise the unit
  counts by one. LlmUsageLimit's own test has the same gap, in code the step leaves as it was. —
  fix: Add the case 'takes one nanousd, the least a budget allows': decode '0.000000001' and expect
  1.

- R3 [rules] message claim-only-what-was-seen (strict)
  /private/tmp/claude-501/s/964436684703/scratchpad/l16/modules-shape.md:141 — The draft says the
  after-L14 commit applies on L14 and passes with 590 unit cases. That was seen on rare-cases.diff;
  L14's folder now holds rare-cases-v2.diff, on which the after-L14 commit does not apply. The nine
  commits themselves still go with v2. — shown — second reader: confirmed: One defect with I1.
  Smallest change: redraw the after-L14 commit on rare-cases-v2.diff and correct the diff's name,
  the shared files and the counts in the 'Beside L14' paragraph. — fix: Redraw the after-L14 commit
  on rare-cases-v2.diff, and correct the counts and the name of L14's diff in the Shape.

- R4 [rules] rule test-support-lives-with-its-users (form)
  application/supporting/usage/__tests__/services/llm-usage-global-budget-limiter.test.ts:18 — (line
  of the draft, L16.3) The step writes the fixture LlmUsageBudget.make(1_000_000_000), 'One dollar,
  in nanousd.', in two test files, here and in llm-usage-totals-policy.test.ts:47, the kind of copy
  usage-14 ends in L16.7. Its sibling oneUsd is already shared at
  testing/llm-usage.test-fixture.ts:44. — shown — second reader: confirmed: One defect with D4:
  L16.3 writes the kind of copy that L16.7 ends elsewhere. Smallest change: export `oneUsdBudget`
  from llm-usage.test-fixture.ts in L16.3 and import it in both tests, with L16.6 and L16.7 redrawn
  over it. In my copy this type-checked and 77 of 77 unit cases of usage, user and identity passed
  (R1's added case included); one import then wanted `bun fmt`. — fix: In L16.3 export oneUsdBudget
  beside oneUsd in llm-usage.test-fixture.ts and read it in both tests.

- R5 [rules] rule comment-says-why (form) application/supporting/usage/__tests__/testing/index.ts:1
  — (line of the draft, L16.9) The comment gives as its reason what module-publishes-a-small-surface
  already requires (an entry gains a name only when a reader takes it), and states a fact about
  other parts that goes false unseen. The Shape's usage-17 row names the rule as 'none'. — n/a —
  second reader: confirmed: The rule already holds the reason, and the comment adds a fact about
  other parts that nothing in the file keeps true. The breach is of form. Smallest change: drop the
  hunk of testing/index.ts from L16.9 and name `module-publishes-a-small-surface` in the usage-17
  row and the commit message, as usage-11 is ended by its rule. — fix: Drop the comment and end
  usage-17, as the draft ends usage-11, by the rule's id in the row and the commit message.

- R7 [rules] rule one-concept-one-form (form)
  /private/tmp/claude-501/s/964436684703/scratchpad/l16/modules-shape.md:28 — 'It is the chat's form
  exactly' is not so: the chat pairs RunLimit with RunLimitReachedError, while LlmUsageBudget sits
  with LlmUsageGlobalBudgetReachedError and beside LlmUsageGlobalBudgetTerm, so the budget has two
  nouns in the domain. The owner is asked to pick the word without being told. — n/a — second
  reader: confirmed: One defect with I5 and the first half of D2. Smallest change: replace that
  sentence with the difference and its cause, the refusal's served tag. — fix: Replace the sentence
  in Decision 2 with the difference and its cause: the error's name is its tag on the wire, so it
  stays.

- R9 [rules] rule subject-line (form)
  /private/tmp/claude-501/s/964436684703/scratchpad/l16/modules-shape.md:138 — L16.9's subject 'Say
  why the modules differ from the chat' does not describe its docs of User, IdentityAuthenticator,
  LlmUsage and LlmUsageCost, which bring the modules to the chat's form and give no reason for a
  difference. — n/a — second reader: confirmed: The subject is true of about half the commit. The
  breach is of form. Smallest change: a subject true of all of it, such as 'Settle the docs the
  audit found missing'. — fix: Take a subject true of all eight files, for example 'Write the docs
  the audit found missing'.

- R10 [rules] rule one-concept-one-form (form)
  /private/tmp/claude-501/s/964436684703/scratchpad/l16/modules-shape.md:59 — The usage-01 row cites
  chat-policy.ts:12 as its neighbour, which takes Pick<Chat, 'run'>, while the built static takes
  two whole model classes, a form business-rule-is-pure allows only where a pick does not serve. The
  code is right, as UserLlmUsage holds both values as classes, but the row shows neither fact. — n/a
  — second reader: confirmed: The code is right and the row's neighbour shows the other form. The
  finding's replacement is misnamed: `splitToCompact` is an unexported function, not a static.
  Smallest change: cite `ChatContextCutter.cutIfDue` (chat-context-cutter.ts:81, over whole
  `Message`s) or `RunFactory.moveToCompleted` (run-factory.ts:48, a whole `StartedRun`), and add
  that `UserLlmUsage` holds both values as classes, so a pick would be rebuilt. — fix: Cite a chat
  static that takes whole models (splitToCompact in chat-context-cutter.ts, over Message) and add
  that a pick would have to be rebuilt into the classes UserLlmUsage holds.

- D4 [design] test test-support-lives-with-its-users (form)
  application/supporting/usage/__tests__/services/llm-usage-global-budget-limiter.test.ts:7 —
  Strong. usage-14 is not ended: L16.3 replaces the shared oneUsd here with a local
  LlmUsageBudget.make(1_000_000_000) and declares the same value again in
  llm-usage-totals-policy.test.ts, which also keeps its own copy of oneUsd as limit. One fixture is
  written in two files, the departure the step ends elsewhere. — shown — second reader: confirmed:
  One defect with R4. Smallest change: declare `oneUsdBudget` once in llm-usage.test-fixture.ts and
  read it in both tests; the policy's test can take `oneUsd` in the same edit. In my copy both edits
  type-checked and the unit tests of the three modules passed (77 of 77). — fix: Declare
  oneUsdBudget once in __tests__/testing/llm-usage.test-fixture.ts and import it in both tests; the
  policy's test imports oneUsd for its limit. In my copy this type-checked and the 76 unit tests of
  the three modules passed.

- D5 [design] doc application/supporting/usage/domain/llm-usage-limit/llm-usage-limit.model.ts:5 —
  Worth exploring. The doc 'The most a spend may reach before an ask is refused' was general because
  the budget shared the value. After L16.3 the value is a user's alone; the step corrects the
  glossary and leaves this line. The new budget's doc, 'The most every user's spend may reach', also
  reads as each user's. — n/a — second reader: confirmed: The first half is one defect with I6. The
  second holds as wording: 'every user's spend' can be read as each user's. Smallest change, in
  L16.3: 'a user's spend' on `LlmUsageLimit`, and 'all users' spend together' on `LlmUsageBudget`. —
  fix: In L16.3: 'The most a user's spend may reach before an ask is refused, …' on LlmUsageLimit,
  and 'The most all users' spend together may reach before an ask is refused, …' on LlmUsageBudget.

- D8 [design] design application/generic/identity/domain/identity/user-secret-bytes.ts:5 —
  Speculative, for Later. UserSecretBytes is the one exported static group under
  application/**/domain/ with no class doc, and it has no test of its own, where the chat's
  MessageText has both. L16.4 moves the file and leaves this. — shown — second reader: confirmed:
  The class doc is missing; the test is not owed. Nothing changes in this step's code. Smallest
  change: in 'For Later', give the fold of `UserSecretBytes` a line of its own, as `Later` has none,
  and add that the class has no doc until the fold is answered. — fix: Settle it with the open
  question of folding UserSecretBytes into its one caller; name it in that Later line, nothing in
  this step.

## Refuted

- I4: The code is what L4's settled Shape drew, so there is no deviation to explain. The signature
  block in the text states what `diff` answers, and the drawn code infers it. A sentence in the
  usage-11 row is optional.

- I8: The draft says what waits, for what, and who carries it: whichever of L14 and L16 lands
  second. What is wrong with that commit is that it no longer applies (I1, R3), not that it is
  unrecorded.

- R6: usage-13 is ended for the files it names. The tests of register-user and
  identity-authenticator are outside it and stay with the roadmap's item, as the draft says. The
  chat's title and controller tests, with 5 and 9 cases, call inline too.

- R8: The pair is allowed and nothing a user or an operator can reach today changes. `:fire: chore`
  would also be allowed, but it is not owed.

- D6: The facts are right (three groups with `build…`; the chat's factory uses `create…`), but the
  draft owes nothing here: the lab settled it and the project's instructions name the kind. A
  `Later` line would reopen a settled choice; the main session may raise it with the owner apart
  from this step.

- D7: `Later` already holds the departure, so the draft misses nothing. The most that could be added
  is the option's name, `RecogniseUserUseCase`, in that existing line.

## Not judged

- intent not judged: the Postgres and system tests, `make check` as a whole, and each commit's gates
  one by one (the shaper's word stands for those); the wording of the proposed `services.md` line,
  which is the Rules pass's.

- rules not judged: the nine commits' bodies (none drafted); the integration tests the diff edits
  (user.repository.e2e.ts, register-user.use-case.e2e.ts), read, type-checked and linted but not run
  over Postgres; after-l14/commit-after-L14.diff run over L14, since it no longer applies to L14's
  current diff (rare-cases-v2.diff).

- design not judged: `application/supporting/usage/__e2e__/**` and L14's `rare-cases.diff` (the
  after-L14 commit was read as a diff only, not applied); whether each commit is green alone and the
  Postgres cases (not rerun, the other passes' part); the text of `docs/knowledge/roadmap.md` beyond
  the lines the draft edits and names.
