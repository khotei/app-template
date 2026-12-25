# L16, the build review of `L16.1` to `L16.12`

Four reviewers (Intent and Rules on `opus medium`, Hunt and Design on `opus high`) and a second
reader (`opus high`) over `6dcd1a470b..3e86615066`; 882,126 tokens for the four, then 124,093 for
the second reader, which a network error cut once and a resumed run finished. Not rerun by the
main session. 8 findings from 4 of 4 reviewers; second reader: 4 confirmed (1 for the owner, 1 big), 4 refuted, 0 unsettled; of a kind never deferred: 0.

## For the owner

- D1 [design] design argument-shapes-derive-from-the-model (form) application/supporting/usage/domain/llm-price/llm-price-changes.ts:24 — Strong. LlmPriceChanges.diff is the only one of the seven stated return types that writes an inline object. The chat names every such answer: ChatContextCut (application/core/chat/domain/chat-context/chat-context-cutter.ts:10), StoredChatContext (application/core/chat/services/chat-context-reader.ts:18). Usage's own neighbour does too: LlmPriceRefresh (application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:12). No named type exists for it today. — shown — second reader: confirmed, big: It is a form departure only, and behaviour is the same. The inline type is verbatim the alternative diff behind the owner's 'do it' (decision-2-return-types.diff), so the implementer did not deviate. Smallest fix: declare an interface above the class in the same file and return it; its name (`LlmPriceDiff` is proposed) is a new domain name. — fix: Declare `export interface LlmPriceDiff { readonly create: ReadonlyArray<LlmModelPrice>; readonly update: ReadonlyArray<LlmPrice> }`, each field with its doc, above the class in the same file, and return it from diff.

## Confirmed

- R1 [rules] rule composed-function-states-its-type; difference-ends-in-rule-or-code (form (the return types); strict (the difference left unrecorded)) scripts/worktree/worktree-setup.ts:8 — L16.12 widened the rule's Subject to 'a function a rule group writes out' in every folder the rule loads on, scripts/ included. WorktreeSetup.buildStage (:8), buildBranch (:12), buildPortBase (:19) and WorktreeState.isLinked (scripts/worktree/worktree-state.ts:22) leave their return type inferred, which the old Applicability allowed. Their agreeing neighbours state it: scripts/worktree/worktree-policy.ts:19, :23, :30; scripts/worktree/worktree-state.ts:16, :28; scripts/stage/stage-policy.ts:10. Neither the commit's message nor docs/knowledge/roadmap.md names the difference. — shown — second reader: confirmed, small: Same defect as D2. L16.12's rule edit turned four functions the old text allowed into form departures from agreeing neighbours, and nothing records them. Smallest fix: state `string`, `string`, `number` on buildStage, buildBranch, buildPortBase and `boolean` on isLinked. — fix: State the four return types (string, string, number, boolean), or add an open item that names the four.

- D2 [design] rule composed-function-states-its-type (form) scripts/worktree/worktree-state.ts:22 — L16.12's edit of the rule now binds every function a rule group writes out. WorktreeState.isLinked is still inferred while both neighbours in its class state their types (scripts/worktree/worktree-state.ts:16 and :28). WorktreeSetup's three functions (scripts/worktree/worktree-setup.ts:8, :12, :19) are inferred too. Neither the commit nor a Later line ends the difference, as difference-ends-in-rule-or-code asks. — shown — second reader: confirmed, small: Same defect as R1, one fix for both: state `boolean` on isLinked and `string`, `string`, `number` on buildStage, buildBranch and buildPortBase. — fix: State `boolean` on isLinked, and `string`, `string`, `number` on buildStage, buildBranch and buildPortBase; or add one Later line naming the four.

- D5 [design] wiring application/supporting/usage/domain/user-llm-usage/user-llm-usage-state.ts:20 — Speculative. LlmUsagePeriod and LlmUsageGlobalBudgetTerm hold the same two fields. A term handed as `period` type-checks and builds a UserLlmUsage whose period is the budget's day, and nothing fails. The hole predates the range, and the one caller, UserLlmUsageCalculator.getCurrent, is right today. — shown — second reader: confirmed, small: The fact is true, but it is no defect of this build: nothing goes wrong today, because the one caller, UserLlmUsageCalculator.getCurrent, passes the real period. The constructor also rebuilds the term as an LlmUsagePeriod instance, so the value stays well formed and only its dates would be wrong. Smallest fix: none now; at most a Later line to brand the period if a second caller comes. — fix: None needed now. If a second caller comes, give LlmUsagePeriod a brand so that tsc refuses the term (the exact form not run).

## Refuted or corrected

