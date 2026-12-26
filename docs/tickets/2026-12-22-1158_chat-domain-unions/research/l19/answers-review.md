# L19, the five answers of part 473 as built: the review

One read-only workflow over `ec3dfdab9b..28d756fd6a` on `refactor/chat-domain-unions-L19.29`: Intent with
Rules and a Hunt over the fold (`opus high` each), then a second reader (`opus high`). Three agents,
469,824 tokens. Its answer: 9 findings from 2 of 2 reviewers; second reader: 9 confirmed (3 for the owner), 0 refuted, 0 unsettled; of a kind never deferred: 0.

## For the owner

- R-4 [intent-rules] rule difference-ends-in-rule-or-code (strict) .claude/rules/effect/layers.md:39 — Commit 47d9b6ba75 says 'No code changes' without naming that ten places hand our own setting services (UserRunLimit, UserLlmUsageLimit, LlmUsageGlobalBudget) a plain value by an inline Layer.succeed, with no layerTest on the class. By the text each is a double that holds the plain value a test hands it. The clause is form and these neighbours agree with each other, so the code is no finding, but the difference is neither ended nor listed. — shown — second reader: confirmed: The difference is real and listed nowhere, but this range did not create it. Each of the three settings is handed a value in more than one test file, so the text before 47d9b6ba75 already asked for a layerTest, and that commit's 'No code changes' is true of its own edit. The code is no finding, as the neighbours agree. The smallest end is the owner's: a detail saying that a setting given its value where it is provided (`Layer.succeed(ShopLimit, limit)`) needs no static, written in the same edit as R-1, or a Later line naming the ten places. — fix: The owner's choice: (a, recommended) add to the rule 'a setting given its value where it is provided (`Layer.succeed(ShopLimit, limit)`) needs none'; (b) list the ten places in Later.

- H-1 [hunt] rule secret-is-redacted (strict) kernel/config/app-env.ts:69 — Older than the range. AppEnv.awsClient unwraps the AWS secret key in a Config.map and answers it plain in a struct, while the client's option that needs it is built elsewhere (packages/aws/queue/message-queue.ts:104, bound to `settings`). A log or JSON.stringify of that config prints the key. Nothing prints it today, and on a tree's stage the value is floci's dummy. — shown — second reader: confirmed: The struct carries the AWS secret key in plain text out of the kernel, so the Shape's statement that this place conforms does not hold by the rule's text. Nothing prints it today, and on a tree's stage the value is floci's dummy, so it is no live leak. Smallest change: awsClient keeps the Redacted, layerClientFromConfig takes secretAccessKey as a Redacted, and Redacted.value stands inside the SQSService.layer({...}) call. Built in my copy: make typecheck exit 0, and 122 unit tests of packages/aws, kernel/config, the config writer and apps pass. It is the owner's, since it changes a signature and corrects what question 1 told him; the other end is an exception in the rule for a client's settings. — fix: Keep the Redacted in awsClient, let MessageQueue.layerClientFromConfig take secretAccessKey as a Redacted, and put Redacted.value inside the SQSService.layer({...}) call; change the doc at app-env.ts:62-63 with it.

- H-2 [hunt] rule secret-is-redacted (strict) packages/config/writer/config-writer.ts:49 — Older than the range. The unwrapped secret is bound to the const `text` (:42) and toDotEnvLine returns the line built from it as a plain string, held again in `lines` (:92) and `text` (:97); ensureWritable (:125) builds the same plain lines only to drop them. The rule says never into a constant kept for later, and a value built from it is wrapped again. No leak found: a refusal names the key alone and the span carries no argument. — n/a — second reader: confirmed: The rule reads two ways here: it allows an unwrap for a file of secrets, yet the text of such a file is built through plain constants and a plain Result, which its last clause forbids. No leak was found: the plain text stays inside the one module and goes only to the file, written at mode 0600. The end is the owner's: a detail in the rule's Applicability, that the module that writes a file of secrets may build its text plain (the smaller change), or toDotEnvLine answering a Redacted line unwrapped in the writeFileString call. — fix: The owner's pick: (a, recommended) a detail in the rule's Applicability that the text of a file of secrets may be built plain inside the module that writes it, since the rule already names such a file as a place that needs the plain text; (b) toDotEnvLine answers a Redacted line, unwrapped in the writeFileString call.

## Confirmed

