# The review of L8’s Shape, fourth revision

The whole result of the workflow `review-l8-shape-v4`, run on 2026-12-25 over `packages-shape-v4.md` and `packages-shape-v4.diff` at `05ecab41fc`, its range what the fourth revision changes against the settled third and what the move over today’s tree could have broken: three `reviewer` agents (Rules on `opus medium`, Design and the second reader on `opus high`), 659,116 tokens, 99 tool calls, about 13 minutes. Home and temp paths are replaced by placeholders. What the main session decided on each finding is in `lab.md`, L8’s Notes.

## Summary

9 findings from 2 of 2 reviewers; 0 of kind data-loss; second reader: 7 confirmed, 2 refuted, 0 unsettled

## The findings the second reader confirmed

- R1 [rules] rule difference-ends-in-rule-or-code (over composed-function-states-its-type) (strict) docs/tickets/2026-12-22-1158_chat-domain-unions/research/l8/packages-shape-v4.md:54 — makeUpdate stays inferred against composed-function-states-its-type, and the Shape gives the difference no end: line 298 tags it `decided` by a run, line 308 says no question is left for the owner, and the For Later item names neither the rule nor the difference. The rule's Purpose is at stake: a failure let through makeRowWith is reported only in three repositories of application/, never in packages/. — shown — second reader: confirmed: The departure is recorded only as a Decision, which is none of the rule's three ends, and the Later item (:365) names the place but not the rule. The proposed fix (a) works in part: it reports a leaked failure at line 168, amid 33 other errors, but leaves the answer and the requirements unstated, and a set answered as the row is still refused only at callers (6 errors). The better end in code is D2's stated spelling, which meets the rule in full. If `makeUpdate` stays inferred, put it to the owner, or have the Later item name `composed-function-states-its-type` and `SchemaRowCodec.makeUpdate`. — fix: Move it to Decisions as a question for the owner, with two ends: (a) add Effect.satisfiesErrorType<never>() as the last argument of makeUpdate's Effect.fnUntraced, which reports a leaked failure at the function and leaves the answer inferred; (b) an Applicability detail on composed-function-states-its-type for a function whose stated type, over a generic's own members, lets a wrong body compile. Until settled, a Later item naming the rule and SchemaRowCodec.makeUpdate.
- R2 [rules] rule round-id-opens-the-subject; .claude/skills/lab/SKILL.md, Rounds: "Each commit has an id of its own" (form) docs/tickets/2026-12-22-1158_chat-domain-unions/research/l8/packages-shape-v4.md:332 — The planned commits are numbered L8.1 to L8.6, but HEAD already holds L8.1 (`05ecab41fc`, "L8.1 Keep packages' fourth revision"), so two commits would carry one round id. — shown — second reader: confirmed: L8.1 is taken, so the table's L8.1 to L8.6 cannot be used as written. The fix holds in its 'next free id at build time' form. The fixed range L8.2 to L8.7 is unlikely to survive: in L4, L6 and L11 the commit that decides the draft's review, and the one that writes the next Shape, came before the build. The table should leave the numbers out or mark them as set at the build. — fix: Number the six from the next free id at build time (L8.2 to L8.7 if nothing lands before).
- R3 [rules] rule claim-only-what-was-seen (strict) docs/tickets/2026-12-22-1158_chat-domain-unions/research/l8/packages-shape-v4.md:364 — The Shape says that when SchemaRowCodec.encodeInsert answers its record unencoded, "one case holds it". No file of v4-runs/ shows this, and it is false: four unit cases turn red. — shown — second reader: confirmed: The compile half of line 364 is true; 'one case holds it' is false, as four unit cases turn red. The proposed wording holds. — fix: Write: "the type check does not refuse it; four unit cases do".
- R4 [rules] rule claim-only-what-was-seen (strict) docs/tickets/2026-12-22-1158_chat-domain-unions/research/l8/packages-shape-v4.md:228 — "A dropped Effect.orDie and a body that answers its input are both refused on the function's own line, in each of the six": the run file shows the dropped orDie for SchemaCodec.encode alone among the six, and decodeOne and decodeMany have no orDie of their own to drop. — shown — second reader: confirmed: The wrong answer is refused in all six (the run file shows it), and the dropped `orDie` in the four that have one. Line 228 overstates both what was run and what is possible, though no behaviour is wrong. The proposed wording holds, and the three missing runs came out as the reviewer says. — fix: Say the wrong answer is refused in all six and the dropped orDie in the four that have one (encode, decode, decodeUnknownOne, decodeUnknownMany), and add the three runs to v4-runs/.
- D1 [design] design docs/tickets/2026-12-22-1158_chat-domain-unions/research/l8/packages-shape-v4.diff:1342 — `SchemaCodec.encode`, `decode` and `ReadableModel` (diff lines 1342, 1355, 1398) write by hand, three times, the intersection the library exports as `Schema.ConstraintCodec<T, E, RD, RE>` (repos/effect/packages/effect/src/Schema.ts:855), which the project already uses at application/core/chat/__tests__/testing/chat.test-util.ts:47. — shown — second reader: confirmed: The library's own type replaces the three hand-written intersections with the same hold on the bodies, and no caller changes. The fix holds as written, for `encode`, `decode` and `ReadableModel`. — fix: `encode`: `codec: Schema.ConstraintCodec<A, I, unknown, R>`; `decode`: `codec: Schema.ConstraintCodec<A, I, R, unknown>`; `type ReadableModel<A, I, R> = Model.Any & Schema.ConstraintCodec<A, I, R, unknown>`.
- D2 [design] design composed-function-states-its-type (Worth exploring) docs/tickets/2026-12-22-1158_chat-domain-unions/research/l8/packages-shape-v4.md:54 — Decision 8, the redraw table (line 14) and the second Assumed line (line 298) give two options for `makeUpdate`, inferred or a stated type that lets a set pass as the row, and say the parameter spelling does not take `Run.cases[run.status]`. That holds only for inferred parameters: with defaults of the model's own members under `NoInfer`, the answer is stated, the body is held and no caller changes. — shown — second reader: confirmed: A third option exists that states the answer, holds the body and changes no caller, so Decision 8, line 14 and the `Assumed:` line at :298 rest on an incomplete choice, and the tag should be `open`. One detail the fix must carry: the inner call has to drop its type argument (`makeRowWith(model.update)`); with today's `makeRowWith<M['update']>` the right body itself fails with 2 errors (TS2375, TS377004). It also ends R1 in code. The cost is as the finding says, against a function the Shape's Later (:365) already proposes to replace. — fix: Reword Decision 8 and the Assumed line to three options and tag it `open`: keep it inferred for its cost (three type parameters no caller names, the type `Written`, about 15 lines), or take the stated spelling.
- D4 [design] doc docs/knowledge/roadmap.md:812 — The open item "`selectMany` rows encoded by hand; `encodeRow` covers one row" names chat-context-cutter.test.ts and reply-to-message.use-case.test.ts, neither of which encodes a row any more; row 17 corrects what the docs say of `encodeRow` and misses this line. — shown — second reader: confirmed: The item is stale, left so by earlier steps and not by L8, and no list holds it. The fix holds either way. Dropping it in row 17 is simplest, as its hunk sits far from L7's four, but then line 30's 'no file in common' and the docs count (docs 1) must be corrected. Leaving it to L7 needs a line in Later, since L7's fourth revision does not touch it. — fix: Drop the item, in L7, which already edits roadmap.md, or in row 17 with the Shape's "no file in common" line (line 30) corrected.

