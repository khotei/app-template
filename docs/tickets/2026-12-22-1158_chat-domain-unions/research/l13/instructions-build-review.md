# The review of L13 as built

Intent and Rules (`reviewer`, `opus medium` each) over the six commits `L13.2` to `L13.7`, then a second reader (`opus medium`) on each finding; 429,006 tokens. Kept as it came. Each finding's end is in `lab.md`, `## L13`.

## The answer

14 findings from 2 of 2 reviewers; second reader: 10 confirmed, 2 refuted, 2 unsettled

## Confirmed by the second reader

- I1 [intent] message claim-only-what-was-seen (strict) application/CLAUDE.md:35 — The message of L13.5 (fe0d2e762b) says the line "now … bars `relations` and the part's `/migrations` entry". The diff removes "`relations` or `migrationsFolder`" and adds only "nor its `/migrations` entry", so the ban on `relations` is lost while kernel/data/index.ts:8 still exports it. A service importing `relations` from @app-template/kernel/data now breaks no line, and the log says the opposite. The message's cost paragraph names only `migrationsFolder`. — shown — second reader: confirmed: Both names left the line, and nothing in it bars `relations`, which the entry still exports. L9's Shape (lab.md:4187, :4352 on the L9 branch) takes `relations` out of the entry too, so the gap closes when that code lands. The fix is to the message, not a rule's text: a reword while the commit is unpushed (the branch shows 6 ahead and origin has no such branch), or else a correction in the PR description. — fix: Correct the statement (reword the commit if it is not yet pushed or shown, else in the PR description): both names leave the line, and until L9 lands no line bars `relations`, which the entry still exports.
- I2 [intent] intent application/CLAUDE.md:69 — The added line says a group that applies policies and calls factories answers a model or the refusal, and that one over several records or values may be `<Model>Cutter`. The tree's only Cutter, ChatContextCutter, calls no factory (it calls ChatContextBuilder.build) and answers Option<ChatContextCut>, neither a model nor a refusal. An agent following the line would rewrite it, or write a new Cutter in a form the code does not have. — shown — second reader: confirmed: The line is false of the only Cutter in the tree: it applies a policy, calls no factory, and answers an optional cut. That an agent would rewrite the class is the reviewer's guess. The fix edits a CLAUDE.md line, which needs the owner's word. — fix: On the owner's word, give the Cutter its own clause, e.g. "`<Model>Cutter` applies a policy over several records and answers the cut, none where none is due".
- I4 [intent] message claim-only-what-was-seen (strict) .claude/rules/principles/records.md:48 — The message of L13.2 (ecea3485bb) says that before the change "the writes of a transaction read no record". The old text said only that such a write "reads no record the checks judged", and already let a build that needs what an earlier write generated stay in the group. The stated "before" is stricter than the rule was. Minor. — shown — second reader: confirmed: The old rule barred only reading a record the checks judged; the message overstates it. This is minor and changes no rule's text: correct the message, or the PR description, together with I1. — fix: Say "read no record the checks judged", corrected together with I1.
- R1 [rules] rule line-read-two-ways-has-an-example (strict) .claude/rules/data/repositories.md:92 — 'A record a move of its status made is written under the status it left' does not say whether such a record is excused from line 89's 'read right before the write, after any call to the outside'; only the second case says it may be older than a call. The code relies on the exemption: reply-to-message.use-case.ts:149 writes `completed`, made from the `started` returned at :87, after the language model's call with no new read, and ask-message.use-case.ts:103 does so after the queue's send. The literal reading makes that correct code a strict break. — n/a — second reader: confirmed: The first case can be read as an added condition or as an exemption, and only the exemption keeps the present correct code out of a strict break. No example shows which reading is meant. The fix edits the rule's text, on the owner's word. — fix: Say 'is written under the status it left, and may then be older than a call to the outside', with an example such as `orders.update(OrderFactory.moveToShipped(packed), { status: ['packed'] })`.
- R2 [rules] rule rules-agree-where-they-meet (strict) .claude/rules/data/repositories.md:59 — A write now reaches only the row its record's own key names, and a delete takes the record itself (arguments.md:35), while the unchanged variation-is-a-value (units.md:65-66, 72-73) forbids one delete per key and asks for a set of keys as a value. Deleting several records has no form that passes both. The list overload of line 30 leaves delete out. No code in the tree deletes a set today. — n/a — second reader: confirmed: Deleting a set of records has no form stated that passes both texts. No code meets the case today, and the units.md clause is of Tier form, so the weight is low. The fix edits rule text, on the owner's word. — fix: Give a delete the list form at repositories.md:30 and :59, and say 'a record or a list of them' at arguments.md:35.
- R3 [rules] rule rules-agree-where-they-meet (strict) .claude/rules/data/repositories.md:30 — An update takes a list by overload, each record with its own values, while the unchanged variation-is-a-value (units.md:71) says a write that sets other values on each record is one call per record. `orders.update([a, b])` passes one rule and breaks the other. — n/a — second reader: confirmed: One call over a list whose records each hold their own values is what repositories.md asks to exist and what units.md:71 literally denies; units.md means one statement per record. units.md's clause is of Tier form, so the harm is a wrong finding, not a bug. The fix edits rule text, on the owner's word. — fix: Reword units.md:71 to 'is one statement per record, through one call over the list where they share a condition'.
- R4 [rules] rule rules-agree-where-they-meet (strict) .claude/rules/data/repositories.md:88 — 'An update, which writes its every column' (and :96 'puts back every column') meets the unchanged strict stored-record-declared-once (models.md:22-23), by which a field the insert alone sets is left out of updates. It is also false of the code: insert-only fields are declared out of the update variant, through which makeUpdate writes. — shown — second reader: confirmed: An update writes every column the update variant holds, not every column; insert-only fields never go out, and `updatedAt` is renewed, not put back. The text is loosely false against the code, though no code goes wrong by it. The fix edits rule text (Subject and Purpose), on the owner's word. — fix: Say 'which writes every column an update may set', in the Subject and the Purpose.
- R7 [rules] rule rules-agree-where-they-meet (strict) .claude/rules/data/repositories.md:23 — The changed line names getOne, whose absence fails, while the Applicability at :44 still says how a 'select-one' reports absence is outside the rule. 'select-one' names a kind of statement this range removed. A second leftover of the same change: business-rules.md:91 'its filter names the same record', though an update no longer takes a filter naming the record. — n/a — second reader: confirmed: Both are leftovers of the old forms: one names a kind of statement the rule no longer has, and the other asks review to check a filter key the caller no longer writes. Low weight, no code goes wrong. The fix edits rule text, on the owner's word. — fix: Line 44: 'which failure a `getOne` raises, and what it carries, is outside this rule'; business-rules.md:91: 'and that its condition names the status it left'.
- R8 [rules] rule one-home-per-requirement (strict) application/CLAUDE.md:69 — 'A group that applies policies and calls factories ... answers a model or the refusal' paraphrases the Requirement of act-that-refuses-is-one-static (business-rules.md:55-57), and '`<Model>Factory`, pure' (:67) paraphrases business-rule-is-pure. L13.2 wrote the requirement in both places. — n/a — second reader: confirmed: The definition and the answer of the combining group, and the factory's purity, are stated in both places; only the naming (business words, `<Model>Cutter`, the verbs) is the project's own fact. Cutting the paraphrase would also remove most of what I2 finds false. The fix edits a CLAUDE.md line, on the owner's word. — fix: Keep only the names: 'The combining group of `act-that-refuses-is-one-static` is named in business words for what it lets be made; one over several records or values may be `<Model>Cutter`', and drop 'pure'.
- R9 [rules] rule rule-reads-whole-alone (strict) .claude/rules/principles/names.md:83 — 'In a factory or a rule group that calls one' (and :88 'a factory's function') uses a term defined only in another rule, with no sense given here, while the one gloss of 'factory' in this file (:43) is a different thing, a resource template. choices.md:47 likewise says 'a policy names' with no sense of 'policy'. — n/a — second reader: confirmed: names.md uses "factory" in two senses and glosses only the other one, so pasted alone the exception for `create` does not say which units it covers. The context gives part of the sense, so the weight is low, and lowest for "policy" in choices.md, where the line still reads. The fix edits rule text, on the owner's word. — fix: names.md:83: 'in a factory (a group whose functions make a model's values)'; choices.md:47: 'or a rule group's check names'.