- R-1 [intent-rules] rule line-read-two-ways-has-an-example (strict) .claude/rules/effect/layers.md:38 — One case falls under two items of the same rule: lines 38-40 make a double that holds the plain value a test hands it a `static layerTest` however many files use it, while lines 52-55 still send 'a double one test file or one test assembly builds for its own cases' to a `<Subject>Test` constant. AppQueueUrls.layerTest(queueUrls), provided by one assembly (apps/workers/__tests__/testing/workers.test-layer.ts:18), meets both, so the case the edit was made for is still open. — shown — second reader: confirmed: A double that holds a plain value and serves one test assembly now meets both items, which ask for different names and places (a static of the class, or a test constant). The owner's answer 5 already picks the static, so the smallest change carries it into line 53: 'a double one test file or one test assembly builds for its own cases, unless it holds a plain value the test hands it'. Write it together with R-4's end, since this wording makes the inline settings of R-4 a clearer break. — fix: At :53 write 'a double one test file or one test assembly builds for its own cases, unless it holds a plain value the test hands it'. Needs the owner's word.

- R-2 [intent-rules] rule rule-is-one-trait; line-read-two-ways-has-an-example (strict) .claude/rules/principles/names.md:94 — A service's operation that is an effect is taken off the excluded list but never put into the rule: the Subject is still 'a function's or method's name' (:65) and the Applicability opens 'functions and methods' (:92), while effect-function-form says such an operation 'is no function'. Inside the comma list, 'a service's operation aside' also reads at first as a third excluded thing. — n/a — second reader: confirmed: The intent can be guessed, since an exception to an exclusion has no other use, so the harm is low and the rule is form. Read literally, though, the operation is neither inside nor outside the rule, and in the comma list 'a service's operation aside' can be taken for a third excluded item. Smallest change, meaning kept: open the Applicability 'functions and methods, a service's operation that is an effect itself among them', and restore 'a value that is no function and a library's dependency-injection construction'. The owner was shown the present words, so the new ones are shown to him in the report. — fix: Open the Applicability 'functions and methods, a service's operation that is an effect itself among them (`refresh`)' and restore 'a value that is no function and a library's dependency-injection construction'. Needs the owner's word, as he was shown the present words.

- R-3 [intent-rules] intent .claude/rules/principles/records.md:62 — The recommended option (a) says the new rule's Subject 'drops its own definition' of an aggregate. The build kept that definition and reworded it, while the message says it takes option (a) and the lab's note names only L19.33 as departing from what was shown. The text itself is sound: rule-reads-whole-alone allows the few-word sense, and :15-17 and :62-63 now agree. — shown — second reader: confirmed: The build kept and reworded a definition that the recorded option (a) drops, and no text says that it departs. The rule itself is sound: rule-reads-whole-alone allows 'its sense in a few words', and records.md:15-17 and :62-63 now agree. Smallest change: keep the text, name the departure to the owner beside L19.33's, and state it in the next commit's message. — fix: Keep the text; name the departure to the owner beside L19.33's and state it in the next commit's message.

- R-5 [intent-rules] doc docs/knowledge/glossary.md:395 — The Aggregate entry gives 'a user' as an example. By records.md an aggregate is two or more kinds of record, and a user with its credential is one kind. — n/a — second reader: confirmed: By the rule's one sense a user is no aggregate, so the glossary's second example is false. Smallest change: 'a chat with its messages and Runs.' Make it together with R-6, whose table still lists User as an aggregate. A doc line for people; no rule changes. — fix: Drop ', a user': 'a chat with its messages and Runs.'

- R-6 [intent-rules] doc docs/knowledge/architecture.md:220 — 'refers to another aggregate by its id' cites the rule but gives its old, narrower text, now 'any other stored record'. The table at :227 lists User and each LlmUsage and LlmPrice under 'Aggregate, root first', and :237 calls every model of that table an aggregate; by the rule's sense only chat's are. — n/a — second reader: confirmed: The doc uses DDD's wider sense, where a record that stands alone is an aggregate too. In that sense line 220 is not false, but it cites a rule whose word now has the narrower sense, so by that rule only chat's row of the table is an aggregate. Smallest change, the doc alone: :220 'and holds any other stored record by its id'; the :227 header 'Records, an aggregate's root first'; :237 'chat's models in the table above, each command's writes in its use case'. — fix: :220 'and holds any other stored record by its id'; :227 header 'Records, an aggregate's root first'; :237 'chat's models in the table above, each command's writes in its use case'.

