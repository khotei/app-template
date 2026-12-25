# The review of `L11.16` to `L11.18` as built

Intent (`reviewer`, `opus medium`), Rules and Hunt (`reviewer`, `opus high`), then a second reader
(`opus high`) on every finding: four agents, 600,059 tokens. The range is `f328819912..8b44119f32`,
three commits, judged on the tree at `5d9b533189` (`L11.19`, the merge forward with L10). Each finding
as it came, with the second reader's verdict.

**4 findings from 3 of 3 reviewers; second reader: 4 confirmed, 0 refuted, 0 unsettled; of a kind never deferred: 0; for the owner: 0**

## Of a kind never deferred

None.

## For the owner

None.

## Confirmed

- I1 [intent] intent docs/knowledge/roadmap.md:760 — The roadmap item gives as the owner's reason
  that "he accepts the cost of two overlapping calls of one user", with no limit, under an item
  about a double reply and a double bill; the commit's body sources it to part 425. The [D] of parts
  425, 430 and 431 (lab.md:9333) records a narrower cost: two writers of one chat undoing each other
  between a read and a write. The [D] of parts 438 to 440 gives no such reason. A reader who picks
  the item up takes the double bill of overlapping retries as already accepted and drops the lock
  way out as decided. — shown — second reader: confirmed: Same defect as R1. In part 425 he accepted
  a lost update of a chat's row, not a second reply and a second bill from overlapping retries. The
  roadmap and the commit body state an inference as his word. Smallest fix, roadmap.md:760-761:
  "Left by the owner as a rare case: as far as is known, instances' clocks differ by milliseconds
  (not measured). Ways out to weigh:", dropping the clause on overlapping calls. The commit is
  already on origin/refactor/chat-domain-unions-L11.16, so its message stays and the PR's
  description corrects the sentence. — fix: Write "Left by the owner as a rare case: as far as is
  known, instances' clocks differ by milliseconds (not measured)." and drop the clause on
  overlapping calls, or name what part 425 was about (a lost update of a chat's row). Correct the
  same claim of the commit's body in the PR's description.

- R1 [rules] message claim-only-what-was-seen (strict) docs/knowledge/roadmap.md:762 — Commit
  8b44119f32 says the owner 'took the cost of two overlapping calls of one user in part 425', and
  the roadmap line repeats it as 'he accepts the cost of two overlapping calls of one user'. Part
  425 answers a question about a chat's update written over another's, and its [D]
  (lab.md:9333-9339) records the cost as two writers of one chat undoing each other. Neither names a
  second reply and a second bill from overlapping retries, and the [D] of parts 438 to 440 mentions
  neither part 425 nor an accepted overlap. A reader weighing the lock in the retry takes the double
  bill as already accepted. The rule binds the commit message; the roadmap line, a doc for people,
  only repeats the claim. — shown — second reader: confirmed: Same defect as I1, and one edit ends
  both. Drop "and he accepts the cost of two overlapping calls of one user" from roadmap.md:760-761,
  keeping "left by the owner as a rare case". Correct the commit's sentence in the PR's description,
  since the commit is pushed. His word on the overlaps' cost is needed only if the clause is to
  stay. — fix: In the roadmap state what he did decide, e.g. 'Left by the owner as a rare case
  (2026-12-25): as far as is known, instances' clocks differ by milliseconds; the two overlaps need
  two calls of one user within one retry', or get his word on the overlaps' cost. The commit is
  pushed, so its message stays and the PR's description carries the correction.

- H1 [hunt] test application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:179 — No case I
  could run holds that newest first sorts by time. With buildNewestFirst's two terms swapped, or
  with desc(row.createdAt) dropped, all 66 integration cases of chat and usage and all 262 unit
  cases stay green, because the cases store the older row first and ids rise in creation order. The
  gap is there at f328819912 too, but there bun lint's sort-keys refused the swapped object, while
  the swapped callback passes lint and tsc. — shown — second reader: confirmed: No chat, usage or
  unit case holds that newest first sorts by time before id. The code itself is right. The test gap
  is older than the range, but L11.16 removed the object form, whose swapped keys lint refused; a
  dropped createdAt passes unseen in either form. Smallest fix: swap lines 179 and 180 of
  application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts so `newer` is stored first, with
  no new case and no changed assertion. — fix: Store newer before older (swap lines 179 and 180), so
  id order and time order differ. Checked: 14 passed as written, and that case alone goes red for
  both mutants.

- H2 [hunt] doc docs/knowledge/roadmap.md:743 — The item bounds the harm at a second reply and a
  second bill. On its first path (the failed Run dated ahead by a clock), every further retry is
  accepted too, until a Run is dated past the failed one, so the replies are not limited to two. The
  research states this in its section 2, marked as read only, and the item drops it. — shown —
  second reader: confirmed: On the first path the second reply is not the limit: each further retry
  of the answered message is accepted until a Run is dated later than the failed one. It is a small
  understatement in a doc, as each repeat needs the user to retry again while the clocks still lag.
  Smallest fix: write "replies to it again and the user is billed again" at roadmap.md:738-739, and
  add to the first path "each further retry passes too, until a Run is dated past the failed one". —
  fix: Write "again" for "twice" in the opening sentence, and add to the first path that each retry
  passes until the clocks reach the failed Run's date.

## Refuted

None.

## Not judged

- intent not judged: none of the ten files; not rerun and taken as reported: make check, the e2e
  runs, the two wrong bodies of L11.16, and the SQL logs, which were compared as files only.

- rules not judged: the runs reported in the three `Seen:` paragraphs (`make check`, `make
  test-e2e`, the two wrong-body runs) and the plan's SQL comparison, read but not rerun, as the
  limits bar those commands in the tree and I made no copy; no changed file was left out.
