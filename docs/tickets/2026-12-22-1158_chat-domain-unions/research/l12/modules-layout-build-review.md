# The review of L12 as built

Intent and Rules (`reviewer`, `opus medium`), Hunt and Design (`opus high`) over the four commits `L12.1` to `L12.4`, then a second reader (`opus high`) on each finding; 831,815 tokens. Kept as it came. Each finding's end is in `lab.md`, `## L12`.

## The answer

7 findings from 4 of 4 reviewers; second reader: 6 confirmed, 1 refuted, 0 unsettled; of a kind never deferred: 0

## Confirmed by the second reader

- I1 [intent] doc docs/knowledge/roadmap.md:974 — L12.3 deletes the glossary entry that defined a module's Facade, but this open roadmap line still says `LlmError` crosses two use cases "against the facade's check on its types"; a reader who looks the word up finds it only under _Avoid_ (glossary.md:328). Low severity: the wording is older than the range, only its definition goes here. — shown — second reader: confirmed: The range removes both the folder and the entry that gave "the facade" its meaning, and leaves an open item using it. This is wording only, of low severity. Smallest fix: at docs/knowledge/roadmap.md:974 write "against the check on the types of a module's entry". It is a doc line, so no rule or CLAUDE.md line changes. roadmap.md:950 uses the word generically (one call in front of two) and can stay. — fix: Reword to "against the check on the types of a module's entry".
- R1 [rules] rule one-concept-one-form (form) scripts/llm-price/refresh-llm-price.command.ts:32 — L12.4 rewrites this line to `const prices = yield* RefreshLlmPriceUseCase`. Every other holder of a use case names it by the plural of its act: apps/queues/chat/chat-initialized.handler.ts:13 `titles`, apps/queues/chat/reply-to-message.handler.ts:13 `replies`, application/core/chat/controllers/user-chat-controller.ts:88-89 `asks` and `retries`, application/generic/identity/services/identity-authenticator.ts:33 `registrations`, and the use case's own tests `refreshes`. `prices` already names the LlmPriceRepository in the use case and in its e2e test, so one word stands for two things. — shown — second reader: confirmed: The script's local is the only one named for the object, and `prices` elsewhere always holds the repository. The Shape's reason ("`prices` says nothing false") does not answer that agreement, and the brief leaves this choice open to review. It is a form matter with no behaviour at stake. Smallest fix: lines 32-33 become `const refreshes = yield* RefreshLlmPriceUseCase` and `return yield* refreshes.refresh()`. No rule or CLAUDE.md line changes. Same defect as D3: one edit closes both. — fix: Write `const refreshes = yield* RefreshLlmPriceUseCase` and `return yield* refreshes.refresh()`.
- D1 [design] doc docs/knowledge/architecture.md:28 — The paragraph now describes all four modules, but says `services/` holds the classes its use cases share and `controllers/` an actor's reads. No use case of usage or user takes a service of its own module, identity has no use case, and the usage route's read is served by UserLlmUsageCalculator in services/. — shown — second reader: confirmed: The `services/` half is false for all three moved modules now that the exception is gone. Even in the chat, ChatContextReader and ChatContextSummariser serve ReplyToMessageUseCase alone. The `controllers/` half is not false: it says what that folder holds where it exists, and having none here is a settled Decision. The proposed text also misses a case, since LlmUsagePeriodCalculator is called only by sibling services. Smallest fix, in architecture.md:29: "its `services/` the classes with I/O of a role, each named for it". It is a doc line, so no rule or CLAUDE.md line changes. — fix: Write: `controllers/` a class per actor of an aggregate, for the reads and the plain acts; `services/` the classes with I/O its use cases, another module or a handler call, each named for its role.
- D2 [design] doc application/CLAUDE.md:66 — "usage appends each row alone" is not true of LlmPrice: the refresh creates and updates many rows in one transaction. The line names user's use case but not usage's; docs/knowledge/architecture.md:229 likewise says "the price refresh" where the chat's and user's rows name their classes. — shown — second reader: confirmed: The line is true of `LlmUsage` and false of `LlmPrice`. It is an older inaccuracy that L12 did not add, though L12.4 gives the writer the use-case name the line could cite. Smallest fix: in application/CLAUDE.md, "usage appends each `LlmUsage` alone, its `LlmPrice`s written by `RefreshLlmPriceUseCase`". That edits a CLAUDE.md line beyond what the Shape drew, so it needs the owner's word. The doc half, naming `RefreshLlmPriceUseCase` in place of "the price refresh" at architecture.md:229, needs none; that wording is imprecise, not false. — fix: "usage appends each `LlmUsage` alone, its `LlmPrice`s written by `RefreshLlmPriceUseCase`", and name `RefreshLlmPriceUseCase` in place of "the price refresh" at docs/knowledge/architecture.md:229.
- D3 [design] design scripts/llm-price/refresh-llm-price.command.ts:32 — L12.4 edited this line and kept the local `prices` for the use case. Every other local holding a use case is named for its verb (asks, retries, replies, titles, registrations, refreshes), and in the use case's own file and its e2e test `prices` is the LlmPriceRepository, so `prices.refresh()` reads as a repository call. — shown — second reader: confirmed: This duplicates R1. The local breaks the naming that every other holder of a use case follows, and reuses the repository's word. Smallest fix: rename it to `refreshes` on lines 32-33 of the script. No rule or CLAUDE.md line changes. — fix: `const refreshes = yield* RefreshLlmPriceUseCase` and `return yield* refreshes.refresh()`.
- D5 [design] doc docs/knowledge/architecture.md:107 — "what each folder may take in each module's cut" still speaks of several cuts, while the range left one layout and one import line for all modules in application/CLAUDE.md. — shown — second reader: confirmed: The range removed the second cut and left the phrase that pointed at several. The link still leads to the right place, so the harm is slight. Smallest fix: "what each folder may take:" at docs/knowledge/architecture.md:107. It is a doc line, so no rule or CLAUDE.md line changes. — fix: Write "what each folder may take:".