- R-7 [intent-rules] rule rules-agree-where-they-meet (strict) application/CLAUDE.md:66 — The line opens 'Aggregates:' and then lists usage's rows and user's User, which are in no aggregate by records.md:15 and :63, so the word has two senses across the instructions. The line predates the range, whose purpose was to leave the word one sense. Low harm: either reading holds a user by its id. — n/a — second reader: confirmed: The heading word 'Aggregates:' stands over usage's rows and user's User, which are in no aggregate by the rule's sense. The body is right: it says that each usage row stands alone and that the credential is of the same kind of record, so an agent would decide the same and the harm is low. The citation should be line-read-two-ways-has-an-example. Smallest change is the opening alone: 'The one aggregate is chat's `Chat` with `Message` and `Run`, each command's writes in its use case and a plain act in its controller; usage appends each row alone.', the User sentence left as it is. — fix: 'The one aggregate is chat's `Chat` with `Message` and `Run`, each command's writes in its use case and a plain act in its controller; usage appends each row alone; user's `User`, its credential a row of the same kind of record, is written by `RegisterUserUseCase`.'

## Not judged

- hunt not judged: the four rule-file commits (3653307aba, f9ffac2324, 47d9b6ba75, 28d756fd6a: repositories.md, records.md, layers.md, names.md, errors.md), as this pass is the hunt over a0a8c6ad4b alone; no e2e case was run, as the limits forbid it.

## The report: intent-rules

# Intent and Rules over ec3dfdab9b..28d756fd6a (label R)

**Verdict.** The five answers are built in the files their `[D:ai]` blocks name, and `git diff --stat` shows nothing else changed. No strict line became false, and no code breaks a strict line as it now reads.

There are seven findings:
- Two say an edited line does not yet settle the case it was written for: layers.md (R-1) and names.md (R-2).
- One is a departure from the recommended option that nobody reported: records.md (R-3).
- One is a commit message that leaves out a difference with the code (R-4).
- Three are lines outside the edited rules that still use the old sense of "aggregate" (R-5 to R-7).

R-1, R-2 and R-4 touch text the owner was shown, so their fixes need his word.

## Findings

- R-1 `.claude/rules/effect/layers.md:38` — line-read-two-ways-has-an-example — strict. After the edit, one case falls under two items of the same rule.
  - Lines 38-40 make a double "that holds the plain value a test hands it" a `static layerTest`, however many files use it. Lines 52-55 still send "a double one test file or one test assembly builds for its own cases" to a `<Subject>Test` or `layer<Subject>Test(…)` constant.
  - `AppQueueUrls.layerTest(queueUrls)`, provided by one assembly (`apps/workers/__tests__/testing/workers.test-layer.ts:18`), meets both. The second item is the one L19-H3 cited to send it elsewhere, so the case the edit was made for is still open.
  - Fix: at `:53`, "a double one test file or one test assembly builds for its own cases, unless it holds a plain value the test hands it".
- R-2 `.claude/rules/principles/names.md:94` — rule-is-one-trait and line-read-two-ways-has-an-example — strict. The operation is taken off the excluded list but never put into the rule.
  - The Subject is still "a function's or method's name" (`:65`) and the Applicability opens "functions and methods" (`:92`). `effect-function-form` says such an operation "is no function" (functions.md:45).
  - Inside a comma list, "a value that is no function, a service's operation aside, and a library's … construction" also reads at first as three excluded things.
  - No name breaks it today: `select`, `read`, `ensureBelowBudget`, `refresh` and `list` are all verbs.
  - Fix: "functions and methods, a service's operation that is an effect itself among them (`refresh`)", and restore "a value that is no function and a library's …".
- R-3 `.claude/rules/principles/records.md:62` — intent: `[D:ai]` "One sense of aggregate", option (a), "the new rule's Subject drops its own definition". The build kept the definition and reworded it.
  - The message says it "takes option (a)", and the lab's note names only L19.33 as departing from what was shown.
  - The text itself is sound. `rule-reads-whole-alone` lets a term defined in another rule carry its sense in a few words, and `:15-17` and `:62-63` now say the same thing.
  - Fix: keep the text. Tell the owner about it beside the L19.33 departure, and state it in the next message.
