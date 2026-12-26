# The plan check of L14's draft Shape

Intent (`reviewer`, `opus medium`), Rules, Design and Hunt (`reviewer`, `opus high`), then a second
reader (`opus high`) on every finding: five agents, 1,528,896 tokens, over
[rare-cases-shape.md](rare-cases-shape.md) and its diff at `d804544df4`. Each finding as it came, with
the second reader's verdict.

**35 findings from 4 of 4 reviewers; second reader: 34 confirmed, 1 refuted, 0 unsettled; of a kind never deferred: 1; for the owner: 7**

## Of a kind never deferred

- H1 [hunt] data-loss
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:86 — A4 has a
  third end the draft does not tell the owner. Input: a dead worktree entry listed first, whose name
  is now a link to a living tree that stands on no branch and holds a commit. Outcome after L14.6:
  the tree is removed with exit 0, the report names the dead entry's branch, and the living tree's
  commit is on no branch with nothing printed that names it. Base prints the commit and how to keep
  it. Code: scripts/worktree/worktree.service.ts:159. — shown — second reader: confirmed: A third
  end he was not told: committed work left on no branch, with a report that names another branch and
  exits 0. The commit can be found by fsck until git collects it. Smallest change: put this end to
  him beside the two he took; if he keeps the handling, strike the hunk of `list` and its three
  cases from L14.6, otherwise name it in L14.6's message. — fix: Put this end to the owner beside
  the two the draft names, as it is committed work and not a stage; if he keeps it, strike the hunk
  of `list` in worktree.service.ts and its three cases from L14.6.

## For the owner

- I2 [intent] intent
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:39 — The draft is
  behind the owner's word. Part 452 ('yes') accepts both rule diffs, dropping A4 and the object
  form, and the uncommitted [D] line in lab.md says the two rule edits 'join the step'. The draft
  still calls them 'not built, each on your word' and no commit holds them. The brief also says no
  rule is edited, so the main session should confirm which holds. — shown — second reader:
  confirmed: Same defect as D11. My brief's 'No rule … is edited by the step' is older than, or
  contradicts, part 452; the owner's later word is the record. Smallest change: add the two shown
  diffs to the commit plan (repositories.md with L14.5, errors.md with L14.8) and drop the 'on your
  word' and 'to keep it, strike' texts. He has already said yes, so the main session only confirms
  which text holds; he need not be asked again. — fix: Add the edits of
  .claude/rules/data/repositories.md and .claude/rules/effect/errors.md to the commit plan (with
  L14.5 and L14.8, or as one docs commit), and update the file totals, A4's 'to keep it, strike'
  text and the 'strike L14.10' option.

- I3 [intent] intent
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:13 — Decisions
  leaves out costs the audit's second readers stated. A3: another tree's stage, which nobody agreed
  to destroy, is emptied (only in an Example and Unverified). A2: a tree locked or given work during
  the prompt loses its stage before it is refused (only in an Example). A10: a stage orphaned
  silently on GNU Make 4 (nowhere). P4: a full 0600 copy of the settings left with no word (the
  draft says an empty file). P1: a title request sent twice or a reply failed. M1: usages and limits
  count a wrong cost until a refresh that nothing schedules. C1: a bare 500 for further asks and
  retries while the first of two asks waits. A5: the command ends in an error after the tree is
  removed, a detached commit unnamed. A4: the wrong commit named for a detached tree, and the folder
  offered twice. — shown — second reader: confirmed: The costs missing from both the Decisions and
  what he was told are A3 (another tree's local stage emptied), A10 (a stage orphaned silently on
  GNU Make 4) and P4 (a 0600 copy of the settings left unmentioned). A2 and A3 do appear with their
  outcome in the Examples, so the finding overstates those two a little; A4's part is H1 and C1's is
  H2. Smallest change: one line each for A3, A10 and P4 in Decisions and in their commits' messages,
  and half a sentence on usages in Decision 1. — fix: State one cost line per id in Decisions, and
  put A2, A3 and A10 in the commit's Decision paragraphs.

