# Whose word stood behind each clause the draft bent to the code: `effect.md`, `typescript.md`

Lab `rules-cleanup`, step L1, 2026-12-17. Researcher. Read-only. Tree `/Users/v/lab/app-template`
on `docs/rules-cleanup`. Commit history comes from the read-only PR mirror
`<scratchpad>/hist/prs.git` (95 PR heads, with alternates on the tree), because `main` holds squash
merges whose bodies do not show the round that wrote a line. `<scratchpad>` =
`/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad`.
Each origin search is `git --git-dir=<scratchpad>/hist/prs.git log --all -S'<words>' --format='%h %ad %s' --date=short -- .claude/rules`,
and the oldest hit is the one that added the line. Code counts run over own source:
`git grep … -- '*.ts' ':!repos'`.

Read: the 17 rules of `effect.md` and the 2 rules of `typescript.md`, whole; pending-owner rows 4, 5, 14
and 15; fix-r4 edits 5, 6 and 7; allocation §4–5 (P1, P2, P6, P10); basis-effect-core §2 and its
"Dropped" list; and today's rule files `effect/{core,style,callbacks,functions,composing,schemas,error-classes,errors-and-logs,failures,layers,layers-clients,services}.md`,
`design/naming-groups.md` and `design/naming-symbols.md` (`constant-names`, `class-fixed-value-is-a-static`).

## Table