- R-4 `.claude/rules/effect/layers.md:39` — difference-ends-in-rule-or-code — strict. Commit 47d9b6ba75 says "No code changes" without saying that the code mostly does otherwise.
  - Ten places hand one of our own setting services a plain value by an inline `Layer.succeed`. None of the three classes has a `layerTest`:
    - `UserRunLimit`: `application/core/chat/__tests__/testing/chat.test-layer.ts:114`, `application/core/chat/__e2e__/use-cases/ask-message.use-case.e2e.ts:22`, `apps/e2e/testing/stand.test-layer.ts:83`
    - `UserLlmUsageLimit`: `application/supporting/usage/__tests__/services/user-llm-usage-calculator.test.ts:39`, `application/supporting/usage/__tests__/services/user-llm-usage-limiter.test.ts:27`, `ask-message.use-case.e2e.ts:20`, `stand.test-layer.ts:81`
    - `LlmUsageGlobalBudget`: `application/supporting/usage/__tests__/services/llm-usage-global-budget-limiter.test.ts:24`, `ask-message.use-case.e2e.ts:21`, `stand.test-layer.ts:82`
  - Each class is used by three or more files, so the old words already covered them. The new words also cover any single-file use.
  - The clause is form and these neighbours agree with each other, so this is no finding against the code. It is a difference that has to end in the rule or be listed as open work.
  - Fix, the owner's choice: (a) recommended, add "a setting given its value where it is provided (`Layer.succeed(ShopLimit, limit)`) needs none"; or (b) list the ten places in `Later`.
- R-5 `docs/knowledge/glossary.md:395` — doc. "a chat with its messages and Runs, a user" gives a lone record as an aggregate. `one-repository-per-record` counts a user's credential as part of the user's own kind of record, so a user is one kind, not two.
  - Fix: drop ", a user".
- R-6 `docs/knowledge/architecture.md:220` — doc. "refers to another aggregate by its id" cites the rule but gives its old, narrower text. The table at `:227` lists `User` and "each `LlmUsage`, each `LlmPrice`" under "Aggregate, root first", and `:237` calls every model of that table an aggregate.
  - Fix: `:220` "and holds any other stored record by its id"; `:227` header "Records, an aggregate's root first"; `:237` "chat's models in the table above".
- R-7 `application/CLAUDE.md:66` — rules-agree-where-they-meet ("a word keeps one sense across the set") — strict. The line opens "Aggregates:" and then lists usage's rows and user's `User`, which are in none by records.md:15 and :63. The line predates the range, but the range set out to leave the word one sense. The harm is low: either reading holds a user by its id.
  - Fix: "The one aggregate is chat's `Chat` with `Message` and `Run`, …; usage appends each row alone; user's `User`, …".

## Intent, commit by commit

| Commit | Built as recommended | What I checked |
|---|---|---|
| 3653307aba | yes | A run of `db.insert(t).values([])` at the pin throws "values() must be called with at least one value", from insert.ts:158. `refresh-llm-price.use-case.ts:52` inserts `creations`, which is empty when nothing is added. All six list inserts guard it. |
| f9ffac2324 | except R-3 | The four nested fields are at the lines cited, each a Run inside chat's aggregate. No stored model nests a user, price or usage. |
| a0a8c6ad4b | yes | The helper had no test at the base. `git grep UserSecretBytes` outside docs/tickets finds nothing. `shasum -a 256` gives the test's literal. The UTF-16 and base64url mutants each fail 2 of 6 cases. Effect's `digestHex` example makes the encoder in the call (Digest.ts:124). |
| 47d9b6ba75 | yes, see R-1 and R-4 | One file uses `AppQueueUrls.layerTest`; three use `DbTransaction.layerTest`. |
| 28d756fd6a | yes, see R-2 | My own run gave: span alone, write only; `uninterruptible` then span, both; span then `uninterruptible`, both. `Effect.fn` applies its arguments, then its span (effect.ts:1493-1511). The three uses in code are arguments of an `Effect.fn`. |

- **Messages:** each rule message names the line it replaces, and all five name part 473. Subjects are 27 to 39 characters and no body line passes 72.
- **Deleted statement:** the helper's doc comment is gone. What it said is held by `TextEncoder` and the two test cases.

## Rules, each with its findings