- D2 [design] intent
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:72 — The cost of
  the blocked chat told to the owner is incomplete. The Run left queued also counts in RunLimiter
  against its user's active Runs in every chat until it is repaired; with USER_ACTIVE_RUNS_LIMIT=1
  the user can ask in no chat. The limit is off by default, example value 10. The roadmap item
  (rare-cases.diff:1734) misses it too. — shown — second reader: confirmed: With the active Runs
  limit on (off by default, example value 10), the stuck Run holds one of the user's places in all
  their chats until it is repaired; at a limit of 1 they can ask nowhere. Smallest change: one
  sentence in the Decision, in the roadmap item and in L14.9's message. — fix: Add to the Decision,
  the roadmap item and L14.9's message: with the active Runs limit on, the stuck Run also holds one
  of the user's places in all their chats.

- D11 [design] intent
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:39 — The draft
  predates part 452, where the owner said yes to A4, to the object form and to both rule diffs,
  which lab.md's [D] line says join the step. The draft still calls the diffs not built, each on his
  word, and keeps the object form as Assumed (line 108). My brief also says no rule is edited, so
  the two disagree. — shown — second reader: confirmed: The two rule diffs and the object form are
  decided. Parts 453 to 455 go further: he takes `EntityOrder.latest` and `EntityOrder.earliest` as
  the names, so L14.10's `newestFirst` is behind his word too, unless the rename is left to step
  L15. Smallest change: the rule edits enter the commit plan, and the object form becomes a [D] line
  with the name he picked. He has already answered; the main session only settles where each lands.
  — fix: The main session settles whether the two rule diffs are built here; the object form becomes
  a [D] line, and L14.10 no longer needs to stand apart from L14.9 so as to be struck.

- H1 [hunt] data-loss
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:86 — A4 has a
  third end the draft does not tell the owner. Input: a dead worktree entry listed first, whose name
  is now a link to a living tree that stands on no branch and holds a commit. Outcome after L14.6:
  the tree is removed with exit 0, the report names the dead entry's branch, and the living tree's
  commit is on no branch with nothing printed that names it. Base prints the commit and how to keep
  it. Code: scripts/worktree/worktree.service.ts:159. — shown — second reader: confirmed: A third
  end he was not told: committed work left on no branch, with a report that names another branch and
  exits 0. The commit can be found by fsck until git collects it. Smallest change: put this end to
  him beside the two he took; if he keeps the handling, strike the hunk of `list` and its three
  cases from L14.6, otherwise name it in L14.6's message. — fix: Put this end to the owner beside
  the two the draft names, as it is committed work and not a stage; if he keeps it, strike the hunk
  of `list` in worktree.service.ts and its three cases from L14.6.

- H2 [hunt] behaviour
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:78 — The cost of
  two overlapping asks is incomplete ('not blocked ... so it is answered'). Input: ask A waits in
  the limits' check, ask B is stored and answered, A is then stored. Outcome on the draft: the chat
  reads completed while A's Run is active, so a third ask dies on runs_chat_id_active_index (500)
  instead of 409; if A's reply fails, the retry is RunNotRetryableError, so A stays unanswered for
  good. On base the third ask is RunActiveError and the retry of A is queued. — shown — second
  reader: confirmed: While A waits, further asks get a 500 instead of a 409. If A's reply fails, A
  cannot be retried and stays unanswered; the user can only ask again. Smallest change: add both
  ends at line 78, in L14.7's Decision paragraph and in the roadmap item. — fix: Add both ends to
  the draft's Decisions, to L14.7's Decision paragraph and to the rewritten roadmap item.

- H3 [hunt] message
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:100 — 'A state
  that needs three hand steps to exist' is wrong: after one rm -rf of a tree, create-worktree with
  that name and --keep in another tree makes the link itself. The draft also omits that the harm
  needs the dead name to sort before the living folder in git's list, and a further end: where the
  dead entry is the locked one, the living tree is refused for a lock it does not have, and the
  printed unlock command fails, so the refusal repeats (nothing destroyed; base removes the tree). —
  shown — second reader: confirmed: One hand deletion and a worktree given the same name with its
  branch kept are enough, where the dead entry is listed first (D10); a false refusal that cannot be
  cleared by the command it prints is a further end, with nothing destroyed. Smallest change:
  restate the state and add that end in the A4 text and in L14.6's message, told to him together
  with H1, as 'three hand steps' was part of what he weighed. — fix: Restate the state in the draft
  and in L14.6's message: one hand step and a make worktree of the same name, only where the dead
  entry is listed first, with the false refusal as its own end. Whether an agent's tool sets the
  lock itself is not checked.

