# The review of L10 as built

Intent (`reviewer`, `opus medium`), Rules, Hunt and Design (`reviewer`, `opus high`), an outside read
by the `code-review` skill's brief (`general-purpose`, `opus high`; the skill gave no findings, so the
pass is that agent's own reading for correctness bugs), then a second reader (`opus high`) on every
finding: six agents, 1,310,327 tokens. The range is `77366f6d93..d4a3133a01` outside `docs/tickets/`,
thirteen commits, `L10.13` to `L10.24` and `L10.27`, 31 files, +443 −400. Each finding as it came,
with the second reader's verdict.

**11 findings from 5 of 5 reviewers; second reader: 11 confirmed, 0 refuted, 0 unsettled; of a kind never deferred: 0; for the owner: 3**

## Of a kind never deferred

None.

## For the owner

- I2 [intent] intent docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:23 — With Decision 7's
  sentence added as written, the Intent's 'Users and operators see' paragraph still contradicts the
  code: it says the refusals and the limits stay the same, though the text's limit now counts code
  points and the over-long text's issue message changed; it counts 38 span names gone and 22 new
  where the tree gives 40 and 24 (ChatHandler.ask to askMessage, ChatHandler.retryRun to
  retryMessage), two that follow an operation's name and not a unit's; and Decision 7 (lab.md:4908)
  names chats.retryMessage alone, leaving chats.askMessage unsaid. — shown — second reader:
  confirmed: Adding Decision 7's sentence as settled leaves the Intent wrong in three places: the
  span count, the unnamed `chats.askMessage` (chosen later, part 438), and "the limits … stay the
  same". Decision 7 already plans the retry's span, but not the ask's. Smallest fix at L10's close:
  write 40 gone and 24 new, name both operations in Decision 7's sentence, and except the text's
  count and its issue message from "stay the same". This edits the Intent and a sentence settled by
  part 435, so it needs his yes. — fix: At L10's close: except the text's count and its issue's
  message in the 'stay the same' sentence, write 40 gone and 24 new with the two ChatHandler spans
  named, and name both chats.askMessage and chats.retryMessage in Decision 7's sentence.

- H3 [hunt] data-loss application/core/chat/domain/message/message.util.ts:9 — Pre-existing, not
  added by the range: a text with a lone surrogate (`x\ud83dy`) is answered 202 with the text as
  sent, while Postgres stores U+FFFD in its place, so every later read, the reply and the retry get
  another text and nothing is logged. The doc on the line says the pattern admits only a text
  Postgres can store. — shown — second reader: confirmed: A text with half a surrogate pair is
  accepted, and Postgres keeps U+FFFD in its place, so the 202's text differs from every later read.
  The doc "A text Postgres can store: no NUL character"
  (application/core/chat/domain/message/message.util.ts:8) is therefore too wide. Only malformed
  Unicode is altered, before it is stored, so this is no loss of stored data and can go to `Later`.
  Smallest fix: `/^[^\0\ud800-\udfff]*$/u`; run alone, it refuses the lone surrogate and U+0000 and
  takes emoji, a joined family and 20,000 emoji. It changes the `pattern` published in openapi.json
  for the text and the title, so it is the owner's choice. — fix: For Later, the owner's choice as
  it changes the published pattern: `/^[^\0\ud800-\udfff]*$/u`, which refuses a lone surrogate and
  U+0000 and takes emoji (the pattern alone was run).

- D1 [design] wiring packages/aws/queue/queues.ts:227 — Strong. `Complete` guards only `map` and
  `fromConfig`, so a queue added to `AppQueues` without its `.handle` raises no error in
  apps/queues/app.queues.ts, where the reader adds it. The errors land in
  apps/workers/workers.layer.ts, workers.main.ts and apps/e2e, the first being one about `unknown`
  channels. docs/knowledge/aws.md:217 says typecheck asks for the handler in app.queues.ts, and
  `pollQueues` carries an identity `map` with a comment only to reach the guard. — shown — second
  reader: confirmed: The missing handler is already refused by tsc, so no wrong wiring compiles.
  What is true is narrower: the error lands in the consumers and not in app.queues.ts, where
  docs/knowledge/aws.md:217-218 says typecheck asks for it. `Strong` is too high; it is `Worth
  exploring`. Smallest fix: the type-only `this` parameter on `QueueHandlers.provide`
  (packages/aws/queue/queues.ts:227), with the docs of `Complete` and `provide`. Dropping the
  identity `map` is optional and changes the `pollQueues` body and comment the settled Shape drew.
  Since the Shape says packages/ needs no change of code and shows this guard failing in
  apps/workers, the owner picks it. — fix: Add `this: Complete<Q, H, E, R, S> & this` as the first
  parameter of `QueueHandlers.provide` (type only) and update the docs of `Complete` and `provide`.
  Optionally let `pollQueues` loop over `AppQueues.handled` and drop the identity `map` with its
  comment. Cost: `provide` can no longer be called before the last `.handle`, which no code does
  today.

