# L19, the rules made able to carry the code: the build review

One workflow over `256f23d0f9..65fbe60ae8` in the step's tree: Intent (`opus medium`), Rules over
the instruction files (`opus high`), Rules over the code and the tests (`opus medium`), Hunt
(`opus high`), a second reader (`opus high`). 23 findings, 19 confirmed, 4 refuted, none of a kind
never deferred. What each ended as is in the Notes of `## L19` in [lab.md](../../lab.md).

## Confirmed, put to the owner

- L19-R-1 [l19-rules-instructions] rule tier-sets-how-a-rule-is-read (strict) .claude/rules/data/repositories.md:53 — The new clause 'an empty list writing nothing' (:30) sits under 'form: … the list overload', but its break is a crash: Drizzle's values([]) throws, and refresh-llm-price.use-case.ts:49 inserts an empty list whenever the page adds no model. — shown — second reader: confirmed: Dropping the empty-list guard makes the price refresh die on an ordinary day, which is a bug and so strict by `tier-sets-how-a-rule-is-read`. The Tier leaves it under 'the list overload', a form clause, or names it nowhere. Today's code is right. Smallest change: add 'an empty list writing nothing' to the strict list of that Tier. It changes the Tier as drawn, so it is the owner's. — fix: Owner's word, as it changes a Tier: add 'an empty list writing nothing' to the strict clauses and keep 'the list overload' as form.

- L19-R-3 [l19-rules-instructions] rule rules-agree-where-they-meet (strict) .claude/rules/principles/records.md:64 — The file defines 'aggregate' two ways (:15 'two or more kinds of record', :63 'the kinds of record'). By the first, a record that stands alone belongs to no aggregate, so the new rule does not say whether it may be nested; usage's rows are such records (application/CLAUDE.md:67), so `price: LlmPrice` on a stored usage passes. — n/a — second reader: confirmed: The two definitions differ in one file. By the first, a record that stands alone (a user, a price, a usage) is in no aggregate, so the new rule does not cover nesting it, not even the user held as `userId` that the commit cites as evidence. No model breaks it today. Smallest change: keep one definition, and write the requirement as 'a record of the same aggregate may be the field itself; any other stored record is held by its id alone'. It changes the reach of a drawn strict rule. — fix: The owner's, as it touches what the drawn line requires: 'a record of the same aggregate may be the field itself; any other stored record is held by its id alone', with one sense of the word in the file.

- L19-R-5 [l19-rules-instructions] rule difference-ends-in-rule-or-code (strict) application/generic/identity/domain/user-secret/user-secret-bytes.ts:9 — UserSecretBytes.build returns the secret's plain bytes as a bare Uint8Array, against the new strict line 'a value built from it is wrapped again' (schemas.md:87). L19.23's message says the code did so throughout with no code change, and neither the Shape nor the message lists this place. — n/a — second reader: confirmed: One defect with L19-H2. The function returns the secret's plain bytes unwrapped, against the strict line, and neither the Shape nor the message lists it. Nothing leaks, as its one caller hashes the bytes at once. Smallest change: an Applicability detail for bytes handed straight to a hash, or the fold of `UserSecretBytes` into `hashSecret`. Each is the owner's: the first changes what the strict rule asks, and the lab already holds the fold as his to order (lab.md:2163, :2254). — fix: Either a detail in the rule's Applicability, on the owner's word ('the bytes a hash or a client reads at once are the plain text it needs'), or the unwrap moved into the digest's own expression.

- L19-R-6 [l19-rules-instructions] rule rules-agree-where-they-meet (form) .claude/rules/effect/functions.md:45 — A service's operation with no argument 'is no function', while names.md:94 puts 'a value that is no function' outside the verb rule, and the strict errors.md:96 places Effect.uninterruptible as the last argument of the flow's Effect.fn, which such a flow no longer has. No code meets the second case today. — n/a — second reader: confirmed: By the words, those operations fall outside the verb rule, and a no-argument flow with a follow-up cannot meet the strict line of errors.md as written. No code is wrong today. Smallest change: in names.md, 'a value that is no function, a service's operation aside'; in errors.md, 'the last argument of the flow's `Effect.fn`, or the last step of its pipe where the flow is an effect itself'. The second adds a permitted form to a strict line the owner has not seen. — fix: names.md: 'a value that is no function, but for a service's operation, …'; errors.md: 'the last argument of the flow's `Effect.fn`, or a step of its pipe where it is an effect'.

- L19-H2 [l19-hunt] rule secret-is-redacted (strict) application/generic/identity/domain/user-secret/user-secret-bytes.ts:9 — UserSecretBytes.build unwraps the user's secret and returns its bytes as a plain Uint8Array. The new rule lets Redacted.value stand only in the expression that needs the plain text (a hash) and asks that a value built from it be wrapped again; the hash is taken in another file, identity-authenticator.ts:43. The Shape says no code changes and does not list this place. No leak today, as the one caller hashes the bytes at once. — n/a — second reader: confirmed: One defect with L19-R-5, with the same end: an Applicability detail for bytes handed straight to a hash, or the fold of `UserSecretBytes` into `hashSecret`, each the owner's. It is no leak today, since the only caller hashes the bytes in the same expression. — fix: The owner's: either unwrap inside hashSecret, which folds the helper, or add to the rule's Applicability a function that hands the plain bytes straight to a hash.

- L19-H3 [l19-hunt] rule layers-are-statics-of-their-service (form) .claude/rules/effect/layers.md:38 — The edit was drawn to cover AppQueueUrls.layerTest(urls) (apps/queues/app.queues.ts:40) but keeps the condition 'where tests in more than one file use it'. One file uses it, apps/workers/__tests__/testing/workers.test-layer.ts:18, so by the text it is a double one test assembly builds for its own cases and should be a layer<Subject>Test constant. The rule sends its own cited example elsewhere, and gap audit-flows-18 is only half ended. — shown — second reader: confirmed: The words 'holds the plain value a test hands it' were drawn for this static (rules-plan-review R5 and D2), yet by the kept condition it belongs to one test assembly and would not be a `layerTest`. Form tier; the code works and need not move for it. Smallest change: put the more-than-one-file condition on the double that runs the work as it is alone. That changes a drawn line's reach. — fix: The owner's, as it changes a drawn line: put the more-than-one-file condition on the double that runs the work as it is, or drop it for a double that holds a plain value.