## Confirmed

- I1 [intent] test removed-case-leaves-its-claim-proven (strict)
  packages/config/__tests__/writer/config-writer.test.ts:263 — L14.12 removes the only two cases
  showing that a failed writeFile, chmod or rename fails ConfigWriter.write with its own error. The
  code keeps that behaviour, and the draft's table says only 'dropped' and Decisions 2 does not list
  it. Input: a writer that swallows that error. Outcome: the whole config suite stays green. — shown
  — second reader: confirmed: The writer keeps failing with its own error and no case holds it after
  L14.12. Smallest change: one plain case (a write into an absent folder fails NotFound, no log
  assertion), or add the claim to Decisions 2 and to L14.12's message as having no case, as on the
  trunk. — fix: Keep one plain case (a write into an absent folder fails with its NotFound, no log
  assertion), or list the claim as having no case in Decisions 2 and in L14.12's message.

- I4 [intent] doc docs/knowledge/roadmap.md:632 — The 2026-11-13 item says an ask that commits and
  fails between a retry's read and its insert leaves 'an older message' holding the chat's newest
  Run. After L14.7 the retry's Run is dated before the limits' check. Input: that ask lands during
  the check. Outcome: the failed ask's Run is the chat's newest and the older message's Run is
  active but not newest, so the sentence is false. The draft does not list it. — claimed — second
  reader: confirmed: After L14.7 the newer message keeps the chat's newest Run, and the chat reads
  failed while the older message's retry is active and will be answered. Smallest change: edit the
  item in L14.7 and add it to 'Sentences made false'. — fix: Edit the item in L14.7 or L14.9 and add
  it to 'Sentences made false'.

- I5 [intent] doc docs/knowledge/roadmap.md:771 — With the diff applied, the way out 'a Run's time
  from the database's clock at its insert: closes both' drops a known harm. Input: two overlapping
  retries, the rival completed before the first is inserted. Outcome: the first Run is the newest,
  so it is answered and billed again. The item being replaced said this way leaves the third path
  open. — shown — second reader: confirmed: Same defect as D6. 'Closes both' is true of the block
  alone; with a completed rival the late retry is answered and billed again. Smallest change: add
  'but a retry stored after its rival completed is answered and billed again'. The first way out
  (the active Run read first) carries the same cost and could say so too. — fix: Write that it
  unblocks the chat both ways, but a retry stored after its rival completed is answered and billed
  again.

- I6 [intent] doc docs/knowledge/roadmap.md:752 — With the diff applied, 'Two ways there' cites
  section 3 of later-failed-run.md. Section 3 ('Before 3ccdac0731') tells the outcome; the ways are
  P1, P2 and P4 in section 1. — shown — second reader: confirmed: The ways are in section 1 and the
  blocked end in section 3. Smallest change: cite section 1 for the ways and section 3 for the end.
  — fix: Cite section 1 for the ways and section 3 for the end.

- I7 [intent] doc
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:285 — The
  Intent's replacement says a request aborted once the ask or the retry has begun runs to its end
  'stored, sent, answered and billed'. Input: an aborted ask whose chat is busy or whose user is
  past a limit. Outcome: it is refused and nothing is stored, so the sentence is too wide. — claimed
  — second reader: confirmed: The abort no longer stops the flow, but a check may still refuse it,
  and then nothing is stored. Smallest change: 'an abort no longer stops it; unless a check refuses
  it, it is stored, sent, answered and billed once'. Line 35 of the draft has the same width. — fix:
  Write: an abort no longer stops it; unless a check refuses it, it is stored, sent, answered and
  billed once.