## Refuted

- D4 [design] doc application/CLAUDE.md:55 — The list of what takes no role names only "a package's or kernel part's `.client`". LlmPricePageClient is a module's `.client` in infra/adapters/, beside the chat's `.llm`, and no line of the file covers it. It predates the range, but this file is now the one description of all four modules. — shown — second reader: refuted: It is literally true that application/CLAUDE.md does not mention a module's `.client`, but `LlmPricePageClient` and its file are correctly named under `name-carries-its-role`, so no agent is left without an answer. Adding the line would restate that rule, against `one-home-per-requirement`. The omission predates the range, and the proposed fix would edit a CLAUDE.md line beyond the Shape. No change is needed. — fix: "a `.client` (a package's, a kernel part's, or a module's in `infra/adapters/`)".

## Unverified

- rules not judged: scripts/CLAUDE.md was not opened; whether `make check` was green on each of the four commits (a run I may not make); the line anchors of docs/knowledge/roadmap.md beyond the four I opened or compared.
- design not judged: none of the 51 files was left out; the unit, e2e, type and lint runs named in the commit messages were not repeated.

## The reports

### intent

# Intent pass over L12 (59eb2656cc..0d581567e9)

The four commits do what the settled Shape says. I found no deviation and nothing lost. There is one small doc finding.

## Finding

- `docs/knowledge/roadmap.md:974` (I1): the lab's intent that the older names go with the older layout, Shape Assumed 2, "The glossary's entry **Facade** goes with the folder". L12.3 deletes the glossary entry that defined a module's Facade, but this open line still says `LlmError` crosses two use cases "against the facade's check on its types". A reader who looks the word up finds only `_Avoid_: … facade` (`glossary.md:328`). This is low severity: the wording is older than the range, and only its definition goes here. Shown: `git grep -niE facade -- docs/knowledge`. Fix: "against the check on the types of a module's entry".

## What was checked

**Each commit holds its rows and nothing else.** `git show --shortstat -M40%` gives the Shape's own counts:

| Commit | Files | Lines |
|---|---|---|
| L12.1 | 5 | +12 −12 |
| L12.2 | 31 | +156 −183 |
| L12.3 | 16 | +23 −42 |
| L12.4 | 9 | +71 −62 |

- The whole range has 29 renames in `application`, as the Shape's visible check says.
- Every From → To row matches the paths at HEAD, including the four deleted `paths:` filters in L12.3 and the rename in L12.4.

**No behaviour moved.**
- For commits 1 to 3, I compared the `application/*.ts` files commit by commit with imports, service keys, white space and commas removed: 36 of 36 are the same.
- L12.4 changes the class name, key, span, file names, test locals and `RefreshLlmPriceProcess`, plus the formatter's wrapping. No test title below the class's `describe` and no assertion changes.
- No guard, check or statement of code is deleted.

**Instruction lines deleted from `application/CLAUDE.md`, and where each now lives:**
- "a queue of any module sits in its `infra/queues/`": the first Modules bullet, which now covers every module.
- The import direction of the older layout: "Inside a module, …".
- `adapters/` only in a role service: the same bullet, as `infra/adapters/`.
- Settings beside their reader: replaced by `infra/settings/`.
- "which a new module takes": gone from this file, as the bullet now describes every module; `architecture.md` still says it.

