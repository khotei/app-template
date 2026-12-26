# The `Later` items marked "ends in L3", checked at `d48bad94ce`

Each item of `lab.md`'s `Later` that said "ends in L3" and was not yet marked ended, as it stood
at `d48bad94ce` (the line is its first line there), with the verdict of a first reader and of a
second one told to refute it (eight `researcher` agents on `opus medium`, 1,159,792 tokens). The
two agreed on all 46. `L3.28` took the items out of `Later` or rewrote what is left of them.

## Line 1534: The writers go through the repositories

The item as it stood:

> - The writers through the repositories:
>   - which rules: `one-repository-per-record` (`one-owner-per-record` until `L3.22`), `command-runs-in-its-use-case` (`module-flow-in-its-own-service` until `L3.22`), `one-unit-per-actor-and-aggregate`;
>   - where: `application/CLAUDE.md:57-58`;
>   - status: open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/records.md:18 (one-repository-per-record): "each kind of record has one repository, and no code reaches those records past it"; records.md:42-43 (command-runs-in-its-use-case): "Every write of an aggregate's records but a plain act's is a step of such a use case"; .claude/rules/principles/flows.md:65 (one-unit-per-actor-and-aggregate): "A plain act, one write statement with no rule, is forwarded to its repository, after the root's read where one is made"; application/CLAUDE.md:72-73: "chat's `Chat` with `Message` and `Run`, each command's writes in its use case and a plain act in its controller". Code agrees: application/core/chat/use-cases/ask-message.use-case.ts:59-60 and application/core/chat/controllers/user-chat-controller.ts:93,115,125.
- **The second reader** (agrees): .claude/rules/principles/records.md:18 "each kind of record has one repository, and no code reaches those records past it"; records.md:42-43 "Every write of an aggregate's records but a plain act's is a step of such a use case"; .claude/rules/principles/flows.md:65-66 "A plain act, one write statement with no rule, is forwarded to its repository, after the root's read where one is made"; application/CLAUDE.md:72-73 "Aggregates: chat's `Chat` with `Message` and `Run`, each command's writes in its use case and a plain act in its controller". All three rules and the CLAUDE.md line the item names now state the form; ChatAggregator and ChatStore are gone from it. The controller (createChat, renameChat, deleteChat) and the ask and reply use cases write through repositories. Blame: L3.22.

## Line 1538: The controller fronts askMessage and retryMessage

The item as it stood:

> - The controller fronting `askMessage` and `retryMessage` (owner, part 24):
>   - which rule: `one-unit-per-actor-and-aggregate`'s Applicability, "a command that orders more than one call … is not forwarded through this unit";
>   - status: open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/flows.md:67-69 (one-unit-per-actor-and-aggregate, Applicability): "A command that orders more than one call (a check and a write, writes of several records, a send) is forwarded to its use case as one call"; the old "is not forwarded through this unit" is gone. flows.md:58-60 adds "and forwards its commands (`cancelOrder`)" (L3.25). Code: application/core/chat/controllers/user-chat-controller.ts:155-167 forwards to asks.ask and retries.retry.
- **The second reader** (agrees): .claude/rules/principles/flows.md:68-69 "A command that orders more than one call (a check and a write, writes of several records, a send) is forwarded to its use case as one call". The L3 diff removes "is not forwarded through this unit". The Applicability changed in L3.22; L3.25 (flows.md:58-60, 69) added "forwards its commands (`cancelOrder`)" to the Requirement and the two-module exception. UserChatController.askMessage and retryMessage forward to asks.ask and retries.retry.

## Line 1541: The controller's verbs (createChat, listChats, getChat, listMessages)

The item as it stood:

> - The controller's verbs (`createChat`, `listChats`, `getChat`, `listMessages`, …):
>   - which rules: the `Controller` row of `name-carries-its-role` (`getOne`, `list`, `get<Child>s`) and `verb-marks-the-kind-of-work` (`list` takes no where), both form;
>   - status: open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/names.md:57 (name-carries-its-role, Controller row): "`get<Model>`, `list<Model>s`, a plain act's verb with its model (`rename<Model>`), the command it forwards (`cancelOrder`)"; names.md:80-81 (verb-marks-the-kind-of-work): "`list` reads every record under the one user or parent it is given, or a browsed page (`listLines({ orderId })`)", replacing "`list` takes no where". Code: application/core/chat/controllers/user-chat-controller.ts:51-80.
- **The second reader** (agrees): .claude/rules/principles/names.md:57 "`get<Model>`, `list<Model>s`, a plain act's verb with its model (`rename<Model>`), the command it forwards (`cancelOrder`)" replaces `getOne`, `list`, `get<Child>s`; names.md:80-81 "`list` reads every record under the one user or parent it is given, or a browsed page (`listLines({ orderId })`)" replaces "`list` takes no where". Both rules the item names are changed, and every controller method (createChat, listChats, getChat, listMessages, getMessage, getRun, renameChat, deleteChat, askMessage, retryMessage) fits the row. Blame: L3.22.

## Line 1547: One use case per intention inside a module

The item as it stood:

> - One use case per intention inside a module:
>   - which rule and lines: `name-carries-its-role`'s `<Verb><Object>UseCase` (written for flows over modules), `application/CLAUDE.md:33-34`, glossary `:379`;
>   - status: open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/names.md:38 (name-carries-its-role): "A use case is `<Verb><Object>UseCase`, its one method that verb" (was "A flow over modules is"), L3.22; application/CLAUDE.md:49-50: "A use case of one module sits in its `use-cases/`; one over modules in `application/use-cases/<verb>-<object>.use-case.ts`, with its manifest lines; none exists yet", L3.22; docs/knowledge/glossary.md:383 "The unit that runs one command, `<Verb><Object>UseCase`" and :387 "A module's own sits in its `use-cases/`", L3.23.
- **The second reader** (agrees): All three places are changed. .claude/rules/principles/names.md:38 "A use case is `<Verb><Object>UseCase`, its one method that verb" (was "A flow over modules is"). application/CLAUDE.md:49-50 "A use case of one module sits in its `use-cases/`; one over modules in `application/use-cases/<verb>-<object>.use-case.ts`". docs/knowledge/glossary.md:383 "The unit that runs one command, `<Verb><Object>UseCase`" and :387 "A module's own sits in its `use-cases/`". The rule and CLAUDE.md lines are L3.22, the glossary L3.23.

## Line 1550: The .service suffix dropped from chat

The item as it stood:

