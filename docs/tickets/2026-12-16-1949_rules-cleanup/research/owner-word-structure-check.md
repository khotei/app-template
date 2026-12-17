# Check of owner-word-structure.md (principles-structure.md)

Lab `rules-cleanup`, step L1, 2026-12-17. Read-only in the tree. Checked the tracer's 9 rows, reran
its count commands, searched the owner's word again, and added one row it missed.

New source the tracer did not use: the ticket `lab.md` files that `e059c1c526` deleted are still in
history (`git ls-tree -r --name-only e059c1c526^ docs/tickets | grep lab.md`: alchemy-move,
rules-traits, test-organisation, one-flow and others). The tracer's claim that test-organisation and
rules-traits have no `lab.md` holds only for today's tree. I copied them to
`scratchpad/audit/tmp-ow-labs/` (`git show e059c1c526^:<path>`). The old SDD tickets
(`2026-10-17-1748_chat-core/plan.md` and others) sit at the same commit.

## Corrected table

| # | rule | replaced (today) | tier | origin | with / against | outcome |
|---|---|---|---|---|---|---|
| 1 | step-used-once (top-level declaration) | `effect/composing.md:27-33` | form | agent | – / 2 | keep the draft clause |
| 10 (new) | step-used-once (plumbing of its own region) | `effect/composing.md:29-31` "so do a transaction's writes, piped on its run" | form | agent | 1 / 1 | keep the draft clause |
| 2 | comment-says-why (length) | `design/comments.md:14-15` | form | unknown | not rerun | owner decides |
| 3 | comment-says-why (test-support role) | `design/comments.md:20-21` | form | **owner** | 13 / 62 | **restore the rule, change the code** |
| 4 | comment-says-why (form) | `design/comments.md:18-19` | form | unknown | 20+282 / 7+3 (sweep) | owner decides |
| 5 | minimal-inside-each-unit (test-only names) | `design/minimal.md:34-37` | form | unknown | – / 6 | keep the draft clause |
| 6 | one-source-per-fact (forced copy) | `design/minimal.md:59-60` | strict | unknown | 1 / 1 | owner decides |
| 7 | depend-toward-stability (where the edge is recorded) | `design/module-imports.md:30-33` | strict | unknown | 0 / 0 | **keep the draft clause** |
| 8 | parameters-readable-at-the-call | `effect/style.md:19-20` | split (form) | **agent** | – / 1 | **keep the draft clause** |
| 9 | variation-by-a-closed-key-is-a-total-table | `effect/style.md:72-76` | split (form) | unknown | 15 / 1 | add an Applicability |

## Row by row

1. **Origin corrected.** The line came first in `8172aa869c` (design-audit squash, 2026-11-22),
   not in `9b2b9f8f3c`. The command was `git log --all -S'A step used once stays in its flow'`.
   The two rejections of `isSecret` and `readTreeStage` were the agent's own review rounds
   (alchemy-move `lab.md:628,687` at `e059c1c526^`). They cite today's other clauses, not the
   owner. Today's rule already allows a tail's recovery to be declared apart
   (`composing.md:33`), so the owner's word in `6b953c2d1f` is already in that rule. One weak
   owner's word points the draft's way: chat-core `plan.md:1557-1559` (at `e059c1c526^`) puts
   "inlining single-use helpers" out of scope, "decided with the user". `today/naming-groups.md:19`
   ("a helper one flow uses stays unexported beside it", `341ef8c23a`) already allows the draft's
   side. Count: `readTreeStage` (`scripts/stage/stage.service.ts:64`, used at :72) and `isSecret`
   (`scripts/worktree/worktree-setup.ts:6`, used at :36). `answer` moves to row 10.
10. **Missed row.** The draft adds "a step that carries plumbing of its own region
    (interruptibility, a transaction) may be declared apart … or stay in its flow"
    (`principles-structure.md:531-532`). This is allocation F2, written for `answer`, an
    `Effect.interruptible` step used once (`chat-replier.service.ts:52,67`). Today's rule keeps it
    inline. The clause "so do a transaction's writes, piped on its run" came with `e059c1c526`, and
    the spend-limits `lab.md` has no `[D]` on it (grep "transaction's writes", "piped on its run",
    "interruptible": none). The code follows today's line in one place
    (`chat-aggregator.service.ts:86-99`, per `pending-owner.md:10`) and the draft in one (`answer`).
2. **Origin unchanged: unknown.** One owner's word speaks next to it: chat-core `plan.md:1534-1557`
   puts "TSDoc on every export" out of scope ("decided with the user"). That supports "may", which
   the draft keeps. It says nothing about a doc's length. The counts (75/101/52/216) are still the
   replay's; I did not rerun them.