## Refuted or unsettled

- I3 [intent] intent application/CLAUDE.md:75 — The added line calls User's credential "a row of the same kind of record". It is a row of another table, `credentials`, keyed by `hash`, typed UserCredential apart from User, and written by the child verb insertCredential. Read literally, an agent looks for it in `users` or models it as a User. Low weight. — shown — second reader: refuted: The line uses the rule's own term, whose own example is a credential stored with its user, and does not say the credential is a row of `users`. Whether the row meets the rule's "own write" condition is a separate question, judged in R5. — fix: On the owner's word: "its credential a row of the child table `credentials`".
- R5 [rules] rule one-home-per-requirement (strict) application/CLAUDE.md:75 — The line calls user's credential 'a row of the same kind of record', which contradicts one-repository-per-record (records.md:24-27): a row written apart from its parent's own write is a kind of its own, and UserRepository writes it by a separate method and statement, insertCredential (user.repository.ts:61, called at register-user.use-case.ts:29). The line also names the instance RegisterUserUseCase, which a rename makes false; the line it replaced named UserStore.create, so that part is not new. — n/a — second reader: unsettled: The line follows the rule's own example, and contradicts the rule only if "that record's own write" means one statement rather than one transaction. The owner's word on that phrase in records.md:24-27 would decide it. The use of the instance name RegisterUserUseCase is real but not new, as the finding itself says: the old line named UserStore.create. — fix: Say 'user's `User` with its credential in one use case's transaction'; if a child row written in the same transaction should count as the parent's kind, the owner says so at records.md:24-27.
- R6 [rules] rule rules-agree-where-they-meet (strict) .claude/rules/principles/arguments.md:35 — The changed sentence has an update and a delete take the record itself, while the rule's own strict Tier clause (:55) still says 'a caller passes a literal, never a whole record', with no case left out, so chats.update(new Chat({...})) at user-chat-controller.ts:118 reads as a strict break. Line 16 also still gives the insert variant as the shape of new fields, where :28-29 gives the model less its read-only relations. — n/a — second reader: refuted: The Tier only grades the filter clause, and the Requirement expressly allows an update to take the record, so `chats.update(new Chat({...}))` is no strict break. The cited rule is about two rules pulling apart, and here one rule states its own case. Adding "as a filter" to the Tier would be clearer, but that is a wish for wording. — fix: Tier: 'a caller passes a filter as a literal, never a whole record as one'; line 16: 'but for a repository's insert and update, below'.
- R10 [rules] message one-change-per-commit (strict) .claude/rules/principles/business-rules.md:49 — Inconclusive, not a shown break; it concerns the messages of commits L13.2 to L13.6 (ecea3485bb to f785f13dee), anchored here on L13.2's first file. They claim doc-lint, link-check and lint alone, while the rule asks each commit to be green under the command that runs every gate. Only L13.7's message reports make check (one run exit 2 with the cause not looked into, the next exit 0), on the tree with all six edits. — claimed — second reader: unsettled: The facts about the messages are right, but they claim nothing false, and no commit is shown to break the rule. A `make check` at each of the five commits would decide it. The remedy is a fact in the PR description (make check ran over the six together, first red then green), not a rule's text. — fix: State in the PR's description that make check was run once, over the six commits together.

