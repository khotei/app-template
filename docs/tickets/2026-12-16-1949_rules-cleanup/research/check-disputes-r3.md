# Check: the recorded disputes against the consolidated rule set, round 3

Lab `rules-cleanup`, L1.4. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` at
`1d75635821`, read-only. The only file written is this one. A test of a draft: the owner decides.

## Answer

**Not ready yet, but close.** 65 of the 68 recorded cases come out clean:
- 44 are settled one way, as recorded;
- 21 are rightly left to no rule of the seven files.

Round 2's six failures are fixed in the text and settle now: A13, A32, R11, B1, O8, O10.

Three cases fail. Round 2 counted all three as settled. Each needs one Applicability sentence
(section 2):
- **A5 (`this` in a static): a false finding on accepted code.** `typescript.md`
  static-calls-static-by-class-name now binds static arrows too. It flags
  `static readonly layer = (models: ChatAssistantModels) => Layer.effect(this, this.make(models))`
  (`application/core/chat/adapters/chat-assistant.llm.ts:174`). The record keeps `this` in
  `Layer.effect(this, this.make)` and narrows the rule to a static function held as a value. The
  rule's own drafting note says "none in a static function's body" (`typescript.md:93`). That
  claim is false for line 174.
- **A12 (a wrap that is a unit's only closed construction): a pull.** Read literally,
  principles-structure unit-closes-over-its-own-dependencies contradicts itself for a wrap:
  - the wrap must provide the inner unit by the inner's closed construction, which the same
    rule's Applicability forbids to exist;
  - the wrap's open twin must "leave them open", yet it provides the inner unit.

  Only the Effect folder's narrower rule says how a wrap is built. A reviewer who holds the
  principles folder without the Effect folder flags `chat-messager.service.ts:171`.
- **R6 (who provides a per-call value: the assistant or the three services): a pull.**
  wrap-or-compose-by-who-needs-it names "a meter on each call" twice as a wrap, "so no holder
  reaches the old one without it". The accepted code meters in another way:
  - each of the three services supplies its owner per call (`meter.billTo({ userId, purpose })`);
  - the recorder's default does nothing;
  - the owner chose that form (L1.37).

  setting-read-by-who-knows-it allows that form. wrap-or-compose asks for a wrap. Nothing names
  which rule holds.

| Outcome | replay (five bases) | round 1 | round 2 | round 3 (this check) |
|---|---|---|---|---|
| Settled one way, as recorded | 45 | 41 | 41 | 44 |
| Against the recorded outcome | 1 (R4) | 0 | 0 | 0 (A5's false finding counted below) |
| Reads two ways, a pull, a false finding or a clause lost | 8 | 6 | 6 | 3 (A5, A12, R6) |
| No rule speaks, rightly | 14 | 21 | 21 | 21 |

## Method

- **Case list:** reused from `research/replay-disputes.md` section 1:
  - A1-A38 and B1-B3 from `merged.md` section 1;
  - R1-R14 from `history.md` section 3A;
  - O1-O13 from `history.md` section 3C.
- **Duplicate pairs:** R5 = A21, R7 = A33, R11 = A32, O7 = A2, O11 = A3's later word. Each pair
  takes one verdict and counts twice, as in the replay and in rounds 1 and 2.
- **Reading:** only the seven files under `scratchpad/audit/consolidated/` decide what an
  implementer writes and what a reviewer flags:
  - `always` (al), `principles-structure` (PS), `principles-roles-naming` (PR), `effect` (EF),
    `typescript` (TS), `tests` (TE), `data-and-deploy` (DD);
  - the "Derived, not written" and "Left out" sections are drafting notes and decide nothing;
  - `claude-md-lines.md` and `pending-owner.md` were read only to see where a fact went.
- **Two readers.** Each case is read twice:
  - as an agent holding every file that loads on the case's files;
  - as a reviewer holding one rule folder, which the Rules pass split by folder gives today
    (readiness §4).

  A rule whose own text flags accepted code fails, even where another folder's narrower rule
  would rescue it. That is the condition readiness §7.3 sets for "narrower wins by text": the
  general rule names the excluded case by kind.
- **Code and commits:** opened only to learn what a case was, and to test a reading against
  accepted code:
  - `git show -s` of `4f420c4cc8`, `b1021b196c`, `33b1222d0f`, `80afa5ff77`, `63b07afc3a`;
  - `git log -S` on the assistant's layer line;
  - `git grep` and `sed` reads, cited by `path:line` below.

## 1. The cases

### 1.1 `merged.md` section 1: 41 groups

| # | Implementer writes | Reviewer flags | Verdict | Rules |
|---|---|---|---|---|
| A1 | the aggregate's check in its writer, read inside the transaction; the count over the user's Runs before it, overshoot accepted | `chat-aggregator.service.ts:80` (the recorded defect), nothing else | settled | PR flow-commits-whole, PR concurrent-rule, DD invariant-held |
| A2 | `getOne` through the actor's unit, then the command's own service | nothing | settled | PR transport-stays-in-the-handler, PR one-unit-per-actor-and-aggregate, PS module-flow |
| A3 | the module's own service sends after its commit | a use case that sends | settled | PS module-flow, PS cross-module-flow, PS sync-call-or-event, PR fact-sent-after-its-commit |
| A4 | no transaction over two modules; compensation | a shared transaction | settled | PS cross-module-flow, PR flow-commits-whole, DD write-opens-no-transaction |
| A5 | the class name in a static function | `this` in the static arrow at `chat-assistant.llm.ts:174` | **false finding** (2.1) | TS static-calls-static-by-class-name |
| A6 | templates and test recorders stay functions (`runtime/templates/sqs-queue.template.ts:19`) | nothing | settled | TS operations-grouped-by-meaning |
| A7 | the used-once piece of a rule goes to its kind's group | nothing | settled | PS step-used-once (Applicability), PS business-rule-is-pure |
| A8 | `<Work>Handler.handle` | nothing | settled | PR name-carries-its-role, PR message-names-the-fact |
| A9 | the generic module's Store exported for its caller | nothing | settled | PS module-publishes-a-small-surface, PS one-owner-per-record |
| A10 | the plainest body; a fold is proposed | a count as a reason | settled | PS minimal-inside-each-unit |
| A11 | `count` on the Store and the repository | nothing | settled | PR name-carries-its-role, PR verb-marks-the-kind-of-work, DD repository-question-is-a-where |
| A12 | the EF example: the wrap over `layerNoDeps`, its `layerWith…` the only closed one | by PS alone: the open twin provides the inner, and the inner is not provided by a closed construction | **pull** (2.2) | PS unit-closes-over × EF wrap-provides-the-same-tag |
| A13 | added step traced, the wrap's operations untraced, no spread | a spread in a guard wrap | settled (round 2 fix in) | EF effect-function-form, PS wrap-or-compose |
| A14 | `OrderMapper.build(order)` | a free `build…` | settled | PR transport-stays-in-the-handler, TS operations-grouped-by-meaning |
| A15 | published services apart, inner ones in their model's folder | nothing | settled | PS files-sit-with-what-changes-with-them |
| A16 | `UndefinedOr.map` | a ternary on `undefined` | settled | EF absence-spelled-by-its-kind, EF effect-module-for-the-shape |
| A17 | the decode as `Effect.fn`'s further argument | `.pipe` on the body's result | settled | EF effect-function-form, PS plumbing-sits-on-the-step-it-serves |
| A18 | the client reads its secret, `layerClientFromKey` beside it (`kernel/llm/llm.client.ts:32,50`); the stack's URL from the root | nothing | settled | PS setting-read-by-who-knows-it, EF layers-are-statics, DD alchemy-stack-value |
| A19 | `Schema.toEquivalence` in source; `deepStrictEqual` and encoded errors in tests | nothing | settled | EF effect-module-for-the-shape, TE effect-test-comparators |
| A20 | `provideMerge` at a root whose runner reads the services | nothing | settled | EF provide-from-the-nearest-dependency |
| A21 | the shared shape declares the wrap's errors | nothing | settled | PR error-channel-holds-what-callers-settle |
| A22 | — | — | right, no rule (lab skill) | — |
| A23 | — | — | right, no rule (process) | — |
| A24 | — | — | right, no rule (lab skill) | — |
| A25 | — | — | right, no rule (L2; the owner's word sends a project fact to a `CLAUDE.md`) | — |
| A26, A27 | — | — | right, no rule | — |
| A28 | — | — | right, no rule (agent file) | — |
| A29, A30, A31 | — | — | right, no rule | — |
| A32 | the commit shown for review stays; the correction goes in the description | an amend | settled (round 2 fix in) | al claim-only-what-was-seen |
| A33 | — | — | right, no rule (process) | — |
| A34-A37 | — | — | right, no rule | — |
| A38 | the helper stays in its file, moves at the second | nothing | settled | TE test-support-lives-with-its-users |
| B1 | the owner's instruction, then concrete harm, then the code as it stands, or for new code its neighbour's side | a side other than this order | settled (new-code branch pending the owner) | al two-rules-pull-apart |
| B2, B3 | — | — | right, no rule | — |

### 1.2 `history.md` section 3A: R1-R14

| # | Implementer writes | Reviewer flags | Verdict | Rules |
|---|---|---|---|---|
| R1 | the shared file with the model its name starts with | nothing | settled | PS files-sit-with (Applicability) |
| R2 | each comparison after the write before it, in one transaction | nothing | settled | PR flow-commits-whole (Applicability) |
| R3 | the named test layer constant | nothing | settled | EF layers-are-statics, PS flow-reads-in-run-order ("may") |
| R4 | `const record = Effect.fn('UserLlmUsageMeter.billTo')` handed to `LlmUsageMeter.make` (`user-llm-usage-meter.service.ts:37,86`) | nothing | settled | EF effect-function-form, EF callback-is-a-lambda |
| R5 | = A21 | | settled | |
| R6 | the services pipe `meter.billTo({ userId, purpose })` on their call, or the assistant wrapped so every call is billed | by PS wrap-or-compose: "a meter on each call" that every holder must get is no wrap here | **pull** (2.3) | PS wrap-or-compose × PS setting-read-by-who-knows-it |
| R7 | = A33 | | right, no rule | |
| R8 | `ApiLeavesLayer` a constant beside `ApiApp` (`apps/api/api.layer.ts:49`), recomposed at `apps/api/__tests__/testing/api.test-layer.ts:26` | nothing | settled | EF layers-are-statics |
| R9 | `<part>-<what>`, or the kebab form of the one export | nothing | settled | PR name-carries-its-role |
| R10 | `isSecret` (`scripts/worktree/worktree-setup.ts:6`, called in a lambda at `:36`) and `readTreeStage` (`scripts/stage/stage.service.ts:64`) kept | nothing | settled | PS step-used-once, TS operations-grouped-by-meaning, EF callback-is-a-lambda |
| R11 | = A32 | | settled | |
| R12 | no `Facade` role; one meaning | nothing | settled | PR name-carries-its-role |
| R13 | entry files keep the tool's name | nothing | settled | PR name-carries-its-role |
| R14 | — | — | right, no rule (L2) | — |

### 1.3 `history.md` section 3C: O1-O13

| # | Implementer writes | Reviewer flags | Verdict | Rules |
|---|---|---|---|---|
| O1 | `selectOne(where, { orderBy })` | nothing | settled | PS variation-is-a-value, DD repository-question-is-a-where |
| O2 | forwarding published services kept | nothing | settled | PS unit-keeps-one-purpose, PS minimal-inside-each-unit |
| O3 | one writer for the aggregate, a method per act | nothing | settled | PS one-owner-per-record |
| O4 | `LlmCall.retry`, `failAsLlmError`, `ensureFinished` stay public (`b1021b196c`) | nothing | settled | PS minimal-inside-each-unit, PS plumbing-is-functions-and-a-preset |
| O5 | the generic meter base kept | nothing | settled | PS no-interface-before-a-second-implementation |
| O6 | the three limits in the Messager's wrap | nothing | settled | PS wrap-or-compose (Applicability) |
| O7 | = A2 | | settled | |
| O8 | docs deferred, the instruction in the message with the line it bends | nothing | settled (round 2 fix in) | al two-rules-pull-apart |
| O9 | `WebSite({ apiUrl })` | nothing | settled | PS parameters-readable-at-the-call |
| O10 | `register` declared apart, called in a lambda from the catch (`identity-authenticator.service.ts:48,62`) | nothing | settled (round 2 fix in) | PS step-used-once, EF log-recover-annotate-apart |
| O11 | the module's own service | nothing | settled (the later word) | PS cross-module-flow, PS module-flow |
| O12 | — | — | right, no rule (L2; fact to a `CLAUDE.md`; the code half is DD disposable-resource) | — |
| O13 | — | — | right, no rule (design system) | — |

## 2. The failures, and the change of text for each

### 2.1 A5: an arrow's `this` in a static

**The rule.** `typescript.md:34-47`, static-calls-static-by-class-name:
- **Subject:** the body of a static function, "a static method, or a static field holding an
  arrow, a `function`, a generator or a function a library wraps";
- **Requirement:** "it names the class …, never `this`";
- **Applicability:** it excludes only three cases:
  - a static field's initializer;
  - an instance member;
  - a base class's static that acts on its subclass.
- **Purpose:** "Naming the class works in every form, so neither the writer nor the reviewer has
  to know which form a static has."

**The recorded outcome.**
- `merged.md` A5: "`Layer.effect(this` on 38 lines".
- Its resolution: "narrow `naming-groups.md:36-39` to a static function held as a value. A static
  field's initializer keeps `this`."
- The owner's rule of `8f08e9be12` was made "for rule groups' function statics".

**The accepted site.** `application/core/chat/adapters/chat-assistant.llm.ts:174`:

```ts
static readonly layer = (models: ChatAssistantModels) => Layer.effect(this, this.make(models))
```

- The line came in with #97 (`341ef8c23a`, 2026-12-11) and has stayed through every review
  since.
- `this.make` reads a static of its own class inside an arrow's body. That is no initializer, so
  the rule asks for `Layer.effect(ChatAssistant, ChatAssistant.make(models))`.
- An implementer who copies this neighbour for a new layer that takes options draws the same
  finding.
- The drafting note at `typescript.md:91-93` says "every `this` in a static sits in a field
  initializer, none in a static function's body". `git grep -nw this` over own `.ts` refutes it
  at line 174.
- A weaker second site: `apps/queues/queues.ts:43-44`,
  `static readonly layerTest = (urls) => Layer.succeed(this, urls)`. There `this` is the class
  itself and no other static is read, so the Subject does not catch it literally.

**Change, TS `static-calls-static-by-class-name`** (option A, recommended; it matches the
recorded narrowing):
- **Subject:** "a static field holding an arrow, a `function`, a generator or a function a
  library wraps" → "a static field holding a `function`, a generator, or a library's wrap of
  either".
- **Applicability**, a new last clause: "nor for an arrow's body, whose `this` is the class it is
  written in wherever the arrow is held."
- **Purpose:** "only an arrow keeps it. Naming the class works in every form, so neither the
  writer nor the reviewer has to know which form a static has, and any static may be held as a
  value." → "an arrow keeps it. Naming the class in those forms lets any static be held as a
  value."

Option B keeps the rule as written:
- line 174 becomes a Later line;
- cost: this goes against the record's "`Layer.effect(this, this.make)` keeps `this`", so it is
  a question for the owner;
- in favour: the Purpose's "no one has to know which form" is the drafters' deliberate choice.

### 2.2 A12: how a wrap's constructions provide what they wrap

**The rule.** `principles-structure.md:627-636`, unit-closes-over-its-own-dependencies:
- **Requirement:** "its closed construction provides the units it is composed over, each by that
  unit's own closed construction; its open twin leaves them open";
- **Applicability:** "A unit every host must take wrapped has the wrap as its only closed
  construction: no closed construction of the unwrapped unit stays."

**The accepted code.** `chat-messager.service.ts:129-179`:
- `layerWithLimitsNoDeps` is built `.pipe(Layer.provide(this.layerNoDeps))`, so the open twin
  provides the inner unit by its open construction;
- `layerWithLimits` closes the rest.

**Why it reads two ways.** For a wrap, PS cannot be met as written. The wrap's closed
construction must provide the inner unit "by that unit's own closed construction", but the
Applicability removes that construction. The open twin must "leave them open", but it provides
the inner unit. Two readings follow:
- **Reading 1:** keep a closed construction of the inner unit to provide by. That is against the
  Applicability, and it is the `layer` the record rejected.
- **Reading 2:** provide the inner unit by its open construction. That is what EF
  wrap-provides-the-same-tag says (`effect.md:307-310`), and the code.

An agent that holds both folders resolves this through the tie-break's narrower Applicability. A
reviewer that holds only the principles folder flags line 171. So would anyone who pastes PS into
a project without the Effect folder. PS does not name the wrap case by kind. Round 2 saw this
(its §3.3) and did not count it.

**Change, PS `unit-closes-over-its-own-dependencies`, Applicability, the second bullet,
appended:**

> Both constructions of the wrap take the unit they wrap by its open construction; the closed one
> provides what the wrap and that unit are built over, each by its own closed construction, and
> the open twin leaves those open.

EF wrap-provides-the-same-tag then states only the library's form, `Layer.provide(this.layerNoDeps)`.
An idiom should add only the form.

### 2.3 R6: a per-call value that every call needs, against "a meter is a wrap"

**The rules.**
- `principles-structure.md:56-62`, wrap-or-compose-by-who-needs-it: "where every holder must get
  the behaviour (a check every call passes, an audit, a retry, a meter on each call), it is a
  wrap … so no holder reaches the old one without it". Its Purpose: "a check every caller must
  pass cannot be forgotten by a caller".
- `principles-structure.md:654-656`, setting-read-by-who-knows-it: "the code, for a unit reused
  with other values: an argument, or a per-call value with its default".

**The recorded outcome.** The owner reversed L1.6 at L1.37 ("My miss"): the three services that
know the purpose provide it, with a default. The losing argument was "a dropped provide fails at
run time", which is the cannot-be-forgotten argument.

**The accepted code.**
- The recording is installed once: `LlmClient.recordRequests` reads `LlmRequestUsageRecorder` at
  each request (`kernel/llm/llm.client.ts:71-82`).
- The recorder's default does nothing (`kernel/llm/llm-request-usage.ts:29`).
- Each of the three services pipes `meter.billTo({ userId, purpose })` on its own call:
  - `chat-replier.service.ts:56`;
  - `chat-title-generator.service.ts:43`;
  - `chat-context-builder.service.ts:91`.
- A fourth caller of the assistant that left `billTo` out would go unbilled.

**Why it reads two ways.**
- **Reading 1 (wrap-or-compose):** billing every call is "a meter on each call" that every
  holder must get. So it is a wrap installed where the assistant is provided. The services'
  form lets a holder reach the assistant unbilled, which is a finding.
- **Reading 2 (setting-read-by-who-knows-it):** whom to bill is a per-call value only the caller
  knows. The services supply it with its default, and nothing is flagged.

Neither rule names the other's case. The tie-break does not settle it either:
- a later caller forgetting `billTo` is "a loss only … a later change would feel", which is none;
- yet the reviewer's finding rests on wrap-or-compose's own Requirement, not on concrete harm.

The allocation sent "`billTo` over every billed call" to `application/CLAUDE.md` as a fact
"needed by no rule" (`allocation.md:637`). It is not in `claude-md-lines.md`, so nothing in or
beside the set says the callers' form is chosen.

**Change, PS `wrap-or-compose-by-who-needs-it`, Applicability, a new bullet:**

> - Behaviour whose every call needs a value only its caller knows (the party a call is billed
>   to) is installed once, where every holder's calls pass through it, and reads that value per
>   call: each caller supplies the value over the calls it makes, and a call none is supplied for
>   takes the value's default. No wrap is asked for the value.

Optional: drop "a meter on each call" from the Requirement's two examples (`:57`, `:59`). They
are the one kind of behaviour the accepted code does not build as a wrap.

## 3. Seen beside the cases (not counted)

1. **`<Holder>` for a step no member holds.** `effect.md:103`: "`<Holder>` is the class or
   constant that holds the function, left out where none does".
   - The wrap's added step is a local of the wrap's construction, on no shape. The code names it
     `'ChatMessager.ensureBelowLimits'` (`chat-messager.service.ts:141`), as EF's own example
     does (`'OrderAggregator.ensureBelowLimit'`).
   - Read literally, a local constant holds every function, so "constant" reads as the variable
     itself.
   - Proposed: "`<Holder>` is the class whose static or construction declares the function, or
     the object constant it is a field of, left out where neither does".
2. **One requirement in three rules, still.** "The module whose fact it is sends the event" is
   stated in three places:
   - PS sync-call-or-event;
   - PS cross-module-flow-is-one-use-case (`:399`);
   - PS module-flow-in-its-own-service.

   A3 settles, but pending-owner item 8 would change three rules. Round 2's proposal stands:
   cross-module-flow names it by kind only.
3. **"customer" against "user" for one concept,** still unfixed:
   - `data-and-deploy.md:27`, "a count across a customer's records";
   - PR flow-commits-whole, "a count across all of one user's records".
4. **"A failure is compared whole" against picked fields,** still unfixed:
   - TE assertion-sees-what-it-claims;
   - TE effect-test-comparators ("then the fields the assertion compares").
5. **"Neighbour" in the always-loaded file.**
   - The tie-break's new-code branch (`always.md:13`) uses "a neighbour of the same kind".
   - The term is defined only in PR one-concept-one-form, which loads on `.ts` files.
   - A plan written before any file is read holds the word without its definition.
   - Proposed: define it inline, "(a unit of the same kind beside it: the same verb in its
     module, its folder's files of that kind)".

## Unverified

- No agent was run on this text. Every verdict is my reading of the seven files, as the task
  asked. Only a run of an implementer and a reviewer shows the goal is met.
- **A12 and the split reviewer.** A12 counts as a failure on the condition that a reviewer may
  hold the principles folder without the Effect folder, or that PS is pasted alone. If the owner
  settles one Rules reviewer holding every co-loaded folder, A12 is a defect of form (the general
  rule does not name its excluded case) rather than a case that reads two ways.
- **R6.** That a reviewer would raise the wrap finding is my reading of "a meter on each call".
  No past review raised it against the current form.
- **A5 and the owner.** That the owner would reject the A5 finding rests on the A5 record
  (`merged.md` A5) and on line 174 standing through review since 2026-12-11. No owner word on a
  static arrow is recorded.
- The 21 "right, no rule" verdicts assume the process and L2 rules go where `allocation.md`
  sends them. The owner has not settled where the process rules go.
- Code facts are single `git grep`, `git log -S` and `sed` reads at `1d75635821`.