- I8 [intent] intent application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:236 — The case
  'with a second active Run of one chat dies, storing none of the list' (about 13 lines, the lab's
  own, over a list insert no production code makes) is one the audit's second reader said can go
  with D3. The draft neither removes nor mentions it, though part 451 says 'any other of such type'.
  D10's verdict is keep, so leaving it is defensible but undisclosed. — shown — second reader:
  confirmed: Leaving the case is allowed, as D10 is a keep and D3's own removal list does not name
  it; the defect is only that the draft does not say so. Smallest change: one Assumed line giving
  the reason it stays (the one-record case beside it holds the index, this one the list's single
  statement). Removing the 13 lines in L14.14 would also be within what the second reader said. —
  fix: Remove it in L14.14, or name it under Assumed with the reason it stays.

- I9 [intent] rule removed-case-leaves-its-claim-proven (strict)
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:23 — Decisions 2
  lists the claims left with no case but omits one the draft's own table marks as none at line 243:
  that the summary is billed for a chat already deleted (C3). — n/a — second reader: confirmed: Same
  defect as the second half of R2. Smallest change: add C3's claim to Decisions 2 and to L14.14's
  message. — fix: Add C3's claim to Decisions 2 and to L14.14's message.

- R1 [rules] test removed-case-leaves-its-claim-proven (strict)
  application/supporting/usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:69 — The removed
  case held that a refresh writes every price that differs. The draft (rare-cases-shape.md:224)
  names a unit case as the holder, but that case has only one differing price. A refresh that writes
  only the first of two changed prices stays green after L14.5. The behaviour stays in the code and
  is not one the owner dropped. — shown — second reader: confirmed: A refresh that writes only the
  first of two changed prices goes unseen after L14.5, so draft line 224 names a holder that does
  not hold the claim. Smallest change: a unit case where the stored prices of Haiku and Sonnet both
  differ and `prices.updates` holds both, with no time asserted. — fix: Keep the claim without its
  times: one unit case in refresh-llm-price.use-case.test.ts where Haiku's and Sonnet's stored
  prices both differ and `prices.updates` holds both.

- R2 [rules] test removed-case-leaves-its-claim-proven (strict)
  scripts/__tests__/worktree/remove-worktree.command.test.ts:543 — Two claims the code keeps lose
  their only case and are missing from the draft's Decisions 2. First, A5: the links' folder is
  still read before the reset, yet the table (rare-cases-shape.md:232) calls the claim dropped, and
  L14.6 also deletes the only comment that says why. Second, the summary billed for a chat already
  gone: the table (line 243) says none, Decisions 2 omits it. — shown — second reader: confirmed:
  Both claims stay in the code with no case and are missing from Decisions 2. The audit allows the
  comment to go. Smallest change: list both there and name them in the messages of L14.6 and L14.14.
  — fix: List both in Decisions 2 as claims left with no case on the owner's word, and name them in
  the messages of L14.6 and L14.14.