- I1: No line of the commit rules is broken and no fact in the message is false. The owner's 'ok' is recorded in the lab's own record: the lab.md hunk of b1ff914ca1 reads "The `Assumed:` line on the user's id off two spans (`L16.8`), \"ok\": it stays". Naming it in the PR's description too would be a courtesy, not a fix.
- R2: Same point as D3. The build wrote the approved text; a util's statics are not a rule group, and an alias is not a function the group 'writes out'. What remains true is that the alias exemption is spelled out only in L16.12's message; adding it to the Applicability would be a new proposal to the owner, not a defect of the build.
- D3: Same point as R2. A `.util` class of statics is not a rule group, so its helpers stay inferred. Only the alias exemption is left to the words 'writes out' and to L16.12's message; spelling it out in the rule is an optional proposal to the owner.
- D4: Lines 5-7 and 14 indeed do not say 'global', but the doc is true, says 'all users' spend together', and is the planned text. A search for the term reaches both the file and the type's name. No rule asks for the change; it is wording taste.

## Unverified

- intent not judged: No file of the range was left unread. Not rerun: the Postgres and e2e cases (user.repository.e2e.ts, register-user.use-case.e2e.ts and refresh-llm-price.use-case.e2e.ts are judged by reading), each commit's own `make check`, `make llm-prices`, and L16.7's cited run on `created_at` cut to whole seconds.
- rules not judged: `make llm-prices` as a run (the limits forbid it; its wiring was read, not run); the red runs and `make check` counts the messages state (not rerun); workflow/agents.md, workflow/pull-requests.md and the replays clause of workflow/toolkit.md (nothing in the range shows them).
- hunt not judged: `application/generic/user/__e2e__/infra/data/user.repository.e2e.ts`, `application/generic/user/__e2e__/use-cases/register-user.use-case.e2e.ts` and `application/supporting/usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts` were read and type-checked, not run (the limits bar `__e2e__`); `.claude/rules/principles/functions.md` was compared with the Shape's diff alone, its wording being the Rules pass's.
- design not judged: correctness, intent and the rules outside this pass, which the other passes own; the range's `__e2e__` files, read and not run; `make llm-prices`, which nobody ran.

## The reports

### intent

````text
Intent pass (I) over 6dcd1a470b..3e86615066, read at 3e86615066 in /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L16-modules.

Verdict: all 20 departures are ended as their Shape rows and the owner's three answers say. One form finding, on a commit message; none on code.

## Findings
- I1 `application/supporting/usage/services/user-llm-usage-calculator.ts:23` (message of 0671029566, L16.8) — `decision-paragraph` — form — The message gives the drop of the user's id from two spans as `Decision: Assumed:`. The owner answered that line "ok" in part 460, as the brief quotes it, and neither this message nor a later one of the range says so. L16.10, L16.11 and L16.12 each name part 460 for the answer they build. A reader of the log takes a settled choice for an open one. Fix: leave the commit as it is and say in the change's description, or the next commit's message, that the owner confirmed it in part 460.

## Built against drawn
I compared the added and removed lines of each commit with the drawn diff:
- L16.1 to L16.8 equal commits-v2 .1 to .8; L16.9 equals the drawn `L16.10-after-L14`; L16.10 equals the drawn .9. There was no difference in any of the ten.
- L16.11 matches `alternatives/decision-1-client-left-open.diff` plus the reported edit at docs/knowledge/architecture.md:89.
- L16.12 matches `alternatives/decision-2-return-types.diff` plus the functions.md hunk exactly as the Shape draws it.
- So no hunk is unplaced. functions.md is the only rule or CLAUDE.md file edited, and services.md is untouched, as answer B asks.

## The 20
- `usage-01`, `names-01`: built. `build` takes both models whole, the period included, as the second reader asked. `LlmUsageTotalsFields` has no match left.
- `usage-16`: built. The spread comes first.
- `names-03`, `identity-folder-of-user-secret`: built. No reader of the old paths is left.
- `usage-12`, `names-02`: built. All ten `…Over` functions of the base are renamed, and no `\w+Over` name is left in the code.
- `usage-13`: built. The two limiters and the refresh have their function per operation, the three files the second reader named.
- `usage-14`: built. The sum's recorder, the token prices and the dollar are each declared once.
- `user-e2e-repository-noun`: built. No `repository = yield*` is left.
- `user-model-no-doc`, `identity-authenticator-no-class-doc`: built.
- `names-11`: the docs say "request"; the field stays, with its reason on the field.
- `usage-15`: built. No `annotateCurrentSpan` is left.
- `names-04`: built as option (a), `LlmUsageBudget` with its refusal.
- `usage-03`: built as answer B. The client is open, usage's entry exports it, the script provides it, and the doc on `layer` and the roadmap item are gone.
- `usage-11`: built. The seven statics state their type.
- `usage-17`: left. Its reason is in L16.7's message by the rule's id, as the row says.
- `user-credential-interface`, `user-fixture-not-at-epoch`: left. Each reason is in the unit's doc.