**Layout against the chat.** `git ls-files` of the three modules shows no folder the chat lacks and no suffix its folder does not take. `services/` is flat with no suffix. `infra/{adapters,data,settings}` and `use-cases/*.use-case.ts` match, and `__tests__/` and `__e2e__/` mirror their sources. The three modules have no `controllers/` or `queues/`, as decided.

**Old names.** Outside `docs/tickets` and `repos`, `git grep -nF` finds nothing for `services/facade`, `application/supporting/usage/data`, `application/supporting/usage/adapters`, `application/generic/user/data`, `LlmPriceRefresher`, `Refresher`, `refresher`, `llm-price-refresher`, "chat's layout" or "older cut". `.service` in `application/` appears once, in `CLAUDE.md:56`, about a script's `<topic>.service.ts`; three such files exist in `scripts/`.

**Added lines of `application/CLAUDE.md` at HEAD are true.**
- The imports of each folder of the four modules, listed by `git grep`, obey "Inside a module, …".
- `drizzle-orm` is imported only in `infra/data/`.
- Every root `index.ts` imports only its own module's files.
- All settings sit in `infra/settings/`.
- No service holds the role `Refresher`.

**Added lines of `docs/knowledge` are true.**
- Every path named exists.
- The row for a module's entry (services, use cases, controllers, settings, the assistant) matches the four `index.ts` files.
- `tooling.md`'s flow row is right to drop `__e2e__/services/`, as no such folder is left.
- The roadmap anchors I opened land on the text they name: `user-llm-usage-meter.ts` 34, 42, 68-76 and 83; `user-llm-usage-calculator.ts:26-30` (was 28-32); `llm-usage-global-budget.ts:11-14`; `llm-price-page.client.ts:26`; the price e2e file at 40; the meter's test at 209-254 (was 212-257).

**`application/CLAUDE.md` at each commit** (114, 110, 104 lines) against `git ls-tree`:
- L12.1 names the older layout for `user` and `usage` only, and both still have it there.
- L12.2 names it for `user` only, whose `data/` and `services/facade/` still exist.
- L12.3 names it nowhere, and no `application/*/*/data/` is left.
- So no commit orders a new file into a folder it removed.

**Messages.** I found no false sentence.
- Key counts are right: one in L12.1, eleven in L12.2, two in L12.3.
- "Three services" re-indented and shown as renames only at `-M40%`: confirmed.
- "`data/models.md`, `data/repositories.md` and `data/tables.md` no longer load on the settings": confirmed for `user-llm-usage-limit.ts` by `make review-rules` on its old and new paths.
- "`make doc-lint` with the four filters kept: refused": reproduced in my own copy, four `unmatched-filter` errors on `application/*/*/data/**`. On the tree at HEAD it exits 0.
- "The stack a defect prints names it so" and "a process that lacks the service prints the new key": the messages name no run for these, but both held in a probe in my copy. It printed `at RefreshLlmPriceUseCase.refresh (…)` and `Service not found: @app-template/application/generic/identity/services/IdentityAuthenticator`.
- "Every other use case is `<Verb><Object>UseCase`": true of the other five.
- Each message carries its edited-tests sentence, its `Decision:` paragraphs, `Seen:`, a reading order, and `Refs:` as the last paragraph before the trailer. The longest body line is 72.
- 92 unit files and 22 e2e files are confirmed at each commit by `git ls-tree`. The 602 and 166 case counts and `make check`'s exit 0 are taken from the messages, as this pass may not run them.

**The two choices left open.**
- The stale `queues/` wording in L12.2 is stated in its message, and the new text is true.
- `refreshes` in the tests beside `prices` in the script matches the Shape and misleads nobody.

**Not confirmed:** the claim that the tree hash equals the drawn diff's, as that diff lies outside the files I was given to read. The commit counts and rows agree with the Shape.

I deleted my own probe copy. The reviewed tree is clean.

Not judged: none

### rules

# L12, Rules pass (R)

Range `59eb2656cc..HEAD` in `a path outside the tree`: 51 files, four commits. One finding, on a form clause. No strict clause is broken.

## Finding

