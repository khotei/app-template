# Whose word stood behind the lines principles-structure.md bent to the code

Lab `rules-cleanup`, step L1 (learn), 2026-12-17. Read-only in the tree. Inputs:
`research/consolidated/principles-structure.md` (32 rules, read whole), `pending-owner.md` rows 8-10,
`fix-r4.md`, `allocation.md` §1.1, §4, §5, `basis-design-structure.md` §2 and §5, `check-set-r1..r3.md`
(principles-structure sections), `tiers.md`, today's `.claude/rules/**` files those rules came from,
`history.md` §3, `matrix-design-structure.md`, `code-sweep.json`, `lab.md` `[D]` lines, the memory folder.

## Table

| # | rule | clause the draft departs with | replaced (today) | tier | origin of the replaced line | code with / against | outcome |
|---|---|---|---|---|---|---|---|
| 1 | step-used-once-stays-in-its-flow | "an unexported declaration in the same file, in the scope that holds the flow or at the file's top level (a function, or a constant that holds the step as a value)" | `effect/composing.md:27` "used once, it stays in its flow: statements in a generator, or a named function expression" | form | agent; the owner overrode it once (`6b953c2d1f`) | – / 3 (`readTreeStage`, `isSecret`, `answer`) | keep the draft clause |
| 2 | comment-says-why | "may carry a doc … Its first sentence stands alone; its length and its number of sentences are not judged" | `design/comments.md:14-15` "none by default. The sentence of 6 stays as a TSDoc … only when a caller cannot get it …; an optional second paragraph says why" | form | unknown | 216 one-line exports / 75 exports + 101 members + 52 unexported with multi-line docs | owner decides |
| 3 | comment-says-why | (dropped) | `design/comments.md:20-21` "a test-support export's TSDoc names its role (a Mock, a Fake, a fixture, a util) and what it stands in for" | form | unknown | 13 / 63 | owner decides |
| 4 | comment-says-why | (dropped) | `design/comments.md:18-19` "Its form: a TSDoc `/** … */` on a declaration, a `/* … */` block for one of several lines in a body, `//` for one line" | form | unknown | 20 body blocks + about 282 declaration docs / about 7 body `//` runs + 3 declaration `//` runs | owner decides |
| 5 | minimal-inside-each-unit | "A name an interface offers for callers to list (one plumbing function of a preset) is published on purpose, not dead code; so is a double a test takes, declared beside the unit it stands in for" | `design/minimal.md:36` tests-are-no-caller "it is no interface; delete it with its mapper, fake branch and test" | split (form part) | unknown; two later owner's words go the draft's way | – / 6 (3 preset parts, 3 `layerTest*` statics) | keep the draft clause |
| 6 | one-source-per-fact | "the reader keeps its own copy, and a test compares it with the source where no type check or decode between them does" | `design/minimal.md:59-60` "When an import guard keeps a reader from the one source, list the copies and the guard in a `Decision:` and ask." | strict | unknown; a recorded decision accepts the copy | 1 copy, compared by a test | owner decides |
| 7 | depend-toward-stability (and dependencies-point-one-way) | "An import against this order stays only where the project's instructions for the importing folder name it and why." | `design/module-imports.md:32` "kept only with a decision in `docs/knowledge/decisions.md` that names why" | strict | unknown; a later owner's word removes `decisions.md` | 0 edges against / 4 toward | owner decides (recommend the draft) |
| 8 | parameters-readable-at-the-call | "more positional parameters where their types are distinct, so no two can swap unseen" | `effect/style.md:19-20` "more stay positional only where branded types tell them apart" | split (form part) | unknown | – / 1 (`RunMove.complete`) | owner decides |
| 9 | variation-by-a-closed-key-is-a-total-table | "or an object literal indexed at once by a value of the union (`{ draft: a, sent: b }[invoice.status]`)"; "built from the list that defines them" gone | `effect/style.md:72,74-76` "it indexes a table `as const satisfies Record<Key, …>` … built from the list that defines them" | split (form part) | unknown | 15 / 1 | add an Applicability |

