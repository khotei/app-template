# L5's pass: the reference, what the chat module teaches

L5's read-only pass (`request.md`, parts 238 and 261), run 2026-12-23 on
`refactor/chat-domain-unions-L4` at `f0ec6f42c6` as a workflow of twelve `researcher`s on
`opus high` (2,991,307 tokens, 416 tool calls): one wrote the reference, what the chat module
teaches as patterns with their preconditions; one read each of `kernel/`, `packages/`,
`runtime/`, `apps/` and `scripts/` against it and the rules; a second reader a folder tried to
refute the findings; one gathered them. It changed nothing in the tree. Kept as the agents
returned it; the decisions on it are in `lab.md`, not here.

---

# What the chat module teaches: the reference for L5's read-only pass

Read on 2026-12-23 at HEAD `9467f2c1dd`. The last commit that touches `application/core/chat` is `8e827643c6` (`git log -- application/core/chat`).

Short paths:
- `chat/` = `application/core/chat/`
- `fx/` = `repos/effect/packages/effect/src/` (Effect 4.2.1)
- "part N" = the owner's message N in `request.md`

Rule quotes are from `.claude/rules/`.

## How to use it

1. **Test the preconditions first, then the reach.** If a precondition is false, the pattern is not missing there. Say "left out, because …" and raise no finding.
2. **Reach has three values.**
   - `any code`: a principle or an Effect idiom. It holds wherever its preconditions do.
   - `needs a domain`: needs a model, a life cycle or business rules. Outside the modules it applies only where one really lives.
   - `application layer only`: use cases, controllers, repositories over models. Elsewhere take at most the principle named under "Outside".
3. **Do not manufacture a domain.** One of the owner's DDD pages (part 119, `modeling-business-domain`) says heavy modelling is not needed everywhere, and that plain patterns are right "where CRUD is truly enough". `domain-lives-in-modules` (strict) forbids a business rule or a model in a shared part. So a rule found in `kernel/` or `packages/` is a question of where it lives, not a reason to build a `domain/` there.
4. **The folder's own `CLAUDE.md` bounds the adaptation.**
   - `kernel/`: the data layer "speaks its own types". A table imports only tables, never a model, so P1, P2 and P7 cannot be asked of a table file. The kernel configures tools.
   - `packages/`: "a package knows no app". It takes what is the app's as a parameter. It holds the mechanisms chat uses (`SchemaUnion`, `SchemaField`, `SchemaRowCodec`, `DbTransaction`, `ConfigFields`).
   - `runtime/`: stacks and composition roots. A stack's values are not read at plan (`alchemy-stack-value-not-read-at-plan`).
   - `apps/`: handlers and contracts. `transport-stays-in-the-handler` allows one application call and no rule.
   - `scripts/`: the folder nearest to having a domain. Its `CLAUDE.md` already puts values and refusals in `<topic>.model.ts`, their rules in a class of statics beside them, and effects behind services.
5. **A fold, a merge or a dropped pass-through is proposed to the owner, never assumed** (`minimal-inside-each-unit`, strict).
6. **A form clause is read from its text in this pass.** `tier-sets-how-a-rule-is-read` says so for a pass that brings accepted code in line.

## A. Types that state the rules

### P1. One variant per case, each holding only its own data
- **What:** a model whose fields differ by status or by a fixed kind is a union of classes, not one record with optional fields.
- **Harm prevented:** "when we design them with unious they have only properties and values specific for this specific variant" (part 36). `fields-by-status-are-a-union`: "a status that should fill a field cannot be built without it".
- **Chat:** `chat/domain/run/run.model.ts:99-122` (by status); `chat/domain/message/message.model.ts:37-53` (by author).
- **Rule:** `fields-by-status-are-a-union`, `effect-model-variants`.
- **Uses:** `Model.Class`, `Model.Union` (`fx/schema/Model.ts:185`), `Schema.tag` (`fx/Schema.ts:6284`), `SchemaUnion.toTagged` (`packages/schema/schema-union.ts:12`).
- **DDD:** entity, with its life cycle in the type.
- **Preconditions:** a closed set of cases; at least one field present in one case and absent or of another type in another; code that reads those fields. If every case holds the same fields, keep one record with a status field.
- **Reach:** `needs a domain`. **Outside:** the same idea fits a closed set of results or modes that carry different data, as a plain tagged union (P8). A wire schema that leaves a key out is outside the rule.

### P2. One spread list of shared columns, with a never-filled column
- **What:** every variant spreads one plain object of the table's columns. A column a case never fills is `SchemaField.Never`: none in the model, `null` in the row.
- **Harm prevented:** a hand-written row beside the model, and a row that fills a forbidden column decoding silently. Part 46: "spread it … on any other unions of Run, where no vlaue should be put force Option (which will convert to null)".
- **Chat:** `chat/domain/run/run.model.ts:69-117`; the refusal is tested in `chat/__tests__/domain/run/run.model.test.ts:49-77`.
- **Rule:** `effect-model-variants` (the spread is form), `stored-record-declared-once`.
- **Uses:** `SchemaField.Never` (`packages/schema/schema-field.ts:11`), `Model.FieldOnly` (`fx/schema/VariantSchema.ts:449`), `Model.Sensitive` (`fx/schema/Model.ts:314`).
- **DDD:** Effect style alone; it serves the entity's persistence.
- **Preconditions:** P1 holds, and all variants are stored in one table.
- **Reach:** `needs a domain`: a union of stored variants exists only where a model is stored.

