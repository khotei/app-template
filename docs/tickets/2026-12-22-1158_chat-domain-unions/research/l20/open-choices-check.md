# L20: which of its six choices are already settled

Two readers (`opus high`), each checked by a second (`opus medium`); 709,469 tokens. Read at `fb90940794`.

## Item 1: partly

**plain**

`IdentityUnknownError` is the 401 the api answers when a request carries no user cookie, or one no user holds. It is the only one of the api's refusals with neither a text nor a written exception, so its `message` is empty. The choice is to give it one fixed sentence with no secret in it, or to keep it empty and write that exception into the errors rule.

**today**

Code:
- application/generic/identity/domain/identity-claims/identity-claims.model.ts:15-19 has empty fields and no `get message()`.
- It is built in one production place, application/generic/identity/services/identity-authenticator.ts:53 `Effect.catchTag('UserNotFoundError', () => Effect.fail(new IdentityUnknownError()))`. Tests build it at apps/api/__tests__/testing/api.test-layer.ts:70 and identity-authenticator.test.ts:86.

Rule `error-carries-what-its-readers-read` (.claude/rules/effect/errors.md):
- :38-39 "An operation that acts on no one record has no record key; its error's text names what failed."
- :40-41 lets a refusal leave out the caller's key, not the text.
- :42 "A refusal of a request whose fields list what was refused (its issues) needs no text." This exception came with L19 and fits `RequestInvalidError`. It does not fit this error, which has no fields.
- :50-52 makes the text a form clause, not a strict one.

Roadmap, the opposite: docs/knowledge/roadmap.md:647-648 "`IdentityUnknownError` stays empty, so no secret reaches a reply or a log." The lab's file still cites the old lines :657-658.

Neighbours that have a fixed text with no secret:
- application/generic/user/domain/user/user.model.ts:28-31 `return 'no user holds the credential'`
- application/core/chat/domain/run/run.model.ts:72-74 `return 'no failed newest Run to retry in the chat'`

Owner:
- Part 408 ordered texts for `RunActiveError` and `RunNotRetryableError` only.
- Part 292 kept `RequestInvalidError` without a text.
- Nothing in request.md names `IdentityUnknownError`. lab.md:2176 is an agent's assumption: "No: nobody asked, and `docs/knowledge/roadmap.md` says it stays empty."

**code_example**

```ts
// application/generic/identity/domain/identity-claims/identity-claims.model.ts:15
export class IdentityUnknownError extends Schema.TaggedError<IdentityUnknownError>()(
  'IdentityUnknownError',
  {},
  { httpApiStatus: 401 },
) {}
// application/generic/user/domain/user/user.model.ts:28 (the error it is made from)
export class UserNotFoundError extends Data.TaggedError('UserNotFoundError') {
  override get message() {
    return 'no user holds the credential'
  }
}
```

**why_status**

The rule half holds: errors.md:38-39 asks for a text, and none of its exceptions covers this error. The code half does not, and the roadmap says the opposite. No owner decision names this error, and the L6 line that kept it empty is an agent's assumption. The roadmap's reason (no secret may leak) does not require an empty text, since a fixed sentence carries no secret. The pick "the request names no known user" is also true when no cookie was sent; the earlier sketch "no user holds the secret sent" was not.

**remains**

The owner's yes, as it reverses a roadmap line. Then:
1. Add `override get message() { return 'the request names no known user' }` to `IdentityUnknownError`.
2. Cut the `IdentityUnknownError` clause from docs/knowledge/roadmap.md:647-648; the rest of that item, on the assistant's errors and the live check of what reaches the logs, stays.

No rule line changes. By errors.md:46 a getter is never encoded, so the 401 body stays `{ _tag: 'IdentityUnknownError' }`.
The other option is one more Applicability item in errors.md (104 lines, so there is room).

**unverified**

No run was made. That the wire body and the generated client stay unchanged rests on the rule's text and on neighbours such as `RunNotRetryableError`, not on a test. Whether this error's text ever reaches a log or a span today was not checked; the roadmap item itself lists that as not yet done.

**second reader**

