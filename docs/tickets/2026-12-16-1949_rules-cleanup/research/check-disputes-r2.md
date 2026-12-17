# Check: the recorded disputes against the consolidated rule set, round 2

Lab `rules-cleanup`, L1.4. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` at `1d75635821`,
read-only. The only file written is this one. A test of a draft: the owner decides.

## Answer

**Not ready yet, but close.** 62 of the 68 recorded cases come out clean:
- 41 are settled one way, as recorded;
- 21 are rightly left to no rule of the seven files.

The other 6 cases fail, in 5 places. Each place is fixed by rewording one sentence (section 2):
- **A32 and its duplicate R11.** Round 1's fix is in, but it turns on the word "reviewed". A
  commit under its first review is "not yet reviewed", so the rule asks for an amend. The record
  rejected that 10 times.
- **O10.** "The recovery at a flow's tail is declared apart" is now a requirement. It flags the
  queue handlers' accepted inline `catchTags` tails, and it fails the inline example of the
  set's own `log-recover-annotate-apart`.
- **O8.** The owner's word may bend "a rule". The line the owner actually bent was a `CLAUDE.md`
  line, and the set's own vocabulary keeps `CLAUDE.md` lines apart from rules.
- **A13.** `effect-function-form` traces "a service's method". In the same sentence it lists "a
  wrap's own implementation of an operation", which is also a service's method, as untraced.
  Round 1 saw this and did not count it; the text is unchanged.
- **B1.** The tie-break's last branch, "the code as it stands", has no object when the change
  adds new code.

Round 1's other four failures are fixed in the text and settle now: A15, R10, O5, O6. No case
settles against the recorded outcome.

| Outcome | replay-disputes.md (five bases) | round 1 | round 2 (this check) |
|---|---|---|---|
| Settled one way, as recorded | 45 | 41 | 41 |
| Against the recorded outcome | 1 (R4) | 0 | 0 |
| Reads two ways, or a clause lost | 8 | 6 (A15, A32, R11, R10, O5, O6) | 6 (A13, A32, R11, B1, O8, O10) |
| No rule speaks, rightly | 14 | 21 | 21 |

Of this round's six:
- three were counted in round 1 too (A32, R11) or seen there and not counted (A13, B1);
- two are new readings of text that round 1 counted as settled (O8, O10).

## Method

- **Case list:** reused from `research/replay-disputes.md` section 1:
  - A1-A38 and B1-B3 from `merged.md` section 1;
  - R1-R14 from `history.md` section 3A;
  - O1-O13 from `history.md` section 3C.
- **Duplicate pairs:** R5 = A21, R7 = A33, R11 = A32, O7 = A2, O11 = A3's later word. Each pair
  takes one verdict and counts twice, as in the replay and in round 1.
- **Reading:** only the seven files under `scratchpad/audit/consolidated/` decide what an
  implementer writes and what a reviewer flags:
  - `always` (al), `principles-structure` (PS), `principles-roles-naming` (PR), `effect` (EF),
    `typescript` (TS), `tests` (TE), `data-and-deploy` (DD);
  - `claude-md-lines.md` and `pending-owner.md` were read only to see where a project fact went.
  - The "Derived, not written" and "Left out" sections are drafting notes, not rule text, and
    decide nothing.
- **Code and commits:** opened only to learn what a case was, and to test a reading against
  accepted code:
  - commits `d256b1ee58`, `b5b7b33ebf`, `6b953c2d1f`, `80afa5ff77`, `33b1222d0f`,
    `4f420c4cc8`, `03cf6c8af6`, `b1021b196c` and `2f8ce40565`, by `git show -s`;
  - code read by `sed`, `git grep` and `ls`, cited by `path:line` below;
  - the lab rail on amends, `.claude/skills/lab/SKILL.md:47-48`.
- **"Right, no rule"** means the case is not about code, and its home is outside the seven
  files: the lab skill, the process rules, the rules for rules (L2), the roadmap, the memory or
  a `CLAUDE.md`.

## 1. The cases

### 1.1 `merged.md` section 1: 41 groups

| # | Implementer writes | Reviewer flags | Verdict | Rules |
|---|---|---|---|---|
| A1 | the aggregate's check in its writer, read inside the transaction; the count over the user's active Runs before it, over a plain read, overshoot accepted | nothing on place or timing | settled | PR flow-commits-whole (Requirement, and "a count across all of one user's records" in Applicability), PR concurrent-rule (overshoot), DD invariant-held (no constraint) |
| A2 | `getOne` through the actor's unit, then the command's own service | nothing | settled | PR transport-stays-in-the-handler ("at most one read"), PR one-unit-per-actor (a command "is not forwarded through this unit"), PS module-flow ("Not part of it: a handler's read") |
| A3 | the module's own service sends after its commit | a use case that sends | settled | PS module-flow-in-its-own-service, PS cross-module-flow ("no send"), PS sync-call-or-event, PR fact-sent-after-its-commit |
| A4 | no transaction over two modules; compensation | a shared transaction | settled | PS cross-module-flow, PR flow-commits-whole ("of this module"), DD write-opens-no-transaction |
| A5 | the class name in a static function; `this` in a static field's initializer | nothing | settled | TS static-calls-static-by-class-name (Applicability) |
| A6 | templates (`runtime/templates/*.template.ts`) and test recorders stay functions | nothing | settled | TS operations-grouped-by-meaning (factory one per element; test support) |
| A7 | a used-once piece of a rule leaves the flow into its kind's group | nothing | settled | PS step-used-once (Applicability), PS business-rule-is-pure |
| A8 | `<Work>Handler.handle` | nothing | settled | PR name-carries-its-role (a handler), PR message-names-the-fact, PR name-and-body (`handle`) |
| A9 | the generic module's Store exported for its caller (`application/generic/user/index.ts:1-5`) | nothing | settled | PS module-publishes-a-small-surface, PS one-owner-per-record |
| A10 | the plainest body; a fold or merge is proposed | a count as a reason | settled | PS minimal-inside-each-unit |
| A11 | `count` on the Store and the repository | nothing | settled | PR name-carries-its-role (Store row), PR verb-marks-the-kind-of-work, DD repository-question-is-a-where |
| A12 | the wrap built on `layerNoDeps`, its `layerWith…` the only closed layer | a `layer` beside the wrap | settled | PS unit-closes-over (Applicability), EF layers-are-statics (Applicability), EF wrap-provides-the-same-tag (example) |
| A13 | added step traced, the wrap's operations either way | either form of the operations | **two readings** (section 2.5) | EF effect-function-form |
| A14 | `OrderMapper.build(order)` | a free `build…` function | settled | PR transport-stays-in-the-handler, TS operations-grouped-by-meaning |
| A15 | published services apart in one folder, inner ones in their model's folder | nothing | settled (round 1 fix in) | PS files-sit-with-what-changes-with-them |
| A16 | `UndefinedOr.map` | a ternary on `undefined` | settled | EF absence-spelled-by-its-kind, EF effect-module-for-the-shape ("a `null` that a library returns") |
| A17 | the decode as `Effect.fn`'s further argument | `.pipe` on the body's result | settled | EF effect-function-form, PS plumbing-sits-on-the-step-it-serves |
| A18 | the client's construction reads its secret, a variant takes it; a stack value from the root | nothing | settled | PS setting-read-by-who-knows-it, EF layers-are-statics (a library's client), DD alchemy-stack-value-not-read-at-plan |
| A19 | `Schema.toEquivalence` in source; `deepStrictEqual` and encoded errors in tests | nothing | settled | EF effect-module-for-the-shape (Applicability), TE effect-test-comparators |
| A20 | `provideMerge` at a composition root whose runner reads the services | nothing | settled | EF provide-from-the-nearest-dependency |
| A21 | the shared shape declares the wrap's errors | nothing | settled | PR error-channel-holds-what-callers-settle (Applicability) |
| A22 | — | — | right, no rule (lab skill) | — |
| A23 | — | — | right, no rule (process) | — |
| A24 | — | — | right, no rule (lab skill) | — |
| A25 | — | — | right, no rule (L2; the owner's word sends a project fact to its `CLAUDE.md`) | — |
| A26, A27 | — | — | right, no rule | — |
| A28 | — | — | right, no rule (agent file) | — |
| A29, A30, A31 | — | — | right, no rule | — |
| A32 | either an amend of the commit under review, or a correction in the change's description | either | **two readings** (section 2.1) | al claim-only-what-was-seen |
| A33 | — | — | right, no rule (process) | — |
| A34-A37 | — | — | right, no rule | — |
| A38 | the helper stays in its file and moves at the second file | nothing | settled | TE test-support-lives-with-its-users |
| B1 | the owner's instruction, then concrete harm, then the code as it stands; for new code with neither loss concrete, no side is given | either side | **two readings** (section 2.4) | al two-rules-pull-apart |
| B2, B3 | — | — | right, no rule | — |

### 1.2 `history.md` section 3A: R1-R14

| # | Implementer writes | Reviewer flags | Verdict | Rules |
|---|---|---|---|---|
| R1 | the shared file in the folder of the model its name starts with | nothing | settled | PS files-sit-with (Applicability) |
| R2 | each price compared after the writes before it, in one transaction (`b5b7b33ebf`) | nothing | settled | PR flow-commits-whole ("A decision that reads what an earlier write of the same flow stored") |
| R3 | the named test layer `RepositoryTest` (`03cf6c8af6`) | nothing; no rule asks to inline it | settled | EF layers-are-statics (`<Subject>Test`), PS flow-reads-in-run-order ("may be computed inside") |
| R4 | `const record = Effect.fn('UserLlmUsageMeter.billTo')`, handed to `LlmUsageMeter.make` (`user-llm-usage-meter.service.ts:37,86`) | nothing | settled | EF effect-function-form (a builder's implementation), EF callback-is-a-lambda (Applicability) |
| R5 | = A21 | | settled | |
| R6 | the three services that know the purpose provide it, with a default | nothing | settled | PS setting-read-by-who-knows-it, PS service-only-for-what-the-context-gives, PS unit-closes-over ("a per-call value with a default is no requirement") |
| R7 | = A33 | | right, no rule | |
| R8 | `ApiLeavesLayer` a constant beside `ApiApp` (`apps/api/api.layer.ts:49,51`), recomposed by a test (`apps/api/__tests__/testing/api.test-layer.ts:26`) | nothing | settled | EF layers-are-statics ("a part of a process's assembly that a test recomposes") |
| R9 | `<owner>-<what>`, or the kebab form of the one export | nothing | settled | PR name-carries-its-role (Applicability) |
| R10 | `isSecret` (top-level constant, `scripts/worktree/worktree-setup.ts:6`) and `readTreeStage` (constant in `make`, `scripts/stage/stage.service.ts:64`) kept | nothing | settled (round 1 fix in; pending the owner, item 10) | PS step-used-once-stays-in-its-flow, TS operations-grouped-by-meaning ("an unexported function") |
| R11 | = A32 | | **two readings** | |
| R12 | `Facade` is no role; one meaning | nothing | settled | PR name-carries-its-role, PR one-concept-one-form |
| R13 | entry files keep the tool's name | nothing | settled | PR name-carries-its-role (Applicability) |
| R14 | — | — | right, no rule (L2) | — |

### 1.3 `history.md` section 3C: O1-O13

| # | Implementer writes | Reviewer flags | Verdict | Rules |
|---|---|---|---|---|
| O1 | `selectOne(where, { orderBy })` | nothing | settled | PS variation-is-a-value, DD repository-question-is-a-where ("an order or a limit is an option of a read") |
| O2 | forwarding published services kept | nothing | settled | PS unit-keeps-one-purpose ("a published surface"), PS minimal-inside-each-unit |
| O3 | one writer for the aggregate, a method per act | nothing | settled | PS one-owner-per-record, PR name-carries-its-role (Aggregator row) |
| O4 | `LlmCall.retry`, `failAsLlmError`, `ensureFinished` stay public, parts of the preset at `kernel/llm/llm-call.ts:95` | nothing | settled | PS minimal-inside-each-unit ("one plumbing function of a preset"), PS plumbing-is-functions-and-a-preset |
| O5 | the generic meter base kept (`kernel/llm/llm-usage-meter.ts:24-27`) | nothing | settled (round 1 fix in) | PS no-interface-before-a-second-implementation (Applicability) |
| O6 | the three limits in the Messager's wrap | nothing | settled (round 1 fix in) | PS wrap-or-compose-by-who-needs-it (Applicability: "a quota or a budget, even one counted over records of the kind the unit writes") |
| O7 | = A2 | | settled | |
| O8 | docs deferred, the owner's instruction in the message | the deferral, citing the `CLAUDE.md` line, or nothing | **two readings** (section 2.3) | al two-rules-pull-apart |
| O9 | `WebSite({ apiUrl })` | nothing | settled | PS parameters-readable-at-the-call ("An options object … is no break") |
| O10 | `register` declared apart, called from the tail's catch | either an inline tail recovery elsewhere, or nothing | **pull** (section 2.2) | PS step-used-once (Applicability) × EF log-recover-annotate-apart (example) |
| O11 | the module's own service, no use case | nothing | settled (the later word) | PS cross-module-flow ("A flow inside one module is that module's service") |
| O12 | — | — | right, no rule (L2; the fact goes to a `CLAUDE.md`; its code pattern is DD disposable-resource) | — |
| O13 | — | — | right, no rule (design system) | — |

## 2. The failures, and the change of text for each

### 2.1 A32 and R11: when a text is "reviewed"

**The rule.** `always.md:55-57`, claim-only-what-was-seen, Applicability:

> Text not yet reviewed: a reviewed text stays, and its false fact is corrected by a new
> statement in the next text the trunk … keeps of the change: its description where changes land
> by squash, else the next commit's message.

**The recorded outcome.**
- The 10 rejected findings asked to amend a commit's unrun fact. The reason recorded was "a
  pushed commit is never amended" (`history.md:117`).
- The lab's rail: "A commit the owner has seen is never amended or squashed"
  (`.claude/skills/lab/SKILL.md:47-48`).
- Such a commit is shown before its review (`merged.md` A29). The correction goes into the
  change's description.

**Why it reads two ways.** A reviewer finds the unrun fact during the commit's first review.
- Reading 1: the commit is "not yet reviewed" (its review is not done), so the Requirement binds
  it, and the finding asks to fix the message. That means an amend, the form the record rejected.
- Reading 2: the commit is under review, so it counts as "reviewed", and the finding goes to the
  description.

The bullet's label, "Text not yet reviewed", also announces the case the sentence then excludes.

**Change, al `claim-only-what-was-seen`, Applicability, the second bullet:**

> Text others already hold: a text that changes only by rewriting what others hold (a commit once
> pushed or shown for review) stays, and its false fact is corrected by a new statement in the
> next text the trunk (the branch every change lands on) keeps of the change: its description
> where changes land by squash, else the next commit's message.

The trigger becomes a kind of text, not a review's progress, and pasted into another project the
sentence still holds.

### 2.2 O10: the recovery at a flow's tail

**The rule.** `principles-structure.md:504-506`, step-used-once-stays-in-its-flow:

> A step that carries plumbing of its own region … may be declared apart, however few its
> callers, or stay in its flow. The recovery at a flow's tail is declared apart.

**The recorded outcome.** `6b953c2d1f` pulled `register` out of `recognise` on the owner's word;
the replay recorded it as "allowed". Today `register` is declared apart and its catch calls it in
a lambda (`identity-authenticator.service.ts:48,62`). The rule now requires that form for every
tail.

**The pull.** Every other tail recovery in accepted code is written at its catch:
- `apps/queues/chat/reply-to-message.handler.ts:20-25`;
- `apps/queues/chat/chat-initialized.handler.ts:20-24`;
- `user-llm-usage-meter.service.ts:73-78`;
- `chat-replier.service.ts:84`.

So is the set's own example in EF log-recover-annotate-apart (`effect.md:264-267`):
`Effect.catchTags({ OrderShippedError: (error) => Effect.logInfo('shipment skipped', Cause.fail(error)) })`.

"Declared apart" also reads two ways: the catch's handler as a named declaration, or the catch as
a step piped on the function.
- An implementer who reads PS declares every tail's handler apart.
- One who copies EF's example writes it at the catch.
- A reviewer flags whichever form his file does not ask for, and the example fails a rule of the
  set.

**Change, PS `step-used-once-stays-in-its-flow`, Applicability, the second bullet's last
sentence:** replace "The recovery at a flow's tail is declared apart." with:

> So may the recovery at a flow's tail: declared apart and called from its catch, or written at
> the catch.

This is the recorded "allowed". It leaves the EF example and every accepted tail as they are,
and it keeps callback-is-a-lambda: a declared recovery is still called inside a lambda.

### 2.3 O8: the owner's instruction against a line that is no rule

**The rule.** `always.md:5-6` and `:16-17`, two-rules-pull-apart:
- the Subject: the owner "explicitly instructs a change against a rule";
- the Applicability: "one written in the change's message with the rule it bends and its cost".

**The recorded case.** `d256b1ee58`: "the docs and rules this step changes … wait for their
rewrite … on the owner's word, against CLAUDE.md's 'update docs in the commit that changes what
they describe'". The line bent was a `CLAUDE.md` line. No rule of the seven files asks for docs
in the same change.

**Why it reads two ways.** The set keeps the two words apart. `always.md:37-39` calls "the
project's instructions" "the files an agent loads by itself: each `CLAUDE.md` and the rules".
- Reading 1: the owner clause covers rules only. A reviewer holding the `CLAUDE.md` line flags
  the deferral.
- Reading 2: it covers any written line. The deferral stands.

**Change, al `two-rules-pull-apart`:**
- **Subject:** "explicitly instructs a change against a rule" → "explicitly instructs a change
  against a line of the project's instructions (a rule or a `CLAUDE.md` line)".
- **Applicability:** "with the rule it bends and its cost" → "with the line it bends and its
  cost".

### 2.4 B1: the tie-break's last branch for new code

**The rule.** `always.md:7-11`: "… else, where only one rule's loss is concrete harm, that rule;
else the code as it stands."

**The recorded outcome.** The owner's `[D]` (`lab.md:219-221`): "leaves the code where neither
is". This is the same words, so the text matches the record where the change edits code.

**Why it reads two ways.** An implementer who adds code that two rules pull apart, neither loss
concrete, finds no "code as it stands". Three readings follow:
- either side is free;
- the neighbours' form;
- no new code.

The reviewer clause ("reports a pull only where the change took a side other than this order
gives") then has no side to compare with. This is the implementer's common case, since the owner
wants fitting code at once.

**Change, al `two-rules-pull-apart`, Requirement, its last branch:** "else the code as it stands"
→

> else the code as it stands, and in code the change adds, the side its nearest neighbour of the
> same kind already takes, or either side where no neighbour takes one

Alternative, if the owner prefers no new criterion: "… and in code the change adds, either side,
which its message names". Cost: two implementers may pick apart, though no reviewer flags either.
This branch extends the owner's own wording, so it should be confirmed in the owner round.

### 2.5 A13: a wrap's methods are service methods

**The rule.** `effect.md:92-96`, effect-function-form:

> It is `Effect.fn(...)` … when it is a service's method, … the step a wrap adds, … Every other
> is `Effect.fnUntraced`: a check (a business rule that refuses), …, a wrap's own implementation
> of an operation, a test's helper.

**Why it reads two ways.** A wrap's `ask` (`chat-messager.service.ts:158,163`) is both:
- "a service's method", so traced;
- "a wrap's own implementation of an operation", so untraced.

"Every other" says the untraced list holds only what the traced list does not, so the two
entries contradict each other literally.
- The explicit entry, the Purpose ("a wrap's own operation calls an inner method that opens its
  own span") and the code all read one way.
- A reviewer who reads the traced list first flags the code.

Round 1 proposed the fix (its section 3 item 2); it is not in the text.

A second, weaker overlap sits in the same sentence. The wrap's added step
(`ChatMessager.ensureBelowLimits`, traced at `:141`) is a check in PS wrap-or-compose's sense,
and "a check" is untraced. The parenthetical "(a business rule that refuses)" mostly settles it.

**Change, EF `effect-function-form`, Requirement, first bullet:**
- "when it is a service's method, a handler's operation" → "when it is a service's method other
  than a wrap's own implementation of an operation, a handler's operation";
- "a check (a business rule that refuses)" → "a check (a pure business rule that refuses)".

## 3. Seen beside the cases (not counted)

1. **One requirement in three rules.** "The module whose fact it is sends the event" appears in:
   - PS sync-call-or-event (`principles-structure.md:362-363`);
   - PS cross-module-flow-is-one-use-case (`:378-379`);
   - PS module-flow-in-its-own-service (`:330-332`).

   They agree, so A3 settles. But `pending-owner.md` item 8 already shows the cost: if the owner
   lets a use case send another module's event, three rules change, not one. Proposed: keep it in
   module-flow-in-its-own-service and sync-call-or-event, and have cross-module-flow name it by
   kind ("no send, which is the fact's module's").
2. **The project line A4 against O6's wording.** `claude-md-lines.md:3` gives the `Messager` "it
   accepts a command and orders its checks". PS wrap-or-compose sends a quota to a wrap, and A4
   is no rule, so O6 holds. Still, "orders its checks" invites the edit of `make`. Proposed for
   A4: "orders the checks its input and its target decide".
3. **A wrap's open twin.** PS unit-closes-over says "its open twin leaves them open"
   (`principles-structure.md:602`). The wrap's open twin provides the inner by its open
   construction, as EF wrap-provides-the-same-tag requires (`effect.md:292-293`). EF is the
   narrower and explicit form, so A12 holds. A literal reader of PS could still ask why the inner
   is provided. Proposed in PS's Applicability: "a wrap's open twin provides the unit it wraps by
   that unit's open construction".
4. **A failure "compared whole" against picked fields.** TE assertion-sees-what-it-claims: "a
   failure is compared whole" (`tests.md:181`). TE effect-test-comparators: a `Data.TaggedError`
   by `instanceOf`, "then the fields the assertion compares", a `Struct.pick` of them
   (`tests.md:303-305`). This reads as all fields or some. It is no recorded case. Proposed:
   "then every field it carries, as plain data".
5. **"Customer" and "user" for one concept.**
   - DD invariant-held-by-the-database: "a count across a customer's records" (`:25`).
   - PR flow-commits-whole: "a count across all of one user's records".

   One concept, two words, against the set's one-concept-one-form.
6. **A folder per service with its setting** (`services/facade/chat-messager/`,
   `facade/user-llm-usage-calculator/`). PS files-sit-with says only "a service and its setting
   sit together". The subfolder is a project fact for `application/CLAUDE.md`.

## Unverified

- No agent was run on this text. Every verdict is my reading of the seven files, as the task
  asked. Only a run of an implementer and a reviewer shows the goal is met.
- The 21 "right, no rule" verdicts assume the process and L2 rules go where `allocation.md` sends
  them. The owner has not settled where the process rules go.
- O10's pull assumes "recovery" means a tail's `catch*`, as EF log-recover-annotate-apart defines
  it ("Recovery is a `catch*`"). That "the" tail's recovery meant only a recovery that runs work
  is my reading of the original `composing.md:33`, not a recorded word.
- Code facts are single `git grep`, `sed` and `ls` reads at `1d75635821`.