- R3 [rules] message removed-case-leaves-its-claim-proven; red-test-questions-the-code-first (strict
  (the message names the holder); form (what the message names of an edited case))
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:308 — The list of
  what each commit message must say names no case that holds a removed claim and no edited case. It
  also leaves out `ensureNameFree` at the link (L14.6) and the `where` of a list's update (L14.14).
  The table that holds these facts is in a ticket file, not in a message. — n/a — second reader:
  confirmed: The facts stand in the draft's table, but the list for the messages does not send them
  there. Smallest change: one sentence saying each message carries its own rows of the table (the
  holder, or none on the owner's word) and the cases it edits, plus the two missing claims. — fix:
  Each message carries its own rows of the table (the holder, or none on the owner's word) and names
  the cases it edits: L14.5's page case, L14.6's call counts, L14.11's receipts, L14.13's field
  cases, L14.14's whole-chat and Run-list cases.

- R4 [rules] rule started-work-always-ends (strict)
  application/core/chat/infra/data/message.repository.ts:77 — After L14.9 a worker that receives the
  retry's event ends it on RunNotFoundError, and the queued Run is ended by nobody. The rule asks
  that every outcome but success is ended by the unit on that path and excuses only a message lost
  to a crash. The owner took the cost, but the draft names neither this rule nor its departure,
  which two-rules-pull-apart asks of the message. — n/a — second reader: confirmed: The owner has
  taken the cost (part 451); only the name of the bent rule is missing. Smallest change: add the
  rule to Decisions and to L14.9's message beside the blocked chat. — fix: Add it to Decisions as a
  rule departed from on part 451, and name the rule's id beside the blocked chat in L14.9's message.

- R5 [rules] message delivery-is-safe-to-repeat (strict) packages/aws/queue/queue-poll.ts:155 —
  After L14.11 a failed hide redelivers the batch's handled messages. A repeated title event asks
  the assistant before it reads the chat, so it is billed again. The rule asks the change's message
  to say that the call is paid again per delivery; the draft asks nothing of L14.11's message. —
  claimed — second reader: confirmed: I read this and did not run it end to end. Smallest change:
  one sentence in L14.11's message: a title handled in a batch whose hide fails is asked and paid
  again on its redelivery, in the process loop only. — fix: One sentence in L14.11's message: a
  title handled in a batch whose hide fails is asked and paid again on its redelivery, in the
  process loop only, never on a Lambda.

- R6 [rules] rule method-applies-its-own-rules (strict) scripts/worktree/worktree.service.ts:286 —
  After L14.6 `WorktreeService.remove(tree)` resets the stage before it applies any WorktreePolicy
  check, so it relies on its caller having called `getRemovable`. A caller that skips it destroys a
  locked or main tree's stage. The one caller does call it and the trunk had the same form, but the
  draft does not name the departure. — claimed — second reader: confirmed: The removal of the first
  check was ordered (A2, part 448); what is missing is the rule's name and its cost. Smallest
  change: D1's parameter, which makes a caller hold a checked Worktree, and the rule named in
  L14.6's message. — fix: Name the rule and this cost in L14.6's message as bent by part 448, and
  let `remove`'s doc say that its caller has checked the tree by `getRemovable`.

- R7 [rules] rule behaviour-lands-with-its-failing-test (strict)
  application/core/chat/use-cases/ask-message.use-case.ts:91 — L14.7, L14.8, L14.9, L14.11 and
  L14.12 change behaviour and no case fails without the change. The draft lists its strict
  departures and leaves this rule out. The rule's Subject speaks of a bug's fix or a new behaviour,
  so a removal may also be read as outside it, which would then be a detail for the rule. — shown —
  second reader: confirmed: The runs stand. The rule reads two ways here, as its Subject names 'the
  fix of a bug, or a new behaviour' and a removal is neither. No case should be added, as his word
  goes against staging these states. Smallest change: name the rule once in Decisions and in the
  five messages as bent by parts 448 and 451; a detail added to the rule would be his to decide. —
  fix: Add no case, as the owner's word goes against staging these states. Name the rule in
  Decisions and in the five messages as bent by parts 448 and 451, or propose to the owner the
  detail that a removal owes no failing test.

- R8 [rules] rule log-recover-annotate-apart (form) packages/config/writer/config-writer.ts:111 —
  L14.12 writes a bare `Effect.ignore` on the temporary file's removal, outside a loop, where the
  rule asks for `{ log, message }`. No two neighbours agree on the bare form: the one other bare
  `Effect.ignore` in source, packages/aws/queue/queue-poll.ts:141, sits in a loop. The draft does
  not name the departure. — n/a — second reader: confirmed: A form break, decided by P4's removal
  back to the trunk's line. Smallest change: name the rule and its cost (a leftover file with the
  settings goes unmentioned) in L14.12's message. — fix: P4's removal is decided, so name the rule
  and its cost in L14.12's message: a leftover file that holds the secrets, at mode 0600, goes
  unmentioned.

- R9 [rules] doc claim-only-what-was-seen (strict)
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:310 — 'L14.10
  depends on L14.9; the rest of the order is for reading' is false: L14.8 also depends on L14.7. —
  shown — second reader: confirmed: L14.8 depends on L14.7 as well as L14.10 on L14.9. Smallest
  change: name both dependencies at line 310. — fix: Name both dependencies: L14.8 on L14.7, L14.10
  on L14.9.

- D1 [design] wiring scripts/worktree/worktree.service.ts:105 — After L14.6
  `WorktreeService.remove(tree: string)` resets before any check of its own, yet keeps the path
  parameter L7.11 introduced only for the first check. A caller that skips getRemovable compiles and
  resets a locked, dirty or unlisted tree. The one caller today asks first. The Shape's row names
  L7.12 as neighbour, where remove still opened with the check, and does not report the divergence.
  — shown — second reader: confirmed: Same defect as R6. The string parameter was there for the
  check this step removes, and the audit's A2 already says 'remove takes the Worktree'. Smallest
  change: `remove: (worktree: Worktree) => Effect<Worktree, ProgramError | WorktreeKeptError>`, the
  caller passing what `getRemovable` answered. — fix: Go back to the trunk's parameter with today's
  answer: `readonly remove: (worktree: Worktree) => Effect.Effect<Worktree, ProgramError |
  WorktreeKeptError>`, and pass the worktree getRemovable answered.

- D3 [design] message application/core/chat/domain/run/run.model.ts:43 — `RunNotFoundError` says `no
  active Run for message <id>`. After L14.9 this is false in the blocked chat, where the message has
  a queued Run the read hides, and it is the only sign the worker logs (`reply skipped`, Info). The
  draft corrects the use case's doc and the glossary, not this text nor the case titles at
  reply-to-message.use-case.test.ts:969 and reply-to-message.handler.test.ts:65. — shown — second
  reader: confirmed: In the blocked chat the only line an operator sees states something false.
  Smallest change, in L14.9: the text `the newest Run of message ${userMessageId} is not active`,
  with its expected text and the two case titles. — fix: In L14.9, text `the newest Run of message
  ${userMessageId} is not active`, with run.model.test.ts:98 and the two titles.

- D4 [design] doc docs/knowledge/database.md:358 — The section Stuck Runs says a Run no worker
  settles leaves its chat `queued`, so every next ask fails `RunActiveError`, and lists the ways
  there. The way this step opens is not listed and contradicts it: the chat reads failed or idle,
  and an ask dies on runs_chat_id_active_index with a 500. The draft does not edit the section. —
  shown — second reader: confirmed: The new way there reads as a failed chat, or an idle one with a
  completed rival, and an ask gets a bare 500. Smallest change: one sentence in Stuck Runs in L14.9
  with that sign and a link to the roadmap item, and the section added to 'Sentences made false'. —
  fix: One sentence in Stuck Runs, in L14.9, naming this way and its other sign, with a link to the
  roadmap item.

- D6 [design] doc docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases.diff:1758
  — The rewritten roadmap item says a Run's time from the database's clock closes both ways. The
  second way now includes a rival that completed: dated at its insert, the stalled retry is the
  newest Run, so the message is answered and billed again. The source's table marks (v) on path P4
  as open. — claimed — second reader: confirmed: It closes the block both ways, but with a completed
  rival a second reply is billed. Smallest change: state that cost beside it. — fix: State the cost
  beside it: closes the block, but with a completed rival a second reply is billed.

- D7 [design] test application/supporting/usage/__e2e__/infra/data/llm-price.repository.e2e.ts:15 —
  `DbTransaction` and its layer in RepositoryTest served only the list case L14.5 deletes. Both stay
  with no user, while L14.14 removes the same pair from the chat's and the Run's repository files. —
  shown — second reader: confirmed: The layer is a leftover of the list case L14.5 deletes. Smallest
  change: `const RepositoryTest =
  LlmPriceRepository.layer.pipe(Layer.provideMerge(DatabaseClientTest))`, the import dropped, in
  L14.5. — fix: `const RepositoryTest =
  LlmPriceRepository.layer.pipe(Layer.provideMerge(DatabaseClientTest))` and drop the import, in
  L14.5.

- D8 [design] doc packages/schema/schema-model.ts:52 — `The minted keys at run time, by the same
  rule` is false after L14.13: the type MintedKeys still leaves out a field the insert alone holds,
  the runtime now generates it. No model has one, and the check's removal is decided; only the
  sentence is wrong. — shown — second reader: confirmed: Same defect as H5, a nit: the two rules
  differ for a field no model has. Smallest change: say in that comment that a field the insert
  alone holds with a default is generated here though the type leaves it out. The doc of
  `generateMinted` ('by the rule `MintedKeys` states') has the same gap. — fix: Reword: `The minted
  keys at run time; a default the insert alone holds would be among them, which no model has.`

- D9 [design] test scripts/__tests__/worktree/remove-worktree.command.test.ts:411 — The kept case
  `reports the tree as it stood after its reset` still answers a prompt through
  layerTerminalTest(['y']), the setup of the removed check after the prompt. Its claim is about the
  reset alone. — shown — second reader: confirmed: A nit: the prompt is setup the case does not need
  once the check after the prompt is gone; nothing is wrong or unproven with it. Smallest change:
  `--yes` over `spawner.layer`, in L14.6. — fix: Run it with `--yes` over spawner.layer, as its
  siblings do.

- D10 [design] message
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:89 — A4's two
  ends are stated without their condition: both happen only where git lists the dead entry before
  the living tree, which in my scratch repository followed the path's order. Otherwise a locked tree
  is refused before its reset and the right branch is named. — shown — second reader: confirmed:
  Both ends need the dead entry to come first in git's list, which followed the paths' order in my
  runs. Smallest change: add that condition to the A4 text and to L14.6's message, together with
  H3's correction of the same paragraph. — fix: Add the condition to the A4 text and to L14.6's
  message.

- D12 [design] doc
  docs/tickets/2026-12-22-1158_chat-domain-unions/research/l14/rare-cases-shape.md:354 — The Later
  line names the unused list form of the chat's and the Run's update, not the mirror this step
  makes: after L14.5 the refresh calls prices.update(list), so the single form of
  LlmPriceRepository.update has no production caller. — shown — second reader: confirmed: After
  L14.5 the single form of `LlmPriceRepository.update` has no production caller either. Smallest
  change: add it to that Later line; the forms themselves are the owner's (part 354). — fix: Add the
  price's single form to that Later line; the forms are the owner's (part 354).

- H4 [hunt] doc docs/knowledge/roadmap.md:632 — The item on a retry overlapped by a newer ask that
  fails becomes false with L14.7, and the draft does not list it. It says 'an older message holds
  the chat's newest Run'; with the retry's Run dated before the limits' check, the newest Run is the
  newer ask's. — shown — second reader: confirmed: What is left after L14.7 is a chat that reads
  failed while the older message's retry is active; the worker still finds that retry ('pickup of A:
  Success'). Smallest change: rewrite the item so in L14.7. — fix: Edit the item in L14.7: the newer
  message keeps the chat's newest Run, and what is left is a chat that reads failed while the older
  message's retry is active.

- H5 [hunt] doc packages/schema/schema-model.ts:52 — Nit. The comment 'The minted keys at run time,
  by the same rule' becomes false in L14.13: for a field the insert alone holds with a default,
  MintedKeys leaves the key out and buildMintedKeys generates it. No model of the app has such a
  field, so nothing breaks today. — claimed — second reader: confirmed: A nit in one comment;
  nothing breaks today. Smallest change: the one-line rewording of D8 in L14.13. — fix: Say in that
  comment that a field the insert alone holds is generated here though the type leaves it out.

## Refuted

- D5: The clock's way was the very case he ruled on. Line 367 can now drop its 'not run': on the
  draft, with the ask dated at 15 s and the retry at 12 s, my probe gave 'retry=queued … chat=failed
  pickup=Failure', and the next ask died on the index. A fourth bullet at line 75 would be a
  courtesy, not a missing cost.

## Not judged

- intent not judged: the draft's Postgres claims (138 to 124 cases run, "all 36 cases stay green"
  with the list's `where` dropped, the blocked-chat probe) and its git scratch runs for A4, as I ran
  no Postgres and no worktree script; `make check` whole, `sh-lint` and the e2e run; the "red"
  column of the removed-cases table, except the settings writer's rows.

- rules not judged: The bodies of the eleven commit messages, which are not written; the gates I did
  not run (link-check, sh-lint, migration-check, api-client-check, the queue and system e2e cases).
  Of the 49 files, none.

- design not judged: whether each commit is green alone and `make check` whole (I ran only the full
  diff); the cases that need floci (files, queues, system); GNU Make 4; the `## Later` lines of
  lab.md the draft says the step ends, read only in part.

- hunt not judged: `apps/e2e` was read, not run (it needs a deployed stage); the GNU Make 4 end of
  `GNUMAKEFLAGS` in `scripts/worktree/worktree.service.ts`; the clock's way to the blocked chat
