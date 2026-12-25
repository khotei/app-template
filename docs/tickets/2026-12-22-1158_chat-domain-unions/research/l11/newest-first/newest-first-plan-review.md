# The plan check of `L11.16`: one form of "newest first"

Rules (`reviewer`, `opus medium`) and Design (`reviewer`, `opus high`) over the plan and its diff,
then a second reader (`opus high`) on every finding: three agents, 416,804 tokens. Each finding
as it came, with the second reader's verdict.

**6 findings from 2 of 2 reviewers; second reader: 5 confirmed, 1 refuted, 0 unsettled; of a kind never deferred: 0; for the owner: 0**

## Of a kind never deferred

None.

## For the owner

None.

## Confirmed

- R1 [rules] rule library-facts-from-the-pinned-version (strict) newest-first-shape.md:25 — The plan
  rejects deriving the list from the object because it 'needs a function of ours that walks the
  object's keys'. Drizzle exports that function at the pin, relationsOrderToSQL
  (repos/drizzle/drizzle-orm/src/relations.ts:2500), and packages/db/db-filter.ts:27 already uses
  its twin relationsFilterToSQL. The plan's pick still holds, but for another reason: the derived
  form adds two library functions and a `?? []` for a case that never comes. — shown — second
  reader: confirmed: No function of ours is needed; the library's exported one does it. The pick of
  the callback still holds, because the derived form needs a wrapper (`sql.join` or `new SQL`) and a
  `?? []` for an undefined that never comes here. Same finding as D2, one edit ends both. Smallest
  change: replace the reason at plan :25-26, and use the same reason in the commit's `Decision:`
  paragraph if it names the rejected form. — fix: State the real reason in the plan and in the
  commit's Decision paragraph: the object with relationsOrderToSQL works, but needs sql.join and a
  fallback, so the callback is plainer (minimal-inside-each-unit).

- R2 [rules] rule comment-says-why (form) newest-first.diff:134 — The new doc line of
  buildNewestFirst reads two ways: 'a read that sorts by another term before it spreads its terms'
  can mean 'before the read spreads', and 'its' can be the read's or the order's. The why itself is
  right. — n/a — second reader: confirmed: The why is right and the sentence is ambiguous; this is a
  wording fix of form only. Smallest change, which also answers D1: `/** A callback: a read that
  puts a term of its own first spreads this one's result after it, in a list. */`.
  alt-both-orders.diff carries the same phrase and needs the same fix if it is taken. — fix: /** A
  callback, so a read can put a term of its own first and spread these after it. */

- R4 [rules] rule decision-paragraph, refs-paragraph (form) newest-first-shape.md:82 — The list of
  what the commit body names leaves out the rename to buildActiveThenNewestFirst (the review's R4,
  which the plan says the commit ends), why no case is added for the tie-break by id, and the
  closing Refs: paragraph. — n/a — second reader: confirmed: Two things are missing from the body's
  list: the rename that ends R4, and the sentence that the chat list's tie-break case now holds the
  one definition both reads call. The absent `Refs:` in a plan's list is no break, as the rule asks
  it of the commit itself. Smallest change: add those two to plan :82-84, each finding said in words
  beside its id, and `Refs: docs/tickets/2026-12-22-1158_chat-domain-unions/` as a reminder. — fix:
  Add the rename, a sentence that the chat list's tie-break case now holds the one definition both
  reads call, and `Refs: docs/tickets/2026-12-22-1158_chat-domain-unions/`; say each review finding
  in words, not by its id alone.

