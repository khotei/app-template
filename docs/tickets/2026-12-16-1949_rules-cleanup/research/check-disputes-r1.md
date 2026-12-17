# Check: the recorded disputes against the consolidated rule set, round 1

Lab `rules-cleanup`, L1.4. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` at `1d75635821`,
read-only. The only file written is this one. A test of a draft: the owner decides.

## Answer

**The set is not ready yet.** 62 of the 68 recorded cases come out clean:
- 41 are settled one way, as recorded;
- 21 are rightly left to no rule of the seven files.

6 cases fail, in 5 rules. Each is fixed by rewording one sentence (§2):
- O6, R10 and A15 still read two ways;
- O5 reads two ways where the owner kept the code;
- A32 and its duplicate R11 lost the clause their outcome rests on, which the consolidation dropped.

No case now settles against the owner's recorded word. R4 did in the first replay; it is fixed.

| Outcome | replay-disputes.md (five bases) | this check (seven consolidated files) |
|---|---|---|
| Settled one way, as recorded | 45 | 41 |
| Against the recorded outcome | 1 (R4) | 0 |
| Reads two ways, or a clause lost | 8 | 6 (A15, A32, R11, R10, O5, O6) |
| No rule speaks, rightly | 14 | 21 |

The rightly silent cases grew from 14 to 21. Seven cases left with the workflow rules, which the
allocation sends to process (P1–P10) and to the rules for rules (L2): A23, A25, A28, A33, R7, R14
and O12. Each concerns a commit or an instruction file, not code. O12 and A25 follow the owner's
newer word, `lab.md:234-240`: a project fact goes to a `CLAUDE.md`.

## Method

- **Case list:** reused from `research/replay-disputes.md` §1:
  - A1–A38 and B1–B3 from `merged.md` §1;
  - R1–R14 from `history.md` §3A;
  - O1–O13 from `history.md` §3C.
- **Reading:** only the seven files of `scratchpad/audit/consolidated/` decide what an implementer
  writes and what a reviewer flags. `allocation.md` was read only to see where a rule left the set.
- **Code and commits:** opened only to learn what a case was:
  - commits `b1021b196c`, `63b07afc3a`, `6b953c2d1f`, `80afa5ff77`, `b5b7b33ebf`, `03cf6c8af6`,
    `4f420c4cc8`, `d0018ce4e9`, by `git show -s`;
  - code read by `sed` and `grep`, cited by `path:line` below.
- **Duplicate pairs** (R5 = A21, R7 = A33, R11 = A32, O7 = A2, O11 = A3's later word): each pair
  takes one verdict and counts twice, as in the replay.
- **Abbreviations:**
  - the seven files: `always` (al), `principles-structure` (PS), `principles-roles-naming` (PR),
    `effect` (EF), `typescript` (TS), `tests` (TE), `data-and-deploy` (DD);
  - "right, no rule" means the case is not about code, and its home is outside the seven files.

## 1. The cases

### 1.1 `merged.md` §1: 41 groups

| # | Implementer writes | Reviewer flags | Verdict | Rules |
|---|---|---|---|---|
| A1 | the aggregate's check in its writer, read inside the transaction; the count over the user's records before it, over a plain read, overshoot accepted | nothing on place or timing (wrap or edit is O6) | settled | PR flow-commits-whole-or-writes-nothing (Applicability: "a count across all of one user's records"), PR concurrent-rule-is-a-guard-in-the-write, DD invariant-held-by-the-database |
| A2 | `getOne` of the actor's unit, then the command's own service | nothing | settled | PR transport-stays-in-the-handler ("at most one read"), PR one-unit-per-actor-and-aggregate ("not forwarded through this unit") |
| A3 | the module's own service sends after its commit | a use case that sends | settled | PS module-flow-in-its-own-service, PS cross-module-flow-is-one-use-case ("a flow inside one module is that module's service"), PR fact-sent-after-its-commit |
| A4 | no transaction over two modules; compensation | a shared transaction | settled | PS cross-module-flow-is-one-use-case, PR flow-commits-whole ("of this module"), DD write-opens-no-transaction |
| A5 | the class name in a static function; `this` in a static field's initializer | nothing | settled | TS static-calls-static-by-class-name (Applicability), EF layers-are-statics-of-their-service |
| A6 | templates and test recorders stay functions | nothing | settled | TS operations-grouped-by-meaning (test support; a factory, one per element) |
| A7 | the used-once piece of a rule goes into its kind's group | nothing | settled | PS step-used-once-stays-in-its-flow (Applicability), PS business-rule-is-pure |
| A8 | `<Work>Handler.handle` | nothing | settled | PR name-carries-its-role ("or for the work its messages share"), PR message-names-the-fact, PR name-and-body-say-one-thing (`handle` defined) |
| A9 | the generic module's Store exported for its caller | nothing | settled | PS module-publishes-a-small-surface, PS one-owner-per-record |
| A10 | the plainest body; a fold or merge is proposed | a count used as a reason | settled | PS minimal-inside-each-unit |
| A11 | `count` on the Store and the repository | nothing | settled | PR name-carries-its-role (Store row), PR verb-marks-the-kind-of-work, DD repository-question-is-a-where |
| A12 | the wrap built on `layerNoDeps`; no `layer` beside it | a `layer` beside the wrap | settled | PS unit-closes-over-its-own-dependencies, EF layers-are-statics (Applicability), EF wrap-provides-the-same-tag (example) |
| A13 | the wrap's methods `fnUntraced`, the added step traced; no spread in a guard wrap | a spread in a guard wrap | settled | EF effect-function-form, PS wrap-or-compose-by-who-needs-it |
| A14 | `OrderMapper.build(order)` | a free `build…` function | settled | PR transport-stays-in-the-handler, TS operations-grouped-by-meaning |
| A15 | a published service over a model's records: in the model's folder, or apart with what the module publishes | either | **two readings** | PS files-sit-with-what-changes-with-them (§2.4) |
| A16 | `UndefinedOr.map` | a ternary on `undefined` | settled | EF absence-spelled-by-its-kind, EF effect-module-for-the-shape ("a `null` that a library returns") |
| A17 | the decode as `Effect.fn`'s further argument | `.pipe` on the body's result | settled | EF effect-function-form, PS plumbing-sits-on-the-step-it-serves |
| A18 | the client's construction reads its secret, a variant takes it; a stack value from the root | nothing | settled | PS setting-read-by-who-knows-it, EF layers-are-statics (a library's client), DD alchemy-stack-value-not-read-at-plan |
| A19 | `Schema.toEquivalence` in source; `deepStrictEqual` and encoded errors in tests | nothing | settled | EF effect-module-for-the-shape (Applicability), TE effect-test-comparators |
| A20 | `provideMerge` at a composition root whose runner reads the services | nothing | settled | EF provide-from-the-nearest-dependency |
| A21 | the shape declares the wrap's errors | nothing | settled | PR error-channel-holds-what-callers-settle (Applicability) |
| A22 | — | — | right, no rule (lab skill) | — |
| A23 | — | — | right, no rule (process P2, out of the rule set) | — |
| A24 | — | — | right, no rule (lab skill) | — |
| A25 | — | — | right, no rule (L2 lesson-replaces-a-line; the owner's word sends a project fact to its `CLAUDE.md`) | — |
| A26, A27 | — | — | right, no rule (skill, roadmap; the project's `CLAUDE.md`) | — |
| A28 | — | — | right, no rule (L2 one-home-per-fact) | — |
| A29, A30, A31 | — | — | right, no rule | — |
| A32 | the reviewed commit stays; the correction goes in "the next text that is kept": the next commit's message, or the change's description | either place | **clause lost** | al claim-only-what-was-seen (§2.5) |
| A33 | — | — | right, no rule (process P9) | — |
| A34–A37 | — | — | right, no rule | — |
| A38 | the helper stays in its file and moves at the second file | nothing | settled | TE test-support-lives-with-its-users |
| B1 | the owner's instruction first, then concrete harm, then the code as it stands, then ask the owner | nothing | settled (the owner's `[D]`, `lab.md:219-221`) | al two-rules-pull-apart |
| B2, B3 | — | — | right, no rule | — |

### 1.2 `history.md` §3A: R1–R14

| # | Implementer writes | Reviewer flags | Verdict | Rules |
|---|---|---|---|---|
| R1 | the shared file in the folder of the model its name starts with | nothing | settled | PS files-sit-with-what-changes-with-them (Applicability) |
| R2 | each comparison after the write before it, in one transaction | nothing | settled | PR flow-commits-whole: "a decision that reads what an earlier write of the same flow stored … runs after that write" |
| R3 | the named test layer constant | nothing (no rule asks to inline it) | settled | EF layers-are-statics (`<Subject>Test`) |
| R4 | `const record = Effect.fn('UserLlmUsageMeter.billTo')`, handed to `LlmUsageMeter.make` (`user-llm-usage-meter.service.ts:37,86`) | nothing | settled (was **against** in the replay) | EF effect-function-form ("an implementation handed to a builder … named for its own act") |
| R5 | = A21 | | settled | |
| R6 | the three services that know the purpose provide it, with a default | nothing | settled | PS setting-read-by-who-knows-it, PS service-only-for-what-the-context-gives, PS unit-closes-over ("a per-call value with a default is no requirement") |
| R7 | = A33 | | right, no rule | |
| R8 | `ApiLeavesLayer` stays a constant beside the assembling code; a test recomposes it (`apps/api/__tests__/testing/api.test-layer.ts:26`) | nothing | settled | EF layers-are-statics ("a part of a process's assembly that a test recomposes") |
| R9 | `<owner>-<what>`, or the kebab form of the one export (`stage-policy.ts`, `worktree-setup.ts`) | nothing | settled with today's code; see §3.4 | PR name-carries-its-role (Applicability) |
| R10 | the used-once `isSecret` and `readTreeStage` kept beside their flows, or inlined | `readTreeStage` (an effect constant, not "a function"): inline it | **two readings** | PS step-used-once-stays-in-its-flow (§2.2) |
| R11 | = A32 | | **clause lost** | |
| R12 | "Facade" is no role; one meaning | nothing | settled | PR name-carries-its-role, PR one-concept-one-form |
| R13 | entry files keep the tool's name | nothing | settled | PR name-carries-its-role |
| R14 | — | — | right, no rule (L2 instruction-file-within-its-limit) | — |

### 1.3 `history.md` §3C: O1–O13

| # | Implementer writes | Reviewer flags | Verdict | Rules |
|---|---|---|---|---|
| O1 | `selectOne(where, { orderBy })` | nothing | settled | PS variation-is-a-value, DD repository-question-is-a-where |
| O2 | forwarding published services kept | nothing | settled | PS unit-keeps-one-purpose ("a published surface"), PS minimal-inside-each-unit |
| O3 | one writer for the aggregate, a method per act | nothing | settled | PS one-owner-per-record, PS method-applies-its-own-rules |
| O4 | `LlmCall.retry`, `failAsLlmError`, `ensureFinished` stay public: they are statics of an exported class, parts of a preset | nothing | settled | PS minimal-inside-each-unit ("one part of a preset"), PS plumbing-is-parts-and-a-preset |
| O5 | the generic meter base, extended by one module today (`user-llm-usage-meter.service.ts:27`) | "no separate interface before a second implementation": the exception says "several modules extend" | **two readings** | PS no-interface-before-a-second-implementation (§2.3) |
| O6 | the run-count limit in a wrap, or in `make` | either: is a quota over the user's Runs "outside the unit's own records"? | **two readings** | PS wrap-or-compose-by-who-needs-it × PR name-carries-its-role, Messager row (§2.1) |
| O7 | = A2 | | settled | |
| O8 | docs deferred, the owner's instruction in the message with the rule it bends and its cost | nothing | settled | al two-rules-pull-apart (the owner's explicit instruction) |
| O9 | `WebSite({ apiUrl })` | nothing | settled | PS parameters-readable-at-the-call ("an options object … is no break") |
| O10 | the tail's recovery `register` declared apart | nothing | settled | PS step-used-once (Applicability: "so is the recovery at a flow's tail") |
| O11 | the module's own service, no use case | nothing | settled (the later word) | PS cross-module-flow-is-one-use-case |
| O12 | — | — | right, no rule (L2 one-home-per-fact; the owner's `[D]` of 2026-12-16 moves the fact to `runtime/CLAUDE.md`) | — |
| O13 | — | — | right, no rule (design system; `screen-ranks-its-elements` is owner-optional and in none of the seven files) | — |

## 2. The failures, and the change of text for each

### 2.1 O6: is a limit on a command the command service's own purpose?

**The two readings:**
- `principles-structure.md:61-62`, wrap-or-compose-by-who-needs-it: "A check that refuses work
  for a reason outside the unit's own records (a quota, a budget, another module's answer) is
  never the unit's own purpose."
- `principles-roles-naming.md:300`, the `Messager` row: it "runs the command's own checks, records
  it and sends it".

**The case in the code.** The accepted wrap does three checks
(`chat-messager.service.ts:144,146,153-155`):
- a usage limit, which another module answers;
- a budget;
- a count of the user's active Runs: the very records this Messager's flow records.

**Why it reads two ways.** "The unit's own records" is defined nowhere. Two readings follow:
- A Messager owns no records (the Store does), so every check falls outside its records and any
  check is a wrap. Then "the command's own checks" means nothing.
- The Runs are the records it writes, so a quota counted over them is inside its records, its own
  purpose, and an edit of `make`.

The parenthetical "(a quota, …)" pulls toward the first reading, and "outside the unit's own
records" toward the second. The owner chose the wrap for all three checks.

**Change, PS `wrap-or-compose-by-who-needs-it`, Applicability:** replace the sentence with:

> A check is the unit's own purpose only when the operation's input and the record or aggregate it
> acts on decide it; a check that refuses by a total over other records (a quota or a budget, even
> one counted over records of the kind the unit writes) or by another module's answer is never the
> unit's own purpose.

**Change, PR `name-carries-its-role`, the `Messager` row:** "runs the command's own checks"
becomes "runs the checks its input and its target decide", so the two rules use one word for one
concept.

### 2.2 R10: a used-once step declared beside its flow

**The rule.** `principles-structure.md:479-482` allows three forms:
- statements in the flow's body;
- a named function expression in its pipeline;
- "an unexported function declared right beside it in the same file".

**The case in the code.** It keeps two named steps, and the recorded review rejected inlining
them twice:
- `isSecret` (`scripts/worktree/worktree-setup.ts:6`, used at `:36`): a predicate at the file's
  top level, above the class whose static uses it;
- `readTreeStage` (`scripts/stage/stage.service.ts:64`, used once at `:72`): a constant that
  holds an effect, declared inside `make`.

**Why it reads two ways.** An effect constant is no function, so the literal text flags
`readTreeStage` and asks to inline it, the finding the review rejected. Whether a top-level
helper above the class is "right beside" a static inside it reads both ways too. O10's `register`
is the same form, but it passes through the separate tail-recovery clause.

**Change, PS `step-used-once-stays-in-its-flow`, Requirement:** replace "or an unexported
function declared right beside it in the same file, named for what the step does" with:

> or an unexported declaration in the same file, in the scope that holds the flow or at the file's
> top level (a function, or a constant that holds the step's effect), named for what the step does

### 2.3 O5: a generic base that one module extends today

**The rule.** `principles-structure.md:285-286`: "A generic base that several modules extend,
each under its own key, is no interface over one implementation."

**The case in the code.** `LlmUsageMeter.Class` is extended by one module, usage
(`user-llm-usage-meter.service.ts:27`). When the owner kept it (`63b07afc3a`), one module, chat,
extended it. The owner's reason was "any other model could extend and implement it".

**Why it reads two ways.** "Several modules extend" read as a count of today's code is false, so
the requirement flags the base as an interface before its second implementation. Read as "made
for several modules", it passes.

**Change, PS `no-interface-before-a-second-implementation`, Applicability:**

> A generic base made for any module to extend under its own key (a tag built over a type
> parameter) is no interface over one implementation, however many modules extend it today.

### 2.4 A15: where a published service sits

**The rule.** `principles-structure.md:243-245` binds a published service over one model's
records by two clauses, in no order:
- "the files of one model (… the services over its records) sit in folders named for that model";
- "what the module publishes sits apart from what it keeps inside".

**The case in the code.** Published services sit apart and inner ones in their model's folder:
- published: `services/facade/chat-messager/`, `facade/chat-replier.service.ts`;
- inner: `services/chat/`, `services/run/`.

Read alone, the first clause flags every published service.

**Why it reads two ways.** The second clause also cannot mean every published file. A module's
models are published through its models entry, yet they sit in their model's folders.

**Change, PS `files-sit-with-what-changes-with-them`, Requirement:** replace its first two clauses
with:

> the files of one model (its schema, its rules, its id, and the services over its records that the
> module does not publish) sit in folders named for that model; a service the module publishes
> sits apart from them, with the module's other published services;

The folder names stay the project's: `application/CLAUDE.md` line A1 of the allocation already
names `services/facade/` and `services/<model>/`.

### 2.5 A32 and R11: a reviewed text's false fact

**The rule.** `always.md:54-55`: "a reviewed text stays, and its false fact is corrected by a new
statement in the next text that is kept."

**The recorded outcome.** The seen commit is not amended, and the correction goes into the
change's description. Rail 5 lets a later commit hold "only something new" (`merged.md` A32).

**What was lost.** The WF basis said "the change description where changes land by squash, else
the next commit's body" (`basis-workflow.md:121-123`). The consolidation dropped it as a fact of
the merge process (`always.md:83-84`).

**Why it reads two ways.** "The next text that is kept" now reads as the next commit's message,
which stays on the branch, or as the change's description, which the squash keeps.

**Change, al `claim-only-what-was-seen`, Applicability:** replace the second bullet's sentence
with:

> a reviewed text stays, and its false fact is corrected by a new statement in the next text the
> trunk keeps of the change: its description where changes land by squash, else the next commit's
> message.

The sentence names both cases by kind, so it carries no fact of this project and still pastes into
another one.

## 3. Seen beside the cases (not counted)

1. **The wrap example fails a role row.** The example in `wrap-provides-the-same-tag` calls
   `limits.ensureBelow(customerId)` (`effect.md:283`), while the `Limiter` row asks
   `ensureBelow<Quota>`. An implementer who copies it writes a verb the role table refuses. Name
   it `limits.ensureBelowSpendLimit(customerId)`.
2. **An overlap inside effect-function-form.** The traced list opens with "a service's method",
   and the untraced list holds "a wrap's own implementation of an operation", which is also a
   service's method (`effect.md:89-94`). The explicit entry decides A13. "Every other is
   `fnUntraced`" still contradicts that entry literally. Proposed: "a service's method (a wrap's
   own, below, excepted)".
3. **A gap in the tie-break.** Its third step, "the code as it stands" (`always.md:10`), has no
   object when the change writes new code. No recorded case reaches it. Proposed: "the code as it
   stands, or for new code the form of its neighbours".
4. **R9's record against today's code.** The fix at `d0018ce4e9` named a folder's helper
   `<what>.ts`, with the folder as its owner (`stage/alchemy.ts`). Today's files take the owner
   prefix (`stage/stage-policy.ts`, `worktree/worktree-setup.ts`), and the rule's `<owner>-<what>`
   fits them. The replay's "matches" holds against the code, not against that commit.
5. **A1 rests on the O6 fix.** Its place and timing are settled. Whether the count is a wrap or
   an edit of `make` is O6's question.

## Unverified

- No agent was run on this text. Every verdict is my reading of the seven files, as the task
  asked; only a run of an implementer and a reviewer shows the goal is met.
- The 21 "right, no rule" verdicts assume the process and L2 rules go where `allocation.md` §1.1
  sends them. The owner has not settled where the process rules go (readiness Q3).
- The code facts are single `grep` and `sed` reads at `1d75635821`.