## What is true instead

- I3: The line uses the rule's own term, whose own example is a credential stored with its user, and does not say the credential is a row of `users`. Whether the row meets the rule's "own write" condition is a separate question, judged in R5.
- R6: The Tier only grades the filter clause, and the Requirement expressly allows an update to take the record, so `chats.update(new Chat({...}))` is no strict break. The cited rule is about two rules pulling apart, and here one rule states its own case. Adding "as a filter" to the Tier would be clearer, but that is a wish for wording.

## Unverified

- R5: For the finding: records.md:26-27 "Written apart from that write, it is a kind of its own", repositories.md:77 "a write is one statement", and the credential goes in by its own statement (register-user.use-case.ts:28-29, users.insert then users.insertCredential). Against it: records.md:25 names this very case, "a credential stored with its user", as part of the parent's kind; repositories.md:79 says "Rows that must commit together are one write per table"; names.md's Repository row allows "the verb with the child's noun for a statement over a child table" (`insertLine`); and both inserts run in one transaction. The lab settled it on that reading (L9 branch, lab.md:2014).
- R10: The messages of L13.2 to L13.6 each list `make doc-lint`, `make link-check` and `make lint`, exit 0, and no `make check`. Only L13.7 reports it: "the first run exit 2, 4 of 166 e2e cases failed … the second run, nothing changed, exit 0", on the tree holding all six edits. commit-scope.md asks for each commit to be "green under the command that runs every gate". No commit is shown red, and I may not run make check here.
- rules not judged: deploy.md's rules (listed by make review-rules, not opened; the range changes no deployed resource); the PR rules (no PR given); whether make check is green at each of L13.2 to L13.6 (barred from running it). All 14 changed files and the six messages were read.