- `scripts/llm-price/refresh-llm-price.command.ts:32` (R1): `one-concept-one-form`, form. L12.4 rewrites this line to `const prices = yield* RefreshLlmPriceUseCase`.
  - Every other holder of a use case, in production and in tests, names it by the plural of its act:
    - `apps/queues/chat/chat-initialized.handler.ts:13` (`titles`)
    - `apps/queues/chat/reply-to-message.handler.ts:13` (`replies`)
    - `application/core/chat/controllers/user-chat-controller.ts:88-89` (`asks`, `retries`)
    - `application/generic/identity/services/identity-authenticator.ts:33` (`registrations`)
  - `prices` already names the `LlmPriceRepository` in the use case itself (`application/supporting/usage/use-cases/refresh-llm-price.use-case.ts`, `const prices = yield* LlmPriceRepository`). In the e2e test it names the repository one line below `refreshes`. That is the rule's "not a word already used for another concept".
  - Fix: `const refreshes = yield* RefreshLlmPriceUseCase`, then `refreshes.refresh()`.
  - The tests' `refreshes` is right as it stands.

## What the brief asked to read hardest

- **service-key-is-unique-by-its-path: none.** I compared all 29 string keys of `application/` with their files' folders: 29 match, no mismatch. A search for repeated keys across the tracked `.ts` files, `repos/` aside, prints none. The 15 keys of the three modules:
  - identity: `services/IdentityAuthenticator`
  - user: `infra/data/UserRepository`, `services/UserReader`, `use-cases/RegisterUserUseCase`
  - usage: `infra/adapters/LlmPricePageClient`, `infra/data/{LlmPriceRepository,LlmUsageRepository}`, `infra/settings/{LlmUsageGlobalBudget,UserLlmUsageLimit}`, `services/{LlmUsageGlobalBudgetLimiter,LlmUsagePeriodCalculator,UserLlmUsageCalculator,UserLlmUsageLimiter,UserLlmUsageMeter}`, `use-cases/RefreshLlmPriceUseCase`
- **name-carries-its-role: none.** `RefreshLlmPriceUseCase` is `<Verb><Object>UseCase`, and its one method is `refresh`. The file `refresh-llm-price.use-case.ts` is the `<verb>-<object>.use-case.ts` of `application/CLAUDE.md:12`. The files in `services/` take no suffix, as that folder's line says. No service holds `Refresher` any more, so its leaving the list is right.
- **verb-marks-the-kind-of-work: none.** `refresh` is a domain act under its own verb.
- **effect-function-form: none.** The one renamed span is `RefreshLlmPriceUseCase.refresh`, `<Holder>.<name>`. The other spans are unchanged.
- **files-sit-with-what-changes-with-them: none.** I checked each of the 17 changed test files against its mirrored source path, and every source exists. The other changed file under `__tests__/`, `testing/user-llm-usage-meter.test-fake.ts`, is support and mirrors nothing.
- **module-publishes-a-small-surface: none.** The three entries export by name the same names as before, but for the renamed class. Nothing imports a module's own entry from inside.
- **dependencies-point-one-way: none.** I read every import of the moved sources against `application/CLAUDE.md`. `infra/` takes `domain/` alone; `services/` take `domain/`, `infra/data/`, `infra/settings/` and each other; the use case takes `domain/`, `infra/data/` and `infra/adapters/`.
- **rule-loads-where-it-can-be-broken: none.** `make review-rules` on usage's price repository lists the three `data/` rule files and `tests/backend.md`. `application/*/*/infra/data/**` matches 6 files, the repositories of chat, usage and user. No tracked `data/`, `adapters/` or `queues/` folder is left at a module's root. The models still load through `domain/**`, and the tables through `kernel/data/**`. The two settings stop loading the three `data/` files, as the chat's `user-run-limit.ts` does; they hold no record, no crossing to storage and no table, so none of those rules can be broken there.
- **Changed lines of `application/CLAUDE.md`:** `line-sits-in-its-layer`, `one-home-per-requirement` and `line-earns-its-place`: none. They state facts, and the lines on the older layout go with that layout. `instruction-file-within-its-limit`: none, 104 lines of 120.
- **one-concept-one-form:** R1.

## The four messages

- **subject-line, scope-of-the-subject, round-id-opens-the-subject, gitmoji-and-type: none.** The subjects are 36, 33, 32 and 36 characters past the prefix and the round id. `:recycle:` refactor fits a class rename: the behaviour stays, and the message states the changed key and span.
- **commit-format, decision-paragraph, refs-paragraph: none.** No body line passes 72 characters. Each non-obvious choice has its `Decision:`. `Refs:` is the last paragraph before the trailer.
- **one-change-per-commit: none on form and wholeness.** Each commit carries its tests, docs and instruction lines, and a reading order. After each one, the older paths left in the tree belong only to modules not yet moved. The stale `queues/` words in L12.2 are the same word in the same or neighbouring sentences, and the message names them. **Green is inconclusive:** the messages say `make check` exited 0 on each tree, and I may not run it.
- **claim-only-what-was-seen: none.** What I could re-check holds: eleven keys changed in L12.2, `make doc-lint` exits 0 at HEAD, and the four unit cases of `refresh-llm-price.use-case.test.ts` pass. L12.4 says `make llm-prices` was not run.