## Refuted or corrected

- R5: No unsupported claim is left: the diff applies, and even the final cut is green over L7's v3, so line 375 can now say so. What remains true is a small doc fix: the Shape cites `runs/` and `commits/`, while the kept folders are `v4-runs/` and `v4-commits/`, and line 30 could name commit `1b3e00b3bf`, as the L7 file is not in this tree. L7's branch has since gained a fourth revision, which I did not apply.
- D3: The leftover empty call is real, but the lab's Later list already holds it as open, so adding it to the Shape's list would be a second copy. Pick (a) stands on the Later lines. Citing `one-home-per-requirement` beside them adds nothing and can be dropped from line 300, which changes no choice.

## The refuted findings as raised

- R5 [rules] rule claim-only-what-was-seen (strict) docs/tickets/2026-12-22-1158_chat-domain-unions/research/l8/packages-shape-v4.md:30 — The Shape states that `git apply --check` of research/l7/scripts-shape-v3.diff passes over this diff, and (line 375) that an earlier cut was green over L7's code; no run file records either, and the v3 diff is not in this tree. It also cites `runs/` and `commits/`, while the kept folders are `v4-runs/` and `v4-commits/`. — shown — second reader: refuted: No unsupported claim is left: the diff applies, and even the final cut is green over L7's v3, so line 375 can now say so. What remains true is a small doc fix: the Shape cites `runs/` and `commits/`, while the kept folders are `v4-runs/` and `v4-commits/`, and line 30 could name commit `1b3e00b3bf`, as the L7 file is not in this tree. L7's branch has since gained a fourth revision, which I did not apply. — fix: Name the branch or commit that holds L7's v3 diff and keep the command's result in v4-runs/, or move both sentences under Unverified. Rename the two folders in the text.
- D3 [design] design minimal-inside-each-unit (Speculative) docs/tickets/2026-12-22-1158_chat-domain-unions/research/l8/packages-shape-v4.md:300 — `encodeRow(model)(value)()` keeps an empty last call that no caller uses as a read: all four callers run it at once, so the drawn doc's "a read of one row" names a use the tree no longer has. The rule the Assumed line cites, `one-home-per-requirement`, does not settle the question; L6's Later line does. — claimed — second reader: refuted: The leftover empty call is real, but the lab's Later list already holds it as open, so adding it to the Shape's list would be a second copy. Pick (a) stands on the Later lines. Citing `one-home-per-requirement` beside them adds nothing and can be dropped from line 300, which changes no choice. — fix: Keep pick (a), cite L6's Later line alone, and add the leftover `() =>` to the Shape's For Later.