none. The rule asks for a text (.claude/rules/effect/errors.md:38-39 "its error's text names what failed"), and no exception covers this error. The code has none, and docs/knowledge/roadmap.md:647-648 says it "stays empty, so no secret reaches a reply or a log". No owner decision names the error; lab.md:2176 is an `[N:ai] Assumed:` line. One nearby owner answer deserves more weight than the first reader gave it: part 292 kept RequestInvalidError without a text because no log, record or span holds that error. Whether that is also true of IdentityUnknownError is unchecked, and it is the best argument for the other option (empty, with the exception written).

Checked: At fb90940794: identity-claims.model.ts:15-19 (`{}`, no getter); identity-authenticator.ts (the one production construction); identity-middleware.layer.ts; errors.md:20-52 and its 104 lines; roadmap.md:640-655; every `get message` in application and apps (11, none for this error); request.md parts 292 and 408; lab.md:2176, 8736, 8758; gaps-reread.md audit-domain-33 and review-effect-14; chat.handler.test.ts:74-81 (the no-cookie 401, body `{ _tag }` alone) and api.generated.ts:16. No later step touched it.

## Item 2: open

**plain**

A test over real Postgres calls a repository's write (`ChatRepository.insert`, `UserRepository.insert`) and then checks what was stored. It can read the row back with the repository's own `getOne`/`select`, or with a Drizzle statement written in the test itself. The choice is whether every such test must use its own statement, or whether both ways stay allowed.

**today**

RULES: nothing picks a side, and one line leaves the choice open on purpose.
- .claude/rules/tests/backend.md:37 (backend-behaviour-proven-on-the-backend, strict): "a repository's round trip of its rows is the code's own and has its case;"
- backend.md:55, same rule: "Which of the open entries a case takes is not covered here." The file's last commit is L10.7 (72103515ae, 2026-12-25), before L19 and L20, so the text the gap quoted still stands.
- .claude/rules/tests/effect.md:91-93 (effect-test-comparators) says only how rows are compared: "a row or rows a storage read or an update returns ... encoded through their shape". It does not say who reads them.
- .claude/rules/tests/cases.md:79 (case-reads-whole): "A read the check needs ... is part of what the case checks". Neutral.

CODE: both forms, split by module.
- Own statement: user.repository.e2e.ts:35-39 `readUsers`, used at :50, :61, :81; llm-usage.repository.e2e.ts:99-103 `readUsages`; llm-price.repository.e2e.ts:37-41 `readPrices`.
- The repository's own read: chat.repository.e2e.ts:92 `assertSchemaEquals(Chat, yield* chats.getOne(keyOf(made)), made)`, as do all 8 insert, delete and update cases of that file.
- Mixed: run.repository.e2e.ts has 4 cases that also read the raw row by `rowOf` (:95-98; used at :170, :204, :333, :378) and 6 that use only `getOne` or `count` (:178, :214, :231, :277, :294, :346). message.repository.e2e.ts:143 reads `db.select().from(messageTable)`, while its list case at :180 uses `messages.select`.

OWNER: no recorded word on it. L19's notes (lab.md:8439-8443) list it among ends that "need a choice of the owner", and part 472's "ok" covered L19's group A and its three questions, not L20.

**code_example**

```ts
// application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:89 (the repository's own read)
const inserted = yield* chats.insert(made)

assert.strictEqual(inserted, made)
assertSchemaEquals(Chat, yield* chats.getOne(keyOf(made)), made)

// application/generic/user/__e2e__/infra/data/user.repository.e2e.ts:47 (the test's own statement)
const inserted = yield* users.insert(ada)

assert.strictEqual(inserted, ada)
assertSchemaEquals(Schema.Array(User), yield* readUsers, [ada])
```

**why_status**

No rule line, CLAUDE.md line or owner decision states it one way, and the code is written both ways. Steps L21 to L28 did not touch it. One point for the decision: the pick's stated gain is a column mapped wrong in both directions being caught. `readUsers`, `readUsages` and `readPrices` decode through `SchemaRowCodec.decodeMany`, the same codec family the repositories use, so they would share a codec or model mistake. Only a raw row compared to literals (message.repository.e2e.ts:143, `rowOf` in the run's tests) is independent of it. If that gain is the reason, the rule should ask for the raw row, not just "the test's own statement".

**remains**