> - The `.service` suffix dropped from chat:
>   - which rule and line: the closed suffix list (`.claude/CLAUDE.md:58`) and `name-carries-its-role` (a file's suffix comes from that list); `.service` fits these files, and the owner's word (part 22) is the reason;
>   - status: open, ends in L3, where the list says where `.service` still stands (usage, user).

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** application/CLAUDE.md:12-13: "`controllers/` and `services/` (a file `<name>.ts`, no suffix, the folder naming the kind)"; application/CLAUDE.md:16-18, on user, usage and identity: "Their services are `.service`"; .claude/rules/principles/names.md:47-48 (name-carries-its-role): "A file in a folder the project's instructions name for one kind of unit takes the suffix they give that folder, which may be none". The closed list (.claude/CLAUDE.md:58) still holds `.service`; where it stands is said in application/CLAUDE.md:18, not in the list itself.
- **The second reader** (agrees): application/CLAUDE.md:12-13 "`controllers/` and `services/` (a file `<name>.ts`, no suffix, the folder naming the kind)"; :18 "Their services are `.service`", said of user, usage and identity; :63 "a script's `<topic>.service.ts`"; .claude/rules/principles/names.md:47-48 "A file in a folder the project's instructions name for one kind of unit takes the suffix they give that folder, which may be none". Together they allow chat's suffix-less files and say where `.service` stands; `git ls-files` shows `.service.ts` only in user, usage, identity and scripts. One difference of form: the item expected the suffix list itself (.claude/CLAUDE.md:58) to say this, and that list is unannotated; the fact has its one home in application/CLAUDE.md, so nothing of substance is open. Blame: L3.22.

## Line 1553: The folders and the import order

The item as it stood:

> - The folders and the import order:
>   - where: `application/CLAUDE.md:7-22`, including the condition at `:16-17`, which is carried over;
>   - status: open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** application/CLAUDE.md:7-15 states chat's layout (`domain/`, `use-cases/`, `controllers/`, `services/`, `infra/`) and :22-25 its order: "Inside chat's layout, `domain/` imports none of its other folders; `infra/` imports its `domain/`; ... `use-cases/` import those and `services/`; `controllers/` import those and `use-cases/`". The condition is carried over at :23-24: "`infra/queues/` or `infra/adapters/` only in a role service a process provides one for". The older layout is at :16-18 and :26-28. The # and workspace imports of chat's non-test files, listed by git grep, follow this order.
- **The second reader** (agrees): application/CLAUDE.md:7-15 gives chat's layout and :22-25 its order: "`services/` import `domain/`, `infra/data/` and `infra/settings/`, and `infra/queues/` or `infra/adapters/` only in a role service a process provides one for; `use-cases/` import those and `services/`; `controllers/` import those and `use-cases/`". The condition the item wants carried over is at :23-24 for chat and :28 for the older modules, whose layout is at :16-18 and order at :26-28. I listed the # and workspace imports of every non-test chat file; none breaks the order. Blame: L3.22.

## Line 1556: ChatAssistant's folder named infra/adapters/

The item as it stood:

> - `application/CLAUDE.md:60`: "`ChatAssistant`, in the chat's `adapters/`" → `infra/adapters/`. Open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** application/core/chat/CLAUDE.md:3: "`ChatAssistant`, in `infra/adapters/`, is the module's one adapter to the language model"; the line was moved there from application/CLAUDE.md, which no longer holds it. Code: application/core/chat/infra/adapters/chat-assistant.llm.ts.
- **The second reader** (agrees): application/core/chat/CLAUDE.md:3 "`ChatAssistant`, in `infra/adapters/`, is the module's one adapter to the language model". The L3 diff removes the old "in the chat's `adapters/`" line from application/CLAUDE.md, and the file is application/core/chat/infra/adapters/chat-assistant.llm.ts. Blame: L3.22.

## Line 1557: Service roles that name no chat unit (Messager, Replier, Generator)

The item as it stood:

> - The roles no longer naming any chat unit:
>   - where: `application/CLAUDE.md:38-50`, `:81-82` (`Messager`, `Replier`, `Generator`, "the api's `<Model>Messager`");
>   - status: open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** application/CLAUDE.md:54-64 lists the roles `Refresher`, `Limiter`, `Meter`, `Authenticator`, `Calculator`, `Reader`, `Summariser`; Messager, Replier, Generator and Builder are gone. application/CLAUDE.md:95-96: "the api's use case stores a command and sends its events; the worker's use case does each event's work", replacing "the api's `<Model>Messager`". `git grep` for Messager, Replier and Aggregator over the CLAUDE.md files, .claude, docs/knowledge and the code finds nothing. Chat's units match: application/core/chat/services/run-limiter.ts, chat-context-reader.ts, chat-context-summariser.ts.
- **The second reader** (agrees): application/CLAUDE.md:54-64 lists only `Refresher`, `Limiter`, `Meter`, `Authenticator`, `Calculator`, `Reader`, `Summariser`; the diff removes Messager, Replier, Generator, Builder, Aggregator and Store as roles. application/CLAUDE.md:95-96 "the api's use case stores a command and sends its events; the worker's use case does each event's work" replaces "the api's `<Model>Messager`". A search of the rules, CLAUDE.md files, docs/knowledge and code finds no Messager or Replier, and no Generator role outside the roadmap, which I left out of that last search; docs/knowledge/glossary.md:334-336 carries the same new role list. Blame: L3.22.

## Line 1560: The rule-group kinds: Move and State go for chat, Factory and the acts come

The item as it stood:

> - The rule-group kinds: `Move`, `State` and the `<Model>Store.update(…, <Model>Move…)` form go for chat; `<Model>Factory` and the acts are added (`application/CLAUDE.md:51-55`). Open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** application/CLAUDE.md:65-69: "`<Model>Factory` (the moves, named for the act, and `build…`, an act's outcome included); ... a domain service `<FirstModel><Operation>` over several models (`ensureAllowed`, `is…`, `build…`, the act's verb); in usage also `<Model>State`". `<Model>Move`, `<Model>StatusInvalidError` and the `<Model>Store.update(…, <Model>Move…)` form are gone from the file. Code: application/core/chat/domain/run/run-factory.ts:31, domain/chat/chat-ask.ts:13, domain/chat/chat-retry.ts:12, domain/message/message-reply.ts:8.
- **The second reader** (agrees): application/CLAUDE.md:65-69 "`<Model>Factory` (the moves, named for the act, and `build…`, an act's outcome included); ... a domain service `<FirstModel><Operation>` over several models (`ensureAllowed`, `is…`, `build…`, the act's verb); in usage also `<Model>State`". The diff removes `<Model>Move`, `<Model>StatusInvalidError` and the `<Model>Store.update(<record>, yield* <Model>Move…)` sentence; State is limited to usage. Chat's groups are RunFactory, ChatAsk, ChatRetry and MessageReply, with no Move or State group. Blame: L3.22.

## Line 1561: The codec and the entities: rows crossed in the repositories, no entity in chat

The item as it stood:

> - The codec and the entities: rows are crossed in the mappers, and the entities are inlined into the repositories (`application/CLAUDE.md:73-75`, `:88-92`, `storage-crossed-in-one-place`). Open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** application/CLAUDE.md:102-103: "Chat's repositories answer the model through `SchemaRowCodec`, with no entity; their where is a pick of the model, which the kernel's `Where.encode` turns into Drizzle's filter"; :84: "A repository, and in user and usage a Store, codes rows only through `SchemaRowCodec`"; :104 limits the entities to user and usage. .claude/rules/data/models.md:43-46 (storage-crossed-in-one-place): "Nothing between the caller's where and the storage's filter copies, picks or tests the where's fields" (was "the service's where"). The item's "mappers" do not exist in chat at HEAD; the crossing is in application/core/chat/infra/data/chat.repository.ts:75,79 and run.repository.ts:68,75.
- **The second reader** (agrees): application/CLAUDE.md:102-103 "Chat's repositories answer the model through `SchemaRowCodec`, with no entity; their where is a pick of the model, which the kernel's `Where.encode` turns into Drizzle's filter"; :84 "A repository, and in user and usage a Store, codes rows only through `SchemaRowCodec`"; :104 limits entities to user's and usage's `data/`. .claude/rules/data/models.md:44 "Nothing between the caller's where and the storage's" filter (was "the service's where"). Every place the item names is covered. Its word "mappers" is outdated: chat has no `.mapper` file, and all three repositories call SchemaRowCodec themselves. Blame: L3.22.

## Line 1562: The move table becomes typed factories

The item as it stood:

> - The move table becomes typed factories (`status-move-is-a-typed-function` (`status-move-is-a-checked-transition` until `L3.22`)). Open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/business-rules.md:58-61 (status-move-is-a-typed-function): "each move is one pure function that takes the record as the variant it leaves, or as the union of the variants whose moves share one target ... and returns the variant it reaches, so a move from a status the set does not allow fails to compile". Code: application/core/chat/domain/run/run-factory.ts:42-53 (start, complete, fail).
- **The second reader** (agrees): .claude/rules/principles/business-rules.md:58-61 "each move is one pure function that takes the record as the variant it leaves, or as the union of the variants whose moves share one target ... and returns the variant it reaches, so a move from a status the set does not allow fails to compile". The old rule id is found nowhere in the rules, CLAUDE.md files, docs/knowledge or code. RunFactory.start(queued: QueuedRun): StartedRun, complete(started: StartedRun, …): CompletedRun and fail(active: ActiveRun, …): FailedRun match it. Blame: L3.22.

## Line 1563: A move is a plain function

The item as it stood:

> - A move is a plain function (`effect-function-form`). Open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/effect/functions.md:16-18 (effect-function-form) gives `Effect.fn` to "a step that writes a status move", where it said "a status move"; its Subject (:14) is only "a function that returns an effect", so a pure move is outside it. .claude/rules/principles/business-rules.md:58 (status-move-is-a-typed-function): "each move is one pure function". Code: the moves at application/core/chat/domain/run/run-factory.ts:42-53 are plain statics, and the writing steps at application/core/chat/use-cases/reply-to-message.use-case.ts:71,120 are `Effect.fn`.
- **The second reader** (agrees): .claude/rules/effect/functions.md:18 "route or one message, a step that writes a status move, the step a wrap adds, or a step a" replaces "a status move", and the rule's Purpose now says "each written status move". With the Subject at :14 "a function that returns an effect", a pure move is outside the rule. The moves in run-factory.ts are plain statics; the writing steps withRun and completeRun in reply-to-message.use-case.ts are `Effect.fn`. Blame: L3.22.

## Line 1564: The acts typed over the variants' classes

The item as it stood:

> - The acts typed over the variants' classes:
>   - which rule: `business-rule-is-pure`'s "never the model's class" (form);
>   - why: the owner's unions;
>   - status: open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/business-rules.md:19-21, business-rule-is-pure: "typed over the fields it reads (a pick of them, or the union, or its variant, it acts on), never the model's class where one of those serves". The old text was a flat "never the model's class". The code it now covers: application/core/chat/domain/chat/chat-retry.ts:29 `buildRunFields = (failed: FailedRun)`, domain/run/run-factory.ts:42 `start = (queued: QueuedRun): StartedRun`.
- **The second reader** (agrees): .claude/rules/principles/business-rules.md:19-21: "typed over the fields it reads (a pick of them, or the union, or its variant, it acts on), never the model's class where one of those serves". A variant is now allowed by name, which is the item's whole question. `git log -S` puts the text in 499eb18f6d (L3.22). The code matches: chat-retry.ts:29 `buildRunFields = (failed: FailedRun)` and run-factory.ts:42 `start = (queued: QueuedRun): StartedRun`.

## Line 1568: A refusal as Result, against the house form

The item as it stood:

> - A refusal as `Result`, against the house form (`domain/chat/chat-ask.ts`, `chat-retry.ts`). Open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/effect/modules.md:102-104, pure-code-returns-plain-values: "a check that refuses returns a `Result` of the value it hands back and its failure, which a generator raises by `yield* Effect.fromResult(…)`". The code: application/core/chat/domain/chat/chat-ask.ts:18-20 and chat-retry.ts:14-16 return `Result.Result`; use-cases/ask-message.use-case.ts:75 raises it by `Effect.fromResult`. The glossary's Policy (docs/knowledge/glossary.md:441) says the same, with usage's `Effect`s named as the older form.
- **The second reader** (agrees): .claude/rules/effect/modules.md:102-104: "a check that refuses returns a `Result` of the value it hands back and its failure, which a generator raises by `yield* Effect.fromResult(…)`". Added in L3.22; the b9deeb56aa..HEAD diff shows the old Subject was only "a computation that cannot fail". Both named files comply (chat-ask.ts:18-20, chat-retry.ts:14-16), and both use cases raise the refusal by Effect.fromResult (ask-message.use-case.ts:75, retry-message.use-case.ts:56).

## Line 1569: null as a model field type in three Run variants

The item as it stood:

> - `null` as a model field type in three Run variants (`absence-spelled-by-its-kind`, form). Open, ends in L3.

- **Verdict:** ended-by-code, round `L2.6`
- **Shown by:** application/core/chat/domain/run/run.model.ts:86, :88, :90 are `SchemaField.Never`, which packages/schema/schema-field.ts:11 defines as `Schema.OptionFromNullOr(Schema.Never)`: an Option in the model, `null` only in the row, as absence-spelled-by-its-kind asks (.claude/rules/effect/schemas.md:53-54, "a model's value that may be missing is an `Option`, `Schema.OptionFromNullOr(…)` where the row holds `null`"). The Option form is already in the skeleton commit dbd8bd788e (L2.6, `alwaysNone`); L2.70 and L2.72 moved and renamed it.
- **The second reader** (agrees): application/core/chat/domain/run/run.model.ts:86, :88, :90 read `SchemaField.Never`. packages/schema/schema-field.ts:11 defines it: `static readonly Never = Schema.OptionFromNullOr(Schema.Never).pipe(`, an Option in the model. .claude/rules/effect/schemas.md:53-54 asks for that form. The item came from the plan's sketch (lab.md:179 `Schema.Null`, cost named at :190). At dbd8bd788e (L2.6) run.model.ts:68 already has `alwaysNone = Schema.OptionFromNullOr(Schema.Never)`. No `Schema.Null` field is tracked in application/, packages/ or kernel/ outside tests.

## Line 1570: The published units sit in two folders

The item as it stood:

> - The published units sit in two folders (`files-sit-with-what-changes-with-them`). Open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/modules.md:53-55, files-sit-with-what-changes-with-them: "The folders of a module's flows (its use cases, its actor's units, its services) and of its connections out (its data access, adapters, queues, settings) are those the project's instructions name." The old clause that published services sit "together in one folder of their own" is gone. application/CLAUDE.md:11-15 names chat's `use-cases/`, `controllers/`, `services/` and `infra/`.
- **The second reader** (agrees): .claude/rules/principles/modules.md:53-55: "The folders of a module's flows (its use cases, its actor's units, its services) and of its connections out (its data access, adapters, queues, settings) are those the project's instructions name." At b9deeb56aa the rule said published services sit "together in one folder of their own"; L3.22 removed that. application/CLAUDE.md:11-13 names `use-cases/`, `controllers/` and `services/`.

## Line 1571: The root CLAUDE.md's `__e2e__/data/` phrase

The item as it stood:

> - The root `.claude/CLAUDE.md`'s `__e2e__/data/` phrase. Open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/CLAUDE.md:86: "Unit tests sit in a part's `__tests__/` and e2e in its `__e2e__/`, each mirroring its source". The phrase "(a module's at `__e2e__/data/`)" is gone.
- **The second reader** (agrees): .claude/CLAUDE.md:86: "Unit tests sit in a part's `__tests__/` and e2e in its `__e2e__/`, each mirroring its source,". Blame gives 499eb18f6d (L3.22). `__e2e__/data` no longer occurs in the file.

## Line 1572: The glossary and the map

The item as it stood:

> - The glossary and the map:
>   - glossary `:71-74` (the user asks a chat; the code says `AskMessage`), `:91-95` (Retry names `ChatMessager.retry`), `:119` (Chat state), `:422-424` (Policy, over a `<Model>Store`), `:429` (State);
>   - `docs/knowledge/architecture.md:237-259`;
>   - status: open, ends in L3.

- **Verdict:** ended-in-part, round `L3.23`; the rest goes to: lab-close
- **Shown by:** Ended by L3.23: Policy, docs/knowledge/glossary.md:441 "A model's checks before a write, `<Model>Policy`, each an `ensure<Rule>`, a `Result` …" with no Store; State, :433 "What a record's values say of it, derived on read and never stored"; the map, docs/knowledge/architecture.md:238-240 "each command's writes in its use case", "`<Name>Repository`, one kind of record, which takes and answers models", and its departures ("A repository is one kind of record's access"). Ended earlier by L2.14: Ask, glossary.md:77 names `AskMessageUseCase.ask`; Retry, :96 names `RetryMessageUseCase.retry`. Left: Chat state and one phrase of Ask.
- **Left:** docs/knowledge/glossary.md:122-128 (Chat state) and :78 (Ask, "is new and `idle`") still give a chat the code-font value `idle`, and :124 says the state is "Read with the chat". `git grep -iw 'idle'` and `ChatState` over tracked files outside repos/ and docs/tickets/ find no code that names such a value or derives a chat state: the chat carries only its newest Run (application/core/chat/domain/chat/chat.model.ts:44-48, `run`), and the rules read `chat.run` (domain/chat/chat-ask.ts:21, :38). L2.14 dropped `ChatState.build` from the entry; L3.23 did not touch it, though L3's shape.md section J listed Ask and Chat state for an edit.
- **The second reader** (agrees): Ended parts read at HEAD: glossary.md:77 `AskMessageUseCase.ask`, :96 `RetryMessageUseCase.retry` (both L2.14), :433 State "derived on read and never stored", :441 Policy "each an `ensure<Rule>`, a `Result`" (L3.23), and the architecture.md:236-260 map. Left: glossary.md:123-124 "`queued` while that Run is active, `failed` after it failed, else `idle`, also before the first ask. Read with the chat, never", and :78 "is new and `idle`". `git grep -w` finds no code value `idle` for a chat and no `ChatState`. Two facts the first reader left out: research/l3/rules-v2-changes.md:48 records "Ask, Chat state, Retry and Move read and left: they match the code", so L3.23 left the entry on purpose; and L2.14 had already dropped the entry's false names (`ChatState.build`, the wire's `state`). What is left is therefore a small wording question.
- **Left, by the second reader:** docs/knowledge/glossary.md:122-128 (Chat state) and :78 (Ask) give a chat the code-font value `idle`, which no code names, and :124 says the state is "Read with the chat", while the chat carries only its newest Run (chat.model.ts, `run`) and apps/rest-api/chat/chat-api.model.ts:22 says a client derives the state. L3.23 read the entry and kept it as matching the code, so either accept that and close the item, or reword the entry.

## Line 1579: The limits as a line of the use case

The item as it stood:

> - The limits as a line of the use case (`L2.67`, parts 170, 177, 178):
>   - which rules: `wrap-or-compose-by-who-needs-it` (strict; "a quota or a budget … is never the unit's own purpose") and `unit-keeps-one-purpose`, bent on the owner's word; `flow-commits-whole-or-writes-nothing`'s Applicability supports the line's place;
>   - status: open, ends in L3 (the rule's text).

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/units.md:41-45, wrap-or-compose-by-who-needs-it: "a check every call of the operation must pass (of the record it acts on, of a total over other records such as a quota or a budget, of another module's answer) is a line of the operation … A wrap of an application unit adds only what changes how each call runs, never whether it is allowed." Also units.md:15-16, unit-keeps-one-purpose: "its purpose is what it is for, a check that every call of its operation must pass included, whatever the check reads". The code: application/core/chat/use-cases/ask-message.use-case.ts:76 and retry-message.use-case.ts:57.
- **The second reader** (agrees): .claude/rules/principles/units.md:42-45: "a check every call of the operation must pass (of the record it acts on, of a total over other records such as a quota or a budget, of another module's answer) is a line of the operation" and "A wrap of an application unit adds only what changes how each call runs, never whether it is allowed." The second bent rule is covered too, units.md:15-16: "a check that every call of its operation must pass included, whatever the check reads". Written in L3.22. The code: ask-message.use-case.ts:76, retry-message.use-case.ts:57.

## Line 1582: The reaction to a refused send written in two use cases

The item as it stood:

> - The reaction to a refused send written in two use cases (`L2.65`, parts 169, 177):
>   - which rule: `one-source-per-fact` (strict), bent on the owner's word; the refusal held by a test of each copy, the lost race after it by the retry's alone until `L2.74` adds the ask's;
>   - status: open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/simplicity.md:67-68, one-source-per-fact: "Each flow may write its own recovery over the record it stored (a refused send that fails it), the move the recovery applies defined once." The code: application/core/chat/use-cases/ask-message.use-case.ts:84-92 and retry-message.use-case.ts:68-76, both applying `RunFactory.fail` (domain/run/run-factory.ts:52).
- **The second reader** (agrees): .claude/rules/principles/simplicity.md:67-68: "Each flow may write its own recovery over the record it stored (a refused send that fails it), the move the recovery applies defined once." Added in L3.22. Both use cases apply `RunFactory.fail` in their own catch. The tests the item names exist for both copies, the lost race included: ask-message.use-case.test.ts:168 and :198, retry-message.use-case.test.ts:134 and :162.

## Line 1585: `.util` widened to a pure helper beside its callers

The item as it stood:

> - `.util` widened to a pure helper that holds no rule, beside its callers at any layer (part 180):
>   - where: `application/CLAUDE.md:8-9`, the glossary's Util, one Applicability line of `step-used-once-stays-in-its-flow` for where a shared step sits; `.mapper` stands in the closed list of suffixes with no file;
>   - status: open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** application/CLAUDE.md:38-41: "A pure step that holds neither and several files of a module share is a `<subject>.util.ts`, placed by `step-used-once-stays-in-its-flow`, importing what its folder may" (L3.22). .claude/rules/principles/steps.md:53-55, step-used-once-stays-in-its-flow: "a pure one called from a second file, its callers in one part, is made once in a file named for its subject, in the folder of the callers that the others may import" (L3.22). docs/knowledge/glossary.md:470-473, Util: "or a pure step several units share that holds no business rule, beside them" (L3.23). `.mapper` stays at .claude/CLAUDE.md:59 with no `*.mapper.ts` file tracked; docs/tickets/2026-12-22-1158_chat-domain-unions/research/l3/shape.md:1129 records this as answered, not open ("`.mapper`: no edit (D25, answered by part 180, whose option A left it)"), and docs/knowledge/architecture.md:535 names its slot, `<module>.mapper.ts`.
- **The second reader** (agrees): Each place the item names was read. application/CLAUDE.md:38-40: "A pure step that holds neither and several files of a module share is a `<subject>.util.ts`, placed by `step-used-once-stays-in-its-flow`" (L3.22). .claude/rules/principles/steps.md:53-55: "a pure one called from a second file, its callers in one part, is made once in a file named for its subject, in the folder of the callers that the others may import"; this sits in the Requirement, not the Applicability line the item foresaw. The glossary's Util: "or a pure step several units share that holds no business rule, beside them" (L3.23). `.mapper` is still in the closed list with no file, but shape.md:1129 and :1369 record that as answered by part 180, and architecture.md:535 names its slot.

## Line 1588: `SchemaField.Never` as a static of a group

The item as it stood:

> - `SchemaField.Never` (`alwaysNone` until `L2.72`) as a static against `operations-grouped-by-meaning`'s "a single fixed value" read by another file is a top-level constant (`L2.70`). Open, ends in L3 or as a rename on the owner's word.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/typescript/typescript.md:31-32, operations-grouped-by-meaning, listed under "It does not hold for": "a schema that a group of schemas exports (`MoneySchemas.Cents`), a static of that group, a group of one member included". The code: packages/schema/schema-field.ts:11 `static readonly Never`. application/CLAUDE.md:88-89 also names it for a column a variant never fills.
- **The second reader** (agrees): .claude/rules/typescript/typescript.md:31-32, in the list the rule "does not hold for": "a schema that a group of schemas exports (`MoneySchemas.Cents`), a static of that group, a group of one member included". Added in L3.22. It covers packages/schema/schema-field.ts:11, `static readonly Never`, in a class of one member.

## Line 1591: The controller's askMessage and retryMessage only forward

The item as it stood:

> - The controller's `askMessage` and `retryMessage` only forward to a use case since `L2.67` dropped their read (see the item on the controller fronting them above). Open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/flows.md:57-60, one-unit-per-actor-and-aggregate: the unit "serves that actor's reads and plain acts on the root and its children (`renameOrder`) and forwards its commands (`cancelOrder`)"; :68-69 "A command that orders more than one call … is forwarded to its use case as one call". Written in L3.22, reworded in L3.25 (blame of :58-60 and :69). names.md:57, name-carries-its-role, gives `Controller` "the command it forwards (`cancelOrder`)". The code: application/core/chat/controllers/user-chat-controller.ts:155-167.
- **The second reader** (agrees): .claude/rules/principles/flows.md:58-60: "that serves that actor's reads and plain acts on the root and its children (`renameOrder`) and forwards its commands (`cancelOrder`)." and :68-69: "A command that orders more than one call (a check and a write, writes of several records, a send) is forwarded to its use case as one call". Blame of :58-60 and :69 is 8e827643c6 (L3.25), which reworded L3.22's text. .claude/rules/principles/names.md's Controller row lists "the command it forwards (`cancelOrder`)". The code: user-chat-controller.ts `asks.ask({ id, userId }, text)` and `retries.retry({ id, userId })`.

## Line 1602: Fact and doc lines the move made false (README diagrams, tooling.md)

The item as it stood:

> - More fact and doc lines the move makes false, found by L1's review: `.misc/readme/build.py:400`,
>   `:456`, `:473`, `:535` and its rendered `.misc/readme/rules-and-style.svg:76` (the README's
>   diagrams: `queues/`, `adapters/`, `services/`, the example `chat-messager.service.ts`);
>   `docs/knowledge/tooling.md:108` (`__e2e__/data/`). Open, ends in L3.

- **Verdict:** ended-in-part, round `L3.23`; the rest goes to: roadmap
- **Shown by:** Ended: docs/knowledge/tooling.md:107-108 "sit in their part's `__e2e__/` at the source's path" (L3.23). Ended earlier by L2.14 (574e2b46c8, which removed `chat-messager.service.ts` from .misc): the example at .misc/readme/build.py:535 and .misc/readme/rules-and-style.svg:76, now `ask-message.use-case.ts`; build.py:456 now reads "a controller or use case · `controllers/` `use-cases/`". Left: the `queues/` and `adapters/` labels of two diagrams.
- **Left:** .misc/readme/build.py:400 "a module's `queues/` and `adapters/`" (rendered at .misc/readme/architecture.svg:44) and build.py:473 "`queues/`, `adapters/`" (rendered at .misc/readme/module-design.svg:77) omit `infra/`, while the only queues folder is application/core/chat/infra/queues/ and chat's adapter is in application/core/chat/infra/adapters/ (application/CLAUDE.md:13-15). Already recorded in docs/knowledge/roadmap.md:1029-1034, "Two of the README's images draw the older folders", written by L3.23. That entry also covers build.py:490 ("a role-named service" for an order of calls in one module).
- **The second reader** (agrees): Ended: docs/knowledge/tooling.md:108 "sit in their part's `__e2e__/` at the source's path" (L3.23); build.py:535 and rules-and-style.svg:76 now show `ask-message.use-case.ts` (L2.14); build.py:456 reads "a controller or use case · `controllers/` `use-cases/`". Left: .misc/readme/build.py:400 "a module's `queues/` and `adapters/`" (architecture.svg:44) and build.py:473 "`queues/`, `adapters/`" (module-design.svg:77), with no `infra/`. docs/knowledge/roadmap.md:1029-1034 (blame af89b5e362, L3.23) already records both images, and the "a role-named service" text of build.py:490.
- **Left, by the second reader:** .misc/readme/build.py:400 and :473, with the rendered .misc/readme/architecture.svg:44 and .misc/readme/module-design.svg:77, name `queues/` and `adapters/` without `infra/`. Already an entry in docs/knowledge/roadmap.md:1029-1034.

## Line 1606: A `queues/` folder in another module would not load the deployed-names rule

The item as it stood:

> - A `queues/` folder added to another module would not load the deployed-names rule, since its
>   old glob `application/*/*/queues/**` matched no file and was replaced. Place:
>   `.claude/rules/principles/deployed-names.md:3`. Open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** application/CLAUDE.md:18-19: "a file added to one follows its module's layout, and a queue of any module sits in its `infra/queues/`". So the glob at .claude/rules/principles/deployed-names.md:3, `application/*/*/infra/queues/**` (itself unchanged since L1.2), covers every place the instructions allow a queue. At HEAD the only such folder is application/core/chat/infra/queues/.
- **The second reader** (agrees): application/CLAUDE.md:18-19: "a file added to one follows its module's layout, and a queue of any module sits in its `infra/queues/`." (L3.22). The glob at .claude/rules/principles/deployed-names.md:3, `application/*/*/infra/queues/**`, therefore covers every place the instructions allow, and the only module queues folder tracked is application/core/chat/infra/queues/. Outside the item's named place, docs/knowledge/aws.md:214-216 and :298 still say a queue is added to "its module's `queues/<module>.events.ts`" without `infra/`. That is a doc for people and binds nothing, but following it literally would recreate the folder the glob misses.

## Line 1666: Business-voice names, Factory and act groups against the verb and grouping rules

The item as it stood:

> - The names in the business's voice against `verb-marks-the-kind-of-work` (`build` for a pure
>   function that derives a value) and the `Factory` and act groups against
>   `operations-grouped-by-meaning`'s neighbours: the owner's parts 48 to 50. Open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** application/CLAUDE.md:65-69: "Rule groups by kind: ... `<Model>Factory` (the moves, named for the act, and `build…`, an act's outcome included) ... a domain service `<FirstModel><Operation>` over several models (`ensureAllowed`, `is…`, `build…`, the act's verb)". .claude/rules/principles/business-rules.md:25-26 (business-rule-is-pure): "It sits in a group named for its kind or its act". .claude/rules/principles/names.md:87 (verb-marks-the-kind-of-work; this line predates L3): "Domain act: its own verb (`ship`, `cancel`) in place of this list"; names.md:69-70 adds to `build` "the fields a write stores". The code matches: application/core/chat/domain/run/run-factory.ts:33-56 (queue, start, complete, fail, buildStartOutcome), domain/chat/chat-ask.ts:18-41, domain/chat/chat-retry.ts:14-29, domain/message/message-reply.ts:10-20.
- **The second reader** (agrees): application/CLAUDE.md:65-69 at HEAD: "`<Model>Factory` (the moves, named for the act, and `build…`, an act's outcome included) ... a domain service `<FirstModel><Operation>` over several models (`ensureAllowed`, `is…`, `build…`, the act's verb)"; blame gives L3.22 (499eb18f6d). .claude/rules/principles/business-rules.md:25-26: "It sits in a group named for its kind or its act" (written in L3.22, lines rewrapped in L3.25). names.md:87 "**Domain act:** its own verb (`ship`, `cancel`) in place of this list" predates L3, as the reader says. The item's two parts, the names and the Factory and act groups, are both covered. The code matches: run-factory.ts:33-56, chat-ask.ts:18-41, chat-retry.ts:14-29, message-reply.ts:10-20.

## Line 1669: Base field list with always-none columns as the form of a stored union

The item as it stood:

> - The base field list with always-none columns as the form of a stored union for every module
>   (part 46): no rule states it yet (`effect-model-variants`, `stored-record-declared-once`).
>   Open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/data/models.md:75-78 (effect-model-variants): "Each class of a union spreads first one plain object of the columns its cases share, a column only some cases fill declared there as the never-filled field the project's instructions name; it then declares its discriminant and, again under the same key, each such column its case fills". Also .claude/rules/principles/business-rules.md:81-84 (fields-by-status-are-a-union): "keeping every other field as one that never holds a value". application/CLAUDE.md:88-89 names it: "a column a variant never fills is `SchemaField.Never`". The code has this form in application/core/chat/domain/run/run.model.ts (`baseRunFields` spread into QueuedRun, StartedRun, CompletedRun, FailedRun).
- **The second reader** (agrees): .claude/rules/data/models.md:75-78: "Each class of a union spreads first one plain object of the columns its cases share, a column only some cases fill declared there as the never-filled field the project's instructions name; it then declares its discriminant and, again under the same key, each such column its case fills"; blame L3.22. business-rules.md:81-84 (fields-by-status-are-a-union) states the principle, and application/CLAUDE.md:88-89 names `SchemaField.Never`. The item names effect-model-variants and stored-record-declared-once as places that lacked the form; one home is enough. run.model.ts has `baseRunFields` spread into all four Run variants.

## Line 1672: The Run's status words in the instruction and doc lines

The item as it stood:

> - The Run's status words in the instruction and doc lines (`.claude/CLAUDE.md`'s line on a Run's
>   status, the glossary, `docs/knowledge/database.md`) once part 51's rename lands. Open, the
>   instruction line ends in L3, in place.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/CLAUDE.md:64-65: "Its status is `queued` or `started` (active, one per chat), `completed` or `failed`" (L3.22; it was `generating`/`done` at b9deeb56aa). docs/knowledge/glossary.md:108-110: "`queued` ..., `started` ..., `completed`, or `failed`" (L2.6). docs/knowledge/database.md:345-346: "`queued` and `started` are active, `completed` and `failed` end it" (L2.6, reworded in L2.40). All match kernel/data/chat/run.table.ts `runStatuses = ['queued', 'started', 'completed', 'failed']`. A search for `generating` and `done` over docs/knowledge, README.md, .claude, application, kernel and apps finds only the glossary's _Avoid_ line (glossary.md:113).
- **The second reader** (agrees): .claude/CLAUDE.md:64-65: "Its status is `queued` or `started` (active, one per chat), `completed` or `failed`"; blame L3.22, and it read "`queued` or `generating`" at b9deeb56aa. The item's other two places also hold: the Run status entry of docs/knowledge/glossary.md lists queued, started, completed, failed, and docs/knowledge/database.md (A Run's life) says "`queued` and `started` are active, `completed` and `failed` end it". They match kernel/data/chat/run.table.ts:41. A search for the old words finds only the glossary's _Avoid_ line, the lab skill's Map row `done`, and dated records in docs/research/alchemy-native-apps.md.

