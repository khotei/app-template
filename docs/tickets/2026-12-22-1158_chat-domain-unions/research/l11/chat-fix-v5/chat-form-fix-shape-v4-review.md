# The plan check of the chat fix's fourth Shape

Rules and Design (`reviewer`, `opus high`), then a second reader (`opus high`), over the fourth
Shape of the fix of L11: 734,140 tokens. Paths with no folder are the fourth draft's, in the
session's scratch folder; the fifth draft, [chat-form-fix-shape-v5.md](chat-form-fix-shape-v5.md),
takes each finding as the second reader gives it. Each finding as it came.

**12 findings from 2 of 2 reviewers; second reader: 12 confirmed, 0 refuted, 0 unsettled; of a kind never deferred: 0; for the owner: 2**

## Of a kind never deferred

None.

## For the owner

- R5 [rules] rule error-carries-what-its-readers-read (form) v4-commits/commit-L11.9.diff:51 —
  RunNotRetryableError carries no record key and its new text says 'in the chat' without naming
  which. The Shape's reason (:78, the caller holds the chat's id) is not the rule's exception, which
  is for a caller whose own identity is the key. Its neighbours carry a key and name it:
  application/core/chat/domain/chat/chat.model.ts:22,
  application/core/chat/domain/message/message.model.ts:11, and RunActiveError in the same commit. —
  n/a — second reader: confirmed: The text names no record, and the draft's reason is not the
  exception the rule gives. It is a form matter, and runs/error-text.txt shows the api's log line
  does not print the error. Two options for the owner. (1) The error carries the chat's id: a new
  field in the 409 body, so the OpenAPI snapshot and the generated web client change. (2) One detail
  in the rule, that a refusal may leave out a key its caller sent: no wire change, but a printed
  refusal does not say which chat. Until he picks, the smallest change to the draft is a Later line
  naming the rule and this error. — fix: On the owner's word, one of two ends: the error carries the
  chat's id (cost: a wire field, the OpenAPI snapshot, the web client), or the rule's exception
  widens to a key the caller sent. Until then a Later line that names the rule.

- D1 [design] intent chat-form-fix-shape-v4.md:38 — The draft says no question is open, but L11.8
  landing without the guard makes three outcomes worse than the lab's branch today: a rename of a
  chat deleted in the same instant answers 500 where it answered 404; a title's job beaten by a
  rename bills a second title and logs an error; a title's job on a deleted chat logs an error and
  is delivered again. The third draft told the owner the first two costs go with L11.14, which is
  now deferred. Every row L11.8 changes gets worse, so the draft's own runs favour holding it back;
  his explicit order, and origin/main, which already dies on a miss, favour landing it. — shown —
  second reader: confirmed: His order for a missed update that dies stands, and the draft states
  most of the cost at md:56-60. But no record shows him told that these costs now land without the
  guard that was to remove two of them. Two options. (1) Land L11.8 as drawn: his order is done and
  the chat behaves as origin/main does; until the guard, a rename of a chat deleted in that instant
  answers 500, and a title's job beaten by a rename bills a second title and logs an error. (2) Hold
  L11.8 back with the guard and land the other six: nobody sees a change, but the first of his three
  places stays different until the lab's end. Smallest change: put this one question at md:38; I
  would recommend (1). — fix: Put one question to the owner before L11.8 is built: (1) land L11.8
  now as drawn, with the three costs until the guard is decided, as the trunk behaves already; or
  (2) hold L11.8 back with the guard and land the other six, nothing changing for anyone, the first
  of his three places staying different until the lab's end, with no redraw needed.

## Confirmed

- R1 [rules] rule rules-agree-where-they-meet (strict) v4-commits/commit-L11.7.diff:10 — The new
  phrase's 'a value only a new record takes is no schema default' contradicts effect-model-variants,
  which loads with it on domain files and gives a select-only field a constructor default for
  exactly a new record before its first read (.claude/rules/data/models.md:87 and its example at
  :105, 'an order is stored before its review'). Chat.run keeps such a default
  (application/core/chat/domain/chat/chat.model.ts:43) and ChatFactory.createChat does not state it,
  so the drafted factory breaks the letter of its own rule. Not the third review's R7, which was
  about invariant-lives-in-the-schema. — n/a — second reader: confirmed: The phrase, read by its
  letter, forbids the default that effect-model-variants gives a select-only field, and the drafted
  factory leaves that field to the default. effect-model-variants names its narrower case itself, so
  the code is right; only the general phrase claims too much. Smallest change, two words in the one
  phrase: "starts with a stored value none of its inputs holds" and "a stored value only a new
  record takes is no schema default". No other rule is edited. — fix: Limit the phrase to a stored
  value: 'a new record that starts with a stored value none of its inputs holds (an order with no
  note yet), which its model's factory makes and states: such a value is no schema default, which
  every other construction would take unseen, as a field a read alone fills may be.' No other rule
  edited; the file is at 117 of 120 lines.