The owner's choice.
(a) Both ways stay allowed: no edit is needed, and the item closes as decided.
(b) The test's own statement:
- backend.md:37 gains the clause the gap sketched ("a write's case reads the row by a statement of the test's own, the repository's read having its case over a row it did not write"), and :55 excludes this choice. The file is 59 lines, so there is room.
- By my count 15 cases of the chat module change: 8 in chat.repository.e2e.ts, 6 in run.repository.e2e.ts, 1 in message.repository.e2e.ts.
- The clause should say whether it also binds a flow's case (reply-to-message.use-case.e2e.ts:73 reads by `chats.getOne`) and object storage (kernel/data/__e2e__/file/file.repository.e2e.ts:119 checks a delete by `selectOne`).

**unverified**

That a wrong mapping in both directions passes today's chat cases is reasoned from the code, not run; the gap's readers did not run it either. The count of 15 is by reading, not by a tool.

**second reader**

The status holds; I found no rule, CLAUDE.md line or owner word that decides it. Three things the first reader left out, none of which changes the verdict:
(1) docs/knowledge/roadmap.md, in the list around :1108-1130, already has an open item from L12 on these helpers: "helpers of two e2e files that read a table back for their cases (`seedUsers`, `readUsages`, `readPrices`), and the read-back in 'of $name stores it whole', left as the Shape's Assumed (e) decided ... open". A decision here should be made together with that item.
(2) .claude/rules/tests/cases.md (the Applicability item on what a backend decides, in the :40-56 block) also leaves the choice out on purpose: "over which backend and through which entry those cases run is not covered here". So backend.md:55 is not the only line that does so. If the pick is taken, check that this line does not then read as a contradiction.
(3) The "split by module" picture has one more raw read: user.repository.e2e.ts:96 selects the credentials table undecoded, so the user module already holds both a raw read and a model-decoded one.
The first reader's warning holds: readUsers, readUsages and readPrices decode through SchemaRowCodec.decodeMany, so "the test's own statement" alone does not make a read independent of the codec and model.

Checked: At fb90940794: tests/backend.md whole (:37, :55 read as quoted; last commit 72103515ae, L10.7), tests/effect.md :80-119, tests/levels.md, tests/cases.md :40-56, tests/doubles.md :25-110. The gap's text in rules-carry-the-form.md:94 and gaps-reread.md:173-177. The case lists and read calls of the chat, run, message, user, llm-price and llm-usage repository e2e files: 8 chat write cases, 10 run write cases of which 4 also use rowOf, and 1 message list case, so the count of 15 holds by reading. The bodies of readUsers and rowOf, and the delete case of file.repository.e2e.ts. A search of request.md, lab.md, the rules, CLAUDE.md files and docs/knowledge for read-back, own statement, round trip and getOne; lab.md:8439-8456 and :8732-8758. Nothing was run.

## Item 3: open

**plain**

Some changes replace a single field but are allowed only after a check, for example "edit the note unless the order is shipped". The check sits in a policy, and one static function (the act) joins the check and the change. The choice is where the changed copy is made: inside the act itself, or in a one-line function of the model's `…Factory`.

**today**

Two lines of .claude/rules/principles/business-rules.md (120 lines, the limit) still answer differently, and neither names this case:
- `business-rule-is-pure`, :34-36: "a value made otherwise (copied, a plain pick of fields, wrapped in its field's type …) is no rule and is made by its caller as any other step (`OrderFactory.note(text)` → `{ note: Option.some(text) }`)".
- `act-that-refuses-is-one-static`, :61-62: "Each check sits in a policy, and the value it lets be made in a factory, which refuses nothing."

L19 edited the second rule (a group of its own, the quota line) but left that sentence's meaning as it was. Its Tier, :77-78, makes "the split into policy, factory and combining group" form only; the strict part is that the value reaches a write only through the act.

Owner's words nearby, given for changes with no check:
- Part 163: "for simple stuff just inline such things. Because it seems like factory that is not related to business rules."
- Part 177, item 1: he answered "OK" to "домен строит значение только там, где его создание решает правило?" (the domain makes a value only where making it decides a rule).

Code: no such edit exists. The three acts that can refuse all make a new record or move a status, through a factory:
- message-admission.ts:16-18 (`MessageFactory.createUserMessage`)
- run-retry.ts:20-24 (`RunFactory.createRetryRun`)
- run-pickup.ts:27-39 (`RunFactory.moveToStarted`, `moveToFailed`)