## Not rows (checked, the draft does not bend toward the code)

- **module-publishes-a-small-surface, "a check or move group".** `allocation`'s Left out says the draft
  narrowed "never takes a group of rules" to keep `ChatState`. Today's `module-entries.md:16-17` already
  exports "from a model folder's `.model`, `-state` and `.util` files alone; never `export *`, a policy or
  a move group"; `ChatState` comes from `chat-state` (`application/core/chat/domain/index.ts:4`). Restated, no row.
- **cross-module-flow-is-one-use-case, "no send"** (`pending-owner.md` row 8). The draft is stricter than
  today's `use-cases.md` and `composition.md:37-38` ("what an entry adds to one service's call (the event
  a module's fact raises after it) → a use case"), and no use case exists in the code. Not toward the
  code. It remains an owner's call, as row 8 says.
- **one-owner-per-record, a stored row that no model declares** (`fix-r4.md` edit 4). Today's
  `design/naming.md:40` gives `.table` as "a table with any it alone owns", and `credentials` is declared in
  `kernel/data/user/user.table.ts:22`. So `UserRepository` (`application/generic/user/data/user.repository.ts:17-18`)
  already reads as the access of the user's table file. Restated.
- **unit-closes-over / setting-read, a per-stage setting provided at the root** (RC F5). Today's
  `effect/services.md:23-24` already says "a setting the owner sets per stage, which the app provides by
  its `layerFromConfig`". Restated.
- **flow-reads-in-run-order, a value yielded in a call's argument** (RC F9). Today's
  `effect/composing.md:46-47` binds only a call's subject ("never takes another call's result as its
  subject"), and the draft keeps that. Restated.
- **wrap-or-compose, a one-operation wrap may forward the others.** Today's `composition.md:23-24`
  forwards by spread for any wrap ("the spread forwarding what it leaves as is"), so the draft is stricter.
- **composed-function-states-its-type, "a function whose type another API checks where it is registered".**
  This generalises today's `effect/functions.md:64-65` ("a queue message's handler, whose `never` error the
  queue list's `handle` checks"). It is a small widening, but I found no code it keeps that today's rule
  flags. Not counted; see Unverified.

## Rows in full

### 1. step-used-once-stays-in-its-flow

- **Draft** (`principles-structure.md:523-527`): "a step used once stays with the flow that orders it:
  statements in its body, a named function expression in its pipeline …, or an unexported declaration in
  the same file, in the scope that holds the flow or at the file's top level (a function, or a constant
  that holds the step as a value)". Marked "P3, widened: written the code's way" (`pending-owner.md:10`).
- **Today:** `effect/composing.md:25-33` "used once, it stays in its flow: statements in a generator, or a
  named function expression in the `pipe` …". Today's other block allows the draft's side:
  `design/naming-groups.md:19` "a helper one flow uses stays unexported beside it". Today's two rules pull
  apart (RD R10, `replay-disputes.md:172-185`).
- **Origin:** the `composing.md` line came with the rules-traits squash `9b2b9f8f3c` (2026-12-04), and
  `git log --all -S'used once, it stays in its flow' -- .claude/rules` finds no other commit. No owner's word
  asks for it. The two "recorded rejections" (`isSecret`, `readTreeStage`) were agents' review rounds,
  for example `510e2d4fc2` "(REVIEW) … Rejected: … `readTreeStage` inlined, as its `NotFound` recovery is
  piped on the step it serves". The owner's one recorded word goes against the line: `6b953c2d1f`
  (2026-11-23), "Decision: this takes a step used once out of its flow, against effect-style.md ›
  Composition ('A step used once stays in its flow'), on the owner's word; the gain is the failure handled
  once in the tail". That case (a tail's recovery) is the draft's own bullet at `:533-534`.
- **Code:** `git grep -n "readTreeStage\|const isSecret" -- scripts` →
  `scripts/stage/stage.service.ts:64` (used at :72) and `scripts/worktree/worktree-setup.ts:6` (used at :36).
  `chat-replier.service.ts:52-67` (`answer`, declared apart) is per `pending-owner.md:10`. I did not count
  the inline side.