### P3. A choice over a closed set is a total match
- **What:** behaviour that varies by a case has an arm per case and no default arm; data that varies is a total table.
- **Harm prevented:** without it a new case "falls to a default or to the other side of a branch and runs the wrong behaviour unseen" (`choice-over-a-closed-set-is-total`). Part 114: "we should apply it and force it".
- **Chat:** the union's own match, `chat/domain/chat/chat-ask.ts:24-31`; over `_tag`, `chat/use-cases/reply-to-message.use-case.ts:76-82`; by another discriminator, `chat/infra/data/message.repository.ts:59-67`; with no shared tag, `chat/domain/run/run.model.ts:38-47`.
- **Rule:** `choice-over-a-closed-set-is-total` (strict), `effect-module-for-the-shape` (which spelling).
- **Uses:** the union's `.match` from `Schema.toTaggedUnion` (`fx/Schema.ts:6502`); in `fx/Match.ts`: `valueTags:481`, `discriminatorsExhaustive:1135`, `when:676`, `exhaustive:2386`.
- **DDD:** Effect style alone.
- **Preconditions:** the set is closed (a literal union, a stage, a mode, a tagged union) and the code branches on it. Not for open data (a comparison, a count, a user's string), a predicate that filters a list, or an early return in a choice of two.
- **Reach:** `any code`. `Later` already names `kernel/config/config-stage.ts` as a place to judge.

### P4. Match an Option or a Result where both sides give the value; return early where one side only leaves
- **What:** two forms, chosen by what the absent side does.
- **Harm prevented:** part 157: "use pattern maching with appropriate data types like result option, in order to make declarative code and more readable,understandible,maintainable". Part 158 keeps the boundary.
- **Chat:** match, `chat/domain/chat-context/chat-context-builder.ts:21-28` and `chat/services/chat-context-reader.ts:41-44`; early return, `chat/services/run-limiter.ts:40`; a non-empty list, `chat/domain/chat-context/chat-context-cutter.ts:96-106`; an effect only when present, `chat/use-cases/reply-to-message.use-case.ts:114-116`.
- **Rule:** `choice-over-a-closed-set-is-total`, `effect-module-for-the-shape`.
- **Uses:** `Option.match` (`fx/Option.ts:418`), `Result.match` (`fx/Result.ts:889`), `Array.match` (`fx/Array.ts:440`), `Effect.transposeOption` (`fx/Effect.ts:2054`).
- **DDD:** Effect style alone.
- **Preconditions:** the value is an `Option` or a `Result`, and both sides produce the value the flow goes on with. A lone default stays `??`; a ternary on a library's `null` stays.
- **Reach:** `any code`.

### P5. A check that refuses is a pure function returning a Result
- **What:** it hands back the checked value or a typed failure. The generator raises it by `yield* Effect.fromResult(…)`.
- **Harm prevented:** "an effect around a value that cannot fail makes every caller yield for nothing and hides that the code is pure; a check as a `Result` is tested as a value" (`pure-code-returns-plain-values`).
- **Chat:** `chat/domain/run-limit/run-limit-policy.ts:10-14`, raised at `chat/services/run-limiter.ts:48`; `chat/domain/run/run-policy.ts:8-16`.
- **Rule:** `pure-code-returns-plain-values`, `business-rule-is-pure`.
- **Uses:** `Result`, `Effect.fromResult` (`fx/Effect.ts:1964`).
- **DDD:** domain rule (policy).
- **Preconditions:** the check reads only values it is given; a caller settles the refusal. A check of outside data on a piped effect stays `Effect.filterOrFail`, as `chat/infra/adapters/chat-assistant.llm.ts:178-181`. A failure no caller settles is a defect, not a `Result`.
- **Reach:** `any code`: a pure refusal needs no model. In a script it is a flag or stage check.

### P6. Check and build apart; the build takes only what the check hands back
- **What:** `ensureAllowed` narrows the type and `build…Fields` requires the narrowed type, so a skipped check does not compile.
- **Harm prevented:** one function that verified and built under a vague name. Part 146: "it hard to understand from namings what it does and why"; part 152: "it should reflect action".
- **Chat:** `chat/domain/chat/chat-ask.ts:9-11,18-45`; `chat/domain/chat/chat-retry.ts:14-32`; composed at `chat/use-cases/ask-message.use-case.ts:75-77`.
- **Rule:** `business-rule-is-pure`.
- **Uses:** `Result`, a narrowed `Types.Simplify<Pick<…>>`.
- **DDD:** domain service.
- **Preconditions:** a caller composes a check before a build or an effect; the check proves something a type can carry (a narrower variant, a brand, a non-empty list). If it proves nothing the next step reads, return `void` as `RunLimitPolicy` does.
- **Reach:** `any code`: the narrowed type is a type technique. Its name and place as a domain service need a domain.

### P7. Each arrow of a life cycle is one function typed by the variant it leaves
- **What:** `start(queued: QueuedRun): StartedRun`. No table of allowed moves.
- **Harm prevented:** "a move from another status is a type error, not a defect found in a run" (`status-move-is-a-typed-function`).
- **Chat:** `chat/domain/run/run-factory.ts:42-53`.
- **Rule:** `status-move-is-a-typed-function` (strict). That a stored value came from such a function is held by review (part 115).
- **Uses:** the variant's constructor; `Cause.pretty` for a failure's full text (`fx/Cause.ts:1158`).
- **DDD:** factory; the entity's life cycle.
- **Preconditions:** a status field of the codebase's own with a closed set of moves. If the record is no union, the move is a pure function that checks the status it leaves (part 239).
- **Reach:** `needs a domain`. A cloud resource's or a process's status is the tool's life cycle, not ours.

### P8. A decision answers a tagged outcome that carries what its caller does next
- **What:** the pure choice hands back a tagged value per outcome with the next value to write. The caller matches and only acts.
- **Harm prevented:** half of the decision left in the effectful caller. Part 226 (2): both arms of `withRun` "only write".
- **Chat:** `chat/domain/run/run-factory.ts:16-25,55-67`, read at `chat/use-cases/reply-to-message.use-case.ts:76-82`.
- **Rule:** `business-rule-is-pure` (what an outcome carries is form).
- **Uses:** `Data.taggedEnum` (`fx/Data.ts:641`), `Match.valueTags`.
- **DDD:** factory or domain service result.
- **Preconditions:** two or more outcomes that carry different data and lead to different effects. For one refusal use P5; for a yes or no use a predicate.
- **Reach:** `any code`: it separates deciding from doing (create, update or skip; start, repair or refuse).

### P9. A value gets a maker only where making it decides a rule
- **What:** a factory exists for a refusal, a status, a computed domain value or a choice. A copy, a pick or a wrap is written at the call.
- **Harm prevented:** part 163: "we should use it for some \"complex\" transitions like with run move, but for simple stuff just inline such things. Because it seems like factory that is not related to business rules."
- **Chat:** kept, `chat/domain/run/run-factory.ts:33` and `chat/domain/chat-context/chat-context-factory.ts:9`; written at the call, `chat/controllers/user-chat-controller.ts:114` and `chat/use-cases/title-chat.use-case.ts:63`.
- **Rule:** `business-rule-is-pure`, Applicability.
- **Uses:** nothing special.
- **DDD:** factory, used sparingly.
- **Preconditions:** a one-line maker, wrapper or mapper someone is about to add or keep. "Complex" means "decides a rule", not "long" (part 177).
- **Reach:** `needs a domain` as stated. **Outside:** the reading "a single library call gets no name of its own" is `step-used-once-stays-in-its-flow`.

## B. Where pure code sits and how it is named

### P10. Pure functions are statics of a group named for its meaning, with one narrow surface
- **What:** `<Model>Policy`, `<Model>Factory`, or a group named for its act. Pieces only the group calls are unexported beside it. A group over two or more models is a domain service, and is still plain functions.
- **Harm prevented:** a function "found only by a search" (`operations-grouped-by-meaning`), and inner steps tested or called past their entry (part 96).
- **Chat:** `chat/domain/chat-context/chat-context-cutter.ts:18-67` (unexported) with `:74-108` (one entry, `cut`); `chat/domain/message/message-reply.ts:8-31`.
- **Rule:** `operations-grouped-by-meaning`, `business-rule-is-pure`, `static-calls-static-by-class-name`, `files-sit-with-what-changes-with-them`.
- **Uses:** a class of statics.
- **DDD:** domain service; policy.
- **Preconditions:** an exported function that is no service's method. Not for an unexported step, a factory a framework or a stack calls to declare an instance, a test's helper, or a `Layer`.
- **Reach:** `any code`: the rule says "in every folder, scripts and deployment code included". The kinds `Policy` and `Factory` need a domain.

### P11. A pure helper with no rule sits in a file named for its subject, beside its callers
- **What:** `<subject>.util.ts` at the lowest layer that holds a caller; the generic level is a package named for its subject. No `utils` folder.
- **Harm prevented:** "the flow reads whole, without a jump to a distant name used once" (`step-used-once-stays-in-its-flow`). Part 180 took this over a shared utils folder.
- **Chat:** `chat/domain/message/message.util.ts:11-31` (`MessageText`), read by the title's use case, the adapter and the model.
- **Rule:** `step-used-once-stays-in-its-flow`; `application/CLAUDE.md`, the line on `.util`.
- **Uses:** `packages/schema`, `packages/config` as the generic level.
- **DDD:** Effect style alone.
- **Preconditions (part 180), all of them:** pure; decides no rule; a second calling file; more than one library call; named for what it builds.
- **Reach:** `any code`. `Later` already holds `apps/web/shared/` and `runtime/common/` as folders named for being shared, to the roadmap.

### P12. A value's constraint lives in its schema
- **What:** format, range, brand and default are declared once on the schema. Nothing re-checks a decoded value.
- **Harm prevented:** "A constraint kept off the schema is checked on one path and skipped on another, which builds an invalid value" (`invariant-lives-in-the-schema`).
- **Chat:** `chat/domain/run-limit/run-limit.model.ts:6`; `chat/domain/chat/chat.model.ts:14-20`; `chat/domain/run/run.model.ts:19-25`; one shared constant where only part of a check is shared, `chat/domain/message/message.util.ts:9`.
- **Rule:** `invariant-lives-in-the-schema` (strict), `absence-spelled-by-its-kind`.
- **Uses:** `Schema.brand` (`fx/Schema.ts:5370`), `Schema.Natural` (`:8055`), `Schema.withConstructorDefault` (`:5999`), `Schema.withDecodingDefault` (`:6190`), `SchemaId.build` (`packages/schema/schema-id.ts:5`), `ConfigFields.Port` (`packages/config/config-fields.ts:34`).
- **DDD:** value object.
- **Preconditions:** one value with a rule of its own, made or decoded in more than one place or crossing an edge (env, wire, row, CLI flag). A brand only where two values of one primitive could be mixed, or a port or a use case takes it. A named schema only where two fields share the whole rule (part 236, Q3).
- **Reach:** `any code`.

### P13. A subset or list is derived from its set; an unavoidable copy is compared by a test
- **What:** the active statuses are read off the `ActiveRun` union. The table's own list, which cannot import the model, is compared with it by a test.
- **Harm prevented:** "each copy is one more place to keep in step, and copies drift" (`one-source-per-fact`).
- **Chat:** `chat/domain/run/run.model.ts:139-143`; `chat/__tests__/domain/run/run.model.test.ts:144-154`.
- **Rule:** `one-source-per-fact` (strict).
- **Uses:** `.discriminants` of the tagged union.
- **DDD:** Effect style alone.
- **Preconditions:** the same fact is written in two places that change together. Two look-alikes that change for their own reasons are two facts. If the dependency order allows the import, import; compare only where it does not.
- **Reach:** `any code`: it matters most where the order forbids an import (kernel and domain, stack and app, Makefile and script).

### P14. Shapes are derived from the declaration, never written beside it
- **What:** what a method takes is a `Pick` of the model; what an insert takes is its insert variant without the minted fields. The caller writes a literal of named fields.
- **Harm prevented:** "every field a filter lists becomes a condition, so a whole record passed in would filter by each of its fields" (`argument-shapes-derive-from-the-model`).
- **Chat:** `chat/domain/run/run.model.ts:128-136`; `chat/infra/data/chat.repository.ts:12-29`; `chat/controllers/user-chat-controller.ts:24-37`.
- **Rule:** `argument-shapes-derive-from-the-model`, `stored-record-declared-once`; `effect-module-for-the-shape` for `Types.Simplify`.
- **Uses:** `Types.Simplify` (`fx/Types.ts:270`), `~type.make.in` of a variant.
- **DDD:** entity and repository contracts.
- **Preconditions:** a schema or model already declares the fields, and a second type restates some of them.
- **Reach:** `needs a domain` for the wheres and their names; the rule's Subject is modules' units. **Outside:** deriving a type from a schema (`typeof X.Type`, `ConfigEntriesOf` in `packages/config/config-fields.ts:21`) is sound wherever one exists. `Later` leaves the scope of `principles/arguments.md` outside the modules to L5.

### P15. A type parameter carries the caller's variant through
- **What:** a function whose answer depends on the variant it is given says so by a generic. No overload per variant, no cast at the caller.
- **Harm prevented:** a caller re-making or narrowing an answer (part 108). Part 109: "Generics is our power! We should use it where we could for things like this."
- **Chat:** `chat/infra/data/run.repository.ts:32-43`; `chat/infra/data/message.repository.ts:83-89`.
- **Rule:** `generic-carries-the-variant` (form), `overloads-are-call-signatures`.
- **Uses:** `(typeof Run.cases)[…]['Type']`.
- **DDD:** Effect style alone.
- **Preconditions:** the answer's type depends on the argument's, and some caller uses the narrow type. If none does, take the union: part 212 (1) removed such a generic from `RunRepository.getOne`.
- **Reach:** `any code`.

## C. Flows, storage and edges

### P16. The repository holds no rule; it takes conditions from above and answers decoded models
- **What:** one method per kind of statement, a where typed from the model with a required key, one codec crossing, a missed write is a defect.
- **Harm prevented:** part 97: "Repositories should be free of them. Only include flexible abilities to interact with database"; part 99: "flexible and pass \"rules\" from top".
- **Chat:** `chat/infra/data/run.repository.ts:24-48,86-103`; `chat/infra/data/chat.repository.ts:71-103`.
- **Rule:** `one-repository-per-record`, `repository-question-is-a-where`, `write-names-its-rows`, `storage-crossed-in-one-place`, `method-applies-its-own-rules`.
- **Uses:** `SchemaRowCodec` (`packages/schema/schema-row-codec.ts:95`), `Where.encode` (`kernel/data/data-where.ts`), `DbFilter.encode` and `DbQuery.orDie` (`packages/db/`).
- **DDD:** repository.
- **Preconditions:** a stored record with a model, and callers that ask different questions of it.
- **Reach:** `application layer only`. **Outside:** the principle carries over: a shared tool holds no caller's policy and takes it as a value. In `packages/` that is already "a package takes it as a parameter". The kernel's unwired `FileRepository` is kept on purpose (`kernel/CLAUDE.md`).

### P17. A rule a rival could break is a guard in the write
- **What:** the update names the id and the status the record was read in. A lost race writes nothing and dies.
- **Harm prevented:** "A check made only before the write lets a rival writer break the rule in between" (`concurrent-rule-is-a-guard-in-the-write`).
- **Chat:** `chat/use-cases/reply-to-message.use-case.ts:79,81,86-89,143`; required by type at `chat/infra/data/run.repository.ts:20-22`; an untitled chat, `chat/use-cases/title-chat.use-case.ts:60-63`.
- **Rule:** `concurrent-rule-is-a-guard-in-the-write` (strict).
- **Uses:** an update with `returning`, then `Effect.fromOption` or `Effect.filterOrFail` with `orDie`.
- **DDD:** aggregate invariant.
- **Preconditions:** stored state, more than one possible writer, a rule that depends on what was read. A single writer needs none. A count across records accepts an overshoot (`chat/services/run-limiter.ts:42-45`).
- **Reach:** `needs a domain`: a stored record with rival writers. A file that two processes write is another problem.

### P18. Load, decide, act: reads first, then pure checks, then effects
- **What:** the main function reads top to bottom, each value named, no nesting. Each refusal comes before the first effect that changes something. Steps take prepared values.
- **Harm prevented:** part 6: "load everything first, then decide … If that's too expensive, use decide → I/O → decide". `flow-commits-whole-or-writes-nothing`: "a refused flow leaves nothing behind".
- **Chat:** `chat/use-cases/ask-message.use-case.ts:70-101`; `chat/use-cases/retry-message.use-case.ts:54-77`; decide, I/O, decide at `chat/use-cases/reply-to-message.use-case.ts:99-118`.
- **Rule:** `flow-reads-in-run-order`, `flow-commits-whole-or-writes-nothing`, `effect-generator-form`.
- **Uses:** `Effect.fn` over a flat generator.
- **DDD:** use case over a pure domain.
- **Preconditions:** a flow of several steps where some step can refuse and a later one changes something (a row, a file, a stage, a container).
- **Reach:** `any code`. In a script: every flag, stage and tool check before the first command that changes something. The transaction clauses bind relational writes only.

### P19. One use case per command, which also builds and sends its events after the commit
- **What:** `<Verb><Object>UseCase` holds the order of calls, the transaction, the rules applied and the sends. The domain returns no event; an event carries ids only.
- **Harm prevented:** "a caller can neither bypass nor reorder the command's rules, transaction and sends" (`command-runs-in-its-use-case`).
- **Chat:** `chat/use-cases/ask-message.use-case.ts:57-101`; events, `chat/infra/queues/chat.events.ts:8-24`. A single write opens no transaction, `chat/use-cases/retry-message.use-case.ts:58` (part 212).
- **Rule:** `command-runs-in-its-use-case`, `fact-sent-after-its-commit`, `domain-returns-no-event`, `message-names-the-fact`.
- **Uses:** `DbTransaction.run` (`packages/db/db-transaction.ts:8`), `MessageQueue` (`packages/aws/queue`).
- **DDD:** use case; domain event.
- **Preconditions:** a request that changes the system's stored state through more than one call or under a rule. A plain act needs none.
- **Reach:** `application layer only`. **Outside:** a handler or a CLI command makes one call into such a unit and holds no order of its own (`transport-stays-in-the-handler`). Do not ask scripts for `UseCase` classes: their form is a command over a service.

### P20. Plumbing sits on the step or the function it serves
- **What:** transaction, interruptibility and settling are the further arguments of `Effect.fn`, or a pipe on their step. They never wrap the logic.
- **Harm prevented:** "the logic reads as its steps, and what serves one step is found on that step" (`plumbing-sits-on-the-step-it-serves`). Part 114 names nesting.
- **Chat:** `chat/use-cases/ask-message.use-case.ts:58-62` (`transaction.run` last), `:76`, `:101`; `chat/use-cases/reply-to-message.use-case.ts:151-166`; an operation as a pipeline, `chat/infra/adapters/chat-assistant.llm.ts:149-188`.
- **Rule:** `plumbing-sits-on-the-step-it-serves`, `effect-function-form`, `callback-is-a-lambda`.
- **Uses:** `Effect.fn` (`fx/Effect.ts:15318`) with a span named `<Holder>.<name>`; `Effect.fnUntraced` (`:15189`) for helpers and builds.
- **DDD:** Effect style alone.
- **Preconditions:** a named function that returns an effect and has retries, mapping, provision, a transaction or tracing around its logic. A combinator over an effect stays a plain function.
- **Reach:** `any code`.

### P21. From a write to its follow-up the flow is uninterruptible, with interruptible islands
- **What:** the whole flow is `Effect.uninterruptible`. The long outside call and any step before the first write are `Effect.interruptible`.
- **Harm prevented:** a client's abort "would leave it queued with no event, its chat busy and its retry refused" (`chat/use-cases/ask-message.use-case.ts:64-69`).
- **Chat:** the same file `:76,101`; `chat/use-cases/reply-to-message.use-case.ts:118,146-150,165`.
- **Rule:** `effect-write-to-its-follow-up-uninterruptible` (strict).
- **Uses:** `Effect.uninterruptible` (`fx/Effect.ts:8027`), `Effect.interruptible` (`:7954`).
- **DDD:** Effect style alone.
- **Preconditions:** a step leaves state that a later step must follow up, and an interrupt can arrive between them (a request's abort, a shutdown, Ctrl+C, a timeout). Nothing after the write means nothing to shield.
- **Reach:** `any code`. The rule's Subject is a flow that writes a status. For a file or a stage, judge the harm and say that the rule does not name it.

### P22. Started work always ends, by the unit that started it
- **What:** every outcome but success, an interrupt included, ends the record as failed with the full cause, under the status that unit wrote. Work found already started is ended as abandoned.
- **Harm prevented:** "no outcome the process sees leaves work started, so a reader of its status always gets an answer" (`started-work-always-ends`).
- **Chat:** `chat/use-cases/reply-to-message.use-case.ts:65-92`; a refused send, `chat/use-cases/ask-message.use-case.ts:80-92`.
- **Rule:** `started-work-always-ends`, `failed-record-keeps-its-text`, `delivery-is-safe-to-repeat`.
- **Uses:** `Effect.onError` (`fx/Effect.ts:7421`), `Cause.pretty`. Not `acquireUseRelease` (part 179).
- **DDD:** the entity's life cycle.
- **Preconditions:** a stored mark that work is under way, which someone waits on.
- **Reach:** `needs a domain` as a stored status. **Outside:** a temporary file or resource that must be cleaned on any exit is a finalizer's matter (`packages/config/writer/config-writer.ts:81-86` already uses `Effect.onError`).

### P23. A failure is settled once, by tag, where its meaning is known
- **What:** a typed failure someone settles, a defect for one nobody settles, `catchTag` on the step whose failure it is, a logged `ignore` where nothing depends on it.
- **Harm prevented:** "the main path reads as if nothing fails, with no branch around a failure, and each outcome has one place" (`failures-handled-once-in-a-tail`).
- **Chat:** `chat/use-cases/ask-message.use-case.ts:84-92` (settled by tag), `:96-99` (ignored with a log line); an impossible failure becomes a defect, `chat/use-cases/reply-to-message.use-case.ts:163-164`.
- **Rule:** `failures-handled-once-in-a-tail`, `error-channel-holds-what-callers-settle`, `log-recover-annotate-apart`, `not-found-is-a-value-below-its-reader`.
- **Uses:** `Effect.catchTag` (`fx/Effect.ts:2918`), `Effect.ignore` (`:4610`), `Effect.fromOption` (`:2006`).
- **DDD:** Effect style alone.
- **Preconditions:** an effect that can fail, and a place that catches, maps or drops the failure.
- **Reach:** `any code`.

### P24. The error's class tells where it goes; its text names the record
- **What:** `Schema.TaggedError` with its status if it reaches the wire, `Data.TaggedError` if not. It carries only what a reader reads, with `message` a getter.
- **Harm prevented:** "an internal error cannot be encoded by accident" (`wire-error-is-a-schema-tagged-error`); "every log and record of the error says what failed and for which record" (`error-carries-what-its-readers-read`).
- **Chat:** `chat/domain/chat/chat.model.ts:22-30` (wire); `chat/domain/run/run.model.ts:50-54` (internal).
- **Rule:** those two.
- **Uses:** `Schema.TaggedError` (`fx/Schema.ts:17763`), `Data.TaggedError` (`fx/Data.ts:777`).
- **DDD:** the domain's refusals in its own words.
- **Preconditions:** an error class of the codebase's own. A CLI's refusal is `Data.TaggedError` with `CliError.userMessage` (`scripts/CLAUDE.md`). An error that re-types a client's failure keeps the client's report.
- **Reach:** `any code`.

### P25. An outside answer is decoded at the edge by a schema local to the edge
- **What:** the adapter decodes the client's answer with a local schema built from field schemas, and hands on plain domain values. No class for an answer only the edge reads.
- **Harm prevented:** "a changed upstream answer fails at the edge, not deep in a flow" (`port-speaks-the-domain`). Part 174: "Класса нет: локальная схема рядом с TitleObject, наружу — пара доменных значений."
- **Chat:** `chat/infra/adapters/chat-assistant.llm.ts:75-95,148-171`.
- **Rule:** `port-speaks-the-domain` (strict); `no-interface-before-a-second-implementation`, as there is no port in front.
- **Uses:** `Schema.decodeUnknownEffect`, `Schema.decodeTo`, `SchemaTransformation`.
- **DDD:** the domain kept apart from infrastructure.
- **Preconditions:** data arrives from outside the process (an API, a CLI's output, a file, an environment) and code reads its fields.
- **Reach:** `any code`. In `kernel/` and `packages/` the words are the tool's own, as there is no domain to speak.

### P26. A setting is a unit of its own; the value behind a toggle is read only when it is on
- **What:** one class with `layerFromConfig`, provided by the composition root. `Config.flatMap` over the toggle with `Boolean.match`. A value nobody sets per stage is a constant, not a setting.
- **Harm prevented:** a process that starts with a broken setting, or an error that names the wrong key (`L3.17`). Part 67: "this is definilty not use case place".
- **Chat:** `chat/infra/settings/user-run-limit.ts:5-29`. The constant is `chat/domain/chat-context/chat-context-policy.ts:9` (part 148).
- **Rule:** `setting-read-by-who-knows-it` (strict), `effect-module-for-the-shape`.
- **Uses:** `Config.schema`, `Config.flatMap` (`fx/Config.ts:269`), `Boolean.match` (`fx/Boolean.ts:93`), `ConfigFields.build` (`packages/config/config-fields.ts:42`) for a declaration of several keys.
- **DDD:** Effect style alone.
- **Preconditions:** someone other than the code decides the value (owner per stage, stack, operator). For `flatMap`: a second key matters only while a first is on.
- **Reach:** `any code`: most of it lies outside the modules (`kernel/config`, `runtime/`, `scripts/`).

### P27. A service only for what the context gives, with its layers as its statics
- **What:** a unit that uses another service is a `Context.Service` closed over it at build, with `layerNoDeps` open and `layer` closed. A pure unit is never a service, and a static never takes a repository.
- **Harm prevented:** part 87: "why static if use repository??? this should be like service". "No caller inherits a unit's dependencies" (`unit-closes-over-its-own-dependencies`).
- **Chat:** `chat/services/run-limiter.ts:17-62`; `chat/use-cases/ask-message.use-case.ts:26-116`; no `layerNoDeps` where all stays open, `chat/infra/data/chat.repository.ts:107`.
- **Rule:** `service-only-for-what-the-context-gives`, `unit-closes-over-its-own-dependencies`, `layers-are-statics-of-their-service`, `service-key-is-unique-by-its-path`, `provide-from-the-nearest-dependency`.
- **Uses:** `Context.Service` (`fx/Context.ts:210`), `Layer.effect` (`fx/Layer.ts:1063`), `Layer.provide` (`:1487`).
- **DDD:** the application's services, kept apart from pure domain services.
- **Preconditions:** the unit needs a client, another service, a shared instance or a test's stand-in. If it needs none, it is a plain function (P10).
- **Reach:** `any code`.

### P28. One unit per actor and aggregate is the way in
- **What:** the controller serves the user's reads and plain acts, each filtered by the user, and forwards commands to use cases as one call.
- **Harm prevented:** "A read that skips that filter serves one user's records to another" (`one-unit-per-actor-and-aggregate`).
- **Chat:** `chat/controllers/user-chat-controller.ts:102-126,155-167`.
- **Rule:** `one-unit-per-actor-and-aggregate`, `argument-shapes-derive-from-the-model`.
- **Uses:** `Context.Service`; a where picked from the model (part 127).
- **DDD:** the application layer over an aggregate.
- **Preconditions:** an actor who owns records of an aggregate.
- **Reach:** `application layer only`. In `apps/` check the other side: a handler calls this unit once and applies no rule.

### P29. Names tell the act in the reader's words
- **What:** a flow read aloud is a sentence. The verb marks the kind of work (`ensure`, `build`, `is`, an act's own verb); `decide`, `handle`, `process`, `manage` name nothing.
- **Harm prevented:** "a reader acts on the call, not the body" (`name-and-body-say-one-thing`). Part 169: "We don't queue it … we just create message and run. Maybe createMessage?"
- **Chat:** `chat/use-cases/ask-message.use-case.ts:58` (`createMessage`); `chat/domain/run/run-factory.ts:33-52` (`queue`, `start`, `complete`, `fail`); a combinator keeps `with<Thing>`, `chat/use-cases/reply-to-message.use-case.ts:71`.
- **Rule:** `name-and-body-say-one-thing`, `verb-marks-the-kind-of-work`, `one-concept-one-form`, `name-carries-its-role`.
- **Uses:** none.
- **DDD:** ubiquitous language.
- **Preconditions:** a name the codebase picks. A name a library, protocol or format fixes stays. "The names under `infra/` stay technical" (parts 48 to 50), so in `kernel/`, `packages/` and `runtime/` the reader's words are the tool's.
- **Reach:** `any code`.

### P30. A rule is tested once as a pure value; a flow by its order and what it hands its boundaries
- **What:** domain tests are tables over fixture variants with no layer. Flow tests double only the boundaries by recorders. An interrupt is sent while a call is held. An invariant takes a property.
- **Harm prevented:** "a change to a rule breaks exactly one test, at the unit that holds it" (`rule-tested-once-at-its-lowest-unit`).
- **Chat:** `chat/__tests__/domain/chat/chat-ask.test.ts:28-49`; a limit's edges, `chat/__tests__/domain/run-limit/run-limit-policy.test.ts:15-30`; a property, `chat/__tests__/domain/chat-context/chat-context-cutter.test.ts:178-192`; an interrupt, `chat/__tests__/use-cases/ask-message.use-case.test.ts:233-262`; recorders, `chat/__tests__/testing/chat-repository.test-fake.ts`.
- **Rule:** `rule-tested-once-at-its-lowest-unit`, `test-checks-a-requirement`, `unit-test-doubles-only-its-boundaries`, `double-is-the-plainest-for-its-job`, `fixture-is-a-default-and-its-variants`, `effect-double-is-a-layer`.
- **Uses:** `Layer.mock` (`fx/Layer.ts:2378`), `it.effect.prop` (`@effect/vitest`), `packages/testing`.
- **DDD:** Effect style alone.
- **Preconditions:** a rule separated from its effects (P5, P6, P8). A pure wiring or declaration gets no unit case, as it would restate the code.
- **Reach:** `any code`.

## Specific to chat: do not copy elsewhere

- **The module layout** (`domain/`, `use-cases/`, `controllers/`, `services/`, `infra/`, files with no `.service` suffix). It is a module's layout (`application/CLAUDE.md`); the other folders have their own.
- **`ChatAssistant` as it stands:** one adapter with its prompts beside it, `effect/ai`'s `Chat`, `Model` and `ResponseIdTracker` left out on purpose (`chat/CLAUDE.md`), and `ChatAssistantError<K>` and `ChatAssistantAnswer<K>`, which exist because a service may not import the kernel's calling part (`chat/infra/adapters/chat-assistant.llm.ts:197-208`).
- **The context's cut:** `keepShare`, `cutShare`, spreading tokens by characters, `summaryLead`, the 2,000-character opening.
- **`withRun`:** the start, abandon and fail of a Run. It has one caller and stays in its file until a second flow starts a Run (parts 199, 200).
- **The recovery of a refused send written twice** (`ask-message.use-case.ts:84-92`, `retry-message.use-case.ts:70-76`). An accepted copy; `one-source-per-fact` allows it for a flow's recovery over its own record only.
- **`ChatContextTokensLimit`,** a `Context.Reference` over a constant that only a test overrides (part 148). Not a model for settings.
- **The two `WORKAROUND(no issue)`** where a generic variant does not compile: `run.repository.ts:78-83`, `message.repository.ts:106-108`.
- **Values declared a second time in the domain** because it never imports the kernel (`RunUsage`, the statuses). Where an import is allowed, import.
- **The order of refusals** (409 before 429, part 177) and the accepted overshoot of the Runs' count.
- **The numbers in `chat.queues.ts`** (three deliveries, 15 and 2 minutes).
- **A model's where, `Fields` and `Set` types.** They presuppose a stored model.
- **Chat itself is not a finished reference everywhere.** Open items: `RunNotFoundError` names two failures; `hasAuthor` takes an `undefined`; `SchemaUnion.toTagged` assigns the members twice; test doubles are repeated in two use-case test files (`lab.md`, `Later`).

## Tried and turned down: do not propose again

| What | Why, or what stands instead | Source |
|---|---|---|
| A union of chat states (`InitialChat`, `BusyChat`, …) | the chat is one model with its newest Run | Intent's No-gos; parts 7, 10, 11 |
| Message variants by status, `DraftMessage` | the union is by author alone | Intent's No-gos; parts 7, 10, 11 |
| `Match.orElse` or any default arm over a closed set | a total match | parts 9, 128 |
| A table of allowed moves | typed factories | part 7 |
| Tests of types alone | "dont need it" | part 7 |
| Stores, an Aggregator, entity files, a stored or derived `ChatState` | repositories and use cases; the UI derives the state | parts 7, 22 |
| Repositories that answer rows, and row mappers | "Lets repository returns models" | part 64 |
| Business methods on a repository (`getActive`, `move`) | rules passed from above | parts 97, 99 |
| A domain unit that returns a repository's shape (`RunMoveUpdate.build`) | "should return Domain like output" | part 99 |
| `<Name>Statement` classes and `setColumns` | the codec, then drop the `id` | parts 103, 104 |
| Overloads for an insert; a generic no caller narrows | a type parameter; the plain union | parts 99, 107, 109; 212 (1) |
| A static that takes a repository | a service | part 87 |
| The word `RunTransition` | "move" stays | parts 86 to 89 |
| `ChatFactory`, `MessageFactory` | written at the call, or in the act's domain service | parts 163, 167 |
| One `decide` that checks and makes (`MessageAsk`, `RunStart`) | `ensure…` and `build…` apart | parts 146, 152, 156; 212 (4) |
| A folder `domain/services/` | a folder per model; looked at again with `usage` | part 134 |
| A `utils` or helpers folder | `<subject>.util.ts`, or a package by subject | part 180 |
| A layer of limits around a use case (`layerWithLimits`) | a line of the flow | parts 170, 177, 178; 212 (3) |
| `RunSend`, a service that fails a Run when any effect fails | `catchTag` at the send | parts 169, 177 |
| `Effect.acquireUseRelease` for the Run's step (`acquireRelease`, `uninterruptibleMask`, `onExit` were probed with it) | `Effect.onError`; "I don't want it" | parts 178, 179 |
| Hiding the Runs inside the queues | a package knows no app | parts 173, 177 to 179 |
| `withRun(run)(work)`; the step moved to a service or a helper; `handleRun`, `trackRun` | one call, in its file | parts 197 to 200 |
| A domain class for the assistant's answer (`AssistantReply`) | a local schema in the adapter | parts 171, 174 |
| A class's `extend`, a `createRunModel` factory of classes | a class per status over one spread object | parts 172, 177, 178 |
| `Schema.Null`, `optionalKey(Never)`, `Model.FieldOption(Never)`, or no key, for a never-filled column | `SchemaField.Never` | parts 178, 181 |
| The names `alwaysNone`, `NotExists`, `Exclude`, `NeverFilled` | `Never` | parts 183 to 187 |
| The context's token limit as a per-stage setting | a constant | part 148 |
| Constants in capitals | camelCase | parts 153, 155 |
| A brand on a message's text, `Nanousd`, token counts | a later lab | part 148 |
| A named schema for every field with a rule | only where two fields share the whole rule | part 236 (Q3), narrowing 132 |
| A setting read as a union of two shapes | `Config.flatMap` with `Boolean.match` | part 230 |
| A transaction around a single write | the statement alone | part 212 (2) |
| Positional ids at the controller | a where, then the value | parts 121, 127, 128 |
| A mix of variants and `null` keys on the wire | a union, or a flat record whole | part 44 |
| The chat's context as one text | a list of messages | parts 73, 74 |
| Matches forced on every branch of the retry, the title and the services | their early returns stay | parts 136 to 138, 141 |
| A new lint or check to force Effect's style | the rules and one pass | parts 114, 128 |
| Ports, events in the domain, event sourcing | none in this lab | Intent's No-gos; part 132 |
| An outbox | the owner's word is needed first | `application/CLAUDE.md` |
| A generic table of asynchronous work | later, not in this lab | part 54 |
| Chat's names as examples in the rules | neutral examples (orders) | Intent's No-gos |

## Unverified

- I ran no test, type check or probe. Compile-time claims (a skipped check or a wrong move does not compile; the turned-down forms of the Run model and of the never-filled field) rest on the types as I read them and on the lab's own records of its probes.
- The DDD pages were read through WebFetch, which returns a small model's extract, not the raw page. Only "clusters of entities/value objects with a single consistency boundary" is also quoted in lab.md. The words "where CRUD is truly enough" come from that extract.
- Chat's source and its test support files were read whole. Of its tests I read whole only the files for Run's model, RunFactory, ChatAsk, RunLimitPolicy and UserRunLimit; the use-case tests and the cutter's test were read in part, and the e2e files, the controller's, the adapter's and the services' tests were not opened.
- lab.md was read but for its Fit, Options and Map being read more quickly than its Knowledge; request.md was read by the parts cited, not whole. For parts 11, 22, 24, 25, 44, 48 to 51, 54, 74, 107, 115, 133, 136 to 138, 141, 144, 154, 155, 159, 160 and 166 the source is lab.md's Knowledge, not the owner's text in request.md.
- These rules are cited by their id and heading, their text not opened in this session: no-interface-before-a-second-implementation, module-publishes-a-small-surface, message-names-the-fact, alchemy-stack-value-not-read-at-plan. The rule sentence quoted for each pattern was read in its file.
- Effect APIs were located by grep for their declaration line at the pinned 4.2.1; repos/effect/LLMS.md was only searched, not read. Schema.decodeUnknownEffect, Schema.decodeTo, SchemaTransformation, Config.schema and Struct.pick are named without a checked line.
- The remarks on kernel/, packages/, runtime/, apps/ and scripts/ come from each folder's CLAUDE.md and the few files named, not from a read of the folders. They say how far a pattern can reach there, not what the code does.
- The reach of each pattern is my judgement from the rules' Subjects and Applicability; the owner has not confirmed it.