The one-field edits (rename, automatic title, cut context) have no policy and are written inline by their caller, e.g. user-chat-controller.ts:109. The automatic title is limited by a condition in the read and the write, which :41-43 gives to the use case.

**code_example**

```ts
// application/core/chat/domain/message/message-admission.ts:16 (a guarded act: check, then a factory)
ChatPolicy.ensureNoActiveRun(chat).pipe(
  Result.map(() => MessageFactory.createUserMessage(chat, parts)),
)
// application/core/chat/controllers/user-chat-controller.ts:109 (a one-field edit with no check: inline)
return yield* chats.update(new Chat({ ...chat, title: Option.some(title) }))
// the open case, in the rules' example domain, not in the code:
//   in the act:    Result.map(() => new PlacedOrder({ ...order, note }))
//   in a factory:  Result.map(() => OrderFactory.<name to invent>(order, note))
```

**why_status**

No rule line settles it, and no owner decision covers an edit that a check guards. It is not moot, because the two sentences still stand and read two ways, but it has no live case: it came from a module drafted as an experiment, never from the project's code. The drawn pick ("in a factory") follows the letter of :61-62 but goes against the direction of parts 163 and 177, under which a copied field decides no rule and needs no factory function. The gap's own sketch chose the other side, the act itself.

**remains**

The owner's choice, then one clause in business-rules.md:61-62. Either:
- in the act: ", or, where its making decides no rule (one field replaced), in the act itself", or
- in a factory: a few words saying that a copy a check guards goes to a factory too.

The file is at its 120-line limit, so the clause must fit the existing lines or replace something. No code changes either way. Leaving it until the first real case is also possible: nothing breaks today, and the split is a form clause.

**unverified**

none for the text and the domain code of the application modules. For scripts/ only the policies' signatures were listed; the rule itself exempts scripts from the act form (:64-65).

**second reader**

The status holds, but the answer misses three things. (1) lab.md:12855-12858, `[D]` parts 165 and 177, records the owner's answer as project-wide: "the domain makes a value only where making it decides a rule (a refusal, a status set or moved, a value none of its inputs holds, a choice between outcomes); any other is written at its call". business-rules.md says likewise "Making a value decides a rule where it refuses". A guarded edit does refuse, so it belongs to the domain's act and not to a bare caller; only act or factory is left open. (2) lab.md, part 414 (2026-12-25), later than parts 163 and 177: his "ok" is read as "`ChatFactory.createChat` for the chat alone, with the one phrase of `business-rule-is-pure`". The factory came back for a new record only, so the direction against a factory for a one-field copy still stands. (3) application/CLAUDE.md gives factory names only as "`<Model>Factory`, pure (`create<What>`, `moveTo<Status>`)". The drawn pick, "in a factory", would therefore also need a name pattern for an edit there, not only a clause in business-rules.md.

Checked: At fb90940794: business-rules.md whole (`business-rule-is-pure`, `act-that-refuses-is-one-static` and their Tiers); message-admission.ts, run-retry.ts, run-pickup.ts, run-factory.ts, chat-factory.ts, chat-context-cutter.ts and chat-context-factory.ts (no guarded one-field edit exists; the only domain statics answering a `Result` refusal are the three acts and their policies); user-chat-controller.ts:109; application/CLAUDE.md rule-group lines; request.md parts 162-165, 177, 178, 390, 408; lab.md:5306, 12829-12868, 15139-15147, part 414; gaps-reread.md:123-126 (judge-5, whose sketch chose the act).

## Item 4: open

**plain**

A recorder is a test double that keeps the calls it received, so the test can check them. Nearly all shared recorders (`recordChatWrites`, `recordMessages`, `recordRemovals`) are plain functions that make their `Ref` with `Ref.makeUnsafe`, so a test can call them before its effect starts. `recordSpawner` in `scripts` is instead an effect the test must `yield*`; the choice is whether to write the plain form into a rule and change `recordSpawner` to it.

**today**