- D1 [design] design kernel/data/data-entity-order.ts:13 — Worth exploring. After the plan the class
  holds one order as a function and one as an object. `{ orderBy: { title: 'asc',
  ...EntityOrder.buildNewestFirst } }` passes the type check and lint but sorts by title alone, and
  `{ ...EntityOrder.buildNewestFirst }` renders no order by, while the same spread of
  `inCreationOrder` renders right. A third order has no form to copy, and one with keys out of the
  lint's order (`updatedAt`, `id`) can only be a callback. No caller writes the spread today. —
  shown — second reader: confirmed: The trap is real but latent and older than the plan. The plan
  only removes the object form of "newest first" that could be spread safely. The narrowing is a
  guard nobody asked for (`behaviour-only-as-asked`), covers top-level reads alone and leaves the
  nested relation, where this code mostly orders Runs, open; so it does not justify 14 files here.
  Smallest change: say in the doc of `buildNewestFirst` that its result is spread in a list (the
  sentence given under R2). Also add to the cost in the plan's `Assumed:` line (:41-46) that the two
  members are not spread alike, since "a caller writes both alike" is true only of a bare `orderBy`.
  That line already puts the alternative before the owner, who can strike it, so no separate
  question is needed. — fix: Put to the owner: take alt-both-orders.diff and narrow
  `SelectOptionsOf` (kernel/data/relations.ts:31) to `readonly orderBy:
  DBQueryConfigOrderByCallback<(typeof relations)[Name]['table']>`. That is 14 files instead of 8,
  mostly renames; nested relation options stay typed by Drizzle, so the spread still compiles there.
  If not taken, build the plan as drawn and say in the doc of `buildNewestFirst` that its result is
  spread in a list, never the function in an object.

- D2 [design] doc library-facts-from-the-pinned-version (strict) newest-first-shape.md:32 — The plan
  rejects keeping the object and deriving the list because it "needs a function of ours that walks
  the object's keys and picks asc or desc". Drizzle 1.0.0-rc.6 exports that function,
  `relationsOrderToSQL` (repos/drizzle/drizzle-orm/src/relations.ts:2486), and
  packages/db/db-filter.ts:27 already uses its twin `relationsFilterToSQL`. The pick holds, but for
  other reasons. — shown — second reader: confirmed: Drizzle exports the function the plan says we
  would have to write, and the callback is still the right pick. The reason to state is the fallback
  needed only for the type, plus the extra wrapper; leave the key-order argument out, as it concerns
  some later order and not this one. Smallest change: one corrected sentence at plan :25-26, for
  example "Drizzle's `relationsOrderToSQL` derives it, but may answer undefined, so the call needs a
  wrapper and a default written only for the type", and the same in the commit's `Decision:`
  paragraph. It ends R1 too. — fix: Correct the reason in the plan and in the commit's `Decision:`
  paragraph: the library's function may answer undefined, so the call needs a default written only
  for the type (refused by `behaviour-only-as-asked`), and an order whose keys are out of the lint's
  order cannot be an object (`read-key-order-is-stated`).

## Refuted

- R3 [rules] rule one-home-per-requirement (strict) newest-first.diff:117 — The prose of
  docs/knowledge/database.md:157 names the member EntityOrder.buildNewestFirst again, though this
  very rename forces the line to change and the snippet just above already shows the name. The rule
  says a line a rename would force to change is cut (rules-for-rules.md:21-23). 'its `orderBy`
  `EntityOrder.buildNewestFirst`' also reads badly. — n/a — second reader: refuted: Whether the docs
  for people name real code is an open item waiting for the owner, not a defect of this plan, which
  must update the name so the doc stays true. The phrase "its `orderBy`
  `EntityOrder.buildNewestFirst`" (newest-first.diff:117) does read badly. The builder may write "is
  ordered by the read, as above," at no cost, but nothing requires it. — fix: Write: 'A `one`
  relation over many rows (a chat's Runs) is ordered by the read, as above, since a relation holds
  no order and renders `limit 1`; a user message's Runs are ordered the active one first, then the
  newest.' The snippet keeps the name.

## The `Assumed:` line, tagged by the Rules pass

- decided: `inCreationOrder` stays an object (plan line 41, tagged `open` there). Settled by
  tier-sets-how-a-rule-is-read, .claude/rules/always/rules-for-rules.md:46-47: "in code a change
  leaves as it was, only where the unit departs from at least two agreeing neighbours, each cited".
  one-concept-one-form is a form rule, the change leaves `inCreationOrder` as it was, and
  kernel/data/ has one neighbour of the other form (`buildNewestFirst`), not two.
  read-key-order-is-stated supports it: "Outside it: an object already in the lint's order"
  (.claude/rules/typescript/typescript.md:106). The owner's words of part 437 cover "newest first"
  alone and do not reach it.

## Not judged

- rules not judged: application/core/chat/CLAUDE.md (not opened); the 22 rule files listed as read
  by Subject only were not read whole; the integration cases, wrong bodies and SQL logs were read
  from the plan's runs, not rerun; the plan's TS7006 claim about the inline lambda was not rerun.