## How each verdict was reached

- **R1: confirmed.** In a copy of HEAD with packages-shape-v4.diff applied, `effect-tsgo -b` gives 0 errors. With `Effect.orDie` dropped from `makeRowWith` it gives 6 errors, all in application/: chat.repository.ts:118 (2), run.repository.ts:99 (2), llm-price.repository.ts:88 (2). With `Effect.satisfiesErrorType<never>()` as the last argument of `makeUpdate`'s `fnUntraced`: 0 errors and 299 passed (packages/schema and application). With that and the `orDie` dropped: 34 errors, one of them TS2769 at packages/schema/schema-row-codec.ts:168.
  
  Lines read: Shape :54 (Decision 8, 'departs from composed-function-states-its-type'), :298 (`decided`), :308 ('No `[Q:ai]`'), :365 (the Later item says an `encodeUpdate` 'could be held to its type', and names no rule). `difference-ends-in-rule-or-code`: until its end is made, the difference is an open item 'naming each rule and each place'. In the same file `encodeInsert`, `decodeUnknownOne` and `decodeUnknownMany` state their answers at HEAD, so agreeing neighbours stand against `makeUpdate`.
- **R2: confirmed.** `git log -1 05ecab41fc` gives `:memo: docs(chat-domain-unions): L8.1 Keep packages' fourth revision`, on this branch; it is the only L8.x subject of this lab on any branch. Shape :332 plans `L8.1 Leave no temporary settings file behind`. .claude/skills/lab/SKILL.md, Rounds: 'Each commit has an id of its own', and a new round's id 'follows the highest it finds'.
- **R3: confirmed.** In the copy with the diff applied, `encodeInsert`'s body was made `Effect.succeed(record) as never`, and also `Effect.succeed(record)` with no cast: `effect-tsgo -b` 0 errors both times. For the first, `bun --bun vitest run --project unit packages/schema application` gives `Tests 4 failed | 295 passed (299)`. Red: `SchemaRowCodec.encodeInsert` > 'encodes a record of either variant as it is…', 'leaves a relation the record holds out of its row', 'dies on a value its variant refuses'; and `SchemaField.Never` > 'writes null on insert and decodes null back to none'. v4-runs/types-hold-the-bodies.txt records only the 0 compile errors; wrong-bodies.txt has no `encodeInsert` entry.
- **R4: confirmed.** v4-runs/types-hold-the-bodies.txt, the only run file with a dropped `orDie`, has it for `SchemaCodec.encode` and `generateMinted` alone. In the drawn code `decodeOne` and `decodeMany` are `SchemaCodec.decode(Schema.Option(model))` and `SchemaCodec.decode(Schema.Array(model))`, with no `orDie` of their own. My runs with the `orDie` dropped, 2 errors each on the function's own line: encode schema-codec.ts:13, decode :24, decodeUnknownOne schema-row-codec.ts:135, decodeUnknownMany :140.
- **R5: refuted.** The two statements are true and already placed as the rule asks. Line 30 names its command and result, which `claim-only-what-was-seen` accepts. I reran it: scripts-shape-v3.diff taken from `git show 1b3e00b3bf:…/research/l7/scripts-shape-v3.diff`, `git apply --check` over HEAD plus packages-shape-v4.diff, exit 0. The two diffs have no `+++` path in common. That commit (`L7.1 Keep scripts' third revision`, on refactor/chat-domain-unions-L7) is the base the Shape's first line names. Line 375 already stands under `Unverified:` (:369), which is the fix's second option.
  
  I also ran the final cut over L7's v3 diff: `effect-tsgo -b` exit 0, whole unit project `Tests 583 passed (583)`.
  
  Housekeeping: my two temp copies are removed. One old scratch file, <a temp dir> existed before and I overwrote it by mistake; nothing in the tree was touched.