## Checks run
- **Visible check:** the Shape's grep, without the `(?!refresh)`, finds nothing in application/. The old names and paths have no match outside docs/tickets and repos.
- **Span names and service keys:** 103 span names and 87 `@app-template/…` keys, the same sets at both ends.
- **Entries:** over the seven index files of the three modules, `LlmPricePageClient` is the one name gained and none is lost.
- **Docs a rename makes false:** glossary Limit and Global budget, `LlmUsageLimit`'s doc, the roadmap's brand item and the `:24-28` anchor are all edited. The other roadmap anchors into changed usage files still land on their lines.
- **Unit project in my own copy:** 95 files, 597 cases passed. The two new cases account for the 595 the earlier messages state.
- **Red claims of L16.5 and L16.10, rerun in the copy:** each holds. The calculator's `to` changed fails both rows; the budget limiter's `from` changed fails its case; the check tightened fails both new cases, and loosened fails the zero case; a user's limit handed as the budget is TS2322.
- **Figures:** the per-commit shortstats equal the Shape's sizes for the ten drawn commits. The whole is 51 files, +316 -249, and functions.md is 80 lines.
- **Messages:** each names the audit ids it ends, and has Seen:, a reading order and Refs:. Subjects are at most 46 characters past the prefix and no body line passes 72. Each Assumed line of the Shape has its Decision: paragraph.

## Seen, not raised as a finding
- kernel/data/llm/llm-usage.table.ts:50 and :52 still say "answered call" and "A call with no answer", the wording `names-11` changed on `LlmUsage`. Neither the audit nor the Shape's row names that file, so the row is ended as written.

I removed my copy, /private/tmp/claude-501/s/964436684703/scratchpad/l16-review/intent-I. The tree is clean at 3e86615066.

Not judged: no file of the range was left unread. Not rerun: the Postgres and e2e cases (user.repository.e2e.ts, register-user.use-case.e2e.ts and refresh-llm-price.use-case.e2e.ts are judged by reading), each commit's own `make check`, `make llm-prices`, and L16.7's cited run on `created_at` cut to whole seconds.
````

### rules

````text
# Rules pass (label R): L16, range 6dcd1a470b..3e86615066

Two findings, both on the edit of `composed-function-states-its-type`. The code of usage, user and identity, its tests and its docs break no rule line I read. All paths are under /Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L16-modules/.

## Findings

- R1 `scripts/worktree/worktree-setup.ts:8` (also `:12`, `:19`, and `scripts/worktree/worktree-state.ts:22`): `composed-function-states-its-type`, form; `difference-ends-in-rule-or-code`, strict.
  - The new Subject binds "a function a rule group writes out" in every folder the rule loads on, and `scripts/**/*.ts` is one of them.
  - `scripts/CLAUDE.md` places the scripts' rules "in a class of statics per kind", so these classes are rule groups.
  - `WorktreeSetup.buildStage`, `buildBranch`, `buildPortBase` and `WorktreeState.isLinked` leave their return type inferred. Before the edit, the Applicability ("a helper used inside its own module stays inferred") covered them.
  - Their agreeing neighbours state it: `scripts/worktree/worktree-policy.ts:19`, `:23`, `:30`; `scripts/worktree/worktree-state.ts:16`, `:28`; `scripts/stage/stage-policy.ts:10`.
  - `L16.12` measured the edit on the chat and usage alone. Neither its message nor `docs/knowledge/roadmap.md` names these four. I did not see the lab's notes on the other branch; the Shape's *For `Later`* does not list them.
  - Fix: state the four types (`string`, `string`, `number`, `boolean`), or add an open item that names them.

- R2 `.claude/rules/principles/functions.md:51`: `line-read-two-ways-has-an-example`, strict; `rule-reads-whole-alone`, strict.
  - "a function a rule group writes out" can be read two ways, and nothing in the block says which is meant.
  - First, whether an alias counts. `application/core/chat/domain/run/run-policy.ts:6` (`Run.isAnyOf(…)`) states no type. Only `L16.12`'s message says an alias "writes nothing out and stays inferred", and a rule's reader does not see that message.
  - Second, which class is a rule group. The rule gives the term no sense. `MessageText.isBlank` and `buildOpening` (`application/core/chat/domain/message/message.util.ts:16`, `:23`) are inferred statics of a class of statics. The Shape exempts them as text helpers; the rule's text does not.
  - The text is the one the owner approved, so the fix needs the owner's word.
  - Fix: a few words in the Applicability. For example: "a rule group is a class of statics that holds business rules; a static that is a library's function or another function under a name (`isOpen = Order.isAnyOf(['open'])`) writes nothing out and stays inferred".