## The reports

### intent

# L13 instructions, Intent pass (label I)

Range `1356ea0752..HEAD` in `a path outside the tree`.

The six diffs landed exactly as drawn. There are four findings: two on commit messages (I1, I4) and two on added lines of `application/CLAUDE.md` that the tree does not bear out (I2, I3). I1 matters most: the ban on `relations` is gone, and the commit message says it stays.

## Findings

- `application/CLAUDE.md:35` — I1, `claim-only-what-was-seen` (strict), message of L13.5 (`fe0d2e762b`). The message says "now it bars `relations` and the part's `/migrations` entry". The diff removes "`relations` or `migrationsFolder`" and adds only "nor its `/migrations` entry", so the ban on `relations` is lost.
  - Failure: `kernel/data/index.ts:8` still has `export * from '#kernel/data/relations'`. A service that imports `relations` from `@app-template/kernel/data` was refused in review by this line and now passes. A reader of the log believes the opposite.
  - The message's cost paragraph names only `migrationsFolder`. The state already decided covers only `data-migrations`, not `relations`.
  - L9 dropped the clause on purpose, for when the entry stops exporting both names (`research/l9/kernel-runtime-shape-v4.md:52`). The line is therefore as drawn; the message is what is false.
  - shown: `grep -n relations application/CLAUDE.md` finds nothing at HEAD; at the base it finds line 34.
  - Fix: correct the statement as `claim-only-what-was-seen` asks (reword the commit if it is not yet pushed or shown, else say it in the PR description): both names leave the line, and until L9 lands no line bars `relations`.
- `application/CLAUDE.md:69` — I2, intent (an added fact false against the tree). "A group that applies policies and calls factories … answers a model or the refusal; one over several records or values may be `<Model>Cutter`."
  - The one Cutter in the tree, `ChatContextCutter`, applies `ChatContextPolicy` but calls no factory; it calls `ChatContextBuilder.build`. It answers `Option<ChatContextCut>`, an interface in its own file, which is neither a model nor a refusal. `ChatContextFactory` is called later, by `application/core/chat/services/chat-context-summariser.ts:45`.
  - Failure: an agent told to match the line would "fix" the Cutter, or would write a new one returning a model or a `Result`.
  - shown: `git grep -nE 'ChatContextCut|ChatContextFactory' -- application`, and `chat-context-cutter.ts:81-109`.
  - Fix, on the owner's word: give the Cutter its own clause, for example "`<Model>Cutter` applies a policy over several records and answers the cut, none where none is due".
- `application/CLAUDE.md:75` — I3, intent (an added fact false as written, low weight). "User's `User`, its credential a row of the same kind of record".
  - A credential is a row of another table, `credentials` (`kernel/data/user/user.table.ts:22`), keyed by `hash`. Its type `UserCredential` is an interface apart from `User`. `UserRepository` writes it by the child's verb `insertCredential`, the form `names.md` gives a child table.
  - Failure: read literally, an agent looks for the credential in `users` or models it as a `User`.
  - shown: `git grep -nE 'credentials = |users = ' -- kernel/data/user`.
  - Fix, on the owner's word: "its credential a row of the child table `credentials`".
- `.claude/rules/principles/records.md:48` — I4, `claim-only-what-was-seen` (strict), message of L13.2 (`ecea3485bb`), minor. The message says "the writes of a transaction read no record; now they may read the one they write whole".
  - The old text forbade less: such a write "reads no record the checks judged", and it already let a build that needs what an earlier write generated stay in the group. The "before" is overstated.
  - shown: `git show 1356ea0752:.claude/rules/principles/records.md`, lines 44-48.
  - Fix: "read no record the checks judged", corrected together with I1.

