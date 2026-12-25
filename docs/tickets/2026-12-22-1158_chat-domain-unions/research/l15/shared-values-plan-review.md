# The plan check of L15's draft Shape

A `shaper` drew the first draft; Rules and Design (`reviewer`, `opus high`) read it, a second reader
(`opus high`) judged every finding, and a `shaper` took the confirmed ones into the second draft:
five agents, 1,058,691 tokens, over the tree at `6dcd1a470b`. Each finding as it came, with the
second reader's verdict.

**14 findings from 2 of 2 reviewers; second reader: 11 confirmed (1 for the owner), 3 refuted, 0 unsettled; of a kind never deferred: 0; second draft: written**

## Of a kind never deferred

None.

## For the owner

- D3 [design] design minimal-inside-each-unit (strict) scripts/scripts-app-env.ts:9 — Strong. After
  item 5 ScriptsAppEnv.path only repeats appEnvFilePath, so the step that gives the path one name
  leaves it two. The draft puts the fold under For Later, though its cost is already in this diff
  and a fold is to be proposed to the owner. — shown — second reader: confirmed: The step that gives
  the path one name leaves it two. The draft rightly does not fold it unasked, and the accepted row
  K1 itself said to read the export 'in ScriptsAppEnv.path', so the fold goes past what he accepted.
  Smallest change: move the line from For Later to Decisions as a question with its diff (drop
  ScriptsAppEnv, read appEnvFilePath in the three files, in L15.5). — fix: Move it from For Later to
  Decisions: drop ScriptsAppEnv and read appEnvFilePath in scripts-app-env.ts:14,
  stage.service.ts:85 and refresh-llm-price.command.ts:10, on the owner's yes.

## Confirmed