## Every other rule listed by `make review-rules`

- `always/always.md`: `two-rules-pull-apart`, `library-facts-from-the-pinned-version`: none.
- `always/rules-for-rules.md`: `tier-sets-how-a-rule-is-read`: applied to R1. `difference-ends-in-rule-or-code`: none.
- `data/models.md`, `data/repositories.md`, `data/tables.md`: none; the bodies are unchanged and only `paths:` lost a filter.
- `deploy/deploy.md`: none.
- `effect/errors.md`, `effect/schemas.md`, `effect/modules.md`: none. `effect/functions.md`: `effect-generator-form`, `callback-is-a-lambda`: none. `effect/layers.md`: `layers-are-statics-of-their-service`, `provide-from-the-nearest-dependency`, `wrap-provides-the-same-tag`: none.
- `principles/arguments.md`, `business-rules.md`, `choices.md`, `comments.md`, `deliveries.md`, `failures.md`, `flows.md`, `functions.md`, `module-edges.md`, `module-flows.md`, `simplicity.md`, `steps.md`, `units.md`, `writes.md`: none; no body changes.
- `principles/imports.md`: `entry-import-measures-the-reload`: none, no process entry gains an import. `principles/modules.md`: `domain-lives-in-modules`, `port-speaks-the-domain`: none.
- `principles/records.md`: `command-runs-in-its-use-case`: none, the move brings the refresh into line with it; `IdentityAuthenticator.recognise` is decided and not raised. `one-repository-per-record`, `method-applies-its-own-rules`: none.
- `principles/services.md`: none from this range; the closed page client of `RefreshLlmPriceUseCase.layer` was there before and is on the roadmap. `principles/words.md`: `name-and-body-say-one-thing`: none.
- `rules-for-rules/layers-and-form.md`: `rule-is-one-trait`, `rule-reads-whole-alone`, `line-read-two-ways-has-an-example`: none. `rules-for-rules/set-and-loading.md`: `rules-agree-where-they-meet`: none.
- `tests/backend.md`, `cases.md`, `doubles.md`, `effect.md`, `levels.md`, `verdicts.md`: none; the cases and assertions are unchanged. `tests/source.md`: `red-test-questions-the-code-first`: none, a rename and moved paths are outside it; the other two: none.
- `typescript/typescript.md`: none.
- `workflow/agents.md`: inconclusive, the range shows no spawn. `workflow/pull-requests.md`: inconclusive, no PR is in the range. `workflow/toolkit.md`: `procedures-are-skills`, `tool-limits-on-the-agent`: none; `toolkit-replays-on-the-owners-word`: inconclusive, it binds once the change lands (four rule files and a `CLAUDE.md` changed).
- `.claude/CLAUDE.md` and `application/CLAUDE.md`, the two above the changed files that bear on them: none.
- `scripts/CLAUDE.md`: inconclusive. I did not open it; one script changed, by a name alone.

## The Shape's `Assumed:` lines

- `open`: **how it is cut** (a commit a module, then the rename). `one-change-per-commit` admits "one such commit or several"; it needs the owner's taste.
- `open`: **the stale `queues/` and the assistant's `adapters/` riding along in L12.2.** No line settles whether an older stale word of the same sentence goes with the move; taste. The pick reads well.
- `decided`, against the pick for the script: **the locals' names.** `one-concept-one-form`: "A thing keeps one noun wherever it is used". The tests' half is right, the script's half is R1.
- `decided`: **`.service` leaves**; `application/CLAUDE.md:12-13`, "(a file `<name>.ts`, no suffix, the folder naming the kind)".
- `decided`: **`services/facade/` and the inner folders go**; the same line, and `files-sit-with-what-changes-with-them`: the folders of a module's flows "are those the project's instructions name".
- `decided`: **the refresh goes to `use-cases/`**; `command-runs-in-its-use-case`, strict.
- `decided`: **the settings go to `infra/settings/`**; `application/CLAUDE.md:68`, "A per-stage setting sits in `infra/settings/`".
- `decided`: **`usage` gets no `CLAUDE.md`**; `one-home-per-requirement` and `line-earns-its-place`.

Not judged: scripts/CLAUDE.md was not opened; whether `make check` was green on each of the four commits (a run I may not make); the line anchors of docs/knowledge/roadmap.md beyond the four I opened or compared.

### hunt