RULES: they ask for one form but never say how a recorder is built.
- .claude/rules/tests/effect.md:53 (effect-double-is-a-layer): "or a recorder that keeps its calls in a `Ref`"
- effect.md:65: "every recorder takes one form, read with `yield*` like any other value the case reads."
- effect.md:67 (Tier): "form: `Layer.mock` or a recorder in a `Ref`"
- No line under .claude/rules or in a CLAUDE.md names `makeUnsafe` (git grep over them: no hit). The file changed in L19.16 and L19.27, but these lines did not.
- application/CLAUDE.md:106 gives the name and the answer, not the construction: "a recorder `record<Thing>()` → `{ …, layer }`, a repository's → `{ …, mock }`".
- scripts/CLAUDE.md:39 names the odd one: "doubles of the spawner (`recordSpawner`)".
- docs/knowledge/testing.md:78 shows `const found = Ref.makeUnsafe(order)`, but for scripted reads, and a doc holds no requirement.

CODE:
- Nine shared recorders are plain functions over `Ref.makeUnsafe`: `recordChatAssistant` (chat-assistant.test-fake.ts:15), `recordChatWrites`, `recordChatReads`, `recordMessageWrites`, `recordRunWrites` (chat-repository.test-fake.ts:53, :98, :135, :149), `recordLlmUsageSums` (llm-usage-repository.test-fake.ts:10), `recordBilledOwners` (user-llm-usage-meter.test-fake.ts:9), `recordMessages` (queue.test-fake.ts:16) and `recordRemovals` (scripts/__tests__/testing/cli.test-layer.ts:35).
- One departs: spawner.test-fake.ts:19 `export const recordSpawner = Effect.fnUntraced(function* (` with :23 `const calls = yield* Ref.make<...>([])`. It has 30 calls in 6 test files.
- `recordLogs` (packages/testing/log.test-fake.ts:28) keeps a plain array; the rule's Applicability says a logger is no double.

OWNER: no word on the recorder's form. Part 491 bears on whether to touch `scripts`: "for thigs which we dicussed for "tools" don't need to overengenering".

**code_example**

```ts
// scripts/__tests__/testing/spawner.test-fake.ts:19 (an effect)
export const recordSpawner = Effect.fnUntraced(function* (
  exitCode: number = 0,
  answers: Readonly<Record<string, Answers>> = {},
) {
  const calls = yield* Ref.make<ReadonlyArray<ReadonlyArray<string>>>([])

// scripts/__tests__/testing/cli.test-layer.ts:35 (a plain function)
export function recordRemovals(content: string) {
  const removed = Ref.makeUnsafe<ReadonlyArray<string>>([])
```

**why_status**

Neither half of the pick is done: no rule states the form, and `recordSpawner` still departs. What is settled is only the recorder's name and what it hands back (application/CLAUDE.md:106, corrected in L19). Nine of ten agreeing is no proof by itself (difference-ends-in-rule-or-code). The clause is of tier form, so it costs consistency, not a bug.

**remains**

If the pick is taken:
1. .claude/rules/tests/effect.md:53 says a recorder that several cases share is a plain function called before the case's effect, its `Ref` made by `Ref.makeUnsafe`, so the case's `Effect.provide` can take its layer. The file is at 119 of 120 lines, so the bullet at :65 goes to pay for it, as the gap's sketch says.
2. The clause must bind only a shared recorder. The gap's second reader noted that many cases make a `Ref` in their own body, for example packages/aws/queue/__tests__/queue-poll.test.ts:148 `const asked = yield* Ref.make<...>([])`.
3. `recordSpawner` becomes a plain function over `Ref.makeUnsafe`, and its 30 calls lose `yield*`, in 6 files under scripts/__tests__/stage and scripts/__tests__/worktree.
The other end: leave the form unstated and close the item, given part 491.

**unverified**

That `recordSpawner` as a plain function compiles and its tests stay green was not run (reading task). I did not read the build of L29, which is outside this revision, so I cannot say whether it changes these files.

**second reader**