- R1 [rules] rule one-source-per-fact (strict) apps/rest-api/chat/chat.http.ts:27 — (draft line)
  askLimitErrors is a copy of the type AskLimitError, and the type check refuses only a missing
  class, not an extra one. The rule asks for a comparing test unless the reader's type check refuses
  every difference. The draft admits the gap and defers it to Later. — shown — second reader:
  confirmed: One defect with D1. The list is a second definition of the ask's limits, and the type
  check refuses only a missing class. Smallest change, keeping the decided 'one type and one list of
  the contract': export `type AskLimitError` from application/core/chat/domain/index.ts, close the
  list with `as const satisfies ReadonlyArray<Schema.Schema<AskLimitError>>` in L15.3, and drop the
  For Later line and the draft's assumption that the domain's index does not export the type. — fix:
  Export the type AskLimitError from the chat's domain/index.ts and close the list with `as const
  satisfies ReadonlyArray<Schema.Schema<AskLimitError>>`.

- R2 [rules] rule one-change-per-commit (strict) docs/knowledge/roadmap.md:993 — L15.3 moves the
  cited lines of run-limiter.ts from 37-39 to 28-30, but the citation is mended only in L15.13, a
  commit about usage's models. L15.3 therefore does not hold its docs, and the citation is false
  from L15.3 to L15.13. — shown — second reader: confirmed: L15.3 makes the citation false and a
  commit about usage's models mends it. The L16 reason holds only for a plain patch apply, not for a
  git merge or cherry-pick. Smallest change: move the :993 hunk into L15.3 and keep :905 in L15.13.
  If L16 lands first and L15.3 is applied as a patch, that one hunk needs git's three-way merge. —
  fix: Move the :993 hunk into L15.3 and leave :905 in L15.13. If it must wait for L16, state that
  as a Decision: in L15.3's message.

- R4 [rules] rule one-source-per-fact (strict) .github/workflows/ci.yml:69 — postgres:18-alpine
  stays a copy of the new postgresVersion with no test or check comparing the two. The draft's
  reason (a workflow imports nothing) does not hold, as the same step already greps floci's image
  out of Floci.ts. The cost of a drift is small: a stale image pulled early. — shown — second
  reader: confirmed: The copy is uncompared, but it is older than the step, and leaving that line is
  what the accepted row P4 says: 'Leave the CI line, which a workflow file cannot import. Touches
  one file'. A drift only pulls the wrong image early. Smallest change: no hunk, only a line in the
  draft's For Later naming ci.yml:69, the template and one-source-per-fact, with the one-line grep
  as its way out. — fix: Read the version out of the template by grep -o in that step, or compare it
  in a test as postgres-mcp.sh is; otherwise add it to Later with the rule named.

- R5 [rules] rule callback-is-a-lambda (form)
  scripts/__tests__/worktree/remove-worktree.command.test.ts:185 — (draft line; also :220, :245,
  :282, :383, :403, :420, :437, :452, :475, :491) Arr.filter(..., isDestructive) passes a declared
  predicate by its name. The tree's named predicates are called inside a lambda:
  apps/e2e/api/chat.e2e.ts:53 (draft) and kernel/llm/llm-call.ts:82. — n/a — second reader:
  confirmed: No neighbour takes the draft's side, so the rule's text decides. Smallest change:
  `Arr.filter(yield* spawner.calls, (argv) => isDestructive(argv))` at the eleven places in L15.12,
  then `make fmt`, as some lines grow past the width. — fix: Arr.filter(yield* spawner.calls, (argv)
  => isDestructive(argv)) at the eleven places.

- R6 [rules] rule effect-module-for-the-shape (form)
  scripts/__tests__/worktree/remove-worktree.command.test.ts:35 — (draft line) isDestructive joins
  two predicates of one value with ||, where the rule asks for Predicate.or and binds the body of a
  predicate declared under a name. kernel/data/data-where.ts:38, kernel/llm/llm-call.ts:58 and
  kernel/llm/llm.client.ts:65 use Predicate.and or Predicate.or. — n/a — second reader: confirmed:
  Smallest change, in L15.12: `const isDestructive = Predicate.or((argv: ReadonlyArray<string>) =>
  Arr.contains(argv, 'make'), (argv: ReadonlyArray<string>) => Arr.contains(argv, 'remove'))`, with
  `Predicate` added to the import from effect. — fix: const isDestructive = Predicate.or((argv:
  ReadonlyArray<string>) => Arr.contains(argv, 'make'), (argv: ReadonlyArray<string>) =>
  Arr.contains(argv, 'remove'))

- R7 [rules] rule one-concept-one-form (form)
  application/core/chat/__tests__/testing/chat-repository.test-fake.ts:110 — (draft line) The new
  shared export chatsReading stubs a one-record read, while the same file's stub of that kind is
  stubMessageRead, which the draft itself names as its neighbour, and its recorder of the same read
  is recordChatReads. — n/a — second reader: confirmed: One defect with D4. The name was local to
  two files and becomes a shared export among five neighbours of the verb form. Smallest change:
  name it `stubChatRead` in L15.9, with its two imports and fourteen call sites in the ask's and the
  retry's tests. — fix: Name it stubChatRead.

- R8 [rules] rule layers-are-statics-of-their-service (form)
  application/core/chat/__tests__/testing/chat-limiter.test-fake.ts:12 — (draft line; also :17 and
  :22) usagesPassing, usagesRefusing and budgetsPassing become exported test Layers without the
  <Subject>Test name. The folder's other exported Layers carry it: layerRefusingQueueTest
  (chat-queue.test-fake.ts:23) and layerChatTest (chat.test-layer.ts:65). One name goes the other
  way, the file-local budgetsRefusing (run-limiter.test.ts:28, draft). — n/a — second reader:
  confirmed: The names were local constants, and the new shared file publishes them against the
  rule's text and both neighbours in the folder. Smallest change: those four names in L15.9;
  `limitsPassing`, a record of Layers, keeps its name. The rule's other form for a shared double, a
  `layerTest` static on usage's classes, is not open, as the step fixes the chat's shared support as
  the home. — fix: Name them UsagesPassingTest, UsagesRefusingTest and BudgetsPassingTest, and
  rename the file-local budgetsRefusing with them.

- R9 [rules] rule comment-says-why (form) runtime/__tests__/common/app-process.test.ts:44 — (draft
  line) A /** */ doc stands above a describe( call, which is no declaration or member. One-line
  notes above a describe elsewhere are // (apps/e2e/api/identity.e2e.ts:22,
  application/core/chat/__tests__/services/chat-context-reader.test.ts:47). — n/a — second reader:
  confirmed: A form break against seven agreeing neighbours. Smallest change, in L15.5: `// The
  copies of the file's path in the web, which imports no kernel.` — fix: Write it as a // note.