- L19-H5 [l19-hunt] test apps/queues/__tests__/chat/chat-initialized.handler.test.ts:38 — Not made by this range: no case sees a defect pass through the title handler. With Effect.catchCause(() => Effect.void) added to its tail the whole unit project stays green, so a title that dies would be dropped with no redelivery, against the strict clause of errors.md on a delivery handler's tail. The sibling handler has the case at reply-to-message.handler.test.ts:92. — shown — second reader: confirmed: No unit case guards the strict clause for the title handler. The code itself is right and the gap predates the range. Smallest change: add the sibling's case to the title handler's test, or list it as open work. It adds an assertion the step was not asked for. — fix: Add the case 'dies on a defect, logging nothing' to the title handler's test, as its sibling has.

## Confirmed, decided by the main session

- L19-I1 [l19-intent] intent .claude/rules/effect/functions.md:29 — The tightening dropped the second "on": "never on the variable that holds it" became "never the variable that holds it", which by its words says a type is not a variable instead of where the annotation goes. The Purpose at :65 still carries the meaning, so no requirement is lost. The L19.26 message quotes only the change of the opening words and does not name this one. — shown — second reader: confirmed: One defect with L19-R-7. The tightening lost the second 'on', so the words contrast a type with a variable instead of two places for an annotation. Smallest change: '  - A stated type is `Effect.fn.Return<A, E, R>` on the generator, never on the variable holding it.' It measures 100 characters, the length of the present line, so the file stays at its line count. — fix: Write "A stated type is `Effect.fn.Return<A, E, R>` on the generator, never on the variable holding it." (same 100 characters, one line). It restores the old requirement, so it needs no new word of the owner.

- L19-I2 [l19-intent] message claim-only-what-was-seen (strict) .claude/rules/principles/records.md:519 — L19.24's message (a75aeba339) says git grep for "by its id" and "by their id" finds two lines of skills and none on a record. It finds three, and the third is a rule on records: .claude/rules/principles/deliveries.md:22, "It names the records it reports by their ids and carries no copy of their data". The new rule is still first of its kind for a model's field. — shown — second reader: confirmed: The search finds three lines, and one is a rule about naming records by their ids in a sent message. The new rule is still the first about a model's field. Smallest change: state the corrected fact in the next commit's message or the PR's description. No file changes. — fix: Correct the fact in the next commit's message or the PR's description: three lines, one a rule on an event's payload. No rule text changes.

- L19-I4 [l19-intent] message claim-only-what-was-seen (strict) docs/knowledge/architecture.md:259 — L19.22's message (fb33012629) says the four modules hold the same folders today, identity with no infra/. Identity also has no use-cases/, and only chat has controllers/. The doc line itself is true. — shown — second reader: confirmed: Identity also has no `use-cases/`, and only the chat has `controllers/`. The doc line at architecture.md:259 is true. Smallest change: say in the next commit's message or the PR's description that each module holds those of the chat's folders it has files for. — fix: Correct to "each module holds those of the chat's folders it has files for" in the next commit's message or the PR's description.

- L19-R-2 [l19-rules-instructions] rule library-facts-from-the-pinned-version (strict) .claude/rules/effect/schemas.md:85 — Schema.Redacted(Schema.String) is given as the Redacted a decode gives, but at the pin it refuses a plain string; it wraps one only through Config.schema or a JSON codec. The schema for a raw value is Schema.RedactedFromValue, which runtime/templates/aurora-database.template.ts:26 uses. — shown — second reader: confirmed: The one schema the rule names works in a `Config` or a JSON codec only; over a plain value or a JSON text it refuses the secret, loudly, on the first run. Low weight, as nothing leaks. Smallest change, requirement kept: '(`Schema.Redacted(Schema.String)` in a `Config`, `Schema.RedactedFromValue(Schema.String)` over a plain value, `Redacted.make(…)`)'. — fix: Name both: `Schema.Redacted(Schema.String)` in a `Config`, `Schema.RedactedFromValue(Schema.String)` over a plain value. The requirement does not change.

- L19-R-4 [l19-rules-instructions] rule rules-agree-where-they-meet (strict) .claude/rules/data/repositories.md:31 — 'every read returns the model, decoded: a related record is a field the same query fills', and models.md:73 'a record of another table a read fills: Model.FieldOnly', load with other-aggregate-held-by-its-id and name no limit to the same aggregate, so they ask for the nested record the new rule forbids. — n/a — second reader: confirmed: Half stands. The line of repositories.md, read literally, asks for a customer on an order to be a filled field, which the new rule forbids. The models.md line contradicts nothing and needs no edit (that file is at 120 lines). Smallest change: 'a related record of its aggregate is a field the same query fills'. The new rule already bars the other case, so nothing further is required of the code. — fix: In repositories.md: 'a related record of its aggregate is a field …'; in models.md: 'a record of another table of its aggregate a read fills', if it fits the 120 lines.

- L19-R-7 [l19-rules-instructions] rule instruction-file-within-its-limit (form) .claude/rules/effect/functions.md:29 — The tightening of L19.26 changed the line: 'never on the variable that holds it' became 'never the variable that holds it', which says a type is never a variable and loses the place the annotation must not sit. — n/a — second reader: confirmed: One defect with L19-I1, ended by the same edit: '… on the generator, never on the variable holding it.', 100 characters on one line. — fix: Same length, 100 characters: 'A stated type is `Effect.fn.Return<A, E, R>` on the generator, never on the variable holding it.'

- L19-R-8 [l19-rules-instructions] rule line-read-two-ways-has-an-example (form) .claude/rules/effect/modules.md:36 — 'a setting read only while its toggle is on the one reader the project's instructions name' reads first as 'its toggle is on the one reader'. — n/a — second reader: confirmed: The sentence joins 'its toggle is on' to 'the one reader', so the shape and its answer run together. application/CLAUDE.md:72-73 (`ConfigToggle.build` 'reads one behind a toggle') lets a careful reader recover the meaning, so this is a minor wording defect. Smallest change: a colon, 'a setting read only while its toggle is on: the one reader the project's instructions name, else …'. The meaning is kept. — fix: 'a setting read only while its toggle is on: the one reader the project's instructions name, else …'

- L19-R-10 [l19-rules-instructions] rule line-read-two-ways-has-an-example (form) .claude/rules/tests/effect.md:94 — The parenthesis '(the rows of a storage read or an update are the item above)' has no limit, while the item above binds only a test over a real backend; in a unit test, a unit that returns the row its mocked repository answered fits neither item. — n/a — second reader: confirmed: Read literally, a unit returning the row its mocked repository answered is sent to an item that does not cover unit tests, so neither item holds it. Low weight, form tier. Smallest change, meaning kept: '(over a real backend, the rows of a storage read or an update are the item above)'. The file is at 119 of 120 lines. — fix: '(over a real backend, the rows of a storage read or an update are the item above)'.