- **Outcome:** keep the draft clause. The tier is form, the line is an agent's, and the owner's only word
  went the other way.

### 2. comment-says-why: the doc's length and its default

- **Draft** (`:466-471`): "A declaration, exported or not, and a member of a shape or a class may carry a
  doc in the domain's words that says what its name and types do not … Its first sentence stands alone;
  its length and its number of sentences are not judged." Marked "P5, widened: written the code's way"
  (`pending-owner.md:9`).
- **Today:** `design/comments.md:14-15` "none by default. The sentence of 6 stays as a TSDoc `/** … */`
  only when a caller cannot get it from the name, the types or a rule; an optional second paragraph says why."
- **Origin:** unknown. `git log --all -S'None by default: a stale comment'` gives first
  `8172aa869c` (design-audit squash, 2026-11-22); its ticket folder is not in `docs/tickets/`, and no `[D]`,
  memory file or decision speaks of doc length (`grep` over `decisions.md`, the `lab.md` files and memory).
  The earlier "No by default" (`8172aa869c` diff line 1065) was about added behaviour, not comments.
- **Code** (the replay's counts, quoted by `pending-owner.md:9` and `check-set-r1.md:196-202`; not re-run):
  multi-line docs on 75 exports, 101 members and 52 unexported declarations; 216 exports with a one-line doc.
  Whether those multi-line docs are "sentence + why paragraph" (which today allows) is not counted.
- **Outcome:** owner decides. A: today's shape (one sentence, an optional why paragraph); its cost is
  that the multi-line docs saying more than one "what" become Later lines. B: the draft (length not judged).

### 3. comment-says-why: a test-support export's doc names its role

- **Draft:** no such clause; `basis-design-structure.md:510` says it was "dropped (worth C, code split …
  13:35)".
- **Today:** `design/comments.md:20-21` "a test-support export's TSDoc names its role (a Mock, a Fake, a
  fixture, a util) and what it stands in for".
- **Origin:** unknown. `git log --all -S'names its role (a Mock, a Fake'` → `1cecad3ec6` (test-organisation
  squash #121, 2026-12-13). Its body names the rules, not an owner's word, and there is no ticket folder.
- **Code:** sweep `verified[103]`, `real: true`, countA 13 tagged ("A fixture: …"), countB 63 untagged,
  by "python3 -I scan of /** */ before each export in … '*.test-fixture.ts' '*.test-util.ts'
  '*.test-fake.ts' '*.test-layer.ts'". Its reason: "Some untagged docs still name the role in prose".
- **Outcome:** owner decides. Restore it, and the untagged docs that name no role become Later lines.
  Or keep it dropped.

### 4. comment-says-why: the comment's form

- **Draft:** no clause on `/** */`, `/* */` or `//`.
- **Today:** `design/comments.md:18-19` "Its form: a TSDoc `/** … */` on a declaration, a `/* … */` block
  for one of several lines in a body, `//` for one line, a pragma and a `WORKAROUND(`."
- **Origin:** unknown. `git log --all -S'block for one of several lines in a body' -- .claude/rules` →
  `e059c1c526` (spend-limits squash), whose summary reads "Multi-line comments are `/** */` on a
  declaration, `/* */` in a body"; no `[D]` in the spend-limits `lab.md` (grep "comment form",
  "/\*\*").
- **Code:** sweep `verified[83]`, `real: true`: "In bodies, 20 use a /* */ block and about 7 use runs of
  `//` lines …; at declaration level, 3 `//` runs … stand against about 282 `/**` docs". The majority
  follows today's line, so the drop does not even follow the code's majority. It legitimises about 10
  sites.
- **Outcome:** owner decides. The basis's grounds ("worth C, code split 20:7") do not hold, since the code
  sides with the line. If restored, the 10 `//` runs become one Later line.

### 5. minimal-inside-each-unit: dead code that only tests reach