3. **Origin corrected: unknown → owner.** test-organisation `lab.md` Intent (at `e059c1c526^`) has
   the owner's word of 2026-12-12 on the research report: "yes, spawn agents to fix it — every
   recommendation of its section 1 accepted". Its Map step L9 reads "TSDoc role on every
   test-support export", and its Shape cites "Report T13, T15". The rule line came with that
   lab's squash `1cecad3ec6`. The basis dropped the line for "worth C, code split 13:35"
   (`basis-design-structure.md:510`). That is a drop led by the code, which the owner's word of
   2026-12-17 rules out for a form rule the owner chose. Recount: 13 doc comments open with a role,
   62 do not, 0 exports have no doc. Command: `git ls-files '*.test-fixture.ts' '*.test-util.ts'
   '*.test-fake.ts' '*.test-layer.ts'` (33 files), then a `python3 -I` scan of the `/** */` above
   each `export`. The sweep's figure is 63. Some untagged doc comments name the role in their
   prose.
4. **Unchanged.** The spend-limits `lab.md` has no `[D]` on a comment's form. The code follows the
   line by majority, so the drop does not follow the code. It rests on the research score, which
   the owner's `[D]` of 2026-12-16 (`lab.md:299-305`) allows to cut.
5. **Outcome kept, evidence widened.** `b1021b196c` (2026-12-14): `LlmCall.retry`,
   `failAsLlmError` and `ensureFinished` stay public "on the owner's word"
   (`kernel/llm/llm-call.ts:54,66,72`; `kernel/llm/__tests__/llm-call.test.ts:59,127,138`). The
   library side, checked at its source: `repos/effect/migration/services.md:196-199` (effect
   4.2.1) says "Use `layer` for the primary layer and descriptive suffixes for variants (e.g.
   `layerTest`…)". The owner accepted E5 in `9b2b9f8f3c`. Counterweights: `stops.md` question 6
   ("Who reads this …? None: not written"), and the memory `decisions-are-situational.md` (the
   owner, 2026-12-16), which says one override is no rule by default. The draft limits the
   exception to plumbing functions and doubles, which covers only those cases.
6. **Evidence added: an owner's word against the draft's clause.** alchemy-move `lab.md:2186-2192`
   (at `e059c1c526^`) and `649c65e0d5` L8.228 (OWNER) both record it. The `/api` route was written
   three times. A was one value in `packages/` that every reader imports; B was to keep the copies
   with a drift test. The owner said OK to A (2026-12-04), so today it is
   `packages/ui/ui-api-route.ts:1,10`, "against its 'a package knows no app', on the owner's word".
   The draft says the reader "keeps its own copy, and a test compares it … neither moves to a
   shared part both import" (`principles-structure.md:142-144`). That is the option the owner
   turned down in the one case on record. That case was asked, as today's line requires. The tier
   is strict, so the owner decides. This is C3 (`allocation.md:776`).
7. **Outcome corrected: owner decides → keep the draft clause.** The draft's place for the record
   does not follow the code. It follows two later owner's words. `[D]` 2026-12-16
   (`rules-cleanup/lab.md:306-313`): what an agent must know loads by itself, a fact of the
   project in a `CLAUDE.md`, and `docs/knowledge/` binds no agent. `[D]` 2026-12-17 (`:349-355`):
   `decisions.md` is removed. Today's place (`docs/knowledge/decisions.md`) cannot hold any more.
   No edge goes against the order (`matrix-design-structure.md:74`; not rerun).
8. **Origin corrected: unknown → agent. Outcome: keep the draft clause.** chat-core `plan.md`
   (at `e059c1c526^`) S18.2: "*review:* … The rule gained its exceptions instead of the code
   changing", the exceptions being leading ids and combinators. The branded wording grew out of
   that round. `80afa5ff77` (OWNER) is about a site's options object, not this clause. The site is
   `run-move.ts:44-45`, `(run: RunFields, replyId: MessageId, usage: RunUsage)`. The strict clause
   (no two parameters that can swap unseen) holds either way.
9. **Origin evidence corrected.** "Built from the list that defines them" came with `974753401e`
   (pattern-audit squash, 2026-12-10), not `9b2b9f8f3c`
   (`git log --all -S'built from the list that defines them'`). Its body quotes no owner's word on
   this line. `satisfies Record<…>` for a table goes back to chat-core `plan.md:1520-1525` S18
   habit 2. Counts rerun: 15 and 1 (`message.entity.ts:33`).

## Checked, no row

- module-publishes-a-small-surface, F12 and S31: today's `module-entries.md:33-37` already exports
  "its assistant and the types their methods take".
- files-sit-with-what-changes-with-them, "the most specific model its name starts with": restated
  from today's `modules.md:38`.
- one-source-per-fact, "a narrower list a lower layer keeps … is no copy" (F10, `setColumns` at
  `chat.entity.ts:25`, `run.entity.ts:21`, `llm-price.entity.ts:19`): the draft spells out a case,
  and it does not run against a replaced line with an owner's word behind it. It is borderline.
- The tracer's other "not rows" were rechecked and stand.

## Unverified

- Whether T13/T15 sat in section 1 of the test-organisation report. The report is a claude.ai
  artifact and I did not read it.
- Whether `tsc` refuses swapping `RunFields` and `RunUsage`. I ran no probe.
- The doc-length counts of row 2.
- Whether the owner reviewed chat-core's plan scope lines. They say "decided with the user".