- L19-C-2 [l19-rules-code] rule effect-module-for-the-shape (form) application/supporting/usage/__tests__/infra/adapters/llm-price-page.client.test.ts:33 — The shape L19.18 replaced by `Arr.join` is left behind here, at application/core/chat/__tests__/infra/adapters/chat-assistant.llm.test.ts:197, at packages/config/__tests__/writer/config-writer.test.ts:131, in production at packages/ui/ui-class-name.ts:3, and in scripts' test support (spawner.test-fake.ts:34-37, git.test-util.ts:7-8). Units already on `Arr.join`: application/core/chat/__tests__/testing/chat.test-util.ts:44, packages/config/__tests__/writer/config-writer.test.ts:70, packages/config/writer/config-writer.ts:97. — shown — second reader: confirmed: It stands for two places, which depart from at least two neighbours in their own module: chat-assistant.llm.test.ts:197 and config-writer.test.ts:131. The usage test, ui-class-name.ts and scripts' support have no such neighbours, so by the tier rule a form clause raises nothing there. Smallest change: `Arr.join([…], '\n')` in those two test files, a missed place of the form L19.18 applied; llm-price-page.client.test.ts:33 may go with them. — fix: Write `Arr.join(…, '\n')` in the three test files, or name the remaining places in the Later list.

- L19-C-3 [l19-rules-code] rule .claude/CLAUDE.md:90: A test file's parts, in order: imports, constants, fixture variants, doubles (none (CLAUDE.md line)) application/core/chat/__tests__/services/run-limiter.test.ts:29 — The constant `oneRun` stands after the double `BudgetsRefusingTest` (:25), in a file L19.20 was bringing to one form. Files of the module that hold the order: chat-context-reader.test.ts:14-19 and reply-to-message.use-case.test.ts:76-113. — n/a — second reader: confirmed: The order predates the range, but the step brought this very file to form and missed it. Trivial. Smallest change: move `const oneRun = Option.some(RunLimit.make(1))` above `BudgetsRefusingTest`; no assertion changes. — fix: Move `oneRun` above `BudgetsRefusingTest`.

- L19-H1 [l19-hunt] doc library-facts-from-the-pinned-version (strict) application/CLAUDE.md:81 — The new line says that past Effect.orDie Drizzle's error prints the statement's parameters (a user's text, a secret's hash). That is false at the pin, drizzle-orm 1.0.0-rc.6: params enter the error only when paramsInErrors is set (default false), and DbClient.create does not set it. Failing inserts of a message and a credential through Effect.orDie printed only 'Failed query: ... values ($1, ...)'. Values the Postgres driver quotes (a malformed uuid in the logs, a duplicate hash in inspect) leak equally under DbQuery.orDie, so an agent trusting the line to protect a parameter is misled. The evidence in commit a0bcf0641d describes an error holding params, which no query of this app builds. — shown — second reader: confirmed: application/CLAUDE.md:80-82 is right to ask for `packages/db`'s `orDie` but gives a false reason: at the pin, as this app builds its client, Drizzle's error prints the statement without its parameters. Message a0bcf0641d built an error holding params by hand, which no query here does. I did not rerun the Hunt's cases of values the database itself quotes. Smallest change: 'past `Effect.orDie`, the defect's text is Drizzle's, the statement alone, and leaves the database's reason to its cause', with the false fact corrected in the next commit's message. The instruction itself stays as it is. — fix: Keep the instruction and correct its reason: past Effect.orDie the defect is Drizzle's wrapper, whose text is the statement alone and leaves the database's reason to its cause. Correct the false claim in the next commit's message. The drawn text was approved by the owner, so the new wording is his to confirm.

- L19-H4 [l19-hunt] test apps/queues/__tests__/chat/reply-to-message.handler.test.ts:104 — Not made by this range: the case titled 'warns once, with the interrupt' never looks at the interrupt. Dropping the cause from Effect.logWarning('reply interrupted', cause) leaves the whole unit project green. — shown — second reader: confirmed: The case's title promises 'with the interrupt', and nothing checks it. It predates the range, which only renamed the layer there. Smallest change: drop ', with the interrupt' from the title. Asserting the cause instead would need the shared `recordLogs` to keep it, and would change what the test asserts. — fix: Assert the logged cause in that case, or drop 'with the interrupt' from its title.

## Refuted by the second reader

- L19-I3: '`UsagesPassingTest` and its three neighbours' matches the file by its own docs: the third neighbour is `limitsPassing`, the pair of stubs shared under one name. Counted as single layers there are two other stubs, but the message does not say 'layers', and no reader would act wrongly on it. No change is needed.

- L19-R-9: The created and updated times are the only pair of like values in the sentence, and the Purpose names 'a new record's two times', so no reader could apply the clause to anything else. The proposed words would also take the 94-character line past 100, and the file already stands at its 120 lines.

- L19-C-1: By the tier rule this is no finding against L19's range. It is an optional note for step L18, which brings code to the new sentence: `get: Effect.fn('IdentityHandler.get')(() => Identity)` type-checks and keeps the span.

- L19-C-4: The line does not place such a value after the doubles. Read as constants, `title` and `reply` stand where the line puts constants, and both sibling files agree on it. No change is needed.

## Not judged