- R2 [rules] message difference-ends-in-rule-or-code; claim-only-what-was-seen;
  red-test-questions-the-code-first; decision-paragraph (strict (the change names the rule line it
  replaces); form (the edited cases and the Decision paragraphs)) chat-form-fix-shape-v4.md:265 —
  The Shape says what the bodies of L11.8 and L11.10 name and nothing of the other five. L11.7 edits
  a rule, and nothing planned for its message names the replaced clause of business-rule-is-pure,
  the owner's word or the reversal of part 134. L11.8's planned body also omits the cases it edits
  and removes, which the Shape states only at :244-248. — n/a — second reader: confirmed: True as an
  omission in the plan, but no strict rule is broken yet: the cited lines bind the commit messages,
  which are not written, and every fact they need is already in the Shape. Smallest change: one
  sentence at md:265. L11.7's body names the changed clause of business-rule-is-pure, the owner's
  yes (part 414) and the end of part 134 it reverses; L11.8's names the cases of md:244-248 with
  their reason; L11.10's opens "Fixes L2.46: ...". Full drafted bodies are not needed. — fix: Draft
  L11.7's body in the Shape: the clause it changes ('is made by its caller as any other step'), the
  owner's yes, part 134. Add a line per other commit on what its body names: L11.8's edited and
  removed cases with the reason, L11.9's and L11.12's Decision, L11.10's 'Fixes L2.46: ...' opening.

- R3 [rules] message claim-only-what-was-seen (strict) chat-form-fix-shape-v4.md:261 — The subject
  'Make six cases catch a wrong body' counts the six findings, not the cases: seven cases turn from
  green to red (run-limiter, run-factory, run-retry, message.repository.e2e, run.repository.e2e,
  reply-to-message, title-chat), as HA2 is red at two units. — shown — second reader: confirmed: Six
  is the number of findings; the cases that turn from green to red are seven. Smallest change: the
  subject at md:261 becomes "Make seven cases catch a wrong body" (35 characters). — fix: 'Make
  seven cases catch a wrong body' (35 characters).