- **one-home-per-requirement:** none. The second definition in records.md is the few-word sense `rule-reads-whole-alone` allows.
- **line-sits-in-its-layer:** none.
- **rule-is-one-trait:** R-2.
- **rule-reads-whole-alone:** none. In repositories.md:31, "of its aggregate" is not defined there. Whether a lone record counts as no aggregate or as an aggregate of one, a customer on an order is excluded, so the line binds the same.
- **line-read-two-ways-has-an-example:** R-1, R-2.
- **rules-agree-where-they-meet:** R-7. The pairs I read that agree:
  - "any other stored record" with `Model.FieldOnly(['select'])` (models.md:73), with a read's filled relation, and with a value put together for a reader. A usage's `costNanousd` is a copied value and stands for no record.
  - errors.md's "before its span" with `effect-function-form`, which gives the span the last step, and with the `Effect.interruptible` and `Effect.onError` clauses. The line reads one way.
  - names.md with a role's own verbs.
  - layers.md with `effect-double-is-a-layer` and `double-is-the-plainest-for-its-job`.
- **tier-sets-how-a-rule-is-read:** none. The break is a crash on an ordinary day, so strict is right; the Tier names the clause once and keeps the overload as form.
- **instruction-file-within-its-limit:** none. The files have 117, 104, 115, 111 and 87 lines, and `make doc-lint` printed no error.
- **rule-loads-where-it-can-be-broken, line-earns-its-place:** none.
- **difference-ends-in-rule-or-code:** R-4.
- **claim-only-what-was-seen:** none beyond the incomplete statements in R-3 and R-4.
- **library-facts-from-the-pinned-version, commit-format and its parts, one-change-per-commit:** none.
- **secret-is-redacted, on the fold:** none. The unwrap stands in the hash's own expression.

## Code against the new text

- **Model nesting a record outside its aggregate:** none.
- **List write without a guard:** none. The updates loop over the list, so an empty one writes nothing.
- **Flow that is an effect with a write and a follow-up:** none. `RefreshLlmPriceUseCase.refresh` commits and has no follow-up.
- **`layerTest` of neither kind:** none. `DbTransaction.layerTestAround` is the second one, named by its variant.

I did not run `make check` or any e2e case; the main session's result stands as reported. My probes ran in a copy of my own, since removed.

Not judged: none

## The report: hunt

# Hunt over the fold (H), a0a8c6ad4b in ec3dfdab9b..28d756fd6a

The fold is correct: the same bytes are hashed, and the plain text reaches nothing it did not reach before. There are no bugs in the range. Two places older than the range do not meet the rule the fold was made for. Neither shows a leak today.

The tree's HEAD is now ab171fb244, one commit past the range. That commit changes only lab.md and request.md. I read code at 28d756fd6a and in my own copy of it, /private/tmp/claude-501/s/964436684703/scratchpad/l19-answers-review/hunt-fold.

## 1. Same bytes: yes
- `hashSecret` (application/generic/identity/services/identity-authenticator.ts:39-47) is the one place that hashes a secret. `git grep` of `digestHex`, `Digest.` and `Redacted.value` finds no other in identity or user. Both paths go through it: `authenticate` at :50 (which `recognise` calls at :68) and `register` at :61.
- A probe in the copy put the removed `UserSecretBytes.build` beside the built service and compared the hash each path handed to user's read. For all three made-up secrets, old = `authenticate` = `recognise`:
  - 43 ASCII characters: `4c314546…6002`
  - a short secret: `b1e54fa0…b874`
  - a non-ASCII secret: `7009b269…c2e8`
- A first probe also asserted equality on an empty text and on a lone surrogate; it passed.
- The hash registered for a fresh secret equals the old function's hash of that secret, in all three runs. So a user registered before the change is still recognised after it.

## 2. The secret's reach: no wider
- The unwrapped text is an unnamed argument inside the hash's expression: no const, log or error text holds it. The removed class kept only an encoder, no secret. The new encoder is made per call and kept nowhere.
- `Effect.fn` at the pin (effect 4.2.1, `internal/effect.ts`, `makeFn`) puts no argument on the span: it passes only the name, the options (none given here) and a stack frame, which is built apart so it cannot capture `arguments`. `hashSecret` and `register` are `fnUntraced`. `git grep annotateCurrentSpan` over application/generic and apps/api finds nothing.
- `layerDigest` of `NodeCrypto` hashes in an `Effect.sync` and writes no error text of its own.
- `Headers.CurrentRedactedNames` lists `cookie` and `set-cookie` by default, so the header that carries the secret is recorded as redacted.