- l19-intent not judged: the "seen red" claims of L19.20 and L19.21 and the e2e results (not rerun; e2e is the Hunt reviewer's); L19.26's count of five operations and one test layer (step L18's, taken from the brief); otherwise none.
- l19-rules-instructions not judged: whether any edited line changes what an agent does (no replay was run, on purpose); the code files of L19.17 to L19.21, but for the places the rules cite, as they belong to the other passes.
- l19-rules-code not judged: `data/tables.md` and `deploy/deploy.md` were not opened (no table or deployment code in the range); the three `__e2e__` files were read, not run, as the e2e run is the Hunt reviewer's.
- l19-hunt not judged: the wording, form and mutual agreement of the instruction edits beyond the two new rules, the four edits and the application/CLAUDE.md facts named above, and docs/knowledge/ (architecture.md, glossary.md, roadmap.md, testing.md), which this pass was not asked for.

## The reports

### l19-intent

Intent pass (I): L19, 256f23d0f9..65fbe60ae8

The step is built as drawn. No rule line, code change or doc line departs from the Shape. I have four findings, all small: one tightened sentence and three false facts in commit messages.

#### Built against drawn
- **L19.4 to L19.25:** the added and removed lines of each of the 22 commits equal those of `commits-v2/commit-L19.2.diff` to `commit-L19.23.diff`, in order (a `diff` of the `+`/`-` lines printed nothing for any pair).
- **L19.26:** it carries every line of `rule-lines-v2.diff` unchanged, plus the four won-back lines.
  - A word-by-word diff of `callback-is-a-lambda` against 256f23d0f9 shows only a dropped list dash. `effect-generator-form` gains only the drawn sentence. So "same words" is true of three of the four.
  - The fourth is I1.
- **The three answers:** (a), (a) and (a) are built. `secret-is-redacted` and `other-aggregate-held-by-its-id` match the Shape's text. `ConfigToggle.build` is named in application/CLAUDE.md, with the rule in modules.md asking for it.
- **Files outside the Shape's tables:** none but `effect/functions.md`, which the L19 Notes name. No skill, agent definition or other `CLAUDE.md` changed.
- **Counts:** 23 commits, 42 files, +423 -371. The per-commit counts I ran (L19.4 to L19.8, L19.10, L19.11, L19.14, L19.15) equal the Shape's, and so does its table of line counts. functions.md goes 119 to 120. `make doc-lint` exits 0. The Shape's visible check prints nothing.
- **Subjects:** 32 to 48 characters past the round id, in the project's form.

#### Gaps
I read each standing gap that a commit claims to end against its new line, and found none left open beyond the halves the Shape itself leaves out. Two notes:
- `audit-domain-11` ends as "its id, a branded UUID", which gives the UUID check without naming `SchemaId.build`. The second reader had refused naming it.
- `judge-1` drops "is called by the service that reads for it". Who reads a quota still lives in `principles/records.md` (one use case's main function "calls a service that reads and checks (a quota several commands share)").

#### Lines deleted, and where they live now
- application/CLAUDE.md on combining groups: `business-rule-is-pure` and `act-that-refuses-is-one-static`; the `<Model>Cutter` name stays.
- models.md "never from a service": covered by "come only from these variants' defaults" and the Purpose.
- simplicity.md on "the columns a write may set": gone on purpose, as no repository keeps such a list.
- `layerRunLimiterTest`: replaced by `layerChatTest`, the same doubles in all five cases.
- The Run move's two assertions: now one whole-Run comparison, which still checks `updatedAt` equals `epoch`.

#### Facts of the messages, checked
- **Run in my own copy, all true:** L19.13 (`ignore`, `ignoreCause`), L19.14 (the annotations kept and dropped), L19.7 (the parameters printed past `Effect.orDie` only), L19.18 (`hasProperty`, `Arr.join`), L19.23 (`Redacted` in text and JSON, the codec, `disallowJsonEncode`, `structuredClone`) and L19.26 (a key as a layer's effect, the span's name).
- **Read or searched:** the `path:line`s I looked up hold, at the commit that states them or as corrected by the next one. Both self-corrections are right: `generateMinted` is called in seven production files, and `AppQueueUrls` opens at app.queues.ts:35.
- The false ones are I2 to I4.

#### Findings
- **I1** `.claude/rules/effect/functions.md:29` — intent: four lines won back with no meaning changed — "never **on** the variable that holds it" became "never the variable that holds it" → read by its words, the sentence says a type is not a variable, not where the annotation goes. The Purpose at :65 ("the stated type sits on the generator") still saves the meaning, so no requirement is lost. The message quotes only the change of the opening words, not the dropped "on" nor "its" → "the". — shown: `git show 65fbe60ae8 -- .claude/rules/effect/functions.md` — fix: "A stated type is `Effect.fn.Return<A, E, R>` on the generator, never on the variable holding it.", also 100 characters and one line. It restores the old requirement, so it needs no new word of the owner.
- **I2** `.claude/rules/principles/records.md:519` — `claim-only-what-was-seen` — strict — L19.24's message (a75aeba339) says `git grep` for "by its id" and "by their id" finds "two lines of skills … and none on a record". It finds three; the third is a rule on records: `.claude/rules/principles/deliveries.md:22`, "It names the records it reports by their ids and carries no copy of their data". The new rule is still first of its kind for a model's field, as that line binds an event. — shown — fix: correct it in the next commit's message or the PR's description; no rule text changes.
- **I3** `application/core/chat/__tests__/testing/chat-limiter.test-fake.ts:12` — `claim-only-what-was-seen` — strict — L19.15's message (0ed2523f8d) names "`UsagesPassingTest` and its three neighbours" as shared stubs. The file has two more stubs, `UsagesRefusingTest` (:17) and `BudgetsPassingTest` (:22). Its other exports are a fixture error and an object grouping two of the stubs. — shown — fix: "its two neighbours", corrected in the same place.
- **I4** `docs/knowledge/architecture.md:259` — `claim-only-what-was-seen` — strict — L19.22's message (fb33012629) says "the four modules hold the same folders today, identity with no `infra/`". Identity also has no `use-cases/`, and only chat has `controllers/`. The doc line itself is true, since a folder exists only where it has files. — shown — fix: "each module holds those of the chat's folders it has files for", corrected in the same place.

#### Not run
I did not rerun the breaks "seen red" of L19.20 and L19.21, nor `make check` and the e2e run. In my copy the unit project over chat's domain and services and apps/queues passed: 23 files, 121 cases.

Not judged: the "seen red" claims of L19.20 and L19.21 and the e2e results (not rerun; e2e is the Hunt reviewer's); L19.26's count of five operations and one test layer (step L18's, taken from the brief); otherwise none.

### l19-rules-instructions

Rules pass over the instruction files of L19 (label R), 256f23d0f9..65fbe60ae8

All line references are to the tree at 65fbe60ae8.

**Built against drawn.** I compared the changed lines of commits L19.4 to L19.25 with the 22 files `commits-v2/commit-L19.2..23.diff`. All 22 are identical. L19.26 is `rule-lines-v2.diff` plus four tightened places. One of those four changed what the line says (R-7). The other three keep every word.

**Examples checked by a run.** I ran these in my own copy at the pins; the copy is removed.
- These type-check with no error in the probe file: `Layer.effect(B, A)`, an effect member with `Effect.withSpan`, `insert<O extends OrderInsert>(order: O): O`, and `new Placed({ ...order, note })`.
- The three claims of `json-schema-annotation-on-the-encoded-side` hold.
- `make doc-lint` in the tree: exit 0.

#### Findings

Strict:

- R-1 `.claude/rules/data/repositories.md:53` — `tier-sets-how-a-rule-is-read` — strict. The new clause "an empty list writing nothing" (:30) falls under "form: … the list overload". Its break costs a crash, not consistency: Drizzle's `values([])` throws "values() must be called with at least one value". `refresh-llm-price.use-case.ts:49` calls `prices.insert(creations)` with an empty list whenever the page adds no model, so a repository written without the guard dies there. — shown — Fix, on the owner's word since it changes a Tier: add "an empty list writing nothing" to the strict clauses and keep "the list overload" as form.
- R-2 `.claude/rules/effect/schemas.md:85` — `library-facts-from-the-pinned-version` — strict. `Schema.Redacted(Schema.String)` is given as the `Redacted` a decode gives. At the pin it accepts only a value that is already a `Redacted`: `Schema.decodeUnknownEffect` of a plain string fails with "Expected Redacted". It wraps a plain string only through `Config.schema` or a JSON codec. For a raw value the schema is `Schema.RedactedFromValue(Schema.String)`, which `runtime/templates/aurora-database.template.ts:26` uses. — shown — Fix: name both, for example "`Schema.Redacted(Schema.String)` in a `Config`, `Schema.RedactedFromValue(Schema.String)` over a plain value". The requirement does not change.
- R-3 `.claude/rules/principles/records.md:62-65` — `rules-agree-where-they-meet`, `line-read-two-ways-has-an-example` — strict. The file defines "aggregate" twice: "two or more kinds of record under one root" (:15) and "the kinds of record one invariant holds together" (:63). By the first, a record that stands alone belongs to no aggregate, so it is neither "of the same aggregate" nor "of another aggregate" and the new rule does not decide it. This project has such records: `application/CLAUDE.md:67` says "usage appends each row alone". A stored usage with a field `price: LlmPrice` passes on that reading, although the Purpose (a nested record goes stale) applies. — n/a — Fix, the owner's since it touches what the drawn line requires: "a record of the same aggregate may be the field itself; any other stored record is held by its id alone", and keep one sense of the word.
- R-4 `.claude/rules/data/repositories.md:31` and `.claude/rules/data/models.md:73` — `rules-agree-where-they-meet` — strict. Both load with the new rule on a repository, and both state the general case with no limit: "every read returns the model, decoded: a related record is a field the same query fills", and "a record of another table a read fills: `Model.FieldOnly(['select'])`". An agent whose read needs an order's customer is told by these to nest `customer: Customer`, the wrong side of the new rule's own example. — n/a — Fix: in `repositories.md` write "a related record of its aggregate is a field …". `models.md` is at 120 lines, but "a record of another table of its aggregate a read fills" may fit.
- R-5 `application/generic/identity/domain/user-secret/user-secret-bytes.ts:9` — `difference-ends-in-rule-or-code`, against `secret-is-redacted` ("a value built from it is wrapped again", `schemas.md:87`) — strict. `UserSecretBytes.build` returns the secret's plain bytes as a bare `Uint8Array`, a value built from the secret and not wrapped. L19.23's message says "The code did so throughout" and "No code changes", and neither the Shape nor the message lists this place. — n/a (read) — Fix, one of two: an Applicability detail, such as "the bytes a hash or a client reads at once are the plain text it needs" (the owner's word), or the unwrap moved into the digest's own expression.

Form, or wording that changes no requirement:

- R-6 `.claude/rules/effect/functions.md:45` — `rules-agree-where-they-meet`. A service's operation with no argument "is no function". Two rules that load beside it speak of functions alone:
  - `principles/names.md:94` puts "a value that is no function" outside `verb-marks-the-kind-of-work`, so such a member may lose its verb.
  - `effect/errors.md:96`, a strict rule, places `Effect.uninterruptible` as "the last argument of the flow's `Effect.fn`", which such a flow no longer has.

  No code meets the second case today. — n/a — Fix: in `names.md`, "a value that is no function, but for a service's operation, …"; in `errors.md`, "the last argument of the flow's `Effect.fn`, or a step of its pipe where it is an effect".
- R-7 `.claude/rules/effect/functions.md:29` — `instruction-file-within-its-limit`, `line-read-two-ways-has-an-example`. This is the one tightening of L19.26 that changed a line. "never on the variable that holds it" became "never the variable that holds it", so the sentence now says a type is never a variable; the place the annotation must not sit is lost. — n/a — Fix, same length (100 characters): "A stated type is `Effect.fn.Return<A, E, R>` on the generator, never on the variable holding it."
- R-8 `.claude/rules/effect/modules.md:36` — `line-read-two-ways-has-an-example`. "a setting read only while its toggle is on the one reader the project's instructions name" reads first as "its toggle is on the one reader". — n/a — Fix: "a setting read only while its toggle is on: the one reader the project's instructions name, else …".
- R-9 `.claude/rules/data/models.md:84` — `line-read-two-ways-has-an-example`. "A new record's id and its created and updated times come only from …; no rule compares the two": three things precede "the two", and only the Purpose tells which are meant. The clause is strict. — n/a — Fix: "no rule compares those two times".
- R-10 `.claude/rules/tests/effect.md:94` — `line-read-two-ways-has-an-example`. The parenthesis "(the rows of a storage read or an update are the item above)" has no limit, while the item above binds only "in a test over a real backend". In a unit test, a unit that returns the row its mocked repository answered fits neither item. — n/a — Fix: "(over a real backend, the rows of a storage read or an update are the item above)".

#### The rules held, each with its result

- `one-home-per-requirement`: none. The paraphrase of the combining group left `application/CLAUDE.md`, and `architecture.md` now points at `other-aggregate-held-by-its-id`. No fact added to `application/CLAUDE.md` is also stated in another `CLAUDE.md` (searched `httpApiStatus`, `visibilityTimeout`, `ConfigToggle`, `orDie`, `Redacted`).
- `line-sits-in-its-layer`: none. The new `CLAUDE.md` lines state facts; the reader of a toggle is asked for in the rule and named in the fact line.
- `rule-is-one-trait`: none. Both new rules hold one property, with their fields in order and every binding clause in Requirement or Applicability.
- `rule-reads-whole-alone`: none. No path, symbol or domain word of this project in a changed rule line.
- `line-read-two-ways-has-an-example`: R-3, R-7, R-8, R-9, R-10.
- `rules-agree-where-they-meet`: R-3, R-4, R-6. The other named meetings agree:
  - The quota item agrees with `command-runs-in-its-use-case` and `flow-commits-whole-or-writes-nothing`.
  - "In a transaction that writes its parent's record" agrees with `write-opens-no-transaction`.
  - The filter written again as a literal is taken by the last Applicability item of `storage-crossed-in-one-place`.
  - The narrowed `layerTest` agrees with `tests/doubles.md`.
  - The JSON column as a struct agrees with the three columns and `kernel/CLAUDE.md`.
- `rule-loads-where-it-can-be-broken`: none. Outside the six globs `git ls-files` finds only `vitest.config.ts` and two files of `.misc/lint/`, and there is no `.tsx` file.
- `instruction-file-within-its-limit`: R-7. L19.4, L19.8 and L19.10 cut no other requirement: "never from a service" of `models.md` survives as "come only from" and in the Purpose.
- `line-earns-its-place`: none.
- `tier-sets-how-a-rule-is-read`: R-1. Strict is right for both new rules, for a delivery's tail and for the value kept out of a trace.
- `difference-ends-in-rule-or-code`: R-5.
- `library-facts-from-the-pinned-version`: R-2. Checked at the pin and true: `Effect.ignore`, `ignoreCause` and `catchDefect`, `liftPredicate` of `Option` and `Result`, `disallowJsonEncode`, and the annotation facts.
- `claim-only-what-was-seen`: the sentence of L19.23's message named in R-5. No other finding on the messages I read.

**Facts of `application/CLAUDE.md` and `.claude/CLAUDE.md` opened in the code, all true.**
- The four statuses match the nine module errors.
- `visibilityTimeout` less one minute is the function's `timeout`.
- `ConfigToggle.build` has its three callers.
- `.port` and `.mapper` have 0 files; every other suffix has at least one.
- The contents of `.model` and `.util` are as stated.

**docs/knowledge:** none. The changed lines hold no requirement of their own, and `ChatContextCutter` indeed calls no factory.

**The Shape's `Assumed:` lines** were answered with group A, so I did not tag them again.

Not judged: whether any edited line changes what an agent does (no replay was run, on purpose); the code files of L19.17 to L19.21, but for the places the rules cite, as they belong to the other passes.

### l19-rules-code

Rules pass over the code and the tests (C), 256f23d0f9..65fbe60ae8

Four findings, all form or a `CLAUDE.md` line. No strict break.
What I ran:
- in the tree: `bun --bun vitest run --project unit` on chat's `domain/` tests, `run-limiter.test.ts`, `apps/queues/__tests__` and usage's use-case tests: 22 files, 121 passed;
- in the tree: `make doc-lint`: exit 0;
- in a copy of my own, since removed: the type gate twice and one unit file, for C-1.

I did not run the e2e; I read the three integration files.

#### Findings

- C-1 `apps/api/identity/identity.handler.ts:27` — `effect-generator-form` (`.claude/rules/effect/functions.md:80-81`: "A service handed on whole, nothing done to it, is its key itself") — form — `get` is still `Effect.fn('IdentityHandler.get')(function* () { return yield* Identity })`, in this tree and in L18's at 0cccf4fd81. It is the one place left in L18's tree that hands a service on whole through a generator.
  - The key alone does not fit there: `get: Identity` fails the type gate with TS2322, as `handleAll` takes a function.
  - Fix in code: `get: Effect.fn('IdentityHandler.get')(() => Identity)`. It meets the new sentence and keeps the span `effect-function-form` asks of a handler's operation. In my copy the type gate exits 0 over it and the handler's 6 unit cases pass.
  - Neither step edits this line, and only one neighbour (`StrangerApiClient`) met the choice. By `tier-sets-how-a-rule-is-read` it is therefore a place to bring along, not a break by the range. If the owner wants handlers left out of the sentence instead, that edit is his.
- C-2 `application/supporting/usage/__tests__/infra/adapters/llm-price-page.client.test.ts:33` — `effect-module-for-the-shape` (`.claude/rules/effect/modules.md:17`, a value by its type's Effect module) — form — the shape L19.18 replaced, `[…].join('\n')`, is left in other files.
  - Also at `application/core/chat/__tests__/infra/adapters/chat-assistant.llm.test.ts:197`, `packages/config/__tests__/writer/config-writer.test.ts:131` and, in production code, `packages/ui/ui-class-name.ts:3` (`names.filter(…).join(' ')`). Test support in `scripts` has it too: `spawner.test-fake.ts:34-37`, `git.test-util.ts:7-8`.
  - Units that already use `Arr.join`: `application/core/chat/__tests__/testing/chat.test-util.ts:44`, `packages/config/__tests__/writer/config-writer.test.ts:70`, `packages/config/writer/config-writer.ts:97`.
  - The commit's message claims only the three in `chat-assistant.llm.ts`, so it says nothing false.
  - Fix: `Arr.join(…, '\n')` in the three test files, or name the rest in `Later`.
- C-3 `application/core/chat/__tests__/services/run-limiter.test.ts:29` — `.claude/CLAUDE.md:90` ("A test file's parts, in order: imports, constants, fixture variants, doubles, …") — the constant `oneRun` stands after the double `BudgetsRefusingTest` (`:25`), in a file L19.20 was bringing to one form.
  - Files of the module that hold the order: `chat-context-reader.test.ts:14-19`, `reply-to-message.use-case.test.ts:76-113`.
  - Fix: move `oneRun` above `BudgetsRefusingTest`.
- C-4 `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:15` — `.claude/CLAUDE.md:90-91` ("doubles, any function that builds or runs the unit over them") — `title`, the effect that runs the handler, stands before the double `layerTitleChatUseCaseTest` (`:18`). `reply-to-message.handler.test.ts:17` and `:26` have the same order.
  - The line names a function and `title` is an effect value, so this is the weakest of the four. The order was there before the range, and the folder's two files agree with each other.
  - Fix: move `title` and `reply` below their doubles.

#### The code commits, each against its clause

- **L19.17**, `plumbing-sits-on-the-step-it-serves` ("never a wrapper call around the step"): met everywhere. `git grep -nE "DbQuery\.orDie\("` finds nothing. A search for `Effect.orDie`, `mapError`, `catchTag(s)`, `retry`, `timeout`, `withSpan`, `ignore` and `tapError` called around a step finds none either.
- **L19.18**, `effect-module-for-the-shape`: no `'<key>' in value` is left in our TypeScript. `Arr.join` is C-2.
- **L19.19**, `argument-shapes-derive-from-the-model` (`<Verb><Object>Where`) and `one-concept-one-form`: met. `ReplyMessageWhere` is gone from code, rules and `docs/knowledge/`. `retriedMessages` reads as `userMessages`, the queue beside it in `ask-message.use-case.ts:45`. `retries` now names only the use case (`user-chat-controller.ts:82`, `retry-message.use-case.test.ts:42`).
- **L19.20**, the static group's `describe`, `test-support-lives-with-its-users`, `layers-are-statics-of-their-service`: met.
  - Every static group's test opens `describe('<Group>.<fn>')`.
  - The private layer gives way to the shared `layerChatTest`, which builds the module's units by `layerNoDeps` and doubles only boundaries.
  - No assertion or case changed. C-3 and C-4 are about the order of parts only.
- **L19.21**, `effect-test-comparators`: met. Every model that a read or an update returns in the three files goes through `assertSchemaEquals`.
  - What stays on `deepStrictEqual`: inserts' answers, raw rows and picks of them, ids, counts, and the empty answer of `update([])` (`chat.repository.e2e.ts:325`).
  - `assertion-sees-what-it-claims` holds. The encoded form keeps `run`, `failure` and `updatedAt`, and an actual of another class fails to encode. The folded case of a Run's move still compares `updatedAt`, now inside the whole Run.
  - `FileRepository`'s tests (`kernel/data/__e2e__/file/file.repository.e2e.ts:80`, `:101`) compare a stored file less its signed URL by `deepStrictEqual`. That is a pick over object storage, so I raise nothing.

#### L19.26 against L18's tree at 0cccf4fd81

- The five operations meet the new item. Each is the effect itself with `Effect.withSpan('<Holder>.<name>')` last in its pipe:
  - `llm-price-page.client.ts:141`
  - `llm-price.repository.ts:108`
  - `llm-usage-global-budget-limiter.ts:34`
  - `refresh-llm-price.use-case.ts:56`
  - `worktree.service.ts:177`
- The stranger's client meets the key sentence: `Layer.effect(StrangerApiClient, ApiClient)`.
- The doubles of those operations are effects, as the reworded `Layer.mock` item allows.
- No other service states a member `() => Effect`, and no exported helper of no argument returns an effect. `holdCall`, `recordBilledOwners`, `buildAnthropicRefusal` and `generateStage` return no effect.
- The handlers' `function* ()` operations are functions their builder requires, not a service's operations.
- One place departs: C-1.

#### Each rule file

`make review-rules` over the 23 files lists 44 rule files. `data/tables.md` and `deploy/deploy.md` I did not open: the range's code holds no table and no deployment code. The other 42 I read whole.

- `always/always.md`, `always/rules-for-rules.md`: none
- `data/models.md`, `data/repositories.md`: none
- `data/tables.md`, `deploy/deploy.md`: inconclusive, not opened
- `effect/errors.md`, `effect/layers.md`, `effect/schemas.md`: none
- `effect/functions.md`: C-1
- `effect/modules.md`: C-2
- `principles/`: arguments, business-rules, choices, comments, deliveries, deployed-names, failures, flows, functions, imports, module-edges, module-flows, modules, names, records, services, simplicity, steps, units, words, writes: none
- `tests/`: cases, doubles, effect, levels, source, verdicts: none
- `tests/backend.md`: none by reading; its cases were not run here
- `typescript/typescript.md`: none
- `workflow/commits.md`, `workflow/commit-scope.md`: none on the five code commits' messages. That each commit is green alone rests on their own words.
- `workflow/agents.md`, `workflow/pull-requests.md`: inconclusive, as nothing in this code shows an agent's run or a PR
- `.claude/CLAUDE.md`: C-3, C-4
- `application/CLAUDE.md`, `application/core/chat/CLAUDE.md`, `apps/CLAUDE.md`: none

Not judged: `data/tables.md` and `deploy/deploy.md` were not opened (no table or deployment code in the range); the three `__e2e__` files were read, not run, as the e2e run is the Hunt reviewer's.

### l19-hunt

L19 build review, pass Hunt (H): 256f23d0f9..65fbe60ae8

The five code and test commits (L19.17 to L19.21) change no behaviour that I could find, and no assertion is lost in the rewritten tests. The one defect to fix is in the instruction text: application/CLAUDE.md now states a fact about Drizzle that is false at the pin.

#### Findings

- `application/CLAUDE.md:81-83` — bug, a false fact (`library-facts-from-the-pinned-version`, strict; `claim-only-what-was-seen` for the commit message). The line says that past `Effect.orDie` "Drizzle's error prints the statement's parameters (a user's text, a secret's hash)".
  - **What the library does:** drizzle-orm 1.0.0-rc.6 leaves them out by default. `repos/drizzle/drizzle-orm/src/runtime/core.ts` passes `paramsInErrors ? params : undefined`, `utils.ts` documents `paramsInErrors` as "@default false", and `packages/db/db.client.ts` (`PgDrizzle.make({ relations })`) does not set it.
  - **What a run shows:** I inserted a message and a credential that both fail, on Postgres, then piped each into `Effect.orDie`. The message, `Cause.pretty`, `inspect`, JSON and three loggers show only "Failed query: insert into ... values ($1, ...)", with no parameter.
  - **What does leak:** the driver's own text leaks the same way under both functions. A duplicate credential's hash appears in `inspect` of the error for both. A malformed uuid appears in `Cause.pretty` and the logs for both, so `DbQuery.orDie` is no protection there.
  - **The commit's evidence:** a0bcf0641d describes "one `EffectDrizzleQueryError` over a `SqlError`" printing `params:`. No query of this app builds an error holding params.
  - **Input and outcome:** an agent reads the line and trusts `DbQuery.orDie` to keep a parameter out of a log, and a value the driver quotes is still printed.
  - shown: probe on my own Postgres container.
  - **Fix:** keep the instruction and correct the reason, for example "past `Effect.orDie` the defect is Drizzle's wrapper, whose text is the statement alone and leaves the database's reason to its cause". Correct the claim in the next message, as the false one is committed. The owner approved the drawn text, so the new wording is his to confirm.

- `application/generic/identity/domain/user-secret/user-secret-bytes.ts:9` — `secret-is-redacted`, strict. `UserSecretBytes.build` unwraps the user's secret and returns its bytes as a plain `Uint8Array`. The rule lets `Redacted.value` stand only in the expression that needs the plain text (a hash) and asks that a value built from the secret be wrapped again. Here the unwrapping sits in a helper of another file, and the hash is taken at `identity-authenticator.ts:43`. The Shape says "No code changes" and lists `app.stack.ts:65`, the e2e URL and `AppEnv.awsClient`, but not this place. There is no leak today, as its one caller hashes the bytes at once. n/a (read). **Fix:** either unwrap inside `hashSecret`, which folds the helper (the lab already holds that fold for the owner), or add to the Applicability a function that hands the plain bytes straight to a hash. Both are the owner's.

- `.claude/rules/effect/layers.md:38-39` against `apps/queues/app.queues.ts:40` — `layers-are-statics-of-their-service`, form. The edit was drawn to cover `AppQueueUrls.layerTest(urls)` ("or holds the plain value a test hands it") but keeps the condition "where tests in more than one file use it". One file uses it, `apps/workers/__tests__/testing/workers.test-layer.ts:18`. By the text it is a double "one test assembly builds for its own cases", so a `layer<Subject>Test(…)` constant. The rule therefore still sends its own cited example elsewhere, and gap audit-flows-18 is only half ended. shown: `git grep AppQueueUrls.layerTest`. **Fix (the owner's, as it changes a drawn line):** put the file count on the first kind alone, or drop it for a double that holds a plain value.

- `apps/queues/__tests__/chat/reply-to-message.handler.test.ts:104` — weak test, not made by this range. The case is titled "warns once, with the interrupt" and never looks at the interrupt. Changing `Effect.logWarning('reply interrupted', cause)` to `Effect.logWarning('reply interrupted')` leaves all 598 unit cases green. shown. **Fix:** assert the logged cause, or drop "with the interrupt" from the title.

- `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:38` — missing case, not made by this range. The strict clause of `errors.md` says a delivery handler's tail settles no defect. With `Effect.catchCause(() => Effect.void)` added to this handler's tail, all 598 unit cases stay green, so a title that dies would be dropped with no redelivery. Its sibling has the case at `reply-to-message.handler.test.ts:92`. shown. **Fix:** add "dies on a defect, logging nothing" here.

#### What was checked

**L19.17, ten places.** `statement.pipe(DbQuery.orDie)` is the same call as `DbQuery.orDie(statement)`. Probe results:
- Insert, update, select and `findFirst` that fail give identical exits in both spellings: a die with `SqlError`, no typed failure.
- A transaction with a good insert and then a failing piped one rolls back (0 users left).
- Reads that find no row still answer `undefined` and `[]`. The guarded writes' "no row" path is untouched: `RunRepository.update` still ends in `Effect.fromOption(...).pipe(Effect.orDie)`.

**L19.18.** `Predicate.hasProperty` and `'id' in given` agree on `[]`, `[{ id }]`, `{ id }`, a class instance, a prototype getter, `{ id: undefined }`, `{}` and a function. They differ only on `null` and a string, where the old form throws and the new one answers false; no caller's type admits either. `Arr.join` equals the native join on zero, one and three items.

**L19.19.** `git grep` finds no `ReplyMessageWhere` outside docs/tickets, and no `retries` left for the queue. Neither is a wire or stored name.

**L19.20.** Every assertion of the six files is kept: only `describe` titles, the layer builder and helper names change. The mutants below are new, each run against the new and the old test file. The verdict was the same in every pair, so nothing was lost.

| Test | Red | Green |
|---|---|---|
| run-limiter | spend check off; count of `queued` alone; budget checked after the count; count ignored; limit off by one; refusal swallowed | another user's spend read (two use-case tests catch it); budget checked before spend (598 green, no stated requirement) |
| chat-factory | titled; context set; wrong `updatedAt` | none |
| run-factory | wrong message; retry keeps the id; wrong message on start; usage changed; nested cause cut; invalid `createdAt` on fail | failed Run's `userMessageId` changed (two use-case tests catch it); failed Run's `createdAt` taken from `updatedAt` (598 green) |
| chat-context-factory | last for head; summary emptied | none |
| chat-initialized handler | level; `LlmError` uncaught; missing id | defects swallowed (finding H5) |
| reply-to-message handler | defects swallowed; interrupt unlogged; every cause logged; level | interrupt's cause dropped (finding H4) |

**L19.21.** 39 breaks, each alone, over only that repository's integration file, against the new and the old test: 17 on chat, 10 on message, 12 on run. They cover a wrong column, a row of another chat or user, a reversed or ignored order, the oldest Run, a dropped guard and an answer not as stored.
- 38 are red, with the same failing cases as before.
- One is green now and was red before: `ChatRepository.update` answering a chat with an extra own key outside the schema. An encode drops such a key. A row read is built by its schema, so I do not raise it.
- A plain object in place of a `Chat` is still red, and so is a wrong time.

**e2e verdict.** Three `make test-e2e` runs in the tree, one at a time: exit 0, 152 of 152 passed each time.

**New rule text against the tree.**
- `other-aggregate-held-by-its-id`: no break. `Chat.run`, `UserMessage.run`, `AssistantMessage.run` and `AskedMessage.run` are all of the Chat aggregate; `LlmUsage` holds ids alone.
- The quota: no break. `RunLimitPolicy` and `LlmUsageTotalsPolicy` are called by the limiters, and no act takes a total or a limit.
- A row no model declares, written in its parent's transaction: no break. `insertCredential` runs only inside `RegisterUserUseCase`'s `transaction.run`.
- The JSON column: no break. `ChatContext`, `RunFailure` and `RunUsage` are each a `Schema.Struct`, and they are the only three `jsonb` columns.
- `layerTest`: finding H3. `secret-is-redacted`: finding H2.
- The status list (`404`, `409`, `429`, `401`) and the `visibilityTimeout` line are true of the code.

**Limits kept.** My Postgres container and my copy of the tree are removed; the mutation scripts, probe outputs and e2e logs remain in /private/tmp/claude-501/s/964436684703/scratchpad/l19-review/hunt. The tree is clean at 65fbe60ae8.

Not judged: the wording, form and mutual agreement of the instruction edits beyond the two new rules, the four edits and the application/CLAUDE.md facts named above, and docs/knowledge/ (architecture.md, glossary.md, roadmap.md, testing.md), which this pass was not asked for.