## The places the brief asked to read hardest

- **The refresh after L16.11:** nothing to report.
  - `RefreshLlmPriceUseCase.layer` closes `LlmPriceRepository.layer` and `DbTransaction.layer`. It leaves the page's client and `DatabaseClient` open, as `unit-closes-over-its-own-dependencies` asks.
  - `layerNoDeps` and `layer` differ, and `LlmPricePageClient` has `layer` alone, as `layers-are-statics-of-their-service` asks.
  - `scripts/llm-price/refresh-llm-price.command.ts` is the composition root (`transport-stays-in-the-handler`, its last Applicability item). It provides the client before `FetchHttpClient`, nearest dependency first.
- **Usage's entry exporting an adapter:** allowed. `module-publishes-a-small-surface` puts "any unit a process's composition root provides (an implementation, a setting)" in the services' entry, and the script takes the name. The chat's entry already exports `ChatAssistant`.
  - No `CLAUDE.md` line lists what a root entry exports.
  - `application/CLAUDE.md`'s "`infra/adapters/` only in a role service a process provides one for; `use-cases/` import those" and `scripts/CLAUDE.md`'s "provides their layers there" both still read true.
  - `docs/knowledge/architecture.md:89` agrees with `:327-328`.
- **Return types:** all ten functions of usage's rule groups state theirs. `git grep -n -F 'stays inferred'` finds `functions.md:55` alone, and no other rule or `CLAUDE.md` says the opposite. The file has 80 lines.
- **`LlmUsageBudget`:** the check and the brand sit on the schema. The setting decodes through it and the policy's parameter is typed by it. The folder and file carry the model's name, and the test path mirrors them. Both edges of the bound have a case.
- **Names:** no `<unit>Over` is left. The eight renamed test layers and the refresh's two are `layer<Unit>Test`.
- **Test support:** `recordLlmUsageSums` has the form of its neighbour `recordChatReads`. It interprets no query and reaches the units through `layerNoDeps`. The three operation functions follow `ensureWithinLimits` of `run-limiter.test.ts`. The parts of each test file are in order.
- **Docs that hold a reason:** the ones on `UserCredential`, `ada` and `calls` each say why, and no rule states those reasons.

## Each rule file

`none` means read whole and no finding.

- always/always: none.
- always/rules-for-rules: R1.
- data/models, data/repositories, data/tables: none.
- deploy/deploy: none.
- effect/errors, effect/functions, effect/layers, effect/modules, effect/schemas: none.
- principles/arguments, business-rules, choices, comments, deliveries, failures, flows: none.
- principles/functions: R1 on scripts' statics, R2 on its own text.
- principles/imports: none. `entry-import-measures-the-reload` has nothing to measure, as usage's entry already loaded the client through the use case.
- principles/module-edges, module-flows, modules, names, records, services, simplicity, steps, units, words, writes: none.
- rules-for-rules/layers-and-form: R2.
- rules-for-rules/set-and-loading: none.
- tests/backend, cases, doubles, effect, levels, source, verdicts: none.
- typescript/typescript: none.
- workflow/agents: inconclusive. The range does not show the spawns' models or efforts.
- workflow/commit-scope, workflow/commits: none (next section).
- workflow/pull-requests: inconclusive. No pull request is in the range.
- workflow/toolkit: inconclusive for `toolkit-replays-on-the-owners-word`. `L16.12` edits a rule, so the owner is to be asked about the replays once it lands; the range cannot show that. The rest: none.
- `CLAUDE.md` files: root, application/, scripts/: none. application/core/chat/ was read as the template; no file of the range sits under it.

## Commit messages

- The subjects run from 28 to 46 characters past the round id, and no body line passes 72.
- Each gitmoji and type is a listed pair. Each `Refs:` is the last paragraph before the trailer. Each body names a reading order.
- I reran these greps the messages state, and they hold:
  - `L16.1`: `LlmUsageTotalsFields` is gone.
  - `L16.3`: the old identity paths are gone.
  - `L16.4`: only the refresh's two `…Over` are left.
  - `L16.8`: usage's two units were the only ones annotating a span.
- `L16.6`'s claim that every other reader names a repository by its noun holds too.
- I did not rerun the red runs and the `make check` counts the messages report.
- The one slip I know of, in `L16.1`, is already reported and is not raised here.

## The Assumed lines