## 3. secret-is-redacted over tracked source outside tests
`identity-authenticator.ts:44` now meets the rule. The other hits:

| Place | Judged |
|---|---|
| kernel/config/app-env.ts:69 | breaks: H-1 |
| packages/config/writer/config-writer.ts:49 | breaks: H-2 |
| runtime/app.stack.ts:70 | meets it: an output made to show a dev secret, as its doc at :61-65 says |
| runtime/templates/aurora-database.template.ts:51 | meets it: unwrapped in the assignment that needs it, and the URL is wrapped again at :53 |

Two places I looked at and do not raise:
- `register` (identity-authenticator.ts:58-59) binds the raw random `bytes` to a name for one line before `Redacted.make`. That is the generation, not an unwrap, and nothing prints it.
- `runtime/__tests__/testing/e2e/e2e.test-setup.ts:24-29` returns a plain URL. It is test support, outside the scope given. One of its two uses is vitest's provided context, which the rule exempts; the other wraps it at :39.

## Findings
- **H-1** `kernel/config/app-env.ts:69` — secret-is-redacted: "`Redacted.value` unwraps it only in the expression that needs the plain text (a client's option, …)" — strict — older than the range. `AppEnv.awsClient` unwraps the AWS secret key in a `Config.map` and answers it plain in a struct. The client's option is built elsewhere, at packages/aws/queue/message-queue.ts:104, where the struct is bound to `settings`. A log or `JSON.stringify` of that config prints the key — shown: a probe with a made-up key gave `"secretAccessKey":"made-up-secret"` from `awsClient`, and `"<redacted>"` from the field itself. Nothing prints it today, and on a tree's stage the value is floci's dummy. Fix: `awsClient` keeps the `Redacted`, `layerClientFromConfig` takes it so, and `Redacted.value` stands inside the `SQSService.layer({…})` call. The doc at :62-63 changes with it.
- **H-2** `packages/config/writer/config-writer.ts:49` — secret-is-redacted: "never into a constant kept for later; a value built from it is wrapped again" — strict — older than the range. The unwrapped secret is bound to `text` (:42) and `toDotEnvLine` returns the line built from it as a plain string. `write` then holds it in `lines` (:92) and `text` (:97), and `ensureWritable` (:125) builds the same plain lines only to drop them. No leak found: a refusal names the key alone, and the span carries no argument. The rule names "a file of secrets" as a place that needs the plain text, so its Purpose is barely at stake. Fix, the owner's pick: (a, recommended) a detail in the rule's Applicability, that the text of a file of secrets may be built plain inside the module that writes it; (b) `toDotEnvLine` answers a `Redacted` line, unwrapped in the `writeFileString` call.

## 4. Mutants of the expression, in the copy
Run over identity's and the api's identity unit tests (12 cases).

| Mutant | Result |
|---|---|
| a trailing newline | red, 2 cases |
| a constant hashed | red, 3 cases |
| the `Redacted`'s own `toString` | red, 3 cases |
| SHA-512 (mine) | red, 6 cases |
| `.trim()`, `.slice(0, 43)`, Latin-1 bytes (mine) | green, 12 passed |

None of the three asked for stays green. My three green ones give the same bytes for every secret the service issues (43 base64url characters). They differ only for text a client made up, which no stored user holds, so I raise no missing test.

The commit's claim on the literal holds: `shasum -a 256` over the fixture's text gives `efa0eb6e…35bb`, the test's constant.

## 5. Left behind: nothing
`git grep -i "UserSecretBytes\|user-secret-bytes"` outside docs/tickets finds nothing. The removed doc line (UTF-8 bytes of the base64url text) is now said by the expression itself; user-secret.model.ts:3 still says the secret is base64url and only its hash is stored.

## Opened beyond the brief
Effect's `internal/effect.ts`, `Digest.ts`, `Redacted.ts`, `http/Headers.ts` and `http/HttpMiddleware.ts`, and `NodeCrypto.ts`, at the installed pin; packages/aws/queue/message-queue.ts and apps/api/identity, for where the secrets go.

Not judged: the four rule-file commits (3653307aba, f9ffac2324, 47d9b6ba75, 28d756fd6a: repositories.md, records.md, layers.md, names.md, errors.md), as this pass is the hunt over a0a8c6ad4b alone; no e2e case was run, as the limits forbid it.