- **D1: confirmed.** repos/effect/packages/effect/src/Schema.ts exports `interface ConstraintCodec<out T, out E = T, out RD = never, out RE = never> extends Constraint` with exactly the members `Type`, `Encoded`, `DecodingServices`, `EncodingServices`; application/core/chat/__tests__/testing/chat.test-util.ts:47 already uses it. In the copy, the three intersections were replaced as the fix says: `effect-tsgo -b` 0 errors, 299 passed. Wrong bodies: encode unencoded 1 error (schema-codec.ts:9), decode undecoded 1 (:16), decodeOne 1 (schema-row-codec.ts:117), decodeMany 1 (:122), encode without `orDie` 2 (schema-codec.ts:9). With D2's change applied too, `bun lint`: 'No problems in 372 files'.
- **D2: confirmed.** In the copy, `makeUpdate` took the parameters `A`, `I`, `RS` with defaults of the model's own members, `model: M & { readonly update: Schema.ConstraintCodec<NoInfer<A>, NoInfer<I>, unknown, NoInfer<RS>> }`, a return stated through `Written`, and its inner call as `makeRowWith(model.update)`. Results: right body 0 errors, 299 passed; set as row 1 error (schema-row-codec.ts:179); row as set 1 error (:179); `makeRowWith` without `orDie` 2 errors (:176), all inside `makeUpdate`; `bun lint` no problems.
  
  Controls: the settled `Written` spelling gives 0 errors for both wrong bodies; the parameters without defaults and `NoInfer` give TS2345 at run.repository.ts:67, as the Shape says.
- **D3: refuted.** Already decided, item 3 (every line of `## Later` in lab.md). lab.md:8378 reads: '`encodeRow` … is documented as a stub of a repository's `selectOne`, and each of its four callers, all in the chat module's tests, calls its thunk at once for a row to decode; the repositories now read by `getOne`. Its form, or its removal, is open (the sweep, part 112).' lab.md:8146 gives this step 'the two sentences with L8 (`packages/`)', which is the doc alone, as row 17 does.
  
  The facts are true: `git grep encodeRow` shows four callers (chat.model.test.ts:15, message.model.test.ts:33, run.model.test.ts:42, chat.test-util.ts:49), each ending in `()`.
- **D4: confirmed.** docs/knowledge/roadmap.md:812 at HEAD: '`selectMany` rows encoded by hand; `encodeRow` covers one row — `chat-context-cutter.test.ts:35`, `reply-to-message.use-case.test.ts:118`'. `grep -cE "selectMany|encode"` gives 0 and 0 on the two files, and the cited lines hold a usage literal and a `Run,` destructuring. `git grep` over the tests finds no list of rows encoded by hand in application/. No Later line of lab.md names the item: its list of moot roadmap items (lab.md:8345-8346) gives other ranges. L7's v3 and v4 diffs edit roadmap.md at 490, 915, 1087 and 1129, not here.

## Not judged, as each pass says

- rules not judged: `packages/aws/queue/__e2e__/queue-poll.e2e.ts`, `packages/aws/s3/__e2e__/s3.client.e2e.ts` and `packages/aws/__tests__/testing/e2e/queue.test-util.ts` by a run (they talk to the emulator; read only); the six commits' bodies (not drafted); the rows left as the third revision drew them (already decided).
- design not judged: the e2e files (`queue-poll.e2e.ts`, `s3.client.e2e.ts`, `queue.test-util.ts` against floci), type-checked only, as the brief bars the emulator; `runs/postgres-cases.txt` and row 9's claim on Postgres, not rerun; the six commit diffs one by one, only their sum; the wrong bodies of `decodeUnknownOne` and `decodeUnknownMany`, not rerun, as row 16 is settled.

## Report: rules

### Rules pass (R): fourth revision of L8's Shape, `packages/`

Below, `v4.md` and `v4.diff` are `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l8/packages-shape-v4.md` and `.diff`, under `<the worktree>`.

The redrawn code breaks no strict clause. There are five findings. R1 needs the owner's word. The other four correct lines of the Shape before it is built.

I ran probes in a copy of HEAD with `v4.diff` applied, using `effect-tsgo -b`. The copy started at 0 errors and is removed.

### Findings

- `v4.md:54` (Decision 8; also `:298`, `:364-365`) — `difference-ends-in-rule-or-code`: "it ends one of three ways, named in the change that settles it", "each end that edits a rule is made on the owner's word", and until then it is "an item of the open work … naming each rule and each place" — strict.
  - **What is wrong:** `makeUpdate` stays inferred against `composed-function-states-its-type` (form). The Shape notes the departure but gives it no end. `:298` tags it `decided` by "the same run", and a run is not a line that settles it. `:308` then says no question is left for the owner. The `For Later` item on `makeUpdate` names neither the rule nor the difference.
  - **The reason itself is sound.** With the settled spelling a wrong body compiles with 0 errors (`v4-runs/types-hold-the-bodies.txt`, part 2). The type-parameter spelling is refused at `run.repository.ts:67` with TS2345, which I reproduced.
  - **The rule's Purpose is still at stake.** I dropped `Effect.orDie` from `makeRowWith`. That gave 6 error lines, all in three repositories of `application/` and none in `packages/`. The Purpose is that such a change "fails at the function, not at a caller in another module".
  - **`two-rules-pull-apart` does not excuse it:** one rule meets a limit of the compiler, not a second rule.
  - **Fix, either end:**
    - (a) *Code:* pass `Effect.satisfiesErrorType<never>()` (`repos/effect/packages/effect/src/Effect.ts:16970`) as the last argument of `makeUpdate`'s `Effect.fnUntraced`. The right body compiles with 0 errors. With the `orDie` dropped, tsc also reports at `schema-row-codec.ts:168`, the function's own line. The answer stays inferred, so callers still refuse a set passed as the row. The codebase has no such call today, and the rule's text ("stated in full") is still not met.
    - (b) *Rule:* put to the owner an Applicability detail for a function whose stated type, over a generic's own members, lets a wrong body compile.
    - Either way, move the line to `Decisions:` as a question. Until it is settled, make it a `Later` item naming `composed-function-states-its-type` and `SchemaRowCodec.makeUpdate`.