## Checked, with no finding

**Each commit is its diff.** `git show <commit> | git patch-id --stable` equals that of the kept diff for all six:

| Commit | Diff | Patch id |
|---|---|---|
| L13.2 | domain-acts-rules-v5 | `5fea3a22` |
| L13.3 | usage-rules-v12 | `4e2f9f7e` |
| L13.4 | user-identity-rules-v7 | `5829dc48` |
| L13.5 | claude-line-v4 | `34712cbe` |
| L13.6 | rule-choices-v4 | `d3164985` |
| L13.7 | rule-scopes-v2 | `66df6276` |

**Files.** `git diff --stat` shows 14 files, 157 insertions and 127 deletions: eleven rule files, `lab/review.md`, `application/CLAUDE.md` and `kernel/CLAUDE.md`. No code file changed.

**Messages.** I read all six whole against their diffs. Each names the owner's word (part 414). Apart from I1 and I4 I found no sentence the diff contradicts. These "Seen" claims I reran, and they hold:
- `update-writes-only-what-it-changes`, `UserStore` and `makeInsert` are nowhere outside `docs/tickets` and `repos`.
- No `.entity` file is in user or usage.
- `kernel/package.json:13` exports `./data/migrations`, and `kernel/data/index.ts:3` re-exports `data-migrations`.
- `make review-rules` lists neither narrowed file for `packages/db/db-filter.ts`, `kernel/llm/llm.model.ts` and `runtime/app.stack.ts`, and `arguments.md` alone of the two for `kernel/data/file/file.repository.ts`.
- `make doc-lint` exits 0.

**Added lines of `application/CLAUDE.md` that hold:**
- Rule-group files are named for their class in kebab-case (`message-admission.ts` holds `MessageAdmission`, `run-pickup.ts` holds `RunPickup`).
- user has `use-cases/register-user.use-case.ts`, and its root `index.ts` exports `RegisterUserUseCase`.
- user's, usage's and chat's repositories import their own `domain/`.
- No `services/`, `use-cases/` or `controllers/` file imports `@effect/*`, a `Database…` name or `/migrations`. From kernel data they take only `EntityOrder`.
- `LlmPriceChanges.diff` exists. The factories' statics are `create…` and `moveTo…`.
- `SchemaRowCodec` holds exactly the six functions listed, and `makeUpdate` renews `updatedAt`.
- `SchemaUnion.toTagged`, `SchemaField.Never` and `SchemaModel.generateMinted` exist and are used. No non-test code in `application/` makes a record's id or times another way.
- `Where.encode` maps none, a list, a range and a `DateTime` as the line says. `UserWhere` is the credential. `DbFilter.encode` renders the core-builder filters, and `EntityOrder` is the shared order.

**Added line of `kernel/CLAUDE.md`.** It holds: each table's repository sits in the module that writes it. `FileRepository` in `kernel/data/file` has no table and has its own line in the same file.

**`.claude/skills/lab/review.md:60`.** `update-takes-the-record-just-read` is at `.claude/rules/data/repositories.md:87`. The other ten data-rule ids of that list, `unit-keeps-one-purpose`, `wrap-or-compose-by-who-needs-it` and `minimal-inside-each-unit` each exist under `.claude/rules`.

**Not rerun:** the messages' results for `make check`, `make lint`, `make link-check` and `git apply --check` (the brief allows only `make review-rules` and `make doc-lint`).

Not judged: none

### rules

# Rules pass (R): L13, 1356ea0752..HEAD (L13.2 to L13.7)

All paths are under a path outside the tree

Seen first:
- `git patch-id --stable` of each of the six commits equals that of its diff on origin/refactor/chat-domain-unions-L9, so they landed unchanged.
- `make doc-lint` exits 0, and `git status --short` is empty after the review.
- The rules are those `make review-rules PATHS="<the 14 files>"` lists: always.md, rules-for-rules.md, deploy.md, layers-and-form.md, set-and-loading.md, agents.md, commit-scope.md, commits.md, pull-requests.md, toolkit.md.

There are ten findings, most valuable first. Any fix edits a rule or a `CLAUDE.md` line, so it lands only on the owner's word (`difference-ends-in-rule-or-code`).