## Line 1693: Usage's two per-stage settings beside their services; the instruction line on a setting's place

The item as it stood:

> - `usage` keeps its two per-stage settings beside the services that read them
>   (`application/supporting/usage/services/facade/…/user-llm-usage-limit.ts`,
>   `llm-usage-global-budget.ts`), where the chat's now sit in `infra/settings/` (part 68);
>   `application/CLAUDE.md:65` states the old place. The line ends in L3; usage's move goes to the
>   roadmap's Later with its remodel. Open.

- **Verdict:** ended-in-part, round `L3.22`; the rest goes to: roadmap
- **Shown by:** The line ended: application/CLAUDE.md:75: "A per-stage setting sits in chat's `infra/settings/`, and in usage beside the unit that reads it" (docs/knowledge/architecture.md:246 says the same).
- **Left:** Usage's settings have not moved: application/supporting/usage/services/facade/user-llm-usage-calculator/user-llm-usage-limit.ts and application/supporting/usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget.ts, where the chat's sit in application/core/chat/infra/settings/. The item sends the move to the roadmap's Later, and I found no such entry: docs/knowledge/roadmap.md:980-984 speaks only of how a toggle is read, not of the folder. If L4 remodels usage's layout it could take the move instead.
- **The second reader** (agrees): application/CLAUDE.md:75: "A per-stage setting sits in chat's `infra/settings/`, and in usage beside the unit that reads it"; blame L3.22, so the line ended. The move did not: `git ls-files` still lists both usage settings under application/supporting/usage/services/facade/. docs/knowledge/roadmap.md:980-984 speaks only of how the toggle is read, and my search of the roadmap found no entry for the folder.
- **Left, by the second reader:** The move of usage's two settings (application/supporting/usage/services/facade/user-llm-usage-calculator/user-llm-usage-limit.ts and application/supporting/usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget.ts) has no entry in docs/knowledge/roadmap.md, where the item sends it.