## Confirmed

- I1 [intent] message claim-only-what-was-seen (strict) apps/web/shared/api.generated.ts:212 — The
  message of L10.15 (57da24d96a) says six exported pairs ChatsRetryRun... became
  ChatsRetryMessage...; the commit renames seven (PathParams, 202, 400, 401, 404, 409, 429). The
  Shape's Decision 1 table holds the same false count. — shown — second reader: confirmed: Seven
  pairs were renamed, not six. Same defect as R1, H2 and D3. Smallest fix: one sentence in the PR's
  description (or the next commit's message), "L10.15 renames seven exported pairs, not six", with
  no commit rewritten. The Shape's table can take the same number at the close. — fix: Correct the
  count to seven in the next commit's message or the PR's description, as L10.27 did for L10.14.

- I3 [intent] doc docs/knowledge/roadmap.md:891 — The anchor apps/workers/workers.layer.ts:40-43,
  which stood for the Anthropic client's layer and still overlapped it at 77366f6d93 (lines 42-45),
  lands on MinimumLogLevelFromConfig, DatabaseClient.layer, a bracket and a blank line since L10.16
  removed six lines above it. — shown — second reader: confirmed: The anchor points at the wrong
  lines since L10.16. Smallest fix: write `apps/workers/workers.layer.ts:36-39`, or drop the line
  numbers. A search of docs/knowledge for line anchors into workers.layer.ts, chat.http.ts and
  chat.handler.ts finds only this one. — fix: Write workers.layer.ts:36-39, or name the file without
  lines.

- R1 [rules] message claim-only-what-was-seen (strict) apps/web/shared/api.generated.ts:214 — The
  message of 57da24d96a (L10.15, body line 10) says six exported pairs `ChatsRetryRun...` became
  `ChatsRetryMessage...`; seven did: PathParams, 202, 400, 401, 404, 409, 429 (lines 214 to 238).
  The Shape's Decision 1 table carries the same wrong six. — shown — second reader: confirmed: Same
  defect as I1, H2 and D3: seven pairs, not six. Fix: one correcting sentence in the PR's
  description or the next commit's message, and no rewritten commit. — fix: State "seven, not six"
  in the next commit's message or the PR's description, as L10.27 did for L10.14; rewrite no commit.

- R2 [rules] message claim-only-what-was-seen (strict)
  docs/tickets/2026-12-16-1949_rules-cleanup/research/check-code-unseen-r2.md:43 — The message of
  3ae5f45cac (L10.20, body line 11) says a search of the tracked files for the old path finds none
  but this ticket's own records; at that commit `apps/queues/queues.ts` also stands in 19 files of
  two other tickets (17 of 2026-12-16-1949_rules-cleanup, 2 of 2026-12-18-1411_rules-alignment). No
  code, config or knowledge doc holds it, so only the sentence is wrong. — shown — second reader:
  confirmed: The old path also stands in 19 record files of two other tickets. No code, config or
  knowledge doc holds it, so only the sentence is false. Smallest fix: in the same correcting text
  as I1, "none but the tickets' records". The records stay as they are. — fix: Correct it in the
  same next text as R1: "none but the tickets' records". The records themselves need no edit.

- H1 [hunt] test apps/web/__tests__/web.layer.test.ts:47 — The page case's pattern runs past the
  root element's own closing tag, so an outlet placed in a sibling of the same tag on one line
  (`<main id="root"></main><main><!--app-html--></main>`, or two divs) fills the page outside the
  element the browser hydrates and the case stays green. L10.19's message says the outlet outside
  the element turns it red, which holds only when no sibling of the same tag follows. — shown —
  second reader: confirmed: The case misses one form of the break: the outlet in a following sibling
  of the same tag on the same line. L10.19's "the outlet outside the element … red" is true of the
  form it ran, not of every form. Smallest fix, one line at apps/web/__tests__/web.layer.test.ts:47:
  `<(\\w+)\\b[^>]* id="${rootId}"[^>]*>(?:(?!</\\1>).)*<p class="health">API status: checking…</p>`.
  It would go falsely red if the page later nested and closed the root's own tag before the health
  line. Minor, as index.html is one short file edited by hand. — fix: Stop at the first closing tag:
  `<(\\w+)\\b[^>]* id="${rootId}"[^>]*>(?:(?!</\\1>).)*<p class="health">API status: checking…</p>`.
  The `\\b` is needed, else `\w+` backtracks. Run in the copy: the right document and a div root are
  green, both sibling breaks are red.

- H2 [hunt] message claim-only-what-was-seen (strict) apps/web/shared/api.generated.ts:212 —
  L10.15's message (57da24d96a) says six exported pairs `ChatsRetryRun...` were renamed; there are
  seven (PathParams, 202, 400, 401, 404, 409, 429). The Shape's table repeats six. L10.27's count of
  eight for the ask is right. — shown — second reader: confirmed: Same defect as I1, R1 and D3:
  seven pairs, not six. Fix: one correcting sentence in the PR's description. — fix: Correct the
  count in one sentence of the PR's description, as the commit stands.

- D2 [design] test apps/api/__tests__/chat/chat.handler.test.ts:465 — Worth exploring. The four
  not-found rows each write out the same five-line recorder, and `listChats`, `createChat`,
  `deleteChat` and `retryMessage` write the same body again, so the service method each endpoint
  must call is buried in repeated setup. — shown — second reader: confirmed: The repetition is real,
  but it breaks no rule: every case is right as it stands, and the gain is a few lines and shorter
  rows. It is optional. `test-support-lives-with-its-users` lets a file declare its doubles, and
  `minimal-inside-each-unit` lets copies differing only in a value be merged without a proposal. If
  taken, name it by the project's word for a recorder, `record…` (`recordChatReads`,
  `recordMessages`), for example `recordCalls(calls, answer)`, not `recording`. — fix: Declare in
  the file `const recording = <A, E>(calls: Array<unknown>, answer: Effect.Effect<A, E>) => (where:
  unknown) => Effect.sync(() => void calls.push(where)).pipe(Effect.andThen(answer))`, and write
  each row as `userChats: { getChat: recording(wheres, Effect.fail(new ChatNotFoundError({ id:
  chat.id }))) }`. `askMessage` and `renameChat` take two arguments and keep their bodies.