## Findings

- R1 `.claude/rules/data/repositories.md:92` — `line-read-two-ways-has-an-example` — strict. "A record a move of its status made is written under the status it left" does not say whether such a record is also excused from line 89, "from a read right before the write, after any call to the outside".
  - Only the second case, the copy written under its own update time, says it "may be older than a call to the outside". Read literally, the first case is not excused.
  - The code relies on the other reading. `application/core/chat/use-cases/reply-to-message.use-case.ts:149` writes `completed`, made from the `started` returned at `:87`, after the language model's call and with no new read. `ask-message.use-case.ts:103` does the same after the queue's send.
  - An agent on the literal reading adds a re-read there, or a reviewer raises a strict finding on correct code. The message of L13.3 shows the exemption was meant.
  - Fix: "a record a move of its status made is written under the status it left, and may then be older than a call to the outside", with an example such as `orders.update(OrderFactory.moveToShipped(packed), { status: ['packed'] })`.

- R2 `.claude/rules/data/repositories.md:59` (with `.claude/rules/principles/arguments.md:35`) — `rules-agree-where-they-meet` — strict. The changed lines say a write reaches "only the row its record's own key names" and that "an update and a delete take the record itself, no filter".
  - The unchanged `variation-is-a-value` (`.claude/rules/principles/units.md:65-66`, and `:72-73` on "the delete of a set a caller needs") says a set of keys is a value the method takes, "never one read or delete per key".
  - To delete several records, one rule asks for one call per record and the other forbids it. The list overload at `repositories.md:30` covers insert and update, not delete. The replaced text ("only the rows its record key names") allowed the set.
  - The two rules load together on `application/*/*/{infra/data,data,services,use-cases,controllers}`. No code in the tree deletes a set today.
  - Fix: give a delete the list form at `repositories.md:30` and `:59`, and say "a record or a list of them" at `arguments.md:35`.

- R3 `.claude/rules/data/repositories.md:30` — `rules-agree-where-they-meet` — strict. "An insert and an update take one record or a list by overloads", with "an update of a list one [statement] a record" at `:77`, lets one call write different values to several records.
  - The unchanged `variation-is-a-value` (`.claude/rules/principles/units.md:71`) says "a write that sets other values on each record is one call per record".
  - An `orders.update([a, b])` passes one rule and breaks the other. The code has the list form (`run.repository.ts:49`, `llm-price.repository.ts:41`), while the one caller with several records calls once per record (`llm-price-refresher.service.ts:57`).
  - Fix: reword `units.md:71` to "is one statement per record, through one call over the list where they share a condition".

- R4 `.claude/rules/data/repositories.md:88` (Purpose at `:96`) — `rules-agree-where-they-meet` — strict. "An update, which writes its every column" and "puts back every column as the copy holds it" meet the unchanged strict `stored-record-declared-once` (`.claude/rules/data/models.md:22-23`): "a field the insert alone sets is left out of updates".
  - The word "every" is also false of the code. Insert-only fields are declared `Model.FieldExcept(['update', 'jsonUpdate'])` (`run.model.ts:70`, `:75`, `:76`; `llm-price.model.ts:25`), and `SchemaRowCodec.makeUpdate` writes through the update variant, renewing `updatedAt`.
  - Fix: "which writes every column an update may set".

- R5 `application/CLAUDE.md:75` — `one-home-per-requirement` ("no other place … contradicts it"; "never an instance a rename would make false") — strict.
  - (a) The line calls user's credential "a row of the same kind of record". `one-repository-per-record` (`.claude/rules/principles/records.md:24-27`) grants that only to a row written "in that record's own write"; "written apart from that write, it is a kind of its own". `UserRepository` writes it by a method and statement of its own, `insertCredential` (`application/generic/user/data/user.repository.ts:61`), called after `insert` in `register-user.use-case.ts:28-29`. By the rule the credential is its own kind; by the `CLAUDE.md` line it is not.
  - (b) The line names the instance `RegisterUserUseCase`, which a rename makes false. The line it replaced named `UserStore.create`, so (b) is not new.
  - Fix: "user's `User` with its credential in one use case's transaction". If the owner wants a child row written in the same transaction to count as the parent's kind, say so at `records.md:24-27`.