- `v4.md:332-337` — `round-id-opens-the-subject`: the subject opens "with its round id, in the form the project's instructions name". `.claude/skills/lab/SKILL.md`, Rounds: "Each commit has an id of its own", and a new id "follows the highest it finds" — form.
  - The first planned subject is `L8.1 Leave no temporary settings file behind`. HEAD `05ecab41fc` is already `L8.1 Keep packages' fourth revision`, so two commits would carry `L8.1`.
  - **Fix:** number the six from the next free id at build time (`L8.2` to `L8.7` if nothing lands before). Lengths, pairs and form are otherwise right: 32 to 41 characters.

- `v4.md:364` — `claim-only-what-was-seen`: a fact "names what showed it … or it is marked unverified, or it is left out" — strict.
  - The line says that when `encodeInsert` answers its record unencoded, "one case holds it". No file of `v4-runs/` shows that, and it is false.
  - I made the body `Effect.succeed(record) as never`. The type check gave 0 errors, and 4 unit cases turned red: three of `SchemaRowCodec.encodeInsert`, and `SchemaField.Never > writes null on insert and decodes null back to none`.
  - **Fix:** "the type check does not refuse it; four unit cases do".

- `v4.md:228` — `claim-only-what-was-seen` — strict.
  - "A dropped `Effect.orDie` and a body that answers its input are both refused on the function's own line, in each of the six." The run file shows the dropped `orDie` for `SchemaCodec.encode` alone, plus `generateMinted`, which is not one of the six.
  - I ran three more. `SchemaCodec.decode` is refused at `schema-codec.ts:24`, and `decodeUnknownOne` and `decodeUnknownMany` at `schema-row-codec.ts:135` and `:140`. `decodeOne` and `decodeMany` have no `orDie` of their own to drop.
  - **Fix:** say the wrong answer is refused in all six and the dropped `orDie` in the four that have one, and add those runs.

- `v4.md:30` (also `:1`, `:7`, `:375`) — `claim-only-what-was-seen` — strict.
  - The Shape says `git apply --check` of `research/l7/scripts-shape-v3.diff` "passes over this whole diff". No run file records it, and that file is not in this tree: `research/l7/` stops at v2 in the listing I saw, and opening v3 fails.
  - "An earlier cut … was green over it" (`:375`) has no run file either.
  - The Shape also cites `runs/…` and `commits/…` throughout. The kept folders are `v4-runs/` and `v4-commits/`, so no such path opens.
  - **Fix:** name the branch or commit that holds L7's v3 diff and keep the command's result, or move both sentences under `Unverified:`. Rename the two folders in the text.

### `Assumed:` lines, by tag

**`against intent`**
- **`:297`, rows 6 and 7 by type parameters.** `composed-function-states-its-type` asks for a stated type, and part 355 item 10 (`lab.md`, "respelled so that the compiler holds their bodies") supports the pick. The Shape does not name the Knowledge line it bends, part 363: "their settled Shapes stand as written". It redraws two settled rows, so it belongs in `Decisions:`. The pick itself is right. Its cost, two callers naming three types, also sits badly with part 383 ("a call names no type"), which speaks of factories and services.

**`open`**
- **`:300`, `encodeRow` keeps its last empty call.** The cited `one-home-per-requirement` is about where requirements are written, not about a helper's signature. L6's `Later` line covers the two sentences only. The older `Later` line on `encodeRow` says "Its form, or its removal, is open". It needs taste: four test callers edited, against a thunk every caller calls at once.

**`decided`**
- **`:298`, `makeUpdate` inferred.** The text of `composed-function-states-its-type` settles it the other way, so the pick goes against it. See R1.
- **`:299`, `generateMinted` stated and marked.** `composed-function-states-its-type`, and `comment-says-why` ("opens with the one fixed, searchable marker").
- **`:301`, the shield on the write alone.** `behaviour-only-as-asked`: "adds only the behaviour its request names or a rule requires".
- **`:302`, `Warn`.** `log-recover-annotate-apart`: `Effect.ignore` "with `{ log, message }`", at the outcome's level.
- **`:303`, `QueueError`'s field and text.** `error-carries-what-its-readers-read`: "its error's text names what failed".
- **`:304`, the first bad key as given.** The Intent, `lab.md:23`: "Preserve existing policies and behavior".
- **`:305`, the interrupt by call order.** `test-verdict-is-determined`: "only what the code under test determines".
- **`:306`, optional `Attributes`.** `variation-is-a-value`: "the variant is a value the method takes".

