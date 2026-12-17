# Check of the consolidated rule set, round 1

Lab `rules-cleanup`, L1.4. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` at `1d75635821`,
read-only; this file is the only write. A draft for the main session; the owner decides.

**Read whole:** `lab.md` (Intent, L1 Notes), `research/readiness.md`, the seven files of
`scratchpad/audit/consolidated/` and its `allocation.md` (vocabulary, homes, facts).
Accepted code re-read where a finding rests on it (paths below).

## Answer

The set is not ready to replay. Of **105 rules** read (104 counted plus the owner-optional
`drizzle-descending-index-states-its-null-order`), **60 are clean** and **45 fail** on
**50 findings** (ids F1-F51; F3 was withdrawn on a second reading): 8 false findings on accepted
code, 11 two-way readings, 15 pulls between rules (6 of them an example that breaks another rule),
3 duplicates, 11 terms used in two senses or defined where their users do not load, 1 rule that is
one project's list, 1 lost requirement.
None goes against a recorded word of the owner. All 95 deduplicated clauses of readiness §1.2
have a home.

| file | rules | clean | failing |
|---|---|---|---|
| always | 3 | 1 | 2 |
| typescript | 2 | 2 | 0 |
| principles-structure | 32 | 19 | 13 |
| principles-roles-naming | 20 | 7 | 13 |
| effect | 17 | 11 | 6 |
| tests | 18 | 10 | 8 |
| data-and-deploy | 13 | 10 | 3 |
| **all** | **105** | **60** | **45** |

The three findings that would cost most in a replay, each a finding on code the owner accepted:
- `verb-marks-the-kind-of-work` reads as a closed list of verbs: `encode`, `decode`, `make`,
  `split`, `estimate`, `read…`, `parse…` in accepted code all fail it (F32).
- `comment-says-why` lets an export carry a "one-line" doc: 73 exported declarations in source (103
  with test code) carry a multi-line one (F15).
- `record-written-by-its-producer` says each fact is stored once, while
  `invariant-held-by-the-database` asks for the parent's key copied into the child;
  `messages.user_id` and `runs.user_id` do exactly that (F21).

---

## 1. Failures

Each: the case, the two readings or the two rules, the evidence, the change. Ids F1-F50 are this
file's. "Fix" is the exact text change; "→" separates the old text from the new one.

### always

**F1 · two-rules-pull-apart · two-readings.** The order is an else-chain whose second branch
("else the rule whose loss is concrete harm") already matches the fourth's case ("when both
are"). When both losses are concrete harm, one reader stops at branch 2 and picks either rule, the
other reaches branch 4 and asks the owner (`always.md:7-11`).
Fix: "the owner's explicit instruction for that change; else the rule whose loss is concrete harm;
else, when neither loss is, the code as it stands; else, when both are, no side until the owner
picks one of the two options, each put with its cost" → "the owner's explicit instruction for that
change; else, where both losses are concrete harm, no side until the owner picks one of the two
options, each put with its cost; else, where one loss alone is concrete harm, the rule that would
suffer it; else the code as it stands".

**F2 · library-facts-from-the-pinned-version · undefined-term.** It uses "the project's
instructions" (`always.md:37-38`), which only `one-concept-one-form` defines
(`principles-roles-naming.md:360-361`), in `names.md`, loaded on the six folders' `**/*.ts`. The
always file loads in every agent, a plan with no file included, so the term arrives undefined; it
is used in all seven files.
Fix: third Applicability bullet "…that the project's instructions prescribe otherwise…" → "…that
the project's instructions (the files an agent loads by itself: each `CLAUDE.md` and the rules)
prescribe otherwise…"; delete "The project's instructions are the files an agent loads by itself."
from `one-concept-one-form`'s Subject.

### principles-structure

**F4 · wrap-or-compose-by-who-needs-it · two-readings.** "A check that refuses work for a reason
outside the unit's own records" is undefined for a composed unit, which owns no kind of record
(`unit-keeps-one-purpose`: a unit owns a kind of record, a surface or a seam). For a command
service, reading 1: it owns no records, so every check it makes must be a wrap; reading 2: the
records its flow writes are its own. Accepted code puts the quotas in a wrap
(`chat-messager.service.ts:132-171`) and the aggregate's checks in its writer
(`chat-aggregator.service.ts:80,103,114`). Its first bullet also restates `unit-keeps-one-purpose`
("is an edit of the unit").
Fix: "a reason outside the unit's own records (a quota, a budget, another module's answer)" → "a
reason outside the records the unit's own flow writes (a quota over other records, a budget,
another module's answer)"; "Behaviour that is the unit's own purpose is an edit of the unit, even
when every holder needs it." → "Behaviour that is the unit's own purpose is outside this rule, even
when every holder needs it."

**F5 · variation-is-a-value · pull.** "A different question is a unit of its own" against
`repository-question-is-a-where` ("one method per kind of statement: select one, select many, …,
count, aggregate") and the `Store` row's verbs: a `count` beside `getMany` is a new unit under S3, a
method of the same unit under the others. Accepted `RunStore` holds `getOne` and `count`
(`run-store.service.ts:57,74`).
Fix: "A different question is a unit of its own, never a flag that switches one method between
purposes." → "A different question is a method of its own, never a flag that switches one method
between questions."

**F6 · one-source-per-fact · pull.** "A storage constraint that backs a model's rule is no copy: it
may be looser and needs no test" against `backend-behaviour-proven-on-the-backend`: "each
constraint the schema adds (a check, …) has its case" (`tests.md:89-90`). The clause means no
comparison test, the text says no test.
Fix: "it may be looser and needs no test." → "it may be looser, and no test compares it with the
model's rule."

**F7 · behaviour-only-as-asked · undefined-term.** Its Subject lists "a guard" as added behaviour;
the set defines a guard once, the condition a write states so the database refuses it
(`concurrent-rule-is-a-guard-in-the-write`), which that rule requires. Read in that sense the word
calls a required write condition added behaviour; read as "any defensive check" it has a second
sense.
Fix: "a guard" → "a check".

**F8 · module-publishes-a-small-surface · pull (example).** The example
`… from './customer-order-controller'` names a file with no suffix; `name-carries-its-role` asks
`<name>.<suffix>` (`order-store.service.ts`).
Fix: `'./customer-order-controller'` → `'./customer-order-controller.service'`.

**F9 · module-publishes-a-small-surface · undefined-term.** "A shared part" (here, in
`dependencies-point-one-way` and `service-only-for-what-the-context-gives`) is defined nowhere;
`domain-lives-in-modules` says "shared code" for it; and `plumbing-is-parts-and-a-preset` defines
"part" in another sense (F17).
Fix: append to the Subject "A shared part is a folder of code that modules or processes import and
that is no module (a platform part, a package)."; in `domain-lives-in-modules` "any shared code
beside the modules" → "any shared part", "Shared code keeps only tools" → "A shared part keeps only
tools".

**F10 · domain-lives-in-modules · two-readings.** "Shared code keeps only tools: what storage
enforces, its own technical errors, interfaces a module implements with no client in them, and
clients" reads as a closed list. Accepted shared code also holds settings
(`kernel/config/config.ts:7,11`), the orders every table shares (`kernel/data/data-entity-order.ts`),
the where encoder (`kernel/data/data-where.ts`), codecs and ids (`packages/schema`) and a base
modules extend (`kernel/llm/llm-usage-meter.ts`). Closed, it flags them; as examples, it does not.
Fix: "Shared code keeps only tools: what storage enforces, its own technical errors, interfaces a
module implements with no client in them, and clients." → "Shared code keeps only what holds no
business rule and no model: tools such as what storage enforces, its own technical errors,
settings, codecs, interfaces a module implements with no client in them, and clients."

**F11 · port-speaks-the-domain · pull.** Its Subject covers "a service over a client that has no
port"; a repository is one (`no-interface-before-a-second-implementation` lists it). S12 asks
domain types decoded at the boundary; `repository-question-is-a-where` asks the repository to
answer in "the entity, typed from the table and never the domain model, which decodes it"
(`data-and-deploy.md:88-91`). Its Subject also says "outside the process" where its Applicability
says "outside the codebase", and "boundary" is `unit-test-doubles-only-its-boundaries`' word in a
wider sense (another module's service included).
Fix: Subject "a boundary to something outside the process" → "an edge to a system outside the
process"; Applicability "every boundary to something outside the codebase." → "every such edge. A
repository, which answers in its storage's own shape for the record owner above it to decode, is
no such edge; the record owner's methods are."

**F12 · files-sit-with-what-changes-with-them · false-finding (two readings).** "The services
over its records sit in folders named for that model" and "what the module publishes sits apart"
both apply to a published service. Accepted code keeps the published services in one folder apart
(`application/core/chat/services/facade/`: `chat-replier.service.ts`,
`user-chat-controller.service.ts`, `chat-title-generator.service.ts`, `chat-messager/`), none under
a `chat/` folder. Reading 1 flags all four.
Fix: Requirement → "the services a module publishes sit apart from those it keeps inside, in one
folder of their own; every other file of one model (its schema, its rules, its id, the inner
services over its records) sits in a folder named for that model; a service and its setting sit
together; a test mirrors the folder of the file it tests."

**F13 · one-owner-per-record · two-readings.** "Across modules, reads are open": open past the
record owner, another module reading the rows itself (today's `modules.md:75`, "a module may read
any record"), or open through what the owning module publishes? The Requirement says no code
reaches the records past the record owner. "Readers read through each record's owner"
(`principles-structure.md:308`) also reads as the user the record belongs to; the vocabulary keeps
"record owner" two words.
Fix: "Across modules, reads are open, and a write goes only through what the owning module
publishes." → "Across modules, another module may read the records with a read of its own; a write
goes only through what the owning module publishes."; "readers read through each record's owner" →
"readers read through the record owner of each kind".

**F14 · one-owner-per-record (and the files' scopes) · undefined-term.** Definitions sit in files
whose `paths:` miss files where the term is used, so an agent there reads the word undefined:
- record owner, aggregate: `records.md` (`application/**`, `apps/api|queues|workers/**`,
  `scripts/**`); used by `name-carries-its-role`, `not-found-is-a-value-below-its-reader` (six
  folders) and `repository-question-is-a-where` (`kernel/data/**`, `packages/db/**`);
- module: `modules.md` (`application`, `kernel`, `packages`); used by imports, names and flows on
  `apps`, `runtime`, `scripts`;
- use case: `module-flows.md`; used by `unit-keeps-one-purpose` and `names.md` on `kernel`,
  `packages`, `runtime`;
- status, state: `business-rules.md`; used by `invariant-held-by-the-database`,
  `update-writes-only-what-it-changes` on `kernel/data/**`;
- port, client: `module-edges.md`; used by `services.md` and `names.md` on `apps`, `runtime`,
  `scripts`;
- event: `deployed-names.md`; used by `sync-call-or-event` on `application/*/*/services/**`.
Fix: give `records.md`, `module-flows.md`, `business-rules.md`, `modules.md`, `module-edges.md`
(principles-structure) and `deployed-names.md`, `flows.md` (principles-roles-naming) the scope
`units.md` has, the six folders' `**/*.ts`. Cost: those rules load on `kernel`, `packages`,
`runtime` files too.

**F15 · cross-module-flow-is-one-use-case · pull.** "Holds only the order of its calls and its
sends" against `module-flow-in-its-own-service` ("no handler and no use case … sends those events")
and `sync-call-or-event` ("the module whose fact it is sends it"). Today's rule let a use case be
"one service's call with the event its fact raises after it" (`use-cases.md`); the vocabulary
narrowed a use case to two modules' writes, so "its sends" has no referent.
Fix: "holds only the order of its calls and its sends (no rule)" → "holds only the order of its
calls (no rule, and no send: an event is sent by the module whose fact it is)".

**F16 · comment-says-why · false-finding.** "An exported declaration may carry a one-line doc".
73 exported declarations in source (103 with test code) carry a multi-line doc right above them
(`run.model.ts:18-22`, `chat.model.ts:41-45`, `message.entity.ts:7-11`); 216 carry a one-line one.
Read as a length limit, each multi-line doc that says what the name does not is a finding.
Fix: "may carry a one-line doc in the domain's words that says what its name and types do not" →
"may carry a doc in the domain's words that says what its name and types do not, its first
sentence standing alone".

**F17 · plumbing-is-parts-and-a-preset · undefined-term.** It defines "A part is one plumbing
function"; `module-publishes-a-small-surface`, `dependencies-point-one-way` and
`service-only-for-what-the-context-gives` use "part" for a folder of code, and
`layers-are-statics-of-their-service` for "a part of a process's assembly". One word, three senses.
Fix: rename `plumbing-is-functions-and-a-preset`; Subject "A part is one plumbing function; a
preset is the default list of parts in their valid order." → "A plumbing function is one function
from a step to a step, with one purpose; a preset is the default list of plumbing functions in
their valid order."; every "part(s)" in its Requirement, Applicability and Purpose → "plumbing
function(s)".

**F18 · variation-by-a-closed-key-is-a-total-table · false-finding.** (1) "built from the list
that defines the keys": accepted `moveRunRules` (`run-move.ts:13-18`) and `refusalByKind`
(`scripts/stage/stage.model.ts:13-18`) are literals checked by `as const satisfies Record<…>`, built
from no list. (2) "never a choice between two functions": `refusalByKind`'s rows are functions, and
`typescript.md`'s derived line expects tables of statics. Today's rule scoped "built from the list"
to a name the code defines (a queue's, a mode).
Fix: Requirement → "a table keyed by the set's literal union and checked total by the type checker
(`as const satisfies Record<Stage, Row>`): a literal, or, where it is generated, built from the list
that defines the keys, never from entries whose keys widen to a string; its rows are typed in full;
what varies sits in the row (a level, a limit, a function the row holds), never in a choice the
code makes between two calls or a chain of `if`s on the key."

### principles-roles-naming

**F19 · transport-stays-in-the-handler · two-readings.** "No unit knows what called it: no
request, status, inbound message, redelivery or retry": "retry" reads as the caller's repeat, or as
a unit's own retry of its outside call (which `error-channel-holds-what-callers-settle` and the
plumbing rule allow), or as a domain act named so (accepted `ChatMessager.retry`,
`chat-messager.service.ts:116`). Its break site, "every unit below it", also includes
`application/*/*/domain`, `kernel/llm`, `kernel/config`, `packages/schema`, which `flows.md` does
not load on.
Fix: "no request, status, inbound message, redelivery or retry" → "no request, status or inbound
message, nor whether this handling is a redelivery or a repeat of the same request"; `flows.md`
scope as F14.

**F20 · one-unit-per-actor-and-aggregate · two-readings.** (1) "A command with checks, writes or
sends of its own is not forwarded through this unit" against "a plain act is forwarded": a rename
or a delete is a write; accepted `UserChatController` forwards `create`, `rename`, `delete` to the
store (`user-chat-controller.service.ts:54-71`, `chat.handler.ts:38-51`). (2) "Every read it makes
filters by the user the records belong to", while its own Subject names "an administrator" as an
actor. (3) "the one service … that owns it": an act owned, a sense `unit-keeps-one-purpose` does
not define.
Fix: "A plain act is forwarded to the one service of its module that owns it." → "A plain act, one
call of one service of its module, is forwarded to that service."; "Every read it makes filters by
the user the records belong to" → "Every read it makes filters by the actor's key where its records
are its own (a customer's), and by none where the actor reads all (an administrator)"; "A command
with checks, writes or sends of its own" → "A command that orders more than one call (a check and a
write, writes of several records, a send)".

**F21 · record-written-by-its-producer · pull (false finding).** "Each fact is stored once"
against `invariant-held-by-the-database`: "a column copied from the parent … a foreign key over the
pair" (`data-and-deploy.md:13-15`). Accepted tables copy the chat's user into `messages.user_id` and
`runs.user_id`, held by a key over the pair (`kernel/data/chat/message.table.ts:17-28`,
`run.table.ts:49-50,69`). R3's exclusions name no copied key.
Fix: add to Applicability "A parent's key copied into a child row so a read filters by it, held
equal by a foreign key over the pair, is no second place."

**F22 · flow-commits-whole-or-writes-nothing · duplicate.** Its Applicability ("No call to the
outside (a message send, …) runs inside the transaction") and `fact-sent-after-its-commit` ("sent
after the commit …, never inside the transaction") state one requirement for a send.
Fix: "No call to the outside (a message send, a language model, a remote API)" → "No call to the
outside (a language model, a remote API)".

**F23 · delivery-is-safe-to-repeat · pull.** "A second handling changes nothing the first did not"
against `started-work-always-ends`: "work that a dead handling left started is ended by the next
handling that finds it". When the first handling died after its start, the second writes the failed
status the first never wrote.
Fix: "a second handling changes nothing the first did not." → "a handling of a message whose work
an earlier handling ended changes nothing; one that finds the work left started ends it, as the
earlier one would have."

**F24 · argument-shapes-derive-from-the-model · two-readings.** "Names its own filter for what its
class adds to the model's name, `<Aspect><Model>Where`": for a service whose name adds only a role,
reading 1 takes the role noun (`ReplierChatWhere`), reading 2 its verb, as accepted code has it
(`ReplyChatWhere` in `chat-replier.service.ts`, `AggregateChatWhere` in
`chat-aggregator.service.ts`). The examples cover an actor and an aspect only. Pending the owner's
P4; the drafted text should still read one way.
Fix: "`<Aspect><Model>Where` (`CustomerOrderWhere` for `CustomerOrderController`,
`LabelOrderWhere` for `OrderLabelGenerator`)" → "`<Aspect><Model>Where`, its `<Aspect>` the actor
or aspect the class's name adds, else its role's verb (`CustomerOrderWhere` for
`CustomerOrderController`, `LabelOrderWhere` for `OrderLabelGenerator`, `ReplyOrderWhere` for
`OrderReplier`)".

**F25 · message-names-the-fact · duplicate.** "Listener" is defined twice: `sync-call-or-event`
("the work one module does on another module's event") and here ("the function a handler runs for
one module's work").
Fix: "Each listener, the function a handler runs for one module's work, is named for that work" →
"Each listener is named for its work"; `sync-call-or-event`: "A listener is the work one module does
on another module's event." → "A listener is the work one module does on another module's event,
the function a handler runs for it."

**F26 · deployed-name-renamed-by-migration · two-readings.** "An applied schema migration is never
edited", "once any environment has deployed the name". Every tree's own stage applies the
migrations, while the project regenerates its one `init` until a deployed database holds data
(`docs/knowledge/database.md:377-383`; allocation fact K6). "Any environment" with a developer's
stage flags that practice; without it, not.
Fix: Applicability → "once an environment that keeps what it holds (a shared or a production stage)
has deployed the name. Before that, and in an environment rebuilt from nothing (a developer's, a
test run's), it is a plain rename."

**F27 · nested-route-is-the-link · false-finding.** The Requirement says a nested route acts on
the link and excludes no child that lives only under its parent. Accepted
`GET /chats/:chatId/messages/:messageId`, `POST /chats/:chatId/messages`, `POST /chats/:chatId/runs`
(`apps/rest-api/chat/chat.http.ts:43-75`) act on the child itself.
Fix: Applicability "HTTP resource APIs. A remote-procedure contract names the act instead." →
"HTTP resource APIs, for a thing that exists apart from the other and may be linked to several (an
address used by orders). A child that lives only under its parent (an order's line) is reached by
its nested route, which acts on the child. A remote-procedure contract names the act instead."

**F28 · name-carries-its-role · false-finding.** No row fits an adapter, a service over an outside
system's client that a module calls. Accepted `ChatAssistant` (`chat-assistant.llm.ts:89`, a
service with `reply`, `summarise`, `proposeTitle`) answers no "Picked when" (a `Generator` stores on
a record; it does not), so R13 asks a new role. Today's rules named it
(`.claude/rules/design/naming.md:39`: the module's one `<Model>Assistant`, its prompts the statics
of `<Model>AssistantPrompt`); neither the set nor the allocation's lines A4 and C4 keep it. The
effect folder's `PaymentGateway` example has the same gap (F40).
Fix: Applicability add "An adapter, a service over an outside system's client that its module
calls, is named for the party that system plays in the domain (`PaymentGateway`); its methods are
the acts or outputs it asks for."; `application/CLAUDE.md` line A4 adds "`ChatAssistant`
(`<model>-assistant.llm.ts`): the module's one adapter to the language model, a method per output,
its prompts the statics of `<Model>AssistantPrompt`."

**F29 · name-carries-its-role · two-readings.** The `Messager` row: "it accepts a command, runs
the command's own checks, records it and sends it". Accepted `ChatMessager`'s `make` runs no check:
the aggregate's checks run in its writer (`chat-aggregator.service.ts:80,103,114`, as
`flow-commits-whole-or-writes-nothing` asks), the quotas in its wrap
(`chat-messager.service.ts:132-171`, as `wrap-or-compose-by-who-needs-it` asks). Read as "runs
itself", it fits no row.
Fix: row → "it accepts a command and orders its checks, its record and its send on a queue".

**F30 · name-carries-its-role · two-readings.** "A new role or suffix joins its list before it is
used" against "A file that no suffix fits is `<owner>-<what>`": for such a file one reader adds a
suffix, the other names it by its owner. What settles it sits only in the Purpose ("No suffix or
role is made for one file"), where no reviewer looks for a requirement.
Fix: last Requirement bullet → "A new role or suffix joins its list before it is used, and only for
a kind two or more units or files share; a new role's noun is by default the agent noun of its main
verb (`notify` → `Notifier`)."; delete "No suffix or role is made for one file." from the Purpose.

**F31 · name-carries-its-role · not-portable.** The table is one project's closed list: `Messager`
(a coinage), `Replier`, `Refresher`, `Limiter`, `Meter`, `Authenticator`, `Calculator`, `Builder`,
each with this codebase's verbs (`<verb>To(<payer>)`, `ensureBelow<Quota>`). The Subject calls it
"the project's closed list in its instructions"; pasted elsewhere it imposes them. Pending the
owner's confirmation C4.
Fix: keep in the rule the rows other rules define (`Controller`: `one-unit-per-actor-and-aggregate`;
`Aggregator`, `Store`: `one-owner-per-record`) and the "first yes" mechanism; move the other nine
rows with their verbs to `application/CLAUDE.md` line A4 (C4's alternative).

**F32 · verb-marks-the-kind-of-work · false-finding.** "The name starts with a verb that marks its
kind of work" followed by lists read as closed: a pure derivation is `build`, data access the
database's verbs. Accepted static functions start with `decode` 5, `encode` 3, `make` 3, `split`,
`estimate`, `cut`, `join`, `unwrap`, `pick`, `apply` (command in Evidence); also `readModelRows`
(`llm-price-page.client.ts:36`), `parsePortBase` (`worktree.service.ts:49`).
Fix: Requirement → "the name starts with a verb; where its work is one of the kinds below, the verb
is that kind's, and a verb below never names another kind of work (a `get` that writes, a `build`
that reads)."; Applicability add "A verb a library or a format fixes for its work (`encode`,
`decode`, `parse`) and a plain verb for a technical step no kind below names stay."

**F33 · name-and-body-say-one-thing · pull.** (1) "A call that needs a comment beside it fails"
against `comment-says-why`, which keeps a why-comment anywhere; accepted why-comments sit beside
calls (`kernel/data/file/file.repository.ts:62`, `run-store.service.ts:60`). (2) "In steps one level
below the name" against `step-used-once-stays-in-its-flow`, which keeps a step used once as
statements in the body. Today's `rule-conflicts.md` settled (2): "A flow read whole comes before
question 4 … a step leaves it for a declaration only when two places use it"; the set lost that
precedence.
Fix: "A call that needs a comment beside it fails." → "A call that needs a comment to say what it
does fails; a comment that says why may stay."; Applicability add "Where a step is written, in the
body or apart under a name, is not decided here; a step written in place counts as one step."

**F34 · error-channel-holds-what-callers-settle · two-readings.** "Raised as it is after the
call's own retries and never wrapped in another" against `error-carries-what-its-readers-read` ("an
error that re-types an outside client's failure carries … its error as `cause`") and
`port-speaks-the-domain`: re-typing a client's failure with it as `cause` reads as a wrap.
Fix: "and never wrapped in another" → "and never wrapped again in another of the codebase's errors;
a client's failure re-typed at its edge is no wrap".

**F51 · delivery-is-safe-to-repeat · lost-requirement.** The roles basis turned two worth-A clauses
of today's rules into project facts (`basis-design-roles-naming.md:453,466,596`): a queue message is
handled once, unretried in the handler (`handlers.md › message-handled-once`), and the queue's `send`
logs its refusal and fails with it (`writes-and-sends.md › send-after-commit`). Neither has a line in
allocation §3.2 or §3.3. Without the second, `log-recover-annotate-apart`'s "a failure already
logged by the code that passed it on ends with no second line" cannot be applied
(`packages/aws/queue/message-queue.ts:126` logs 'message not queued'). "Unretried" also reads
against `docs/knowledge/aws.md:256,349` (`maxReceiveCount: 3`).
Fix: a `CLAUDE.md` line, `application/CLAUDE.md` beside A9: "A queue's `send` logs its refusal and
fails with it, so its caller ends it with no second log line; a handler runs once per delivery with
no retry of its own, and SQS delivers again up to `maxReceiveCount` (3) before the dead-letter
queue."

### effect

**F35 · effect-function-form · pull.** "Its body is a generator, or a lambda over the one call it
delegates to" against `effect-generator-form`'s Applicability: "a function whose every step feeds
only the next, and that reads no service, is one `pipe` of those steps instead". An `Effect.fn`
with two such steps: E5 asks a generator, E6 a pipe.
Fix: "Its body is a generator, or a lambda over the one call it delegates to;" → "Its body is a
generator; a lambda over the one call it delegates to; or, where every step feeds only the next and
no service is read, a lambda over one `pipe` of those steps;".

**F36 · effect-function-form · pull (example).** `const remove = Effect.fn('Orders.delete')` names
a service `Orders`, which `name-carries-its-role` refuses.
Fix: `Effect.fn('Orders.delete')` → `Effect.fn('OrderStore.delete')`.

**F37 · pure-code-returns-plain-values · false-finding.** Its Applicability exempts only "a method
that a service's shape declares effectful"; a function a framework requires to return an effect is
not one. Accepted `apps/api/health/health.handler.ts:7`:
`handlers.handle('get', () => Effect.succeed({ status: 'ok' as const }))`. E5 calls the same case "a
plain function with no span".
Fix: Applicability → "a function whose type another API fixes as effectful (a service's shape, a
framework's handler) stays effectful, whatever its body."

**F38 · layers-are-statics-of-their-service, provide-from-the-nearest-dependency,
wrap-provides-the-same-tag · undefined-term.** `dependencies-point-one-way` defines "a module's
layers" (folders by kind of code); E11 ("each layer sits and is named", "a layer no class of ours
owns", "a layer or a program that runs work"), E12 ("Effect layers") and E16 ("a layer of the same
service's tag") use the plain word for Effect's `Layer`, which the vocabulary keeps in code font. The
same files load both.
Fix: in those three rules write `` `Layer` `` wherever Effect's construction is meant ("each `Layer`
sits and is named by its kind", "a `Layer` no class of ours owns", "a `Layer` or a program that runs
work", "how Effect `Layer`s are provided", "Effect `Layer`s.", "it is a `Layer` of the same service's
tag").

**F39 · error-carries-what-its-readers-read · false-finding.** "It carries the fields some branch
reads and the key …, nothing else", while its own Subject counts the operator who reads its text.
Accepted `RunStatusInvalidError { id, from, to }` (`run.model.ts:31-39`), a defect no branch settles,
carries `from`, `to` that only its `message` getter reads.
Fix: "It carries the fields some branch reads and the key of the operation that failed, nothing
else." → "It carries the key of the operation that failed and the fields its readers read (a
branch that settles it, or its text), nothing else."

**F40 · wrap-provides-the-same-tag · pull (example).** `PaymentGateway` takes no role noun of
`name-carries-its-role`'s table, and `limits.ensureBelow(customerId)` lacks the `<Quota>` of the
`Limiter` row's `ensureBelow<Quota>`.
Fix: `limits.ensureBelow(customerId)` → `limits.ensureBelowLimit(customerId)`; and F28's adapter
clause lands in `name-carries-its-role`, or the example wraps a role service (`OrderMessager` with
`place`, `reorder` in place of `PaymentGateway` with `charge`, `refund`).

### tests

**F41 · rule-tested-once-at-its-lowest-unit · undefined-term.** "The lowest unit that owns it" (a
rule): `unit-keeps-one-purpose` defines what a unit owns as what its callers go through, not a
rule.
Fix: "at the lowest unit that owns it" → "at the lowest unit whose code states it".

**F42 · test-verdict-is-determined · pull (example).** `shipment.sentAt >= order.placedAt`: in an
Effect codebase the times are `DateTime` (`effect-model-variants`), which has no `valueOf`, so `>=`
compares their `toString()` (`repos/effect/packages/effect/src/internal/dateTime.ts:47-48`); and
`effect-module-for-the-shape` asks `Order` for ordering.
Fix: "(`shipment.sentAt >= order.placedAt`, \"a valid UUIDv7\")" → "(the shipment sent no earlier
than the order was placed, \"a valid UUIDv7\")".

**F43 · backend-behaviour-proven-on-the-backend · duplicate.** Its Applicability, "its own logic is
unit-tested over the library's test client or server", restates `double-is-the-plainest-for-its-job`
item 1.
Fix: "A unit built over a library's client is not covered here: its own logic is unit-tested over
the library's test client or server." → "A unit built over a library's client is not covered here."

**F44 · case-reads-whole · pull.** "The one call it makes" against the race case of
`backend-behaviour-proven-on-the-backend` ("rival requests sent at once") and the interrupt case of
`test-checks-a-requirement` (a call held, then an interrupt sent).
Fix: "the one call it makes" → "the one act it checks (a call, or the calls a race or an interrupt
sends together)".

**F45 · check-change-seen-failing · undefined-term.** "The refusal it drew":
`status-move-is-a-checked-transition` defines a refusal as a typed failure a user can reach.
Fix: "names each probe and the refusal it drew" → "names each probe and the error the check printed
for it".

**F46 · effect-test-is-an-effect, effect-double-is-a-layer · pull (example).**
`const orders = yield* Orders`, `Layer.mock(Orders, { … })`, `Layer.mock(Orders, {})` name a service
`Orders`, which `name-carries-its-role` refuses.
Fix: `Orders` → `OrderStore` in both rules.

**F47 · effect-test-comparators · pull (example).** `Schema.Array(OrderNotFound)` names an error
without its role noun.
Fix: `Schema.Array(OrderNotFound)` → `Schema.Array(OrderNotFoundError)`.

### data-and-deploy

**F48 · implied-value-is-stored · undefined-term.** Its Purpose, "the column is a projection of its
rows", uses the word `record-written-by-its-producer` defines as "a stored copy rebuilt from its
source", which that rule lists apart from "a value other rows imply, kept by the same writes".
Fix: "The column is a projection of its rows, kept by the same writes." → "The column is kept by
the same writes that change its rows."

**F49 · repository-question-is-a-where · undefined-term.** It defines "A key is a field whose
value names the records a question is about"; the set also says key for a context's lookup string
(`service-key-is-unique-by-its-path`, "by key from the context") and for a table's closed key
(`variation-by-a-closed-key-is-a-total-table`).
Fix: "A key is a field" → "A record key is a field"; "one of its keys required" → "one of its
record keys required"; "members each require one key" → "members each require one record key"; and
"key" → "record key" where that sense is meant (`write-names-its-rows` "its key names",
`not-found-is-a-value-below-its-reader` "the key of its read", `error-carries-what-its-readers-read`
"the key of the operation").

**F50 · disposable-resource-in-the-scope-that-closes-it · undefined-term.** "A resource a store
keeps open … the store's own expiry … only the store can drop": the vocabulary keeps "store" for the
role noun `Store`, a record owner; here it means an object store.
Fix: "a store keeps open" → "an object store keeps open", "the store's own expiry" → "the object
store's own expiry", "only the store can drop" → "only the object store can drop".

---

## 2. Pairs that meet on one line and agree

Each: the situation, the rules, why they agree. Pairs that do not agree are F-items above.

| situation | rules | why they agree |
|---|---|---|
| a quota every command passes | wrap-or-compose · unit-closes-over-its-own-dependencies · layers-are-statics · wrap-provides-the-same-tag | S2 asks a wrap, S31 makes it the only closed construction, E11 names it `layer<Variant>` with no `layer` beside it, E16 gives the form; the example passes S31 (`layerNoDeps` open) |
| a status move stored | business-rule-is-pure · status-move · concurrent-rule · write-names-its-rows · update-writes-only-what-it-changes · effect-function-form | pure move, checked table, write takes the record as read; the guard on the status read; a miss dies; every column written only under that guard; the move traced, a check untraced |
| a handler that reads, then calls a command | transport-stays-in-the-handler · one-unit-per-actor · module-flow-in-its-own-service · rule-tested-once | one read through the controller, one call; the read is outside the module's flow; the handler's test asserts that read (after F20) |
| a value yielded in a call's argument | flow-reads-in-run-order · effect-generator-form · plumbing-sits-on-the-step | S24's Applicability admits a value read by one call alone; each step a `yield*`; plumbing on the step |
| an unexported step used once | step-used-once · operations-grouped-by-meaning · effect-function-form | S26 places it, T1 excludes unexported functions, E5 makes a helper untraced |
| a setting per stage, a stack value | setting-read-by-who-knows-it · unit-closes-over-its-own-dependencies · layers-are-statics · alchemy-stack-value-not-read-at-plan | declared beside its reader and read by its own construction, open in every construction, provided by the root; a stack value never through `Config` at the plan |
| a closed set in the table and the model | one-source-per-fact · invariant-lives-in-the-schema · invariant-held-by-the-database | the forced copy compared by the row's decode, `Schema.Literals` on the model, the table's check no stricter (after F6) |
| an absent record | error-channel · not-found-is-a-value · absence-spelled-by-its-kind · verb-marks-the-kind-of-work | the source returns an `Option`, the record owner fails with not-found, `getFirst` keeps the `Option` as an answer |
| a delivery handler's tail | failures-handled-once · error-channel · log-recover-annotate-apart · transport-stays | a unit no caller answers declares no error, ends each expected error by tag, lets a defect through to the transport |
| a reply that fails mid-work | started-work-always-ends · effect-write-to-its-follow-up-uninterruptible · failed-record-keeps-its-text | the replier writes the failed status, `onError` wraps every step after the start, the text is kept and never served |
| a caller's where with an omitted narrowing | argument-shapes · absence-spelled-by-its-kind · storage-crossed-in-one-place | a literal of the fields, the key left out, handed to the crossing as it is |
| a set-once field | stored-record-declared-once · effect-model-variants | the principle declares it on the field, the idiom gives `FieldExcept` |
| a core-builder update by where | repository-question-is-a-where · drizzle-where-is-its-filter · storage-crossed-in-one-place | a where typed from the entity, rendered by the one function, the service's where crossed once |
| a service test over repository doubles | unit-test-doubles-only-its-boundaries · double-is-the-plainest · effect-double-is-a-layer | the module's units real, the repository a stub or recorder, each a `Layer` given to open constructions |
| a failure compared in a test | assertion-sees-what-it-claims · effect-test-comparators · effect-module-for-the-shape | compared whole; encoded or class-and-fields; E1's `Equivalence` excludes test assertions |
| a case's own database | case-owns-its-environment · effect-test-is-an-effect · disposable-resource | each case its own instance, released by the case's scope |
| the owner approves a deployed rename | two-rules-pull-apart · deployed-name-renamed-by-migration | the instruction recorded in the change; the migration lands only with it |
| an Effect bump | library-facts · effect-model-variants | each `Model` name checked at the new pin |
| a typed answer to a lost race | behaviour-only-as-asked · write-names-its-rows · concurrent-rule | added only when asked; otherwise the miss dies; R5 names the case by kind |
| `Layer.effect(this, this.make)` in a static | static-calls-static-by-class-name · layers-are-statics | T2 exempts a static field's initializer |
| a group class of pure functions | operations-grouped-by-meaning · name-carries-its-role | R13 leaves a class that only groups pure functions outside; T1 names it for its meaning |
| two methods that differ by a value | variation-is-a-value · minimal-inside-each-unit | S4 makes copies one unit over the value without a proposal |
| a lint ban changed | behaviour-lands-with-its-failing-test · check-change-seen-failing | X3 sends a check's change to a probe, X14 requires the probe |
| an import of test support | dependencies-point-one-way · test-support-stays-in-tests | S15 leaves it to its own placement, X13 sets it |

## 3. Against readiness: every requirement still has a home

- **Readiness §1.2, 95 clauses:** each found in the text it names, checked one by one: design-structure
  17 of 17 (the docs clause as the owner-pending "may"); roles-naming 20 of 20; effect-core 17 of 17
  (the fitted exemption dropped, as asked; the outer-site provide left out, owner P10);
  tests-drizzle-alchemy 26 of 26. The L2 and process clauses belong to files outside these seven.
- **Lost, found here:** the project facts F51 (queue send logs its refusal; once per delivery) and
  F28 (`<Model>Assistant`'s name), each a worth-A or naming clause of today's rules whose fact line
  no list holds.
- **Owner-pending, left out on purpose:** P10 outer-site provide, P12 `modelling-follows-the-subdomain-type`,
  P13 `screen-ranks-its-elements`.

## 4. Observations that are no failure yet

- Requirements written in an Applicability or a Purpose, which a reviewer of the Requirement alone
  misses: `transport-stays-in-the-handler` (a wire shape mapped only where it differs),
  `effect-test-is-an-effect` (a synchronous test uses `it`), `update-writes-only-what-it-changes`
  (a record written as read runs under a guard). Each reads one way today; F30 is the one that
  does not.
- Compound Requirements a diff answers in parts (`fact-sent-after-its-commit`: when it is sent and
  what it carries; `name-carries-its-role`: type, file, service and verbs). The allocation kept them
  on purpose; the replay will show whether they split.
- The drafts' headers, "Derived" and "Left out" sections carry dates, ticket ids and app paths
  (`principles-structure.md:5`, `typescript.md:73-76`, `effect.md:364-365`); they must not enter
  the rule files. "A store's read of many" (`principles-roles-naming.md:472`) uses the retired word.
- The derived line "A service built beside its declaration" (`effect.md:328-329`) overstates what
  `boundary-function-states-its-type` gives: it states the type only of a function another module
  composes, not of every service's shape (worth C today, so not counted).

## Evidence

- `git -C /Users/v/lab/app-template rev-parse --short HEAD` → `1d75635821`.
- Rule counts: `grep -c '^### '` per consolidated file → always 3, typescript 2,
  principles-structure 32, principles-roles-naming 20, effect 17, tests 18, data-and-deploy 13.
- Paste test: `git grep -nwE '<name>' -- '*.ts'` over the examples' names (`OrderLabel`,
  `CustomerOrderController`, `PaymentGateway`, `SpendLimiter`, `GatewayClient`, `ShopApp`,
  `httpSessionId`, `OrderShippedError`, …) → 0 hits in own folders; hits only for the rules' own
  forms (`layerNoDeps` 73, `layerFromConfig` 15, `layerTest` 9) and generic words.
- Library names cited by the rules, checked at the pin: `Effect.catchReason(s)`, `filterOrFail`,
  `fromOption`, `tapCauseIf`, `onErrorIf`, `annotateLogs`, `ignore` (options `log`, `message`,
  `Effect.ts:4612-4622`), `Layer.mock`/`fresh`/`provideMerge`/`mergeAll`, `Cause.hasInterrupts`,
  `ConfigProvider.fromUnknown` (`ConfigProvider.ts:797`), `Schema.toEquivalence`, `annotateKey`,
  `annotateEncoded`, `isTrimmed`, `isPattern`, `Literals` with `.pick` (`Schema.ts:5055`),
  `withConstructorDefault` (an Effect, `Schema.ts:5999-6002`), `Data.TaggedError`,
  `Schema.TaggedError`, `UndefinedOr.map`, `Number.sumAll`, `Arr.getSomes`, `filterMap`, `append`,
  `Model.UuidV7Insert`, `DateTimeInsertFromDate`, `DateTimeUpdateFromDate`, `FieldExcept`,
  `FieldOnly`, `Sensitive`, `Class` (`schema/Model.ts`, `@stability unstable`), Drizzle
  `relationsFilterToSQL` (`relations.ts:2107`): all present.
- F16: `git grep -n -B1 -E "^export " -- <six folders> | grep -E "\*/$" | grep -vE "/\*\*.*\*/"` → 103
  multi-line docs (73 outside test code); single-line → 216.
- F32: `git grep -hoE "static readonly [a-z][A-Za-z]* = (Effect\.fn|\(|<|async|function|Effect\.fnUntraced)" -- <six folders>` →
  `build` 35, `ensure` 14, `is` 7, `decode` 5, `make` 3, `encode` 3, `split`, `estimate`, `cut`,
  `join`, `unwrap`, `pick`, `apply` 1 each.
- F21: `kernel/data/chat/message.table.ts:17-28` (`userId` with `messages_chat_id_user_id_fk`),
  `run.table.ts:49-50,69`.
- F26: `docs/knowledge/database.md:377-383`.
- F27: `apps/rest-api/chat/chat.http.ts:25-75`.
- F28: `application/core/chat/adapters/chat-assistant.llm.ts:89-102`; `.claude/rules/design/naming.md:39`.
- F29: `chat-messager.service.ts:69-129` (no check in `make`), `:132-171` (the wrap);
  `chat-aggregator.service.ts:80,103,114`.
- F37: `apps/api/health/health.handler.ts:7`. F39: `application/core/chat/domain/run/run.model.ts:31-39`.
- F42: `repos/effect/packages/effect/src/internal/dateTime.ts:47-48`; no `valueOf` in `DateTime.ts`.
- F51: `packages/aws/queue/message-queue.ts:126`; `docs/knowledge/aws.md:256,349`;
  `basis-design-roles-naming.md:453,466,596`.

## Unverified

- No agent ran on the set: each false finding is my reading of a rule against accepted code, not a
  replay by a second reader.
- The scope gaps of F14 and F19 are read from the files' stated `paths:`, not measured with
  `rule-filters.mjs`.
- F16's count takes the line right above an `export`; a doc separated by a decorator or a blank
  line is missed, so 103 is a floor.
- F31 and F24 turn on the owner's open points C4 and P4; the fixes are the alternatives the
  allocation names, not a recommendation over them.