- `open`: usage-15, the user's id off two spans. No line settles it (`plumbing-is-functions-and-a-preset` leaves a span out). It needed the cost weighed, and the owner answered "ok".
- `open`: usage-13, a function per operation in the two limiters and the refresh only. The root `CLAUDE.md` gives a test file "a `<flow>` function per operation of the unit under test", and `test-support-lives-with-its-users` allows one. How many files to bring over in this step is a cost. The roadmap keeps the rest as an item.
- `open`: names-11, `calls` stays on the wire. It needs a product decision, as `GET /usage` is a served contract.
- `decided`: `UserCredential` stays a type. `invariant-lives-in-the-schema`: a literal "with no value of it decoded from input or computed at run time, is a type"; its hash has its own brand.
- `decided`: `UserSecret` moves now. `files-sit-with-what-changes-with-them`: "the files of one model sit in a folder named for that model".
- `decided`: `layer<Unit>Test`. `layers-are-statics-of-their-service`: "`layer<Subject>Test(…)` when it takes options".
- `decided`: `ada` keeps its literal time. `backend-behaviour-proven-on-the-backend`: "a repository's round trip of its rows is the code's own and has its case"; the Shape's run showed `epoch` hides a lost millisecond.
- `decided`: `/testing` exports the meter's fake alone. `module-publishes-a-small-surface`: an entry "gains a name only when a reader of that kind takes it".
- `decided`: `L16.9`'s own line, no operation function in the one-case Postgres test. `test-support-lives-with-its-users`: a function that "serves one case alone, is a helper".
- `pull`: none. `against intent`: none.

## What ran

- `make review-rules` and `make doc-lint` (exit 0).
- The new budget test file: 2 passed.
- A scan of my own for static arrows with no stated return type, which found R1's four.

Nothing was edited in the tree.

Not judged: `make llm-prices` as a run (the limits forbid it; its wiring was read, not run); the red runs and `make check` counts the messages state (not rerun); workflow/agents.md, workflow/pull-requests.md and the replays clause of workflow/toolkit.md (nothing in the range shows them).
````

### hunt

````text
**Hunt (label H), L16, `6dcd1a470b..3e86615066`: no finding.** The only behaviour change I found is the settled one, the user's id off two spans. All runs were in my own copies of the two commits, unit project only. The copies are now removed; the probe outputs stay in `/private/tmp/claude-501/s/964436684703/scratchpad/l16-review/`.

## Old against new
One probe ran on both commits; the two 110-line outputs are identical (`diff H-old.out H-new.out`: SAME).
- **`UserLlmUsageState.build`:** same encoded value, same instance classes and same keys for a spend under, at and over the limit, and with no limit.
  - Its one caller, `user-llm-usage-calculator.ts:30`, hands it model instances: `LlmUsageRepository.sum` builds a `LlmUsageTotals`, the period's group a `LlmUsagePeriod`.
  - tsc accepts a plain object with the same fields; the constructor of `UserLlmUsage` still turns it into a `LlmUsageTotals`.
- **`LlmPrice`:** `fields` and the five variants hold the same keys, 8/8/6/8/5/4. No key is both in the spread and among its own, so moving the spread changes no winner. The insert row, the update row and the update's set are the same.
- **`LlmUsageBudgetFromUsd` against `LlmUsageLimitFromUsd`:** same value or same error text for `5`, `0`, `-1`, `x`, `0.000000001`, `0.0000000001`, the empty string and absent, plus `1e3`, a leading space and an unsafe integer.
- **`LlmUsageGlobalBudget.layerFromConfig`:** same answer for each of those values with the toggle `true`, `false`, unset and wrong. It is none when off or unset.
- **`LlmUsageTotalsPolicy.ensureBelowBudget`:** refuses at 1_000_000_000 and 1_000_000_001 nanousd and passes one below, as before.
- **`LlmUsageGlobalBudgetReachedError`:** same tag, fields, message, encoding and JSON schema. Its 429 is unchanged in the source. `domain/index.ts` still exports it to `apps/rest-api/chat/chat.http.ts` and the chat. The range touches no file of `apps/`, `packages/`, `kernel/` or `runtime/`, `openapi.json` included.
- **Names:** the `Effect.fn` span names of `application/` and `scripts/` and the service keys of `application/` are the same sets at both commits.