### What was checked, by file

- **`always/always.md`**: R3, R4, R5. The library facts I opened stand at the cited lines: `Result.all`, `fromResult`, `ignore`, `force`, Node's `writeFile`. `two-rules-pull-apart`: none.
- **`always/rules-for-rules.md`**: R1.
- **`principles/functions.md`**: `composed-function-states-its-type`: R1.
  - Stated on `encode`, `decode`, `decodeOne`, `decodeMany`, `decodeUnknownOne`, `decodeUnknownMany` and `generateMinted`: right.
  - `makeRowWith` and `keepWritten` are helpers inside their module: exempt.
  - `encodeRow` stays inferred as at HEAD. Test support, no finding raised.
- **`principles/comments.md`**: none. The two new markers (`generateMinted`, `keepWritten`) open with the fixed marker, say what they work around and when they go. `encodeRow`'s doc names its role.
- **`principles/simplicity.md`**: none. `ReadableModel` is read by two functions and adds no behaviour. Row 17 is asked for by L6's `Later` line.
- **`effect/modules.md`**: none. `ReadableModel` intersects a library's own type, so it takes no `Types.Simplify`.
- **`effect/functions.md`, `effect/errors.md`, `effect/layers.md`, `effect/schemas.md`, `typescript/typescript.md`**: none.
- **`principles/names.md`, `principles/words.md`**: none. `ReadableModel` follows `WritableModel` and `UpdatableModel` in the same file.
- **`principles/` `arguments`, `business-rules`, `choices`, `deliveries`, `deployed-names`, `failures`, `flows`, `imports`, `module-edges`, `module-flows`, `modules`, `records`, `services`, `steps`, `units`, `writes`**: none in the delta.
- **`data/models.md`, `data/repositories.md`, `data/tables.md`, `deploy/deploy.md`**: none.
- **`tests/cases.md`, `tests/verdicts.md`**: none. The stricter `decodeOne` case compares each issue's path and shows the error itself when it is no `SchemaError`. The rebuilt `SchemaField.Never` cases make one claim each.
- **`tests/source.md`, `tests/doubles.md`, `tests/effect.md`, `tests/levels.md`**: none. No case is removed, and each edited one is named with its reason.
- **`tests/backend.md`**: inconclusive. The e2e files the plan edits talk to the emulator, which I may not run.
- **`workflow/commits.md`**: R2.
- **`workflow/commit-scope.md`**: none. Each of the six is one unit, and each `v4-runs/commit-<n>-checks.txt` records type check, lint, format, doc-lint and unit tests at exit 0. That is not all of `make check`, as the Shape's `Unverified:` says. The bodies are not drafted, so their reading order cannot be judged. Commit 4's body owes a `Decision:` paragraph for the type-parameter spelling and for `makeUpdate`.
- **`workflow/pull-requests.md`, `workflow/agents.md`**: none, as the plan drafts no PR and no spawn.
- **`packages/CLAUDE.md`, `.claude/CLAUDE.md`, `application/CLAUDE.md`**: none in the delta.
- **The rule diffs not landed (L11 v5, L4 v12, L6 v7)**: none. `pure-code-returns-plain-values` in its new text allows `toDotEnvLine`'s `Result`, and `ensureWritable` hands back nothing, as the new `verb-marks-the-kind-of-work` asks.
- **The doc hunk (`docs/knowledge/testing.md`)**: none. `getOne: () => Ref.get(found)` matches the stub at `ask-message.use-case.test.ts:60`, and no other line of that page names `encodeRow` or `selectOne`.

While I worked, someone else edited the link on line 1 of `v4.md` in the tree, uncommitted. I changed nothing there, and the line numbers above still hold.

Not judged: `packages/aws/queue/__e2e__/queue-poll.e2e.ts`, `packages/aws/s3/__e2e__/s3.client.e2e.ts` and `packages/aws/__tests__/testing/e2e/queue.test-util.ts` by a run (they talk to the emulator; read only); the six commits' bodies (not drafted); the rows left as the third revision drew them (already decided).

## Report: design

### Design pass, L8 `packages/`, fourth revision

The redraws are right, and the move over today's tree keeps what the settled Shape gave. No correctness bug found. Two of the redrawn types have a plainer or stronger spelling, which I ran. One doc line is stale.

"Diff" below is `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l8/packages-shape-v4.diff`; "Shape" is `packages-shape-v4.md` beside it. I worked in two temp copies of `05ecab41fc`, one bare (BASE) and one with the diff applied (V4), both now removed. During my pass an uncommitted edit of the Shape's line 1 (a link path) appeared in the tree. It is not mine, and no line number moved.