The status holds: no rule states the construction and recordSpawner still departs. But the owner's side is under-read, and three facts are missing:
(1) The first reader quotes part 491 from request.md only as something that "bears on" the choice. lab.md:15763 onward (Knowledge, [D] 2026-12-26, part 491) records how it was read: "the measure for each open choice on the tools and their tests: the simpler and smaller option is taken without a further question, a choice that edits a rule or a `CLAUDE.md` line still put to him". My inference: under that reading the recordSpawner half (30 calls in 6 files under scripts/) falls to the smaller option, leaving it as it is, and only the rule half is still a question for the owner. This is the session's reading of his words, not a decision about recorders.
(2) If the rule is written, tests/effect.md loads on scripts/**/__tests__/** (its :8), so recordSpawner would become a departure from it unless the clause exempts it or the tools' tests. The two halves cannot be settled separately without saying so.
(3) docs/knowledge/roadmap.md:850-851 has an open item that weighs against the pick: "recorders hold their `Ref` outside a layer, so a shared `layer(…)` block would share calls" (it cites Effect's ai-docs/src/09_testing/20_layer-tests.ts, where the Ref is made inside a layer). Writing the Ref.makeUnsafe form into a rule fixes that limit, and the roadmap line would need an end.
Also, docs/knowledge/testing.md:66 already tells people "a record<Thing>() Fake, or a Ref in the file until shared", which supports binding only shared recorders.

Checked: At fb90940794: tests/effect.md whole (119 lines; :53, :65, :67 as quoted), tests/doubles.md :25-110, application/CLAUDE.md:106, scripts/CLAUDE.md:37-40. spawner.test-fake.ts whole (:19 Effect.fnUntraced, :23 yield* Ref.make) and recordRemovals in cli.test-layer.ts. A grep of every exported record* function: nine plain functions over Ref.makeUnsafe plus recordLogs and recordSpawner; the call count of recordSpawner is 3+5+1+1+4+16 = 30 in 6 files. A grep of Ref.make over the code: in-body Refs in queue-poll, message-queue, queues and s3.client tests. No hit for makeUnsafe under .claude/rules or in a CLAUDE.md. The gap in rules-carry-the-form.md:84 and gaps-reread.md:160-164; roadmap.md:835-855; testing.md:60-80; request.md parts 483-491; lab.md Knowledge on parts 484, 490 and 491. Nothing was compiled or run.

## Item 5: partly

**plain**

A chat's stored context has two parts, the summary text (`compacted`) and the message replies start from (`headMessageId`), and one without the other makes no sense. `ChatContext` holds both in one struct, and `Chat.context` is that struct or nothing, so a half-filled context cannot be built. The choice is whether to write this as a rule: fields present or absent together are one optional struct, never two optional fields.

**today**

CODE: it agrees, by this one example.
- application/core/chat/domain/chat-context/chat-context.model.ts:9-12 declares `ChatContext = Schema.Struct({ compacted: Schema.String, headMessageId: MessageId })`.
- application/core/chat/domain/chat/chat.model.ts:39: `context: Schema.OptionFromNullOr(ChatContext).pipe(Model.Sensitive),`
- kernel/data/chat/chat.table.ts:26 stores it as one column: `context: jsonb().$type<ChatContext>(),`
- A search for optional fields in application, kernel, packages, runtime, scripts and apps, tests left out, found no pair of the codebase's own that is always filled together but declared apart.

RULES: none states it.
- .claude/rules/effect/schemas.md:49-58 (absence-spelled-by-its-kind) covers one value at a time: "a model's value that may be missing is an `Option`". Its Tier (:77-79) names no grouping. L19 edited this file, but not this rule.
- .claude/rules/principles/business-rules.md:104-111 (fields-by-status-are-a-union) covers only fields "that differ by its status, or by a fixed kind"; a chat's context has neither.
- .claude/rules/data/models.md:65-66 (effect-model-variants, L19): "a value one JSON column holds a `Schema.Struct`". That gives the form once the value is one column, not the duty to group.
- .claude/rules/data/tables.md:28-30 (invariant-held-by-the-database) covers columns kept together, by a `check`, "though the model checks no such relation"; both its examples hang on a status.
- docs/knowledge/architecture.md:237 lists a struct as a form of value object, but a doc holds no requirement.

OWNER: parts 142 and 148 discuss value objects (the tokens limit, the message's text, `RunUsage`'s counters), not this. No decision found.

**code_example**

```ts
// application/core/chat/domain/chat-context/chat-context.model.ts:9
export const ChatContext = Schema.Struct({
  compacted: Schema.String,
  headMessageId: MessageId,
})

// application/core/chat/domain/chat/chat.model.ts:38
/** None until the chat's context is cut: a reply then sends every message. */
context: Schema.OptionFromNullOr(ChatContext).pipe(Model.Sensitive),
```

**why_status**

Only the code holds it, by one example, and code written one way is no proof (difference-ends-in-rule-or-code). No rule, CLAUDE.md line or owner decision states the requirement. L19 wrote the neighbouring line in models.md about a JSON column's value, but left the grouping to L20.

**remains**

No code change. If the pick is taken, one more item in the Requirement of absence-spelled-by-its-kind (.claude/rules/effect/schemas.md, after :58), near the gap's sketch: "fields present or absent together, with no status or kind that decides them, are one optional value of a struct, never an optional field each (`carrier`, `trackingNumber` → `tracking`, an `Option` of `{ carrier, trackingNumber }`)", and the clause named in the strict part of its Tier (:77-79). The file is 107 lines, so it fits under 120. The new line should keep its "no status or kind" limit, so it does not clash with fields-by-status-are-a-union or with the status examples in tables.md:28-30. The other end: write nothing, since only one place in the code has met the case.

**unverified**

The search for other fields filled together was a pattern search over field declarations plus reading the candidates. A pair whose link shows only in how values are filled could be missed. That an agent without the rule would write two optional fields is the gap's reasoning, not run.

**second reader**

The status holds: only the code agrees, by one example, and no rule states it, so "partly" rests on code alone and the owner's choice is still needed. Two points are missing:
(1) "No decision found" skips request.md:108, in the task text of the lab's opening request: "Keep value objects (ChatTitle, ChatContext, RunUsage, RunFailure, branded IDs) immutable and self-validating." It names ChatContext as a value object to keep, so it backs the code's present form. It does not state the general requirement, so it does not settle the item.
(2) The clause the first reader offers takes the gap's example (`carrier`, `trackingNumber` → `tracking`), and that example contradicts the clause's own limit "with no status or kind that decides them". Everywhere else in the rules a tracking number is the field a status decides: data/tables.md:28-30 ("a tracking number present exactly when the status is shipped") and data/models.md:109-115 (`trackingNumber: NeverFilled`, filled only by `ShippedOrder`). Used as written, it would send one field to two rules (fields-by-status-are-a-union and absence-spelled-by-its-kind). The first reader saw that the line must not clash with those examples but kept the clashing one. If the pick is taken, the example must be a pair no status decides.

Checked: At fb90940794: effect/schemas.md:40-107 (107 lines; absence-spelled-by-its-kind and its Tier name no grouping), business-rules.md fields-by-status-are-a-union, data/models.md whole (120 lines; :65-66 as quoted), data/tables.md:15-50. chat-context.model.ts, chat.model.ts:35-50, chat.table.ts (context is one jsonb column). A search of Option, NullOr, optionalKey and `?:` fields over application, kernel, packages, runtime, scripts and apps without tests. I opened the candidates LlmUsage (no optional field) and UploadState in s3.client.ts:77-83 (`held` and `uploadId` are two Options; by the comment and the initial state a part is held back before an upload need exist, so I do not read them as a pair filled together; the fold itself was not opened). The gap in rules-carry-the-form.md:109 and gaps-reread.md:194-197; architecture.md:232-240; a search of request.md and lab.md for ChatContext, value object and optional.

## Item 6: partly

**plain**

A stored record's model (`Chat`, `QueuedRun`, `LlmPrice`) is an Effect class whose constructor checks its fields. TypeScript also accepts a plain object with the same fields, such as `{ ...chat, title }`, which skips those checks. The choice is whether a rule says outright that such a value, a changed copy included, is always made with `new Chat({ … })`.

**today**

No rule states it for a stored model. A search of .claude and every CLAUDE.md for `constructor`, `factory` and `plain spread` finds only near lines:
- .claude/rules/data/models.md:28-29 (`stored-record-declared-once`): "A read model … is a plain schema built by its constructor; so is a record no table holds (a request)." This covers what is not stored.
- .claude/rules/data/models.md:50: "A read model is built by its constructor over the storage's row."
- .claude/rules/data/repositories.md:93-94 (`update-takes-the-record-just-read`): "it is made from a read right before the write (`new PlacedOrder({ ...order, note })`)". The example was the plain spread `{ ...order, note }` until L19; now it teaches the constructor, but only as an example.
- .claude/rules/tests/cases.md:91-92 (`fixture-is-a-default-and-its-variants`): "a valid value built through the model's own constructor". Tests only.

Compiler: since L24.9 (owner's OK, part 482, decision 10) tsconfig.base.json:76 `"schemaClassMissingBrand": "error"` makes every `Schema.Class` carry a brand, so a plain object no longer stands for a read model. docs/knowledge/tooling.md says of it: "It never reads a `Model.Class`". Stored models are therefore still open to a plain object.

Code: every production place I found that makes or copies a stored model uses `new`:
- user-chat-controller.ts:109, title-chat.use-case.ts:63, reply-to-message.use-case.ts:126, ask-message.use-case.ts:89
- run-factory.ts:26-55, message-factory.ts:37 and :45, chat-factory.ts:13
- llm-usage-pricing.ts:46 and :64, refresh-llm-price.use-case.ts:46 and :50, register-user.use-case.ts:28
- chat.repository.ts:92, llm-price.repository.ts:55

Line counts at this revision: data/models.md 120 (the limit, .claude/CLAUDE.md:96), business-rules.md 120, repositories.md 117, schemas.md 107.

**code_example**

```ts
// application/core/chat/controllers/user-chat-controller.ts:108
const chat = yield* chats.getOne({ id, userId })
return yield* chats.update(new Chat({ ...chat, title: Option.some(title) }))
// what no rule and no compiler check refuses today:
// return yield* chats.update({ ...chat, title: Option.some(title) })
```

**why_status**

The code agrees everywhere I looked, and one rule's example now shows the constructor. But no rule or CLAUDE.md line requires it for a stored model, and no owner decision does. Code written one way is no proof by itself (`difference-ends-in-rule-or-code`). Two parts of the original gap are closed: the wrong example in repositories.md, and read models, now held by the brand.

**remains**

One requirement line, for example: "a stored model's value, a changed copy included, is made by its class's constructor (`new Order({ ...order, note })`), never by a plain spread its type accepts".

Its home by subject is data/models.md, where the second reader of the gap also sent it (not schemas.md, whose rule is about one value's own constraint). That file is full at 120 lines, so one or two lines must be cut or joined there first. repositories.md has three lines free, but its rule covers only the record handed to an update.

No code change is needed.

**unverified**

Whether a plain spread compiles as a `Chat` was not run; it follows from `Model.Class` taking no brand parameter at the pin (VariantSchema.ts:495-511). The harm the gap names is only partly true from reading the code: `match` and `isAnyOf` of a tagged union compare the tag alone (Schema.ts:6510), and an update's value goes through the update variant's constructor before the write (`makeRowWith` in packages/schema/schema-row-codec.ts), so a bad field would probably still die at that write. Test files were searched by pattern, not read one by one.

**second reader**

none on the status: only the code agrees, and no rule or CLAUDE.md line requires it for a stored model. One detail on the wording: .claude/rules/data/repositories.md:93-94 is in a strict rule's Requirement, "it is made from a read right before the write (`new PlacedOrder({ ...order, note })`)". So a changed copy handed to an update is already shown in the constructor's form there, though the sentence requires only the fresh read. What stays unstated is every other stored value (a new record, a value never updated) and the constructor as the requirement itself.

Checked: At fb90940794: data/models.md whole (120 lines; :28-29 and :50 cover read models and unstored records only); repositories.md:88-102; effect/schemas.md:12-47; tests/cases.md:86-100; application/CLAUDE.md:55-110 (no such line); a grep of `constructor` and `new X({ ...` over .claude and the CLAUDE.md files. Production makers all use `new`: user-chat-controller.ts:109, title-chat:63, reply-to-message:126, ask-message:89, run-factory, message-factory, chat-factory, llm-usage-pricing, refresh-llm-price, register-user, chat.repository.ts:92, llm-price.repository.ts:55. tooling.md:677-683 ("It never reads a `Model.Class`"), tsconfig.base.json, request.md:4854, VariantSchema.ts:495-512 (no brand parameter), and schema-row-codec.ts `makeRowWith` (an update is checked again at the write). That a plain spread compiles as a `Chat` was not run.