## Line 1724: A where of the id and the status read counts as the record as read

The item as it stood:

> - A where of the id and the status read counts as "the record as read" (Decision 1's detail): which rule: `status-move-is-a-typed-function` (`status-move-is-a-checked-transition` until `L3.22`); where: `run.repository.ts` `update`, `reply-to-message.use-case.ts` start, complete and onError, the ask's and the retry's `catchTag('QueueError', …)` (`run-send.ts` until `L2.65`); status: open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/business-rules.md:61-62 (status-move-is-a-typed-function): "The write that stores it takes the move's result and sets nothing beside it but the times its model stamps"; the old text "takes the record as read with the move's result" is gone. The guard's form is allowed by .claude/rules/data/models.md:54-56 (storage-crossed-in-one-place): "a record key and the status it read ... is a where of its own", and .claude/rules/principles/writes.md:63-64 (concurrent-rule-is-a-guard-in-the-write): "an update conditioned on the status the record must still be in, as its caller read it"; both predate L3 in substance. Every call has the form `{ id, status: [<read>.status] }`: application/core/chat/use-cases/reply-to-message.use-case.ts:79, :81, :86, :143, ask-message.use-case.ts:87, retry-message.use-case.ts:71.
- **The second reader** (agrees): .claude/rules/principles/business-rules.md:61-62: "The write that stores it takes the move's result and sets nothing beside it but the times its model stamps" (L3.22). The old text "takes the record as read with the move's result" is removed in the diff, so nothing is left to read as "the record as read". The same rule's :68-69 adds "review holds that its value came from a move and that its filter names the same record" (L3.25). writes.md:63-64 asks for "an update conditioned on the status the record must still be in, as its caller read it". All the item's places use `{ id, status: [<read>.status] }`: reply-to-message.use-case.ts:79, :81, :86-89, :143, ask-message.use-case.ts:89, retry-message.use-case.ts:73.

## Line 1725: Where names <Models>Where and <Model>Where

The item as it stood:

> - Where names `<Models>Where` and `<Model>Where` (owner, part 107.3): which rule: `argument-shapes-derive-from-the-model`'s form clause "the type names" (`<Model>Where`, `<Model><Method>Where`); where: `RunsWhere`, `RunWhere`, `MessagesWhere`, `MessageWhere`, `ChatsWhere`, `ChatWhere`; status: open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/arguments.md:26-27 (argument-shapes-derive-from-the-model): "Names: the repository's `<Model>Where` for one record, `<Models>Where` for many, `<Model><Method>Where` where a method needs another (`OrderCountWhere`)". The code matches: application/core/chat/infra/data/run.repository.ts:12, :17, :20 (RunsWhere, RunWhere, RunUpdateWhere), message.repository.ts:32, :42 (MessagesWhere, MessageWhere), chat.repository.ts:23, :29 (ChatsWhere, ChatWhere).
- **The second reader** (agrees): .claude/rules/principles/arguments.md:26-27: "Names: the repository's `<Model>Where` for one record, `<Models>Where` for many, `<Model><Method>Where` where a method needs another (`OrderCountWhere`)"; blame L3.22. All six names of the item fit and exist at HEAD: RunsWhere and RunWhere (run.repository.ts:12, :17), MessagesWhere and MessageWhere (message.repository.ts), ChatsWhere and ChatWhere (chat.repository.ts).

## Line 1726: An order passed as the kernel's named value

The item as it stood:

> - An order passed as the kernel's named value (`SelectOptionsOf` with `EntityOrder`): which rule: `storage-crossed-in-one-place`, whose Applicability "A value already in the storage's own types … crosses nothing" reads two ways; where: `message.repository.ts` and `chat.repository.ts` `selectMany`, `chat-context-reader.ts`, `user-chat-controller.ts` `listChats` and `listMessages`; status: open, ends in L3 (a detail to that rule).

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/data/models.md:52-53 (storage-crossed-in-one-place, Applicability): "A value already in the storage's own types (an order or a limit given as the storage's typed read option), or one that never reaches storage, crosses nothing"; the words in brackets are the detail the item asked for. The option is Drizzle's own type: kernel/data/relations.ts `SelectOptionsOf` holds `orderBy: DBQueryConfigRelationsOrderBy<…>`. Used at application/core/chat/controllers/user-chat-controller.ts:99, :135 and application/core/chat/services/chat-context-reader.ts:46.
- **The second reader** (agrees): .claude/rules/data/models.md:52-53: "A value already in the storage's own types (an order or a limit given as the storage's typed read option), or one that never reaches storage, crosses nothing"; blame L3.22. The words in brackets are new against b9deeb56aa and are the detail the item asked for. kernel/data/relations.ts:41-42 types the option as Drizzle's `DBQueryConfigRelationsOrderBy`, and every caller the item names passes `EntityOrder` through it.

## Line 1727: A generic that carries the argument's variant to the answer

The item as it stood:

> - A generic that carries the argument's variant to the answer (owner, part 109): which rules: `overloads-are-call-signatures` and `argument-shapes-derive-from-the-model`, beside which a rule line would sit; where: `RunRepository.insert`, `RunRepository.getOne`, `MessageRepository.insert`; status: open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/typescript/typescript.md:83-85 (generic-carries-the-variant, a new rule beside overloads-are-call-signatures): "it carries that variant by a type parameter bound by the union (`insert<F extends OrderFields>(fields: F): F & Pick<Order, 'id'>`), never by an overload per variant or by a wide answer the caller narrows". It fits application/core/chat/infra/data/run.repository.ts:32 (insert), :40 (update) and message.repository.ts:83 (insert), :87 (getOne). `RunRepository.getOne` lost its generic in L3.8 (run.repository.ts:44), which the rule's Applicability covers: "none of whose callers names a variant, takes the union itself".
- **The second reader** (agrees): .claude/rules/typescript/typescript.md:83-85: "it carries that variant by a type parameter bound by the union (`insert<F extends OrderFields>(fields: F): F & Pick<Order, 'id'>`), never by an overload per variant or by a wide answer the caller narrows"; a new rule, blame L3.22, placed beside overloads-are-call-signatures. RunRepository.insert (run.repository.ts:32) and MessageRepository.insert have the form. RunRepository.getOne (:44) now answers the union, which :86-87 allows: "none of whose callers names a variant, takes the union itself".

## Line 1728: status: [] renders a filter that matches no row

The item as it stood:

> - `status: []` renders a filter that matches no row (`getOne` not found, `update` dies; the refuter's reading, not run): which rule: `behaviour-only-as-asked` (whether the type should require a non-empty list); where: `RunWhere`, `RunUpdateWhere`; status: open, ends in L3.

- **Verdict:** ended-in-part, round `L3.8`; the rest goes to: lab-close
- **Shown by:** The `RunWhere` part ended by code: application/core/chat/infra/data/run.repository.ts:17 `RunWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>` holds no status.
- **Left:** `RunUpdateWhere.status` is still `ReadonlyArray<Run['status']>` (application/core/chat/infra/data/run.repository.ts:20-22), so `status: []` compiles; the update then writes nothing and dies (shown in research/l3/review-code-pass.md:243). behaviour-only-as-asked (.claude/rules/principles/simplicity.md:78, in L3's diff only by lines outside this clause as far as I read) names no such case. The lab has recorded a choice to leave it: research/l3/shape.md:1403 (N1, an [ai] assumption) and research/l3/rules-v2-changes.md:98-99, "left as it is; no caller writes it, and `behaviour-only-as-asked` asks no guard for it". What is left is to close the item on that choice; lab.md's review items (after line 1645) hold a twin line on `RunUpdateWhere.status`, marked "Speculative, not owed".
- **The second reader** (agrees): application/core/chat/infra/data/run.repository.ts:17: "export type RunWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>" holds no status (L3.8), so that half ended by code. :20-22 still has "readonly status: ReadonlyArray<Run['status']>" in RunUpdateWhere, so an empty list compiles. No rule line speaks of an empty list. The choice to leave it stands only in the lab's records: research/l3/shape.md N1 (an [ai] assumption), research/l3/rules-v2-changes.md:98-99, and lab.md:1647 "Speculative, not owed".
- **Left, by the second reader:** `RunUpdateWhere.status` accepts an empty list; the item is to be closed on the recorded choice to leave it (N1), together with its twin line at lab.md:1647.

## Line 1729: A read by message in non-active statuses answers any one of several Runs

The item as it stood:

> - A read by message in statuses other than the active ones answers any one of several Runs (no order in `getOne`): which rule: `repository-question-is-a-where`; where: `run.repository.ts` `getOne`, the `userMessageId` member of `RunWhere`; status: open, ends in L3.

- **Verdict:** ended-by-code, round `L3.8`
- **Shown by:** application/core/chat/infra/data/run.repository.ts:16-17: "A Run of a user's chat by its id." `RunWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>`; the `userMessageId` member is gone, and `getOne` (:44, :66-73) reads by the id, so at most one Run matches.
- **The second reader** (agrees): application/core/chat/infra/data/run.repository.ts:16-17: "/** A Run of a user's chat by its id. */ export type RunWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>"; blame L3.8. The `userMessageId` member the item names is gone, and `getOne` (:66-73) reads by the id, so at most one Run matches.

## Line 1731: The Move form and <Model>Store.update(…, <Model>Move…) in application/CLAUDE.md

The item as it stood:

> - The Move form and `<Model>Store.update(…, <Model>Move…)`: where: `application/CLAUDE.md:51-54`; status: open, ends in L3.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** The false lines are gone: at b9deeb56aa application/CLAUDE.md:51-54 named `<Model>Move`, `<Model>StatusInvalidError` and `<Model>Store.update(<record>, yield* <Model>Move.<move>(…))`; at HEAD application/CLAUDE.md:65-69 reads "`<Model>Factory` (the moves, named for the act, and `build…`, an act's outcome included)". A search finds no `<X>Move` or `StatusInvalidError` in application/ or .claude/.
- **The second reader** (agrees): application/CLAUDE.md:65-69 now reads "`<Model>Policy` (`ensure…`, `is…`, `build…` of what they compare); `<Model>Factory` (the moves, named for the act, ...)"; blame L3.22. At b9deeb56aa the same place named `<Model>Move`, `<Model>StatusInvalidError` and `<Model>Store.update(<record>, yield* <Model>Move.<move>(…))`. A PCRE search for `\w+Move`, `StatusInvalidError` and `Store.update` over application/, .claude/, docs/knowledge/, README.md and every CLAUDE.md finds only `LlmPriceStore.update`, a real method, in its own file and in the roadmap.

## Line 1732: The <Name>Statement and entity lines in application/CLAUDE.md

The item as it stood:

> - The `<Name>Statement` and entity lines: where: `application/CLAUDE.md:73-75`; status: open, ends in L3.

- **Verdict:** ended-in-part, round `L3.22`; the rest goes to: L4
- **Shown by:** The chat's part ended: application/CLAUDE.md:102 "Chat's repositories answer the model through `SchemaRowCodec`, with no entity", and :104 limits the entity form to "user's and usage's `data/`".
- **Left:** application/CLAUDE.md:105-107 still lists, for user's and usage's `data/`, the static `buildEntity` and, "over a bucket, `<Name>Object`". No code has a `buildEntity`: this line is the only match for it in tracked files outside repos/ and docs/tickets/ (the chat's went in L2.6). The one `<Name>Object` is `FileObject` in kernel/data/file/file.entity.ts:28, not in user or usage. The only Statement is `LlmPriceStatement`, with `setColumns` alone (application/supporting/usage/data/llm-price.entity.ts:13-21).
- **The second reader** (agrees): application/CLAUDE.md:102 "Chat's repositories answer the model through `SchemaRowCodec`, with no entity" and :104 "In user's and usage's `data/`: `<Name>Entity` ..." (L3.22) end the chat's part. :105-107 still says "statics of `<Name>Statement` (`setColumns`, ...; `buildEntity`) and, over a bucket, `<Name>Object`" of user and usage. `buildEntity` matches nothing else in tracked files outside repos/ and docs/tickets/; the only Statement class is LlmPriceStatement (llm-price.entity.ts:13), with `setColumns` alone; the only `<Name>Object` is kernel/data/file/file.entity.ts:28.
- **Left, by the second reader:** application/CLAUDE.md:105-107 lists `buildEntity`, which no code has, and `<Name>Object`, which neither user nor usage has.

## Line 1733: A repository's where by Keyed and the codec lines in application/CLAUDE.md

The item as it stood:

> - A repository's where by `Keyed` and the codec lines: where: `application/CLAUDE.md:88-97`; status: open, ends in L3.

- **Verdict:** ended-in-part, round `L3.22`; the rest goes to: L4
- **Shown by:** The chat's part ended. Where: application/CLAUDE.md:102-103 "their where is a pick of the model, which the kernel's `Where.encode` turns into Drizzle's filter", with the `Keyed` line now limited by "There" (:109) to user and usage. Codec: application/CLAUDE.md:84-87 "A repository, and in user and usage a Store, codes rows only through `SchemaRowCodec` (… `decodeUnknownOne`, `decodeUnknownMany` …)", which matches the chat's repositories, application/generic/user/services/facade/user-store.service.ts:37, :43 and usage's two stores.
- **Left:** A small rest that is older than the chat's remodel: application/CLAUDE.md:109 says a repository's where in user and usage has "its key required by `Keyed`". That holds for `LlmPriceEntityWhere` (application/supporting/usage/data/llm-price.entity.ts:10) and `UserEntityWhere` (application/generic/user/data/user.entity.ts:15), but `LlmUsageEntitySelectWhere` (application/supporting/usage/data/llm-usage.entity.ts:17-20) requires its key by type-fest's `SetRequired`, or a `createdAt` bound. If the item is read as the chat's difference alone, it is ended.
- **The second reader** (agrees): application/CLAUDE.md:102-103 "their where is a pick of the model, which the kernel's `Where.encode` turns into Drizzle's filter" and :84-87 "A repository, and in user and usage a Store, codes rows only through `SchemaRowCodec`" (L3.22) end the chat's part and the codec line; every codec call in application/ is a `SchemaRowCodec` call in a repository or a Store. :109, "There, a repository's where is Drizzle's filter, its key required by `Keyed`", holds for UserEntityWhere and LlmPriceEntityWhere but not for LlmUsageEntitySelectWhere, which uses `SetRequired<LlmUsageEntityFilter, 'userId'>` or a `createdAt` bound (application/supporting/usage/data/llm-usage.entity.ts:17-20).
- **Left, by the second reader:** application/CLAUDE.md:109 states `Keyed` for every where of user and usage, while usage's LlmUsageEntitySelectWhere requires its key by `SetRequired` or a time bound; this is older than the chat's remodel.

## Line 1734: RunRepository.update takes any Run under any id and guard; held by review as a detail of the status-move rule

The item as it stood:

> - `RunRepository.update` takes any `Run` under any id and guard: a hand-made variant (`new CompletedRun({ ...queued, … })`) and a where whose id is not the set's both compile (the review of `L2.37` to `L2.39`, shown by a type probe): which rule: `status-move-is-a-typed-function` (`status-move-is-a-checked-transition` until `L3.22`); where: `run.repository.ts` `update`, `RunUpdateWhere`; status: open, held by review on the owner's word (part 115), ends in L3 as that rule's detail.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/business-rules.md:68-69 (status-move-is-a-typed-function, Applicability): "Where the write's type accepts any variant, review holds that its value came from a move and that its filter names the same record." It covers both gaps the item names. The code still has the form the detail describes: application/core/chat/infra/data/run.repository.ts:40-43 `update: <T extends Run>(set: T, where: RunUpdateWhere)`. The sentence was first written in L3.22 (git log -S); its lines were rewrapped in L3.25 (git blame).
- **The second reader** (agrees): .claude/rules/principles/business-rules.md:68-69 (status-move-is-a-typed-function, Applicability): "Where the write's type accepts any variant, review holds that its value came from a move and that its filter names the same record." It names both gaps (the hand-made variant, the where with another id), and as a detail of the rule the item asked for. The code it describes is unchanged: application/core/chat/infra/data/run.repository.ts:40-43 `update: <T extends Run>(set: T, where: RunUpdateWhere)`. `git log -S` gives L3.22 (499eb18f6d); blame gives L3.25 for the rewrapped lines.

## Line 1735: The variant-carrying generic on RunRepository.update; what each repository's update returns

The item as it stood:

> - The generic that carries the argument's variant now also binds `RunRepository.update` (`L2.41`), a place the line above on generics does not list; and a Run's update answers its Run where a chat's answers its time and a price's nothing: which rule: `write-names-its-rows`' form clause "it returns nothing"; where: `run.repository.ts`, `chat.repository.ts`, `application/supporting/usage/data/llm-price.repository.ts`; status: open, ends in L3.

- **Verdict:** ended-in-part, round `L3.22`; the rest goes to: L4
- **Shown by:** Ended, the generic: .claude/rules/typescript/typescript.md:80-85 (generic-carries-the-variant): "it carries that variant by a type parameter bound by the union"; its Subject is any function whose answer's type depends on its argument's variant, so update is covered. Ended, a Run's and a chat's answers: .claude/rules/data/repositories.md:59-63 (write-names-its-rows): "an insert or an update returns the record as stored where the write holds all of the model (`OrderRepository.update` → `ShippedOrder`; ...), else the fields the write generated (`{ updatedAt }`)". This matches run.repository.ts:40-43 (returns the variant) and chat.repository.ts:43 (`Pick<Chat, 'updatedAt'>`). The old clause "it returns nothing" now holds for a delete alone.
- **Left:** The price's update still returns nothing: application/supporting/usage/data/llm-price.repository.ts:18 `readonly update: (set: LlmPriceEntitySet, where: LlmPriceEntityWhere) => Effect.Effect<void>` (`Effect.asVoid` at :50), against .claude/rules/data/repositories.md:59-62 (form clause of write-names-its-rows). Its updatedAt is generated one level up, by makeUpdate in application/supporting/usage/services/llm-price/llm-price-store.service.ts:63-69.
- **The second reader** (agrees): Rule text done in L3.22. .claude/rules/typescript/typescript.md:83: "it carries that variant by a type parameter bound by the union". .claude/rules/data/repositories.md:59-63: "an insert or an update returns the record as stored where the write holds all of the model ... else the fields the write generated (`{ updatedAt }`)". It replaces the old "it returns nothing" (seen at b9deeb56aa). The Run's and the chat's updates match it. The price's does not: application/supporting/usage/data/llm-price.repository.ts:18 `readonly update: (set: LlmPriceEntitySet, where: LlmPriceEntityWhere) => Effect.Effect<void>`.
- **Left, by the second reader:** LlmPriceRepository.update still returns nothing (application/supporting/usage/data/llm-price.repository.ts:18, `Effect.asVoid` in its body), against the form clause of write-names-its-rows; L4. Not named by the item but the same clause: the inserts of usage and user also return void (llm-price.repository.ts:16, llm-usage.repository.ts:35, application/generic/user/data/user.repository.ts:17-18).

## Line 1738: LlmPriceStatement.setColumns, a hand-kept list of an update's columns

The item as it stood:

> - `LlmPriceStatement.setColumns` is the one hand-kept list of an update's columns left: a field added to `LlmPrice`'s update variant would be dropped by `Struct.pick` and still answered as written (read, not run). Way out: `.set(Struct.omit(set, ['id']))`, as the chat's updates. Which rules: `one-source-per-fact`'s Applicability "a narrower list a lower layer keeps as its own check", `application/CLAUDE.md:88-90`; where: `application/supporting/usage/data/llm-price.entity.ts`, `llm-price.repository.ts`; status: open, ends in L3 (the sweep, part 112).

- **Verdict:** still-open; the rest goes to: L4
- **Shown by:** application/supporting/usage/data/llm-price.entity.ts:15-21 still lists the five columns by hand, and application/supporting/usage/data/llm-price.repository.ts:46 still has `.set(Struct.pick(set, LlmPriceStatement.setColumns))`. The rule and instruction allow the list as before: .claude/rules/principles/simplicity.md:65 (one-source-per-fact) "A narrower list a lower layer keeps as its own check (the columns a write may set) is no copy."; application/CLAUDE.md:105-106 "`setColumns`, the columns an update writes, the repository's own check". The dropped-column hazard was read, not run.
- **Left:** The code change to `.set(Struct.omit(set, ['id']))`, as in application/core/chat/infra/data/chat.repository.ts:95, at llm-price.repository.ts:46 and llm-price.entity.ts:13-28, then the `setColumns` words at application/CLAUDE.md:105-106. research/l3/shape.md:1372 (D28) assigns it: "answered (part 193): L4, in this lab". docs/knowledge/roadmap.md:700-705 holds the same item a second time.
- **The second reader** (agrees): application/supporting/usage/data/llm-price.repository.ts:46 still reads `.set(Struct.pick(set, LlmPriceStatement.setColumns))`, and llm-price.entity.ts:15-21 still lists five columns by hand. L3 changed no file under application/supporting (`git diff --stat b9deeb56aa..HEAD`). .claude/rules/principles/simplicity.md:65 still permits the list: "A narrower list a lower layer keeps as its own check (the columns a write may set) is no copy." No line at HEAD settles the dropped-column hazard. D28 in research/l3/shape.md:1372 puts it in L4.
- **Left, by the second reader:** The change to `Struct.omit(set, ['id'])` in llm-price.repository.ts and llm-price.entity.ts; then the text that describes setColumns: application/CLAUDE.md:105-106 and docs/knowledge/database.md:241-244 (the first reader missed the second); a decision on whether simplicity.md:65 keeps its example; the duplicate item at docs/knowledge/roadmap.md:700-705. L4.

## Line 1739: A where type accepts a whole record held in a variable; kernel type WhereOf

The item as it stood:

> - A where type accepts a whole record held in a variable, since only a fresh literal is checked for extra keys, so the strict clause "a caller writes the filter as a literal … never a whole record" of `argument-shapes-derive-from-the-model` is held by review alone. Way out: a kernel type `WhereOf<Model, W>` that refuses every other field of the model, after a probe under `exactOptionalPropertyTypes`. Where: `kernel/data/data-where.ts`, the where types of the chat, user and usage modules; status: open, ends in L3 (the sweep, part 112).

- **Verdict:** still-open; the rest goes to: L4
- **Shown by:** No such type exists: `git grep WhereOf` outside repos/ finds only docs/tickets/. kernel/data/data-where.ts:79 is still `encode = <TWhere extends object>(where: TWhere)`, and the wheres are plain picks (application/core/chat/infra/data/run.repository.ts:17, chat.repository.ts:29). The rule still states the strict clause, .claude/rules/principles/arguments.md:36-37 (argument-shapes-derive-from-the-model): "A caller writes the filter as a literal of the fields it filters by, never as a whole record passed in." It does not say that review alone holds it.
- **Left:** The kernel type `WhereOf<Model, W>` beside kernel/data/data-where.ts:73-81, after its probe, and its use in the where types of chat, user and usage; or a decision to leave the clause of arguments.md:36-37 to review. research/l3/shape.md:1372 (D28) puts the type in L4 (part 193), though its file is in kernel/.
- **The second reader** (agrees): `git grep -i whereof` outside repos/ finds only docs/tickets/. kernel/data/data-where.ts still has `static readonly encode = <TWhere extends object>(where: TWhere) =>`, and the wheres are plain picks (run.repository.ts:17 `Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>`). .claude/rules/principles/arguments.md:36-37 still states the clause, "never as a whole record passed in", and no rule line says the type gap is accepted. Only the general line .claude/CLAUDE.md:48-49 says a constraint beyond the checks is held by review; it does not settle this item.
- **Left, by the second reader:** The probe and the kernel type `WhereOf<Model, W>`, then its use in the where types of chat, user and usage, or a decision to leave the clause to review. L4 by D28 (research/l3/shape.md:1372).

## Line 1741: Effect's code style in the rules: match or table, effect-module-for-the-shape, the subset test

The item as it stood:

> - Effect's code style in the rules (part 114): `choice-over-a-closed-set-is-total` (`variation-by-a-closed-key-is-a-total-table` until `L3.22`) asks for a table where the owner asks for a match; `effect-module-for-the-shape` and `invariant-lives-in-the-schema`'s subset test meet it. The survey's drafts and its eight choices go into L3's Shape. Status: open, ends in L3; the code of the other modules by changes after the lab.

- **Verdict:** ended-in-part, round `L3.22`; the rest goes to: L4
- **Shown by:** The rule texts ended it. .claude/rules/principles/choices.md:19-24 (choice-over-a-closed-set-is-total): "Behaviour, an arm that calls something or reads its own case's fields, is a match with an arm per case" and "A value, a row that holds data and calls nothing, is a table keyed by the set's literal union". .claude/rules/effect/modules.md:28-32 (effect-module-for-the-shape): "a total choice of behaviour over a closed set: over a `_tag` union ... `Match.valueTags`". Subset test: choices.md:45-48 "a refinement that narrows a decoded value to the variants its caller named (`Order.isAnyOf(statuses)`)" chooses nothing; .claude/rules/effect/schemas.md:27-28 (invariant-lives-in-the-schema): "a subset of a union's variants, whose discriminator no `Literals` declares, is outside this clause".
- **Left:** The code of the other modules. L4: both usage settings are still a union of two shapes, application/supporting/usage/services/facade/user-llm-usage-calculator/user-llm-usage-limit.ts:12-18 with :35-36, and application/supporting/usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget.ts:12-18 with :31-34, against .claude/rules/effect/modules.md:35-36 (`Config.flatMap` over the toggle with `Boolean.match`, "never a union of the two shapes"). L5: the code outside the modules has not been held to these rules; kernel/config/config-stage.ts:59 (`stage === 'prod' ? domain : ...`) is one place to judge. These are examples from a search, not a full list.
- **The second reader** (agrees): The three rules now agree. .claude/rules/principles/choices.md:21: "is a match with an arm per case, written at the choice", with the table kept for "a row that holds data and calls nothing". .claude/rules/effect/modules.md:28-36 names the Match form per shape. .claude/rules/effect/schemas.md:27-28: "a subset of a union's variants, whose discriminator no `Literals` declares, is outside this clause". All from L3.22 by `git log -S` and blame. The item also holds the other modules' code, which is not done: user-llm-usage-limit.ts:12-18 and llm-usage-global-budget.ts:12-18 are still `Schema.Union([...])` of two shapes, against modules.md:35-36 "never a union of the two shapes". Chat's user-run-limit.ts already has the `Config.flatMap` with `Bool.match` form.
- **Left, by the second reader:** The code outside the chat module, held to these rules: usage, user and identity in L4 (both usage settings are known breaks), and what lies outside the modules in L5 (kernel/config/config-stage.ts:59 is one place to judge).

## Line 1742: DDD's building blocks in the rules (part 119)

The item as it stood:

> - DDD's building blocks in the rules (part 119). Status: open, ends in L3, after the survey.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** Domain service: .claude/rules/principles/business-rules.md:15-16 (business-rule-is-pure): "a rule group over two or more models owned by none of them (a domain service, its functions statics, no service of the context)", L3.22. Aggregate and repository: .claude/rules/principles/records.md:14-17 (one-repository-per-record): "An aggregate is two or more kinds of record under one root, held together by one invariant", L3.22. Factory, policy, domain service names: application/CLAUDE.md:65-69, L3.22. The whole map, value object and entity included: docs/knowledge/architecture.md:234-246 ("| Value object |", "| Entity |", "| Domain service |", "| Domain event |"), its aggregate, domain service, repository and event rows rewritten in L3.23. Value object and entity are defined in that doc, not in a rule under .claude/rules/.
- **The second reader** (agrees): The item asks for the building blocks in the rules, and they are there from L3.22. Domain service: .claude/rules/principles/business-rules.md:15-16 "a rule group over two or more models owned by none of them (a domain service, its functions statics, no service of the context)". Aggregate and repository: .claude/rules/principles/records.md:14-17 "An aggregate is two or more kinds of record under one root, held together by one invariant". Factory, policy and domain-service names: application/CLAUDE.md:65-69. The value object's rule, which research/l3/shape.md B11 assigns to invariant-lives-in-the-schema, is in .claude/rules/effect/schemas.md:20-26 (the shared named schema, the brand), though the words "value object" and "entity" stand only in docs/knowledge/architecture.md:236-237. Those two rows predate L3; the aggregate, domain service, repository and event rows are L3.23.

## Line 1745: RunRepository.getOne's unused status generic, and MessageRepository.getOne<A> that copies its form

The item as it stood:

> - `RunRepository.getOne<S>` narrows by statuses no caller passes since the reply reads its message (`L2.46`, `L2.47`): the type parameter, `RunStatusWhere`, `hasStatusIn`, the refine and its `WORKAROUND` serve no reader, and `MessageRepository.getOne<A>` (`L2.45`) copies the form for the author, a second conditional where and refine. The review of `L2.45` to `L2.49` refuted it as dead code and kept it as a design line. Which rule: the generics line above, `minimal-inside-each-unit`; where: `run.repository.ts`, `message.repository.ts`; status: open, ends in L3 with the generics' rule. Ended for the Run by `L3.8` (part 212, answer 1); `MessageRepository.getOne<A>`, which the reply narrows, stays with the generics' rule.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** Run half, by code in L3.8: application/core/chat/infra/data/run.repository.ts:44 `readonly getOne: (where: RunWhere) => Effect.Effect<Run, RunNotFoundError>`; `RunStatusWhere` is gone. Message half, by rule in L3.22: .claude/rules/typescript/typescript.md:81-85 (generic-carries-the-variant), Subject "a read whose where names a status", Requirement "it carries that variant by a type parameter bound by the union", and :86-87 "none of whose callers names a variant, takes the union itself". application/core/chat/infra/data/message.repository.ts:87-89 has that form and its variant is named by a production caller, use-cases/reply-to-message.use-case.ts:153-154 (`author: 'user'`). Its refine is allowed by .claude/rules/principles/choices.md:46-48 ("a refinement that narrows a decoded value to the variants its caller named").
- **The second reader** (agrees): Run half: application/core/chat/infra/data/run.repository.ts:44 `readonly getOne: (where: RunWhere) => Effect.Effect<Run, RunNotFoundError>`, with RunStatusWhere, hasStatusIn and the refine gone (L3.8, 553660e3b2). Message half: .claude/rules/typescript/typescript.md:81-87 (L3.22) has as its Subject "a read whose where names a status", requires the type parameter bound by the union, and exempts only a function "none of whose callers names a variant". message.repository.ts:87-89 has that form, and reply-to-message.use-case.ts:153-154 names `author: 'user'`, so it is not dead code under minimal-inside-each-unit. choices.md:46-48 allows its refine.

## Line 1751: The chat read and checked before the transaction that writes

The item as it stood:

> - The chat read and checked before the transaction that writes:
>   - which rule: `flow-commits-whole-or-writes-nothing`'s "A check over the aggregate the flow writes runs in the unit that writes it, and reads inside that transaction" (strict);
>   - where: `use-cases/ask-message.use-case.ts` (the owner's part 143), `use-cases/retry-message.use-case.ts` (`L2.57`; the owner's part 161, asked after the review of `L2.50` to `L2.58` held that part 143 names the ask alone);
>   - status: open, ends in L3 as a change of the rule's text or of the code.

- **Verdict:** ended-by-rule, round `L3.22`
- **Shown by:** .claude/rules/principles/writes.md:40-41 (flow-commits-whole-or-writes-nothing): "A check over the aggregate the flow writes runs in the unit that writes it; the read it judges may run before the transaction opens." The clause "reads inside that transaction" is gone. The code matches: application/core/chat/use-cases/ask-message.use-case.ts:74-77 reads and checks, then opens the transaction in createMessage (:58-62); application/core/chat/use-cases/retry-message.use-case.ts:55-58 reads and checks, then makes one insert with no transaction, which writes.md:38-39 allows.
- **The second reader** (agrees): .claude/rules/principles/writes.md:40-41: "A check over the aggregate the flow writes runs in the unit that writes it; the read it judges may run before the transaction opens." From L3.22 by blame; no other rule or CLAUDE.md line still asks for the read inside the transaction. It covers both places: ask-message.use-case.ts reads by `chats.getOne`, checks by `ChatAsk.ensureAllowed`, then calls createMessage, which runs under `transaction.run`. retry-message.use-case.ts reads and checks, then makes one bare `runs.insert` (L3.11), which writes.md:38-39 allows: "A write that commits alone is that one statement, with no transaction opened."