### What I ran
- **Whole tree under V4:** the type check exits 0, `bun lint` finds no problem in 372 files, and 570 of 570 unit cases pass.
- **Settled spelling over BASE:** `encode` answering its value unencoded, `decode` its row undecoded, and `decodeOne`/`decodeMany` their rows undecoded each compile with 0 errors. The shaper's run is confirmed.
- **Drawn spelling over V4:** the same four bodies are refused with 1 error each, on their own line (`schema-codec.ts:13`, `:24`; `schema-row-codec.ts:121`, `:126`). A dropped `Effect.orDie` in `encode` or `decode` gives 2 errors on its own line.
- **What callers infer:** nothing widened, narrowed or lost.
  - I emitted declarations of 22 probe calls over Chat, Message, Run, QueuedRun, User, LlmPrice and LlmUsage (`encode`, `decode`, `decodeOne`, `decodeMany`, `decodeUnknown*`, `makeUpdate`, `generateMinted`) in BASE and V4. The only difference is a parameter's name (`encoded` became `row` or `rows`).
  - No existing declaration under `application/`, `apps/` or `runtime/` differs. `apps/rest-api`'s holds the same tokens in another order.
  - The two callers in `packages/` over an open type keep their types too: `message-queue.ts:128` is still `(value: object) => Effect<string, never, never>`, and `config-fields.ts:56` still has its `Struct.View` and its services.
  - `AppEnv.key` and `ConfigStage.key` are the one visible change: `string` a key, as the Shape says.
- **The two generic callers must name their types:** without the type arguments the tree gives 55 errors, `R` being inferred as `unknown`.
- **`makeUpdate`:** "stated through `Written`, a set passes as the row" is true (0 errors, and 0 for the row as the set). Inferred, the two bodies give 6 and 2 errors. But a stated spelling that holds the body exists: D2.
- **`generateMinted`:** the stated type is what callers inferred (`Effect<Minted<typeof X>, never, never>`, identical in both trees for Chat, UserMessage, AssistantMessage, QueuedRun, User, LlmPrice and LlmUsage).
  - The marker is true. Without the cast, tsc sees `{ readonly [x: string]: unknown }`, with or without the `Schema.Struct.Fields` annotation.
  - With `orDie` and the cast dropped: 41 errors at BASE, 2 on its own line in V4. With `orDie` alone dropped and the cast kept, the Effect diagnostic refuses it in both trees.
- **Row 1, the writer:** I held and interrupted each step.
  - At the write, V4 records `write:end` before `remove`; BASE removes while the write is still open. At `chmod` and `rename` both trees remove at once.
  - On real files, 300 interrupts left 81 temporary files at BASE and 0 in V4, and the settings file was never broken in either.
- **`QueueError`:** `git grep QueueError` finds two constructor calls, `queues.ts:342` and chat's `chat-queue.test-fake.ts:27`. The diff edits both. L11, L4 and L6 added none.
- **Other changed exports:** `Handled` and the type export of `HandledQueue` have no importer, only the comment at `runtime/templates/lambda-worker.template.ts:15`, which L9 has.
- **Poll limits against today's `queue-poll.ts`:** nine or eleven batches in flight, a cap of 4 s or 5.001 s, and a hide by the poll's own visibility each turn exactly the intended case red.

### The three claims
- **New units follow their neighbour.** `ReadableModel` sits beside `WritableModel` and `UpdatableModel` in the same file. It diverges by carrying type parameters, for the reason the Shape gives. `queue.test-fixture.ts` follows `user.test-fixture.ts`. The neighbour lines I opened stand at HEAD.
- **No existing unit has a new unit's purpose, but for one.** I ran `git grep -nE "<unit>" -- packages kernel application apps runtime scripts` for each.
  - `ReadableModel`: none by that name, but the library's `Schema.ConstraintCodec` does its job and is already used at `application/core/chat/__tests__/testing/chat.test-util.ts:47` (D1).
  - `ConfigEntry`: none.
  - `toDotEnvLine`: `config-writer.ts` alone.
  - `buildPinged` and `class Pinged`: only the two test files the fixture replaces.
  - `createQueue`: the shared one, and `queue-poll.e2e.ts`'s own, which goes.
- **Module services:** none is new or renamed, so `name-carries-its-role` has nothing to judge.

### Changes to the shape

### D1. The codec's parameters are the library's `Schema.ConstraintCodec` — Strong
- `packages-shape-v4.diff:1342`, `:1355`, `:1398` — the same four-member intersection is written by hand three times, where `repos/effect/packages/effect/src/Schema.ts:855` exports it for this use — shown — take the library's type.

```ts
// before
codec: Schema.Constraint & { readonly Encoded: I; readonly EncodingServices: R; readonly Type: A }
type ReadableModel<A, I, R> = Model.Any & { readonly DecodingServices: R; readonly Encoded: I; readonly Type: A }
// after
codec: Schema.ConstraintCodec<A, I, unknown, R>   // encode
codec: Schema.ConstraintCodec<A, I, R, unknown>   // decode
type ReadableModel<A, I, R> = Model.Any & Schema.ConstraintCodec<A, I, R, unknown>
```