| # | draft rule › clause | replaced (today) | tier | origin | with / against | outcome |
|---|---|---|---|---|---|---|
| 1 | effect-module-for-the-shape: `Effect.forEach` with no `{ discard: true }` | style › effect-per-element-is-for-each | form | agent | 8 / 24 | keep the draft clause |
| 2 | effect-module-for-the-shape: `filterOrFail`'s predicate no longer named | style › check-is-filter-or-fail | form | agent | 8 / 1 | keep the draft clause |
| 3 | Left out: `Types.Simplify` on built types | core › utility-types-from-types | form | agent | 23 / 1 alias (+ inline params) | add an Applicability |
| 4 | absence-spelled-by-its-kind: `UndefinedOr.map`, never a ternary | schemas › absence-has-one-spelling (ternary example) | form | agent | 0 / 5 | keep the draft clause |
| 5 | absence-spelled-by-its-kind: a library's input may carry `undefined` | schemas › absence-has-one-spelling (`{ id, note: undefined }` never) | strict | owner (+ library) | n/a / 1 | add an Applicability |
| 6 | absence-spelled-by-its-kind: a cast that restores keys is outside the rule | schemas › absence-has-one-spelling ("a cast, `!`" never) | strict | agent (+ library) | n/a / 1 | add an Applicability |
| 7 | effect-function-form: the tracing criterion (wrap's own ops, a life-long loop, helpers untraced) | functions › effectful-function-follows-llms | form | library | sweep #0 3/4, #84 3/4 | add an Applicability |
| 8 | effect-function-form: a variable named apart from its span (`recordCharge`) | functions › variable-named-after-the-span | form | library + agent; later owner code | 64 / 1 | owner decides |
| 9 | effect-function-form: a one-expression arrow may stay plain | functions › effectful-function-follows-llms (LLMS.md) | form | library | 65 / 6 | restore the rule, change the code |
| 10 | callback-is-a-lambda: a partial call of a data-last function passed as it is | callbacks › composable-function-takes-its-subject-last, callback-is-a-lambda | form (split rule) | owner + library | 2 / 8 | restore the rule, change the code |
| 11 | layers-are-statics: a wrap every host takes stands in for `layer` | layers › layer-provides-its-dependencies | form (strict clause elsewhere) | owner | n/a / 1 | add an Applicability |
| 12 | provide-from-the-nearest-dependency: `provideMerge` at a composition root | layers › provide-from-the-nearest-dependency | form | agent | 4 / 1 | keep the draft clause |
| 13 | log-recover-annotate-apart: bare `Effect.ignore` where a loop repeats | errors-and-logs › one-purpose-per-combinator | form | agent | 2 / 1 | keep the draft clause |
| 14 | log-recover-annotate-apart: an interrupt logged in a finalizer | errors-and-logs › one-purpose-per-combinator | form | agent (+ library) | n/a / 1 | add an Applicability |
| 15 | error-carries-what-its-readers-read: a refusal may leave out the caller's key | error-classes › error-an-operator-reads-has-a-message | form | agent | many / 1 | keep the draft clause |
| 16 | invariant-lives-in-the-schema: a storage's own set takes the storage's form | schemas › closed-set-is-literals | form | agent | 4 / 2 | keep the draft clause |
| 17 | operations-grouped-by-meaning: a resource or per-element factory stays a function | naming-groups › exported-function-is-a-static-of-its-group | form | agent | 1 / 2 | keep the draft clause |
| 18 | operations-grouped-by-meaning: a value two units read may be a group static | naming-symbols › class-fixed-value-is-a-static | form | agent | 3 / 3+ | keep the draft clause |
| 19 | static-calls-static-by-class-name: `this` in a static field's initializer | naming-groups › static-called-by-class-name | strict | agent (+ library) | 0 bodies / 57 initializers | add an Applicability |

## Rows in full

### 1. effect-module-for-the-shape: `discard` dropped
- **Draft:** "an effect per element `Effect.forEach`" (effect.md:25); pending-owner.md:4 says the `discard` clause was dropped "written the code's way".
- **Replaced:** `style.md:58` "`Effect.forEach` (`{ discard: true }` when nothing is returned)".
- **Origin: agent.** Added by `6e0a9701ec` 2026-10-18 "docs(chat-core): Split the Effect rule by concern", whose body says "Each file states what the chat-core code taught". No `(OWNER)`, and no owner's word about it in the chat-core ticket (searched every file of `docs/tickets/2026-10-17_chat-core/` at `51d0f0044b` for `discard`: no hit). pending-owner.md:4 calls today's line "the owner's recorded word". That is not right: it is a rule line, written by an agent. Library: `repos/effect/LLMS.md` and `ai-docs/src` do not mention `discard` (`grep -rn "discard: true" ai-docs/src` → 0).
- **Count:** `git grep -n -A8 "Effect.forEach" -- '*.ts' ':!repos' | grep -c "discard: true"` → 8 sites with it; `git grep -n "yield\* Effect.forEach" -- '*.ts' ':!repos' | wc -l` → 31, of which pending-owner.md:4 counts 24 that drop the result without `discard`.
- **Outcome:** keep the draft clause. It is a form rule an agent wrote, and the code goes the other way.

### 2. effect-module-for-the-shape: `filterOrFail`'s predicate no longer has to be named
- **Draft:** "a check on a piped effect's result `Effect.filterOrFail`, its predicate called in a lambda" (effect.md:25-27).
- **Replaced:** `style.md:64` "`Effect.filterOrFail` over a named predicate, called in a lambda".
- **Origin: agent.** `6e0a9701ec` (same commit as row 1). The basis drops "named" because of the dispute in history 3A row 10 (`isSecret`, a finding rejected twice by the agents' reviews, not by the owner: `basis-effect-core.md:514`).
- **Count:** `git grep -n -A2 "Effect.filterOrFail" -- '*.ts' ':!repos'` → 9 sites. 8 pass a named function (4 own: `LlmCall.isFinished`, `ObjectDelete.hasKeptKeys`, `isSuccess`, `isLink`; 4 the library's `Arr.isReadonlyArrayNonEmpty`). 1 is inline (`chat-assistant.llm.ts:160`).
- **Outcome:** keep the draft clause. It is form and an agent's rule; the draft's Derived line already sends a piece of a business rule out under a name.

### 3. `Types.Simplify` on built types: dropped
- **Draft:** effect.md:420 "`Types.Simplify` on built types … stay dropped".
- **Replaced:** `core.md:53-54` "A type built from others (`Pick`, `Omit`, `Partial`, an intersection) is wrapped in `Types.Simplify`".
- **Origin: agent.** First written by `dc1eec9fd9` 2026-11-02 "refactor(modular-monolith): Keep chat rules pure, binds guarded" (step S38.2), whose body gives no owner's word for it.
- **Count:** `git grep -nE "type [A-Za-z]+[^=]*= Types\.Simplify<" -- '*.ts' ':!repos'` → 23 aliases wrapped; `git grep -nE "type [A-Za-z]+[^=]*= (Pick|Omit|Partial|SetRequired|SetOptional)<" -- '*.ts' ':!repos'` → 1 unwrapped (`llm-usage.entity.ts:11`). Inline parameter types are not wrapped (matrix-effect-core.md:16: `chat-store.service.ts:34,68`, `run-move.ts:33`, 4 `satisfies Partial<Record>`). The basis's "28 unwrapped" counts those inline types.
- **Outcome:** add an Applicability, "a named alias built from others is wrapped in `Types.Simplify`; an inline parameter type and a `satisfies` target need none". This is how the code does it, and it is what matrix-effect-core.md:16 proposed ("Scope to exported aliases").

### 4. absence-spelled-by-its-kind: `UndefinedOr.map`, never a ternary
- **Draft:** effect.md:73-75 "an object is built without the key by `UndefinedOr.map` …, never with `{ note: undefined }`, a ternary on `undefined`, a cast or `!`".
- **Replaced:** `schemas.md:49`, whose example spelling is a ternary: "`{ id, ...(note === undefined ? {} : { note }) }`".
- **Origin: agent.** `5cbe123d6d` 2026-11-24 "docs(rules): Spell each kind of absence one way". Its `Decision:` follows an Effect fixture for the where (`ai-docs/…/Users.ts:33`) and says nothing about the spread's form. The draft took dispute A16's fix (`replay-disputes.md:196-206`, an agent's replay).
- **Count:** `git grep -n "UndefinedOr.map" -- '*.ts' '*.tsx' ':!repos'` → 5; `git grep -nE "=== undefined \? \{\}|!== undefined \? \{" …` → 0.
- **Outcome:** keep the draft clause. The code's form wins over an agent's example.

### 5. absence-spelled-by-its-kind: a library's input may carry `undefined`
- **Draft:** effect.md:79-83 (fix-r4 edit 6).
- **Replaced:** the "Never" column of `schemas.md:49`, "`{ id, note: undefined }`, a cast, `!`".
- **Origin: owner.** The rule line itself is agent-written (`5cbe123d6d`). The owner's word on this point: in rules-traits, 2026-12-04, the owner said "ok" to "reject E6 (`| undefined` is for Effect's own API)" (`git --git-dir=<scratchpad>/hist/prs.git show ded630e755:docs/tickets/2026-12-04-1620_rules-traits/lab.md`, Notes, first `[D]`). So the owner kept `| undefined` off the codebase's own types and left it to a library's API. Library: the SDK declares `ContentDisposition?: string | undefined` (fix-r4.md:30 cites `@aws-sdk+client-s3@3.1161.0/…/models_0.d.ts:15132`; I did not re-read it).
- **Count:** 1 site the clause keeps (`packages/aws/s3/s3.client.ts:69-75`, per fix-r4.md:30). Objects of the codebase's own type with a key set to `undefined`: not counted.
- **Outcome:** add an Applicability (the draft's). The owner's E6 call itself puts a library's own API on the other side of the line. Strict for the codebase's own types.

### 6. absence-spelled-by-its-kind: a cast that only restores keys is outside the rule
- **Draft:** effect.md:84-87 (fix-r4 edit 7).
- **Replaced:** the "Never" column of `schemas.md:49`, "a cast".
- **Origin: agent** (`5cbe123d6d`). Library: `Struct.pick` over a computed key list is typed `Simplify<Pick<S, Keys[number]>>` (`repos/effect/packages/effect/src/Struct.ts:226-230`, cited by fix-r4.md:31; not re-read).
- **Count:** 1 site (`packages/schema/schema-row-codec.ts:81`). The rule's harm, a cast that drops an absence, is not counted here.
- **Outcome:** add an Applicability. This is strict, and the clause does not give way to the code: a cast that widens a type to `Partial` hides no absence. It only defines which cast the ban means.

### 7. effect-function-form: the tracing criterion
- **Draft:** effect.md:103-111. Traced: a service's method other than a wrap's own operation, a status move, a process's once-run step. Untraced: a check, a helper, a life-long loop, a construction, a wrap's own operation.
- **Replaced:** `functions.md:14-15` "it follows `repos/effect/LLMS.md › Using Effect.fn and Effect.fnUntraced`. A service method's span is `'<Service>.<method>'`."
- **Origin: library.** `repos/effect/LLMS.md:56-57` "Use `Effect.fn("name")` when the function should create a tracing span. Prefer `Effect.fnUntraced` when tracing is not needed, particularly for library implementations and hot paths", and :88-90 "preferred for library functions that do not represent a useful tracing boundary". The rule's pointer was written by an agent (`d4abaf71ba` 2026-11-18). The wrap's untraced operations come from an agent's `Decision:` in `d256b1ee58` (spend-limits L5.1): "its ask and retry are Effect.fnUntraced, so the inner command keeps its one span". allocation.md:764 P1 is still open, and lab.md has no `[D]` on it.
- **Count:** sweep #0 (`git grep -n "Effect.fnUntraced\|Effect.fn('" -- application/core/chat/domain`): 4 untraced, 3 traced. Sweep #84 (`… -- runtime scripts packages/aws`): 4 untraced, 3 traced. Wrap operations untraced: 2 (`chat-messager.service.ts`).
- **Outcome:** add an Applicability. The library leaves "when tracing is useful" to judgment, and the draft's untraced list (helpers, a hot loop, a wrap that hands on to a traced inner) stays inside LLMS.md's "library implementations and hot paths". The service-method default stays. The owner still has P1 to answer.

### 8. effect-function-form: a variable named apart from its span
- **Draft:** effect.md:113-116 "… an implementation handed to a builder that installs it under the operation's name, which is named for its own act (`const recordCharge = Effect.fn('PaymentGateway.charge')`)".
- **Replaced:** `functions.md:50` "named after the span's last segment, a reserved word its plain synonym".
- **Origin: library + agent, then the owner's code.** Agent: `231cfe7eeb` 2026-10-20 "refactor(chat-core): Name the variable after its span" (S18.6). Library: `repos/effect/LLMS.md:68` "The name string should match the function name." Later, `63b07afc3a` 2026-12-14 "L1.59 (OWNER) Make the usage meter generic over its owner" quotes the owner's words, and among them the code "`const record = Effect.fn('ChatUsageMeter.billTo')(function* (…)`". The agent's `e6cfa7c83b` (L1.53, REVIEW) had already kept `record` against the rule. The owner's memory `decisions-are-situational.md` (2026-12-16) says an owner's override in one situation is not a rule by default.
- **Count:** `git grep -nE "const [a-zA-Z]+ = Effect\.fn\('[A-Za-z]+\.[A-Za-z]+'\)" -- '*.ts' ':!repos'`, comparing the variable with the span's last segment: 65 functions. 62 match, 2 are reserved-word synonyms (`remove` for `delete`, which today's rule allows), and 1 departs (`user-llm-usage-meter.service.ts:37`, `record` for `billTo`).
- **Outcome:** owner decides. (a) LLMS.md:68 and today's rule: rename `record` to `billTo` and drop the clause. (b) The owner's 2026-12-14 code: keep the clause. The owner's word may belong to that one situation.

### 9. effect-function-form: a one-expression arrow may stay plain
- **Draft:** effect.md:132-136 "A function of no kind the Requirement traces, whose body is one expression over the call it hands on …, may stay a plain arrow wherever it is declared". Also :128-131: an operation that is one constant effect, and a middleware's operation.
- **Replaced:** `functions.md:12-15` "an effectful function … follows `repos/effect/LLMS.md › Using Effect.fn and Effect.fnUntraced`".
- **Origin: library.** `repos/effect/LLMS.md:53-54` "When writing reusable functions that return an Effect, use `Effect.fn` or `Effect.fnUntraced` to use the generator syntax." The clause came from a replay finding (`check-code-unseen-r1.md:88-97`, F-14), written to keep accepted code.
- **Count:** sites it keeps: 6 plain arrows (`file.repository.ts:63`, `llm-price-page.client.ts:77`, `chat-context-builder.service.ts:51`, `queue-poll.ts:113`, `s3.client.ts:289`, `message-queue.ts:144`, per F-14), plus 2 middleware lambdas (F-16) and 1 die arrow (`llm.client.ts:111`, check-code-seen-r1 F13). Against them, 65 `Effect.fnUntraced` (`git grep -n "Effect.fnUntraced(" … | wc -l`) and the `Effect.fn` functions of row 8.
- **Outcome:** restore the rule, change the code, for the one-expression arrows a caller calls by name (6 sites). Another reading, not mine: LLMS.md's "to use the generator syntax" excuses a body with no generator. The middleware and constant-effect bullets can stay as an Applicability, since neither is a function a caller calls by its name.

### 10. callback-is-a-lambda: a partial call passed as it is
- **Draft:** effect.md:171-172 "A partial call of a library's data-last function (`Arr.map(lines, Arr.take(2))`) keeps its generics and may be passed as it is." pending-owner.md:15.
- **Replaced:** `callbacks.md:36-37` "as a callback it is called in a lambda", and `callbacks.md:13-14` "a callback is a lambda written at the call, never a function passed by its name".
- **Origin: owner + library.** The owner said "ok" on 2026-12-04: "accept E1 lambdas instead of tacit calls and `flow`" (rules-traits lab.md, Notes, first `[D]`, read at `ded630e755`). `ded630e755` "L2.7 Require lambdas, never tacit calls or flow" carried it out. It removed the earlier example of a partial call passed straight to a combinator (`Effect.tap(Arr.match({ … }))`) and wrote "as a callback it is called in a lambda". Library: the Effect team's "Avoid Tacit Usage" (effect.website/docs/code-style/guidelines, cited in `callbacks.md:20`; it is not vendored, as `grep -rn -i tacit repos/` finds no guideline).
- **Count:** `git grep -nE "Arr\.map\([a-zA-Z]+, Arr\.take\(" -- '*.ts' ':!repos'` → 8; `git grep -nE "Arr\.map\([a-zA-Z]+, \([a-z]+\) => Arr\.take\(" …` → 2.
- **Outcome:** restore the rule, change the code (8 test lines). The owner's word speaks of exactly this: tacit calls.

### 11. layers-are-statics-of-their-service: a wrap stands in for `layer`
- **Draft:** effect.md:232-233.
- **Replaced:** `layers.md:15-16` "`static readonly layer` closes the service".
- **Origin: owner.** E4 accepted 2026-12-04 ("`layer` provides its dependencies and `layerNoDeps` leaves them open"; library `ai-docs/src/40_sql/10_basics.ts:151-153`). The owner's later word for this unit: "inline it inside chat messager with layerWithUserLimits" (quoted in `d256b1ee58`, spend-limits L5.1, 2026-12-16). Its `Decision:` says "layerWithUserLimits is the Messager's only closed layer, with no layer … a host cannot take an unlimited Messager".
- **Count:** 1 site, `chat-messager.service.ts:129,132,174` (`layerNoDeps`, `layerWithLimitsNoDeps`, `layerWithLimits`, no `layer`).
- **Outcome:** add an Applicability (the draft's). E4 is about closing dependencies, which the wrap still does. The owner's later word names the wrap.

### 12. provide-from-the-nearest-dependency: `provideMerge` at a composition root
- **Draft:** effect.md:241-244 "… a composition root whose runner reads the same services".
- **Replaced:** `layers.md:76-79` "only for the client a caller opens transactions on (`DatabaseClientTest`) and a test layer that merges what its cases read. Applicability: one is the workers' pool".
- **Origin: agent.** `18188c138c` 2026-10-22 (postgres-drizzle); the pool line `e059c1c526`. The new case comes from dispute A20 (`replay-disputes.md:74`).
- **Count:** `git grep -n "provideMerge" -- '*.ts' ':!repos'`, outside tests: 4 of today's kinds (`workers.layer.ts:53`, `workers.app.ts:16`, `queues.ts:137,233`) and 1 the clause adds (`scripts/main.ts:30`).
- **Outcome:** keep the draft clause.

### 13. log-recover-annotate-apart: bare `Effect.ignore` where a loop repeats the step
- **Draft:** effect.md:298-300.
- **Replaced:** `errors-and-logs.md:17-19`: a catch that ends the flow logs its outcome there (`Effect.ignore({ log: 'Warn', message })`).
- **Origin: agent.** `a7ddef641a` 2026-12-11 "(REVIEW) Let a catch that ends a flow log its outcome".
- **Count:** `git grep -nE "Effect\.ignore" -- '*.ts' ':!repos'`: outside tests, 2 with options (`chat-messager.service.ts:112`, `queue-poll.ts:173`) and 1 bare (`queue-poll.ts:131`, inside `Effect.forever`).
- **Outcome:** keep the draft clause.

### 14. log-recover-annotate-apart: an interrupt logged in a finalizer
- **Draft:** effect.md:308-309 "where it is logged, a finalizer logs it (`Effect.onErrorIf((cause) => Cause.hasInterrupts(cause), …)`)".
- **Replaced:** `errors-and-logs.md:14-15` "log in `Effect.tapCauseIf` / `Effect.tapError`".
- **Origin: agent** (`6e0a9701ec`). Library: a catch or a tap does not run on an interrupt in an interruptible region (`repos/effect/packages/effect/src/internal/core.ts:640-655`), while `onError` does (`internal/effect.ts:4309-4313`), as effect.md:414-419 and lab.md's probe line say. I did not re-read the source.
- **Count:** `git grep -n "onErrorIf" -- '*.ts' ':!repos'` → 1 (`apps/queues/chat/reply-to-message.handler.ts:31`).
- **Outcome:** add an Applicability (the draft's). Today's tap cannot see the case.

### 15. error-carries-what-its-readers-read: a refusal may leave out its caller's key
- **Draft:** effect.md:276-277. pending-owner.md:5.
- **Replaced:** `error-classes.md:54-55` "a sentence naming its key".
- **Origin: agent.** `41b71ab4c4` 2026-12-11 "feat(chat): Describe each error an operator reads". `LlmUsageLimitReachedError { renewsAt }` came from `70fa580765` (spend-limits L4.1, not `(OWNER)`; its body gives no owner's word on the fields). fix-r4 edit 5 tiers the record key as form.
- **Count:** 1 kept (`llm-usage-limit.model.ts:15-23`) beside `RunLimitReachedError { userId }` (`run-limit.model.ts:10-13`); sweep #2 counts 6 chat errors with a message getter and 2 without.
- **Outcome:** keep the draft clause. Its cost, as pending-owner.md:5 says: an operator's log of that refusal names no user.

### 16. invariant-lives-in-the-schema: a storage's own set takes the storage's form
- **Draft:** effect.md:61-63.
- **Replaced:** `schemas.md:33-34` "the set is `Schema.Literals([...])`; a subset is `.pick([...])` of it".
- **Origin: agent.** `6e0a9701ec`. The clause came from check-code-seen-r1.md:111 (R27). Library: Drizzle's `pgEnum` takes a readonly tuple (`repos/drizzle/drizzle-orm/src/pg-core/columns/enum.ts:128-131`). It does not need a separate array. The kernel table cannot import the domain's schema, because of the direction of imports.
- **Count:** 2 sites (`kernel/data/chat/run.table.ts:40,91`); `git grep -n "as const satisfies ReadonlyArray<" -- '*.ts' ':!repos'` → 4 lists typed against their set.
- **Outcome:** keep the draft clause. Probe P3 found that only a test compares the active subset with the model (lab.md), so that copy belongs to the strict one-source rule, not to this one.

### 17. operations-grouped-by-meaning: a resource or per-element factory stays a function
- **Draft:** typescript.md:16-18 "a factory named for what it makes …: a class a caller extends, a resource a deployment stack declares, a component a UI framework renders, one per element of a list".
- **Replaced:** `naming-groups.md:20-21` "a factory returning the class a caller extends (`class <Name> extends <Template>(id, …)`) stays a function".
- **Origin: agent.** `772603008f` 2026-12-11 "docs(rules): Group exported functions in every folder". decisions.md:765-785 "Rules as pure functions" quotes the owner (2026-11-25, 2026-12-14) on business rules as pure statics, not on factories.
- **Count:** sweep #92. `AuroraDatabase` is extended (`git grep -nE "extends (AuroraDatabase|SQSQueue|LambdaWorker)\(" …` → 3). `SQSQueue` and `LambdaWorker` are called, never extended (4 call sites outside `runtime/templates`), and the clause keeps both.
- **Outcome:** keep the draft clause.

### 18. operations-grouped-by-meaning: a value two units read may be a group static
- **Draft:** typescript.md:21-22 "a fixed value two units, a top-level function or another file read: a group of its meaning may hold it as a static, or the file as a top-level constant".
- **Replaced:** `naming-symbols.md:50-54` "one a module function, two classes or another file reads stays a module `const`. … A list or a lookup table stays a `const`".
- **Origin: agent.** `1416d71acb` 2026-12-15 (ddd-structure L5.1) and `d44f310bb0` (L5.2, REVIEW). Neither quotes the owner.
- **Count:** sweep #3: 3 top-level constants and 4 statics in the chat domain. The statics read elsewhere that the clause keeps: `RunStatement.setColumns` (`run.entity.ts:21`), `EntityOrder.newestFirst` (`kernel/data/data-entity-order.ts:3`), `AppEnv.fileName` (`kernel/config/app-env.ts:27`), per typescript.md:71-76.
- **Outcome:** keep the draft clause.

### 19. static-calls-static-by-class-name: `this` in a static field's initializer
- **Draft:** typescript.md:40-43.
- **Replaced:** `naming-groups.md:37` "by its class's name, never `this`".
- **Origin: agent** (`d21799f18f`, `772603008f`; its reason is in decisions.md:779-781). Library: `repos/effect/migration/services.md:187` `static readonly layer = Layer.effect(this, this.make)`. Today's own `layers.md:38-39` shows the same form.
- **Count:** `git grep -nE "static (readonly )?[a-zA-Z]+ = .*(\(this[,)]|this\.)" -- '*.ts' ':!repos'` → 57 initializer lines. typescript.md:90-93 reports none in a static function's body. I did not re-run that check.
- **Outcome:** add an Applicability (the draft's). The harm (an unbound `this` once the static is held as a value) cannot happen in an initializer, and the library writes the form.

## Considered, not rows
- P6 (no fitted exemption for a wire error's getter): this goes back to today's rule, not toward the code.
- P10 (outer-site provide): today's `layers.md:16-17` never asked for it.
- The `fnUntraced` body: `git grep -n "Effect.fnUntraced(" …`: all 65 bodies are generators, so the draft's lambda option keeps no code.
- `Equal.equals` → `Schema.toEquivalence`: 1 site each outside tests, so no majority settled it.
- Blank-line paragraphs (dropped): the code follows them (basis: "Layout the code shows"). The line came from the agent's `51d0f0044b`.
- The layer constants' `<Owner><What>Layer`: today's `constant-names` already lets `ChatHandler` and `MinimumLogLevelFromConfig` pass as `<Service><Variant>`. The `Api*Layer` merges keep the suffix.
- The error text on a field a transport prints (`CliError.userMessage`, scripts' errors): today's rule binds only errors an operator reads, so this is no departure.

## Unverified
- The Effect "Avoid Tacit Usage" guideline (row 10) is not vendored in repos/, so it is cited only by today's rule's URL.
- The SDK's `?: string | undefined` (row 5), `Struct.ts:226-230` (row 6) and `core.ts:640-655` (row 14) are taken from fix-r4.md and effect.md. I did not re-open them.
- No owner's word was found for rows 1-3, 12-19. Squash bodies on `main` and the PR mirror's commit bodies were searched; chat transcripts were not.
- Row 9's six arrows come from the replay's list, not from a fresh sweep.