Hunt pass over L12, `59eb2656cc..HEAD`, in a path outside the tree No findings: the move changed no behaviour I could find, and nothing that reads a path or a name as a string still points at an old one.

**Bodies: unchanged.**
- I compared each changed `.ts` file at both commits token by token (`git show` of both sides, with import paths, `@app-template/application/…` keys and the renamed class normalised), and read the whole `git diff -M40% -w` of the `.ts` files.
- What is left falls in the four allowed classes: import paths and import order, keys, the renamed class, and the formatter's commas and joined lines.
- The renamed class carries a few names with it: the span `RefreshLlmPriceUseCase.refresh`, the test helper `refreshLlmPriceUseCaseOver`, the script's `RefreshLlmPriceProcess`, and the tests' local `refreshes`.
- The three re-indented services (`llm-usage-global-budget-limiter.ts`, `llm-usage-period-calculator.ts`, `user-llm-usage-calculator.ts`) differ only by import paths and order, key, commas and indentation.
- No construct that absorbs an error was added, removed or edited.

**Paths and names read as strings: none stale.**
- `application/package.json:7-25`, the `tsconfig` references, `tsconfig.base.json:70` (`application/**/*.ts`), the Makefile and `.github/workflows` name module roots or wider folders only.
- `git grep -nP` for `services/facade`, `services/llm-usage-period/`, `Refresher` and a module's root `data/` or `adapters/`, outside `repos/`, `docs/tickets/` and `docs/research/`, finds no old path of the three modules.
- I checked every `application|scripts|kernel/….ts` or `.md` path named in the docs, rules and `CLAUDE.md` files. Two do not exist at HEAD, and neither existed at the base: the known roadmap anchor to the chat's `__tests__/adapters/`, and an example path, `place-order.use-case.ts`.
- The shifted `roadmap.md` line ranges (`user-llm-usage-calculator.ts:26-30`, `user-llm-usage-meter.test.ts:209-254`) land on the text they named before. So do the unshifted ones I opened (`user-llm-usage-meter.ts` 34, 42, 68-76 and 83, `llm-price-page.client.ts:26`, `llm-price.repository.e2e.ts:40`). `llm-usage-global-budget.ts:11-14` differs only by the key now on its last line.
- `.misc/readme/build.py:473` holds the same older words as the listed `:400`, and `roadmap.md:998-1003` already records it.

**Lint: nothing newly let through.**
- The one zone of `import/no-restricted-paths` has target `./apps/web` and from `./packages`, so no moved folder is in it.
- In my own copies of both commits, a probe in `apps/web/shared` importing `packages/db` is refused by `import/no-restricted-paths` at the base and at HEAD.
- `import/no-cycle` still sees the moved files: a setting made to import `UserLlmUsageLimiter` is refused at both commits.
- `bun lint application/supporting application/generic scripts` in the HEAD copy: no problems in 112 files.
- Import directions inside the three modules, read per folder, match the "Inside a module" lines of `application/CLAUDE.md`.

**Test collection: nothing lost.**
- The two projects' globs, applied to `git ls-tree` at both commits, give 92 unit and 22 e2e files each time, with no `.test` or `.e2e` file outside them.
- The three modules hold 26 test files and 84 `it…(` call sites at both commits, and the per-file counts match for each renamed pair.
- The only titles that differ are the two `describe('LlmPriceRefresher')`, now `describe('RefreshLlmPriceUseCase')`. No expected value or double changed.
- Three unit files run at HEAD pass: `refresh-llm-price.use-case.test.ts` 4 cases, `user-llm-usage-meter.test.ts` 8, `llm-usage-period-calculator.test.ts` 2.

**Keys and spans: none doubled.**
- A scan of `application`, `kernel`, `packages`, `apps`, `scripts` and `runtime` finds 51 keys and 103 span names at both commits, none twice. Every key spells its file's folder.
- No test, log, doc or script holds one of these keys as text; each stands only on its own class. One span name changes, in L12.4, as its message says.

**Layers: the same dependencies in the same order.**
- `layer` and `layerNoDeps` are identical under the token comparison, and the entries export the same names bar the renamed class.
- The callers `apps/api/api.layer.ts`, `apps/e2e/testing/stand.test-layer.ts`, the chat's services and use cases, and `scripts/llm-price/refresh-llm-price.command.ts` still take each name from the entry. Only the script changed, for the class name.