- D1 [design] design one-source-per-fact (strict) apps/rest-api/chat/chat.http.ts:53 — Strong. The
  draft leaves two definitions of the ask's limits, the type AskLimitError in the chat's domain and
  the list askLimitErrors in the contract. A class the module drops stays in the list with no error
  at the list. The stated reason ('a type cannot serve') does not force this: a list of classes in
  the chat's domain serves both, and rest-api may import /domain. The draft's statement that a
  refusal too many 'is refused by nothing' is also inexact:
  apps/api/__tests__/chat/chat.handler.test.ts:280, :290 and :326 stop compiling. — shown — second
  reader: confirmed: One defect with R1: two definitions, and the type check refuses only one
  direction of a drift. The smaller form is enough and keeps the Map's row L15 ('one type and one
  list of the contract'): export the type and add the `satisfies`. Moving the list into the chat's
  domain also works by the reviewer's run, but it reopens the accepted wording, so it would need the
  owner and the fix does not. — fix: Declare `export const askLimitErrors =
  [LlmUsageLimitReachedError, LlmUsageGlobalBudgetReachedError, RunLimitReachedError] as const` and
  `export type AskLimitError = InstanceType<(typeof askLimitErrors)[number]>` in
  domain/run-limit/run-limit.model.ts, export the list from the chat's /domain and spread it in
  chat.http.ts. The Map's row L15 says 'one list of the contract', so put the move to the owner.
  Smaller form if the list stays in the contract: export the type and add `satisfies
  ReadonlyArray<Schema.Schema<AskLimitError>>`.

- D4 [design] rule one-concept-one-form (form)
  application/core/chat/__tests__/testing/chat-repository.test-fake.ts:110 — Line of the draft.
  chatsReading moves into the file that already holds stubMessageRead(read), a stub of the same
  kind, and recordChatReads(found). One kind of double then has two name forms in one file, and the
  draft gives no reason for the difference. — n/a — second reader: confirmed: One defect with R7.
  Smallest change: `stubChatRead` in L15.9, with the imports and call sites in
  ask-message.use-case.test.ts and retry-message.use-case.test.ts. — fix: Name the shared stub
  stubChatRead, and rename its call sites in ask-message.use-case.test.ts and
  retry-message.use-case.test.ts.

## Refuted

- R3: One point with D2. The clause reads whole and binds the same when pasted alone, so no strict
  clause is broken. What it does not say is where the modifier lives, which the draft states as a
  cost and puts to the owner as Decision 2, recommended yes. If he says yes, the clause may add 'the
  project's instructions name' in the same commit. If he says no, that phrase would point at
  nothing.

- D2: One point with R3: no strict clause is broken and the draft's text can stand. The pointer is
  useful only together with the line of application/CLAUDE.md, which is already the owner's Decision
  2. On his yes, the clause may add 'the project's instructions name' in the same commit; on his no,
  the draft's text stays, as the finding itself says.

- D5: It is true that the file doubles usage's two limiters and not RunLimiter, and each export's
  doc says so ('A stub of usage's limiter …'). The file's name breaks no line of the cited rule and
  follows its three neighbours, so nothing in the draft changes.

## Not judged

- rules not judged: `apps/e2e/api/chat.e2e.ts`, `runtime/__tests__/testing/e2e/e2e.test-setup.ts`,
  `application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts` and
  `application/supporting/usage/__e2e__/infra/data/llm-usage.repository.e2e.ts` were read,
  type-checked and linted but not run (they need floci or Postgres); the commit bodies and the PR
  text, as none is drafted.

- design not judged: whether each commit is green alone (I ran only the whole), the e2e files' runs
  and the Aurora template's deploy (types only), how the diff meets L16 beyond reading the redrawn
  commit, and the correctness and rule-by-rule checks of the other passes.