- R4 [rules] doc one-change-per-commit (strict) docs/knowledge/database.md:98 — After L11.10 the
  sentence 'a message's Run comes from two relations, the newest that answers a user's message and
  the one that wrote an assistant's' is false, as the active Run is read first. The Shape's row 10
  (:167) does not list it among the texts made inexact. The case name at
  application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:969 ('of a message
  whose newest Run is no longer active fails RunNotFoundError') has the same fault. — shown — second
  reader: confirmed: Both texts are inexact after L11.10: the Run nested is the active one, else the
  newest, and a message whose newest Run is failed can still have an active Run and be answered.
  Smallest change, in L11.10 and in row 10: database.md:98 reads "the active one, else the newest,
  that answers a user's message", and the case is named "of a message with no active Run fails
  RunNotFoundError, ...". — fix: In L11.10: 'the active one, else the newest, that answers a user's
  message and the one that wrote an assistant's', and rename the case 'of a message with no active
  Run fails RunNotFoundError, writing nothing and asking no assistant'.

- D2 [design] design chat-form-fix-shape-v4.md:371 — Worth exploring. The reason given for (b) over
  (c), that it alone ends the second billed title and the 500 on a delete, holds only over L11.8,
  which makes both. (c) over the typed miss the tree has today should give every good cell of (b)
  with no read again, no new error and no burst that runs out; the draft does not name this form. —
  claimed — second reader: confirmed: The reason at md:371 holds only while a chat's miss dies as
  L11.8 makes it. Writing only what differs, with the miss left as ChatNotFoundError, should give
  the good cells of (b) with no read again, but that is a derivation, not a run. Its price is that a
  chat's miss stays typed where a Run's dies, plus the caller handing two chats and the rule reword
  that (c) already costs. This touches only the deferred text. Smallest change: one line after
  md:371 naming this form, its price and that it is not run; run it before he is asked. — fix: Add
  form (d), (c) with a miss that stays ChatNotFoundError, to the table at md:353-357 with one run of
  the races, and say at md:371 that the reason holds over L11.8. Its price: a chat's miss stays
  typed where a Run's dies, as under (b), and update-takes-the-record-just-read is reworded, as
  under (c).

- D3 [design] message chat-form-fix-shape-v4.md:56 — The cost table of L11.8 leaves out the reply's
  cut whose chat is deleted: the operator's error line loses the chat's id ('ChatNotFoundError: no
  chat <uuid> of the user' becomes 'NoSuchElementError: NoSuchElementError'). It also does not say
  that the rename's 500 is logged at Info as 'undefined'. 'What anyone can see' (md:281) names the
  second delivery but not the second billed title. — shown — second reader: confirmed: The facts
  hold, though the lost chat id is half covered by the Later line at md:309 and the second billed
  title by the table at md:59. Smallest change: one table row, "the chat of a reply's cut is
  deleted: an error line naming the chat | the same line naming no chat"; "logged at Info as
  `undefined`" beside the 500; and "and a second title billed when a rename beat it" at md:282. —
  fix: Add the cut's row and the Info line to the table, and the second billed title to md:281-282.

- D4 [design] message chat-form-fix-shape-v4.md:300 — The Later line on the hidden Run is true but
  incomplete. Once the hidden Run completes, no Run of the message is active, so the message too is
  read with the failed Run dated later: GET of the messages shows a failed Run on a message already
  answered. md:279-280 promises the retried Run on the message without saying it lasts only while
  that Run is active. — claimed — second reader: confirmed: After the reply lands, GET of the
  messages shows the failed Run again on a message already answered, as on the base, so the commit
  makes nothing worse. Smallest change: "while it is active" at md:280, and in the Later line at
  md:302-304 "a failed Run dated later still makes the chat, and its user message, read as failed".
  — fix: Add the message to the Later line, and 'while it is active' to md:280.

- D5 [design] message chat-form-fix-shape-v4.md:327 — The deferred heading does not read alone. It
  does not say that the operator gets no line in the races of two writers (only Later, md:292-293,
  does). It does not say that the lost update came with this lab, the trunk's update writing only
  the fields it is handed, so a merge before his answer takes the loss to main. It uses 'the first
  of the owner's three places', R1, part 383, part 370 and 'its Unverified above' with no gloss. —
  shown — second reader: confirmed: The part does not read alone, and it leaves out the fact that
  weighs most in his decision: the lab's whole-row write brought the loss, and origin/main does not
  have it. Smallest change, under "The question": the user gets a 200 and the operator no line;
  origin/main writes only the changed fields and loses nothing here; so the answer is due before the
  lab merges into main. Add a few words of gloss beside each number. — fix: Three sentences under
  'The question': what the user and the operator see, that the trunk has no such loss, and so that
  the answer is due before the lab merges to main; and a gloss beside each number.

- D6 [design] doc kernel/data/relations.ts:21 — After L11.10 the comment 'A user's message: the
  newest of the Runs that answer it, ordered by the read' is false in the case the commit repairs,
  and row 10's list of texts made inexact (md:167) misses it. The case title at
  application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:1011, 'of a message
  whose newest Run is no longer active', keeps the same old word. — shown — second reader:
  confirmed: The comment is false in exactly the case L11.10 repairs. Smallest change, in L11.10 and
  in row 10: "A user's message: one of the Runs that answer it, picked by the read's order." The
  case title is the same fix as R4's; do it once. — fix: In L11.10: 'one of the Runs that answer it,
  picked by the read's order', and 'with no active Run' in the case's title.

- D7 [design] doc v4-commits/commit-L11.8.diff:327 — The rewritten sentence of
  docs/knowledge/database.md says that what no where closes is a rename and a reply's cut. The
  title's job and a cut undo each other the same way, so the stated list is incomplete. This is
  about the sentence, not the open window. — shown — second reader: confirmed: The title's job and a
  cut undo each other the same way, so the doc's list is incomplete; the base's sentence had the
  same gap, and L11.8 rewrites that paragraph. Smallest change in commit-L11.8.diff: "What no
  `where` closes: a reply's cut and a rename, or the automatic title, whose reads and writes cross
  in those milliseconds each put back the column the other changed, and the second to commit wins
  both." — fix: Word it: a reply's cut and a rename, or the automatic title, whose reads and writes
  cross.

## Refuted

None.

## Not judged

- rules not judged: the wording of the seven commit bodies (none written out); every Postgres, type,
  lint and unit run in D/runs and D/runs-v4 and the "249 passed" of :275 (read, not rerun); that the
  diffs apply over L9's branch (:269); the deferred part of the Shape (:327-509) and
  commit-L11.14.diff, outside this pass.

- design not judged: the bodies of commit-L11.11.diff and commit-L11.12.diff beyond applying and
  running their unit cases; every integration case (no Postgres started, the draft's runs read
  instead); commit-L11.14.diff's tests as design (L11.14 is deferred; its sources and docs were
  read).