The whole tree gives 0 errors, and all four wrong bodies are still refused on their own line. The two generic callers still name their types. `Schema.ConstraintDecoder<A>` also fits row 16's two parameters (0 errors); `Schema.Decoder<A>` does not (1 error). Row 16 is settled, so that is only for the same hand to take if the owner likes.

### D2. `makeUpdate` can state its answer and hold its body — Worth exploring
- `packages-shape-v4.md:54`, `:14`, `:298` — Decision 8 and the second Assumed line offer two options, inferred or a statement that hides a slip, and say the parameter spelling does not take `Run.cases[run.status]`. That is true only while the parameters are inferred. Given as defaults of the model's own members and kept out of inference, they take it — shown — reword both lines to three options, and pick.

```ts
// before (drawn): the answer inferred
static readonly makeUpdate = <M extends UpdatableModel>(model: M) => { …
// after
type Written<A, K> = Types.Simplify<Partial<A> & Pick<A, Extract<K, keyof A>>>
static readonly makeUpdate = <
  M extends UpdatableModel,
  A extends object = M['update']['Type'],
  I extends object = M['update']['Encoded'],
  RS = M['update']['EncodingServices'],
>(model: M & {
  readonly update: Schema.ConstraintCodec<NoInfer<A>, NoInfer<I>, unknown, NoInfer<RS>>
}) => { …
  // the generator's type:
  // Effect.fn.Return<{ readonly row: Written<I, Renewed<M>>; readonly set: Written<A, Renewed<M>> }, never, RS>
```

- **What it gives:** 0 errors over the tree with no caller edited. The set as the row, the row as the set, and a dropped `orDie` in `makeRowWith` are each refused inside `makeUpdate`. 299 of 299 unit cases of `packages/schema` and `application/` pass, and lint is clean. The answers callers infer are the same but for `readonly`.
- **What it costs:** three type parameters no caller names, the type `Written` back, and about 15 lines.
- **My view:** leaving it inferred is a fair pick. `composed-function-states-its-type` is a form rule, 6 and 2 callers already refuse the wrong bodies, and the Shape's own Later list may replace the function. The reason written for the pick should be the cost, not that no spelling works.
- The same spelling also holds `encodeInsert` (a body answering its record is refused on its line), which may serve the Shape's Later line on it.

### D3. `encodeRow`'s last empty call serves nobody — Speculative
- `packages-shape-v4.md:300` — all four callers write `encodeRow(model)(value)()` and run it at once; none hands it over as a read any more, so the drawn doc's "a read of one row" names a use the tree no longer has — claimed — keep the pick, and add the leftover `() =>` to the Shape's For Later.

```ts
// before
encodeRow(Chat)(value)().pipe(…)
// after, in a later step
encodeRow(Chat)(value).pipe(…)
```

### A stale doc line
- D4: `docs/knowledge/roadmap.md:812` — "`selectMany` rows encoded by hand; `encodeRow` covers one row", with two places named. Neither test file holds `selectMany` or `encode` today (`grep -cE "selectMany|encode"`: 0 and 0), so the open item is over. Row 17 corrects what the docs say of `encodeRow` and misses it — shown — drop the item. The Shape says `roadmap.md` is L7's file, so either L7 takes it or this step's "no file in common" line changes.

### The first four Assumed lines
Each is tagged as I judge it. The last one is the only tag whose source I dispute.
- **1, rows 6 and 7 by type parameters: `decided`, right.** Part 355 and my rerun support it. Option (b) costs a wrong body reported in up to 11 other places; (c) compiles it. I also tried D2's spelling on `encode` and `decode`: the two generic callers then need no type arguments, but `decodeOne` no longer compiles as drawn. So (a) is the better one here.
- **2, `makeUpdate` inferred: `open`, not `decided`.** The run settles (a) against (b), but a third option holds the body (D2). What is left is a taste for three extra parameters against errors reported at callers.
- **3, `generateMinted` stated and marked: `decided`, right.** `composed-function-states-its-type` and `comment-says-why`. Leaving it costs 41 errors elsewhere in place of 2 on its line.
- **4, `encodeRow` keeps its empty call: `decided`, right,** by L6's Later line, which gives this step "the two sentences". The rule it also cites, `one-home-per-requirement`, says where a requirement is written and does not settle this. Option (b) costs edits at four callers in `application/`.

The other six Assumed lines follow rows the third revision settled; I found nothing in today's tree against them.

Not judged: the e2e files (`queue-poll.e2e.ts`, `s3.client.e2e.ts`, `queue.test-util.ts` against floci), type-checked only, as the brief bars the emulator; `runs/postgres-cases.txt` and row 9's claim on Postgres, not rerun; the six commit diffs one by one, only their sum; the wrong bodies of `decodeUnknownOne` and `decodeUnknownMany`, not rerun, as row 16 is settled.