## The client left open (L16.11)
- **Users of the layer:** `RefreshLlmPriceUseCase.layer` has one, `scripts/llm-price/refresh-llm-price.command.ts:25`, which provides `LlmPricePageClient.layer`. The unit and the Postgres test build from `layerNoDeps` with a `Layer.mock` of the client, so neither relied on the closed form. No cast stands in the path.
- **The wiring, run once:** I ran the command's own text at both commits, with `DatabaseClient`, the SQL client and `HttpClient` stubbed and the settings provider dropped. Both runs did the same: one GET of the pricing page (answered by the stub), then the transaction, the select, the insert of both models and the same two `created …` lines. So the wiring is now seen by a run, not by the type check alone. The real database, settings and page stay unseen.
- **The guard:** with the provide line deleted, `effect-tsgo -b` fails with TS2375, TS2345 and TS377004, naming the missing `LlmPricePageClient`.

## Moves, renames and tests
- `git grep` finds no reader of `domain/identity/`, `identity.model`, `llm-usage-global-budget.model`, `LlmUsageTotalsFields` or an `…Over` helper outside `docs/tickets` and `repos`. That covers string paths, manifests and docs.
- The roadmap's moved anchor, `user-llm-usage-calculator.ts:24-28`, lands on the read of the period and its totals.
- Read old against new, each renamed layer provides what it provided. `recordLlmUsageSums` appends one entry per call, as the two inline recorders did. `tokenPrices` and `oneUsdBudget` hold the old numbers. The three per-operation functions run the same effect.
- The two e2e files of `user` change names only; `readIds` keeps its result key `users`. Read, not run.

## Guards and what they let pass
- **Mutants:** 11 aimed at the cases' claims all turn a case red (`bun --bun vitest run --project unit application`, 270 green unmutated):
  - the budget's check at above 1 (2 red) and removed (1 red);
  - the calculator's `to`, its `from` and its user dropped (2 red each);
  - the spend's `min` made `max` (2 red), uncapped (1 red), 0 under no limit (2 red);
  - the budget limiter's `from` moved and a `to` added (1 red each);
  - the policy's `>=` made `>` (2 red).
- **The brand:** a `LlmUsageLimit` handed as the budget fails with TS2322, as L16.10's message says. Only an `as` cast would pass it.
- **No absorbed error is added:** the range adds no catch, fallback, default or retry. `ConfigToggle` still never reads a malformed budget while the toggle is off, as before.

## Older than the range, not a finding
With `UserLlmUsageLimiter.ensureBelowLimit` made to read another user's usage, every unit case stays green, at `6dcd1a470b` (269 passed, my probe among them) and at `3e86615066` (270 passed). No unit case says whose usage the limiter reads. L16 neither made nor widened this. I did not check whether an e2e case catches it.

## Commit messages
The facts I could rerun hold: the greps of L16.3, L16.4, L16.8 and L16.9, L16.5's two mutants, L16.10's two mutants and its TS2322, and L16.12's 80 lines. The `make check` results they quote were not rerun.

Not judged: `application/generic/user/__e2e__/infra/data/user.repository.e2e.ts`, `application/generic/user/__e2e__/use-cases/register-user.use-case.e2e.ts` and `application/supporting/usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts` were read and type-checked, not run (the limits bar `__e2e__`); `.claude/rules/principles/functions.md` was compared with the Shape's diff alone, its wording being the Rules pass's.
````

### design

````text
# Design pass (D) over L16, `6dcd1a470b..3e86615066`

**Verdict.** The three modules now read as the chat does. L16.11 is the chat's form. L16.10 puts the value and its refusal where RunLimit's pattern leads. L16.12 is right in six of its seven places. No bug found and nothing blocks. There are five findings, all small. One is Strong: name the answer of `LlmPriceChanges.diff`. One is a rule difference that L16.12's rule edit opened in `scripts/worktree/`.

`U` = `application/supporting/usage`, `C` = `application/core/chat`. Every `path:line` is in the tree at 3e86615066. Probes ran in a copy of my own, since removed; the tree's `git status` is clean.

## The two decisions no review had read

### L16.11, the client left open
- **Is it the chat's form: yes.** `U/use-cases/refresh-llm-price.use-case.ts:58-60` provides the repository and the transaction and leaves `LlmPricePageClient` open. `C/use-cases/title-chat.use-case.ts:70-72` and `reply-to-message.use-case.ts:178-188` leave `ChatAssistant` open the same way, also with no comment.
- **Who provides it:** the one process that runs the refresh, `scripts/llm-price/refresh-llm-price.command.ts:25-30`. `apps/workers/workers.layer.ts:36-39` does the same for `ChatAssistant`.
- **Smallest surface: yes.** `U/index.ts:2` exports `LlmPricePageClient` alone, as `C/index.ts:9` exports `ChatAssistant`. The parser `LlmPricePage` stays inside.
- **Does the script read as a root: yes.** It lists the use case, the adapter, the clients, the connection and the env, from inner to outer.
- **Does a second construction repeat the provide: no.** `git grep RefreshLlmPriceUseCase.layer` finds the script alone. The unit and e2e tests build `layerNoDeps` over a mock of the client.
- **Can the provide be forgotten: no.** With `Layer.provide(LlmPricePageClient.layer)` deleted, `effect-tsgo -b` refuses `scripts/main.ts:33` and the command's own test (`:20`): "requires a service that is missing … `LlmPricePageClient`".
- The extra edit at `docs/knowledge/architecture.md:89` ("adapters (`infra/adapters/`)") is needed, since the old line admitted only an assistant.