**Rules that load: two known differences.**
- I ran `.misc/lint/rule-filters.mjs --paths`, the script behind `make review-rules`, on every changed file of `application/`: old path under the base's filters against new path under HEAD's. This is wider than one repository, one model and one test each.
- The two settings now in `application/supporting/usage/infra/settings/` stop loading `data/models.md`, `data/repositories.md` and `data/tables.md`. The Shape and L12.2's message both name this.
- The moved repositories load the same rules; `user.repository.ts` loads 37 at both. No `application/*/*/data/` file remains, and `make doc-lint` exits 0.
- A form of break the removed filters let pass: a `data/` folder made again at a module's root loads none of the four files and no gate says so. This is the Shape's decided cost, not a finding.

**The two choices left open to me: no fault in either.**
- The `queues/` wording corrected in L12.2 is true of the tree: the chat's queues sit in `infra/queues/` and no module has a root `queues/`.
- `refreshes` in the tests beside `prices` in the script hides no error; both hold the same service and call `refresh()`.

**Not run, as the limits say:** `make check`, the e2e suite, `make llm-prices`, a deploy. That the 22 e2e files pass rests on the commits' own `make check` lines.

Not judged: none

### design

# Design pass (D): L12, usage, user and identity in the chat's layout

Range `59eb2656cc..HEAD` in `a path outside the tree`. All paths below are relative to that tree.

**Verdict:** the code is laid out as the chat is, and I found no defect in the wiring. I raise five small findings: four are lines of `docs/knowledge/architecture.md` or `application/CLAUDE.md` that do not hold for all four modules, one is a local name in the script.

## The range against the Shape

- **Nothing added, nothing left out.** `git diff -M40% 59eb2656cc..HEAD | git patch-id --stable` and `git patch-id --stable < modules-layout-shape-v2.diff` both print `fd35b0d7d9fe20bcc776c29fd04357b68e1687fc`.
- `make doc-lint`: exit 0. I ran no other gate.
- The `path:line` anchors of `roadmap.md` that the range rewrote into the three modules' files land on the code they name (meter 34, 42, 68-76, 83; calculator 26-30; budget 11-14; page client 26; meter test 209-254; price e2e 40). I read each.

## Walk of the trees beside the chat

| Reader's guess from the chat | usage | user | identity |
|---|---|---|---|
| `domain/<model>/`, `domain/index.ts` | holds | holds | holds |
| `infra/data/<name>.repository.ts` | holds | holds | no table |
| `infra/settings/<name>.ts` | holds, both settings | none | none |
| `infra/adapters/` | holds, but the file is `.client` where the chat's is `.llm` (D4) | none | none |
| `infra/queues/` | no queue | none | none |
| `services/<name>.ts`, flat, no suffix | holds | holds | holds |
| `use-cases/<verb>-<object>.use-case.ts` | holds | holds | the command of `POST /identity` is in `services/` (decided) |
| `controllers/` for an actor's reads | `UserLlmUsageCalculator` in `services/` serves the usage route (decided; the doc does not say so, D1) | none | same |
| `__tests__/`, `__e2e__/` mirror the source | holds | holds | holds |

No folder is present in one module and missing in another while holding files that belong in it.

- **Entries.** The three `index.ts` read as the chat's: named exports only, from `use-cases/`, `services/` and `infra/settings/`, no domain file and no queue. The `package.json` exports have one form; `/queues` and `/testing` appear only where the module has them. `LlmUsagePeriodCalculator` is the one usage service the entry does not export. The `services/facade/` folder used to show that and now only the entry does, as in the chat.

## RefreshLlmPriceUseCase beside the chat's use cases

It is a use case in the same sense.
- **Reads and order.** It reads the stored prices, then the page. The domain decides (`LlmPriceChanges.diff`). It mints, then writes both groups in the transaction it opens.
- **Transaction.** The transaction covers the writes alone, as in `AskMessageUseCase`, whose checks also come before it opens.
- **Shape.** Method = verb, span = `<Service>.<method>`, `layerNoDeps` and `layer` as statics.
- **Caller.** A script command calls it where the chat has a controller or a queue handler: one call, then the report.
- **One divergence.** Its `layer` closes the page client, where `TitleChatUseCase.layer` leaves `ChatAssistant` open. It predates the range and is on the roadmap (`docs/knowledge/roadmap.md:1066`).

## The three claims

1. **Units follow their neighbours.** Yes, apart from the divergences above, each with its reason.
2. **No existing unit has the new name's purpose.** `git grep -nE "LlmPriceChanges.diff|LlmPriceRepository" -- application apps scripts`: outside tests, `LlmPriceChanges.diff` is called only at `application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:44`; `LlmPriceRepository` is taken by that file and by `application/supporting/usage/services/user-llm-usage-meter.ts:31`, which reads prices to bill.
3. **Name.** `RefreshLlmPriceUseCase` follows the row "A use case is `<Verb><Object>UseCase`, its one method that verb" of `name-carries-its-role`. The singular object agrees with the command `refresh-llm-price`.