- R6 `.claude/rules/principles/arguments.md:35` — `rules-agree-where-they-meet` (a general "never" over a case left out) — strict. The changed sentence has an update and a delete take the record itself. The rule's own Tier (`:55`) still calls strict "a caller passes a literal, never a whole record", with no case left out.
  - A reviewer who judges by the Tier line reports `chats.update(new Chat({ … }))` (`application/core/chat/controllers/user-chat-controller.ts:118`) as a strict break.
  - Also `:16` still gives "the model's insert variant" as the shape of new fields, where the changed `:28-29` gives a repository's insert "the model less the relations a read alone fills".
  - Fix: Tier "a caller passes a filter as a literal, never a whole record as one"; at `:16`, "but for a repository's insert and update, below".

- R7 `.claude/rules/data/repositories.md:23` — `rules-agree-where-they-meet` ("a word keeps one sense") — strict. The changed line names `getOne`, "whose absence fails", while the Applicability at `:44` still says "how a select-one reports absence, and who calls it not found, is outside this rule".
  - `select-one` is a kind of statement this range removed, and the same rule now states part of what it calls outside.
  - A second leftover of the same change is `.claude/rules/principles/business-rules.md:91`, "its filter names the same record": an update no longer takes a filter that names the record.
  - Fix: `:44` "which failure a `getOne` raises, and what it carries, is outside this rule"; `business-rules.md:91` "and that its condition names the status it left".

- R8 `application/CLAUDE.md:69` — `one-home-per-requirement` — strict. "A group that applies policies and calls factories … answers a model or the refusal" paraphrases the Requirement of `act-that-refuses-is-one-static` (`.claude/rules/principles/business-rules.md:55-57`), and "`<Model>Factory`, pure" (`:67`) paraphrases `business-rule-is-pure`. L13.2 wrote both sides.
  - The facts of the project here are the names (`<Model>Factory`, `create<What>`, `moveTo<Status>`, `<Model>Cutter`, business words).
  - Fix: "The combining group of `act-that-refuses-is-one-static` is named in business words for what it lets be made; one over several records or values may be `<Model>Cutter`", and drop "pure".

- R9 `.claude/rules/principles/names.md:83` — `rule-reads-whole-alone` (a term another rule defines "carries its sense in a few words") and `rules-agree-where-they-meet` (one sense per word) — strict. "In a factory or a rule group that calls one" and "a factory's function" (`:88`) use the sense defined only in `act-that-refuses-is-one-static`.
  - The one gloss of "factory" in the same file (`:43`) is another thing: "a factory of one kind of resource that knows no instance (a template)".
  - `choices.md:47` likewise says "its caller or a policy names" with no sense of "policy".
  - Fix: at `names.md:83` "in a factory (a group whose functions make a model's values)"; at `choices.md:47` "or a rule group's check names".

- R10 `ecea3485bb` to `f785f13dee` (L13.2 to L13.6) — `one-change-per-commit`, "green under the command that runs every gate" — strict, inconclusive rather than a shown break.
  - The five messages claim `doc-lint`, `link-check` and `lint` alone. Only L13.7's message reports `make check`: one run exit 2 (4 of 166 e2e cases, cause not looked into), the next exit 0, on the tree that holds all six edits.
  - Markdown edits cannot change the code gates, so the risk is small. I was barred from running `make check`.
  - Fix: state in the PR's description that the full run was made once, over the six together.

## Rule by rule

**rules-for-rules.md**
- `one-home-per-requirement`: R5, R8. `application/CLAUDE.md:103` ("its where is a pick of the model") sits close to `repository-question-is-a-where`, but the old lines already said so of chat; no finding.
- `tier-sets-how-a-rule-is-read`: none on the changed Tier lines (`models.md:98`, `repositories.md:51-54`, `business-rules.md:72-73` and `:95-97`). Each keeps strict for a skipped check, a lost write or a wrong answer, and form for layout and names. The stale strict clause of `arguments.md:55` is R6.
- `difference-ends-in-rule-or-code`: none. The messages name the owner's word and the lines replaced.