### L16.12, the stated return types
- **Six of seven read as the chat's:** `number` twice (as `ChatContextPolicy.buildSize`), `DateTime.Utc`, `LlmUsagePeriod`, `LlmUsageGlobalBudgetTerm` and `UserLlmUsage`.
- **The seventh does not.** `U/domain/llm-price/llm-price-changes.ts:24-27` writes an inline object. No named type exists for it. Chat names each such answer (D1).
- **The edited rule** (`.claude/rules/principles/functions.md:51-52`) does not catch a callback or a pipe's lambda: neither is a function the group writes out. An unexported helper beside the group (`isSamePrice`) is "any other helper". It leaves two things unsaid (D3), and it binds four functions the build did not touch (D2).

## The other units
- **L16.10.** The value and its refusal are together in `U/domain/llm-usage-budget/`, as `RunLimit` and its refusal are in `C/domain/run-limit/`. The setting is in `infra/settings/`, as chat's is. The term has its own folder. The check sits with the totals, which the audit already decided. Nothing is left in the old folder or under the old name (`git grep -nE 'llm-usage-global-budget/|domain/identity/|LlmUsageTotalsFields|identity\.model|annotateCurrentSpan' -- ':!repos' ':!docs/tickets'` prints nothing). One doc lost a word: D4.
- **Identity's folders.** One folder per model, named for the model, as in chat.
- **Usage's test support.** `recordLlmUsageSums`, `tokenPrices` and `oneUsdBudget` are declared once each. The recorder has the form of chat's `recordChatReads` (`C/__tests__/testing/chat-repository.test-fake.ts:98`): a mock and the reads it saw.
- **The "left" reasons.** I would accept each in a year: `UserCredential` (`user.model.ts:18-21`), `ada`'s time (`user.test-fixture.ts:6-9`) and the field `calls` (`llm-usage-totals.model.ts:9`). The last is the thinnest: it leans on the wire's name, while `apps/rest-api/usage/usage-api.model.ts:21` renames two fields beside it on the wire. That the field stays is settled, so this is no finding.

## Checks my pass asks for
- **Wiring that still compiles:** one, D5. **A library construct built by hand:** none found.
- **New units against their neighbours:** `LlmUsageBudget` and `LlmUsageBudgetFromUsd` follow `LlmUsageLimit` and `LlmUsageLimitFromUsd`. Placing the refusal beside the value follows `run-limit.model.ts`. No unexplained divergence.
- **A second unit with the same purpose:** none.
  - `git grep -nE "Nanousd\.check|NanousdFromUsd|brand\('[A-Za-z]*(Budget|Limit)"` finds the brands `RunLimit`, `LlmUsageLimit` and `LlmUsageBudget`, and the shared codec `NanousdFromUsd`.
  - `git grep -nE "sum: \(|LlmUsageSumWhere"` finds one recorder, else fixed stubs in the two limiters' tests.
  - `git grep -nw` on `tokenPrices` and on `oneUsdBudget` finds one declaration each.
- **`name-carries-its-role`:** no module service is new or renamed in the range, so there is nothing to judge.

## Findings
- `application/supporting/usage/domain/llm-price/llm-price-changes.ts:24` — `argument-shapes-derive-from-the-model` ("a shape a domain function makes … is a domain value: declared … in the file of the group it serves") — form — name the answer `LlmPriceDiff` in this file (candidate 1).
- `scripts/worktree/worktree-state.ts:22` — `composed-function-states-its-type`, as L16.12 edited it — form — `isLinked` is inferred while both neighbours in its class state theirs (`:16`, `:28`); state `boolean`. `scripts/worktree/worktree-setup.ts:8`, `:12` and `:19` are inferred too: state `string`, `string`, `number`, or write one Later line naming the four. `difference-ends-in-rule-or-code` asks for one or the other, and the commit names neither.
- `.claude/rules/principles/functions.md:52` — `tier-sets-how-a-rule-is-read` (a rule two agents read two ways) — strict — "writes out" does not say that an alias stays inferred (`C/domain/run/run-policy.ts:6`, `:9`; only the commit message says so), nor whether a `.util` class such as `MessageText` (`C/domain/message/message.util.ts:16`, `:23`, both inferred) is a rule group. The wording is the owner's, so this is a Later item and no break by the build.
- `application/supporting/usage/domain/llm-usage-budget/llm-usage-budget.model.ts:5` — the glossary's term is *global budget*, and the type's name dropped `Global` — a reader who searches for "global budget" → finds the refusal, the setting and the limiter but not the value — shown: the file's lines 5-7 and 14 — write "The global budget: the most all users' spend together may reach …" and "A global budget written in dollars …".
- `application/supporting/usage/domain/user-llm-usage/user-llm-usage-state.ts:20` — wiring that compiles — a `LlmUsageGlobalBudgetTerm` handed as `period` → type-checks and builds a `UserLlmUsage` whose period is the budget's day — shown: a probe test in my copy, `effect-tsgo -b` silent and the built value encodes — Speculative, candidate 3. The hole predates the range, and the one caller is right today.