- **Draft** (`:118-122`): "A name an interface offers for callers to list (one plumbing function of a
  preset) is published on purpose, not dead code; so is a double a test takes, declared beside the unit it
  stands in for as a variant of its construction."
- **Today:** `design/minimal.md:34-37` tests-are-no-caller "what only tests use … is no interface; delete
  it with its mapper, fake branch and test."
- **Origin of today's line:** unknown (it is in the llm-providers squash `5bfec347df`, 2026-10-30, already
  before rules-traits). Two later owner's words go the draft's way:
  - `b1021b196c` (2026-12-14): "Decision: LlmCall.retry, failAsLlmError and ensureFinished stay public on
    the owner's word, though only LlmCall.ask and llm-call.test.ts call them today, against `minimal.md ›
    tests-are-no-caller`."
  - `history.md:221-229` (rules-traits L1, owner's "ok" 2026-12-04): "E5 | `layerTest` statics |
    `naming.md:77` | accepted", recorded in `9b2b9f8f3c`'s body: "a service's double is its `layerTest`
    static (E5)".
- **Code:** `git grep -n "static readonly \(retry\|failAsLlmError\|ensureFinished\)" -- kernel` → 3
  (`kernel/llm/llm-call.ts:54,66,72`); `git grep -n "static readonly layerTest" -- '*.ts' ':!repos'` → 3
  (`apps/queues/queues.ts:43`, `packages/db/db-transaction.ts:22,28`).
- **Outcome:** keep the draft clause. Later owner's words reversed today's line for exactly these two cases.

### 6. one-source-per-fact: the copy an import guard forces

- **Draft** (`:142-144`): "Where the dependency order keeps a reader from the source, the reader keeps its
  own copy, and a test compares it with the source where no type check or decode between them does;
  neither moves to a shared part both import."
- **Today:** `design/minimal.md:59-60` "When an import guard keeps a reader from the one source, list the
  copies and the guard in a `Decision:` and ask."
- **Origin:** unknown (`git log --all -S'list the copies'` → `341ef8c23a`, the alchemy-move squash).
  `basis-design-structure.md:681-684`: "Held, as a proposal: the code's form, a test that compares the copy
  with its source … The owner confirms or keeps 'ask'", which is still pending as confirmation C3
  (`allocation.md:776`). A recorded decision accepts the copy: `docs/knowledge/decisions.md:378-379`
  (A module's layers, Cost): "a value both the domain and a table hold is declared twice, held in step at the
  service that codes the row".
- **Code:** one copy, `activeRunStatuses` (`application/core/chat/domain/run/run.model.ts:111`), compared
  at `application/core/chat/__tests__/services/run/run-store.service.test.ts:78`
  (`git grep -n activeRunStatuses -- '*.ts' ':!repos'`).
- **Outcome:** owner decides. The tier is strict and the line's origin is unknown. The choice is between a
  question to the owner per copy (today) and a test per copy (draft); the one existing copy already has both
  a test and a recorded decision, so no code changes either way. This is C3.

### 7. depend-toward-stability: where a kept edge is recorded

- **Draft** (`:294-295`; also `dependencies-point-one-way` `:219-220`): "An import against this order
  stays only where the project's instructions for the importing folder name it and why." Marked P7,
  "written as the code has it" (`allocation.md:765`).
- **Today:** `design/module-imports.md:30-33` "a critical review finding, an unstable dependency, kept only
  with a decision in `docs/knowledge/decisions.md` that names why."
- **Origin:** unknown (`git log --all -S'kept only with a decision in' -- .claude/rules` → only the
  spend-limits squash `e059c1c526`). `decisions.md:89-90` calls the direction "a review alert". A later
  owner's word moves the record out of `docs/knowledge/`: `lab.md` `[D]` 2026-12-16 "все, что должно быть
  для и-агента, оно должно быть в файлах для и-агента … То, что у нас в knowledge и в доках, это чисто для
  человека записи", and `[D]` 2026-12-17 "Just remove memories&decisions" (`decisions.md` is removed).
- **Code:** no edge against stability: `matrix-design-structure.md:74`, "4/4 edges toward stability
  (chat→usage 18, chat→user 14, usage→user 9, identity→user 5)". `scripts/CLAUDE.md:14-20` names the
  scripts' lazy `import()`.
- **Outcome:** owner decides, as the brief asks for a strict line that a later owner's word reversed. A:
  the draft (instructions of the importing folder). B: a `Decision:` paragraph (CX Q2). The record in
  `decisions.md` is no longer possible, since the owner removes the file. Recommendation: A.

### 8. parameters-readable-at-the-call: a third positional parameter

- **Draft** (`:559-560`): "more positional parameters where their types are distinct, so no two can swap
  unseen (`placeOrder(customerId, cartId, input)`)".
- **Today:** `effect/style.md:19-20` "more stay positional only where branded types tell them apart
  (`placeOrder(userId, cartId, input)`)".
- **Why the draft changed it:** `scratchpad/audit/check-code-seen-r1.md:105`, R24: "`RunMove.complete(run:
  RunFields, replyId: MessageId, usage: RunUsage)` (`run-move.ts:44-45`): only `MessageId` is branded".
- **Origin:** unknown (`git log --all -S'branded types tell them apart'` → `d142143f40`, the chat-core squash
  of 2026-10-20, the earliest; no ticket folder). The owner's `(OWNER)` commit `80afa5ff77` on
  options objects (`WebSite({ apiUrl })`) speaks of one site's options, not of this clause.
- **Code:** 1 known site (`application/core/chat/domain/run/run-move.ts:44`). I did not count every function
  with 3 or more positional parameters.
- **Outcome:** owner decides. The strict part (no swap of one type) holds either way; what is left is form.

### 9. variation-by-a-closed-key-is-a-total-table: which total form

- **Draft** (`:597-600`): "a literal checked against a record of the union (`as const satisfies
  Record<Stage, Row>`), or an object literal indexed at once by a value of the union (`{ draft: a, sent: b
  }[invoice.status]`)". The clause "built from the list that defines them" is gone.
- **Today:** `effect/style.md:72-76` "it indexes a table `as const satisfies Record<Key, …>` … A read by a
  name the code defines (a queue's, a mode) is total: keyed by the names' literal union, built from the list
  that defines them".
- **Why:** `check-code-unseen-r1.md:233-239` F-15 (`message.entity.ts:33` indexed literal;
  `health-panel.ts:20-28`), `check-code-seen-r1.md:107` R25 (`run-move.ts:13-18`,
  `database.resource.ts:16-19,28-31` are literals, "built from the list" also reads as "constructed from it").
- **Origin:** unknown (`9b2b9f8f3c` rules-traits squash; not among the Effect team's E1-E6 the owner took).
- **Code:** `git grep -n "satisfies Record<" -- '*.ts' ':!repos' | wc -l` → 15;
  `git grep -nE "\}\[[a-zA-Z_.]+\]" -- '*.ts' ':!repos'` → 1 (`application/core/chat/data/message.entity.ts:33`).
- **Outcome:** add an Applicability. Both forms are checked total, and each fits a different place:
  "A table read at one place, whose rows are values that place picks, may be an object literal indexed at
  once by the union; a table read in two places or more, or one whose rows are functions, is a named
  constant `as const satisfies Record<Key, Row>`." The "built from the list" clause stays out: a
  `Record<Union, …>` over the union the list declares already makes a missing key fail.

## Unverified

- The doc counts of rows 2 (75/101/52/216) are the replay's and check-set-r1's, not re-run.
- That `{ … }[key]` with a union key fails `tsc` on a missing key is not probed here.
- The authors of the lines that arrived only in squash merges (`8172aa869c`, `1cecad3ec6`, `e059c1c526`,
  `9b2b9f8f3c`, `d142143f40`, `5bfec347df`, `341ef8c23a`) are unknown: the branch rounds are not in
  `git log --all`, and the design-audit, test-organisation, chat-core and rules-traits tickets have no
  `lab.md` in `docs/tickets/`.
- The composed-function registration exemption was not checked against code.