Wiring that compiles while wrong: the range adds none. Library construct built by hand: none added.

## The two choices left to me

- **The `queues/` wording in L12.2 is the same change; keep it there.** In `architecture.md:39` and `:58`, `:87` and `glossary.md:314` the two words share one phrase (`queues/` and `adapters/`), so correcting only `adapters/` would leave a half-true line. `glossary.md:491` is the same sentence as `:489`. Only `ai.md:5` is about the chat alone, and the commit body lists `ai.md`.
- **The tests' `refreshes`** reads as "the thing that refreshes", as `asks`, `replies`, `titles` and `registrations` do: right. **The script's `prices`** reads as the price repository: D3.

## Candidates, most valuable first

### D1 — Strong — `docs/knowledge/architecture.md:28`

The paragraph now speaks for every module, as the sentence that set three of them apart went. But no use case of usage or user takes a service of its own module, and identity has no use case. Their services are called by other modules (`RunLimiter`, `IdentityAuthenticator`, the chat's use cases) and by the api's handlers. A reader who follows it also looks in `controllers/` for the read behind the usage route, which is in `services/`.

```text
before: its `controllers/` a class per actor, for the reads and the plain acts; its
        `services/` the classes with I/O its use cases share, each named for its role
after:  its `controllers/` a class per actor of an aggregate, for the reads and the plain acts; its
        `services/` the classes with I/O its use cases, another module or a handler call, each
        named for its role
```

### D2 — Strong — `application/CLAUDE.md:66`

"usage appends each row alone" is not true of `LlmPrice`: the refresh creates and updates many rows in one transaction. The two other modules' lines name their use cases; usage's names none. `docs/knowledge/architecture.md:229` has the same gap in its column "The one way in for its writes", where chat and user name classes and usage says "the price refresh".

```text
before: usage appends each row alone.
after:  usage appends each `LlmUsage` alone, its `LlmPrice`s written by `RefreshLlmPriceUseCase`.
```
```text
before: the meter, through `LlmUsageRepository.insert`; the price refresh
after:  the meter, through `LlmUsageRepository.insert`; `RefreshLlmPriceUseCase`
```

### D3 — Strong — `scripts/llm-price/refresh-llm-price.command.ts:32`

L12.4 edited this line and left the local. Every other local that holds a use case is its verb's plural or noun. In the use case's own file and in its e2e test, `prices` is the `LlmPriceRepository`, so `prices.refresh()` reads as a call on the repository.

```ts
// before
const prices = yield* RefreshLlmPriceUseCase
return yield* prices.refresh()
// after
const refreshes = yield* RefreshLlmPriceUseCase
return yield* refreshes.refresh()
```

### D4 — Worth exploring — `application/CLAUDE.md:55`

The line lists what takes no role and names only "a package's or kernel part's `.client`". `LlmPricePageClient` is a module's `.client`, now beside the chat's `.llm` in the same named folder, and no line of the file covers it. It predates the range, but this file is now the one description of all four modules.

```text
before: a package's or kernel part's `.client`
after:  a `.client` (a package's, a kernel part's, or a module's in `infra/adapters/`)
```

### D5 — Strong — `docs/knowledge/architecture.md:107`

"what each folder may take in each module's cut" speaks of several cuts. The range left one, and `application/CLAUDE.md` now has one import line for all.

```text
before: what each folder may take in each module's cut:
after:  what each folder may take:
```

## Findings

- `docs/knowledge/architecture.md:28` — bug (doc) — a reader looks for a usage or user service's callers among that module's use cases → there are none, and the usage route's read is not in `controllers/` — shown: `git grep` of the services' imports — say who calls `services/`
- `application/CLAUDE.md:66` — bug (doc) — a reader asks what writes `llm_prices` → "appends each row alone", though the use case updates many rows in one transaction — shown: read of `refresh-llm-price.use-case.ts:43-63` — name `RefreshLlmPriceUseCase` here and at `docs/knowledge/architecture.md:229`
- `scripts/llm-price/refresh-llm-price.command.ts:32` — naming — `prices.refresh()` reads as the repository's method — shown: `git grep` of the locals — `refreshes`
- `application/CLAUDE.md:55` — bug (doc), before the range — a module's `.client` is named by no line — shown: `git ls-files` — add it to the "No role" list
- `docs/knowledge/architecture.md:107` — bug (doc) — "each module's cut" when one cut is left — shown: `git grep` — cut the phrase

Not judged: none of the 51 files was left out; the unit, e2e, type and lint runs named in the commit messages were not repeated.