## Candidates

### 1. Name what `LlmPriceChanges.diff` answers — Strong
`U/domain/llm-price/llm-price-changes.ts:21-27`. The cost is in the diff: this is the only one of the seven signatures a reader must parse. Neighbours that name theirs: `ChatContextCut` (`C/domain/chat-context/chat-context-cutter.ts:10`), `StoredChatContext` (`C/services/chat-context-reader.ts:18`) and usage's own `LlmPriceRefresh` (`U/use-cases/refresh-llm-price.use-case.ts:12`). With the change made in my copy, the type check is clean and the 65 unit cases of usage and the script pass.

Before:
```ts
  ): {
    readonly create: ReadonlyArray<LlmModelPrice>
    readonly update: ReadonlyArray<LlmPrice>
  } => {
```
After:
```ts
/** What a refresh writes to the stored prices. */
export interface LlmPriceDiff {
  /** Listed, of a model none of the stored prices holds. */
  readonly create: ReadonlyArray<LlmModelPrice>
  /** Stored, at the listed prices that differ. */
  readonly update: ReadonlyArray<LlmPrice>
}
// …
  ): LlmPriceDiff => {
```

### 2. Say in the rule what a group "writes out" — Worth exploring
`.claude/rules/principles/functions.md:51-52` and its Applicability. The next step that adds a policy alias or a `.util` group pays it. For the owner:

Before:
```text
and so does a function whose type another API checks where it is registered.
```
After:
```text
and so do an alias of a function that states its own and a function whose type another API checks
where it is registered.
```
The owner also decides whether a `.util` class of statics is a rule group. If yes, `MessageText`'s two functions state their types.

### 3. Tell a user's period from the budget's term by type — Speculative
`U/domain/user-llm-usage/user-llm-usage-state.ts:20`. `LlmUsagePeriod` and `LlmUsageGlobalBudgetTerm` hold the same two fields, so tsc accepts either for the other. Only a second caller would pay for the change.

Before:
```ts
readonly period: LlmUsagePeriod   // a LlmUsageGlobalBudgetTerm passes
```
After, a brand on the class, which makes tsc refuse the swap (not run, so the exact form is unverified):
```ts
export class LlmUsagePeriod extends Schema.Class<LlmUsagePeriod, { readonly LlmUsagePeriod: unique symbol }>(…)
```

I propose no other change to the shape.

## For Later: what still differs from the chat and the 20 do not name
1. `application/generic/identity/__tests__/services/identity-authenticator.test.ts:64` (also `:82`, `:99`, `:121`, `:152`, `:175`) binds the unit as `service`. Chat names it by its role: `limiter` (`C/__tests__/services/run-limiter.test.ts:67`). The api already says `authenticator`.
2. `U/domain/llm-usage-totals/llm-usage-totals-policy.ts:15`, `:18` and `:36` say "a new call". Chat's `run-limit-policy.ts:7` says "an ask or a retry", as the glossary does for this limit.
3. `U/__tests__/testing/llm-usage.test-fixture.ts:12` names a `UserId` `user`. Chat's fixture is `owner` (`C/__tests__/testing/chat.test-fixture.ts:35`).
4. `U/__tests__/testing/llm-usage.test-fixture.ts:45` `oneUsd` is a limit, but beside `oneUsdBudget` (`:48`) its name no longer says so; `oneUsdLimit` would.

## What I ran
In my copy: the type check on the unedited range (exit 0), the three probes above, and the unit files of usage and the price script (65 passed). In the tree: git reads and `make review-rules`. I did not run `make check`; its result was reported to me.

Not judged: correctness, intent and the rules outside this pass, which the other passes own; the range's `__e2e__` files, read and not run; `make llm-prices`, which nobody ran.
````