- D3 [design] message claim-only-what-was-seen (strict) apps/web/shared/api.generated.ts:206 —
  L10.15's message says six exported pairs `ChatsRetryRun...` were renamed. The commit renames
  seven: PathParams, 202, 400, 401, 404, 409, 429. The Shape's Decision 1 table (lab.md:4895)
  repeats the six. — shown — second reader: confirmed: Same defect as I1, R1 and H2: seven pairs,
  not six. Fix: state seven in the PR's description and leave the commit as it is. — fix: State the
  right number, seven, in the PR's description, which the trunk keeps; leave the commit as it is.

## Refuted

None.

## Not judged

- intent not judged: `apps/e2e/api/chat.e2e.ts` and `apps/e2e/testing/stand.test-layer.ts` were
  read, not run, as the brief asks; the 619 unit and 170 e2e totals, `make api-client-check` and the
  red runs the messages report were not repeated.

- rules not judged: none of the changed files; `apps/web/shared/api.generated.ts` and
  `apps/rest-api/openapi.json` were read as generated output, by their changed names and references
  alone.

- hunt not judged: `docs/knowledge/architecture.md` and `docs/knowledge/aws.md` beyond the names the
  range changes; `apps/web/__tests__/vite.config.test.ts`, read and run green, with no wrong body
  tried.

- design not judged: `apps/web/shared/api.generated.ts` and `apps/rest-api/openapi.json` beyond
  their diffs and names (generated); `apps/e2e` was read and type-checked, not run.

- outside not judged: The code-review skill gave no findings, so its multi-pass review did not
  happen; this is one reader's pass for correctness bugs only. I did not judge project rules,
  naming, design or docs style. Not run: the type checker, lint, `make check`, `make
  api-client-check`, `make api-snapshot`, any e2e case, and the workers' process itself. The e2e
  changes (apps/e2e, workers.test-layer.ts) were read only. I made no mutation probes, so the "Seen"
  claims in the commit messages are not re-verified. docs/tickets/ was not read. The docs/knowledge
  changes were read as a diff, and only their stale names were searched for.