**always.md**
- `two-rules-pull-apart`: none. The clashes above are between rule texts and end in the text.
- `library-facts-from-the-pinned-version`: none. The range adds no new library name.
- `claim-only-what-was-seen`: none. I re-ran four claims and they hold: `git grep` finds `update-writes-only-what-it-changes` nowhere outside docs/tickets, and `UserStore` or `makeInsert` nowhere outside docs/tickets and repos; `kernel/package.json:13` exports `./data/migrations`; `make review-rules` on a chat repository lists both files L13.7 narrowed. The `make check` counts are inconclusive (not run).

**layers-and-form.md**
- `line-sits-in-its-layer`: none. The changed rules hold no path or value of the project and ask for "the one function the project's instructions name", which `application/CLAUDE.md:90` names. The changed `CLAUDE.md` lines state facts.
- `rule-is-one-trait`: none. `act-that-refuses-is-one-static` and `update-takes-the-record-just-read` hold their fields in order and one requirement each.
- `rule-reads-whole-alone`: R9. The examples use the neutral domain, and no changed rule names another rule or a symbol of this project.
- `line-read-two-ways-has-an-example`: R1.

**set-and-loading.md**
- `rules-agree-where-they-meet`: R2, R3, R4, R6, R7, and R9 in part. Compared with no clash: `concurrent-rule-is-a-guard-in-the-write` and `flow-commits-whole-or-writes-nothing` (writes.md), `not-found-is-a-value-below-its-reader` (failures.md), `command-runs-in-its-use-case` (records.md), `flow-reads-in-run-order` (steps.md), and `effect-module-for-the-shape` against `choice-over-a-closed-set-is-total`, whose new bullets fit each other.
- `rule-loads-where-it-can-be-broken`: none.
  - `arguments.md` goes from 373 to 273 matched files. The lost ones are kernel outside `data/`, packages and runtime. The one repository outside `application/` is `kernel/data/file/file.repository.ts`, which keeps the file, and none of the lost parts holds a module's service, use case or actor's unit.
  - `module-flows.md` goes from 373 to 244. The lost ones are kernel, packages and runtime, none of which holds a module's flow, a handler or a use case.
  - `make doc-lint` exits 0.
- `instruction-file-within-its-limit`: none. Lines: models 120, repositories 116, modules 111, arguments 56, business-rules 115, choices 66, deliveries 84, module-flows 48, names 109, records 76, units 83, application/CLAUDE.md 114, kernel/CLAUDE.md 42. review.md has 102 and is a skill's file, outside the limit. models.md is at the limit, so its next line needs a split.
- `line-earns-its-place`: none.

**toolkit.md**
- `procedures-are-skills`, `tool-limits-on-the-agent`: none, not touched.
- `toolkit-replays-on-the-owners-word`: inconclusive. It binds once the change lands: the owner is then asked whether to run the replays, with their cost.

**commits.md, over the six messages**
- `commit-format`: none. Bodies wrap at 72.
- `subject-line`: none. Past the round id the subjects are 30, 35, 31, 35, 33 and 35 characters.
- `scope-of-the-subject`, `gitmoji-and-type` (`:memo:` docs), `round-id-opens-the-subject`: none.
- `decision-paragraph`: none. Each has one; L13.2 has a second, on the lost rival change.
- `refs-paragraph`: none. It is the last paragraph before the trailer in all six.

**commit-scope.md**
- `one-change-per-commit`: R10 on green. On L13.3 with L13.4: none, L13.3 is whole by the rule. Its unit is usage, and it makes the lines on usage true. The lines on user's Store and entity were already false before it (`git show ecea3485bb~1:application/CLAUDE.md`, lines 63, 73, 84 and 104); L13.3 only narrows them to user, says so, and names L13.4. Each commit reads without the other, so the two need not have been one.

**pull-requests.md**
- `squash-merge-with-the-description`, `pr-title`, `pr-body`, `how-to-read`, `reviewer-only-block`, `one-merge-at-a-time`: inconclusive. No PR was given to read.

**agents.md**
- `agent-model-fits-the-task`: inconclusive, as the range records no spawn.
- `destroy-or-expose-only-on-the-owners-word`: none in the range.

**deploy.md**
- Inconclusive. It was listed by `make review-rules`, but I did not open it. The range changes no deployed resource, command or workflow.

Not judged: deploy.md's rules (listed, not opened); the PR rules (no PR given); whether `make check` is green at each of L13.2 to L13.6 (barred from running it). All 14 changed files and the six messages were read.

