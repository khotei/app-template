# The plan check of L10's third Shape

Rules and Design (`reviewer`, `opus high`) over [apps-shape-v3.md](apps-shape-v3.md) and its
twelve diffs, then a second reader (`opus high`) on every finding: three agents, 682,936 tokens.
Each finding as it came, with the second reader's verdict.

**10 findings from 2 of 2 reviewers; second reader: 9 confirmed, 1 refuted, 0 unsettled; of a kind never deferred: 0; for the owner: 1**

## Of a kind never deferred

None.

## For the owner

- D4 [design] design one-concept-one-form (form) apps/rest-api/chat/chat.http.ts:49 — Worth
  exploring, a question for the owner. After `retryMessage`, every operation is the controller's
  method with the group's noun `Chat` dropped, except `ask`, whose method is `askMessage`. A
  client's author reads `chats.ask` beside `chats.retryMessage` for two acts on a message. — claimed
  — second reader: confirmed: The uneven pair is real, but `ask` is no mistake: the glossary's entry
  Ask names this very endpoint and `AskMessageUseCase.ask`. Renaming it would be a fourth change of
  the contract, beyond the three he settled, so only he can choose it. Smallest change: one line in
  the draft that puts it to him, recommending that `ask` stays as the glossary's act; no code. It
  can still change after a deploy, as an operation's name alters neither path nor bytes. — fix: Ask
  the owner whether the ask is also named `askMessage`, in the commit that names `retryMessage`,
  while nothing is deployed and the client is regenerated anyway. Cost: a fourth contract change,
  the span `ChatHandler.ask`, and ten calls in tests. Leaving `ask`, the glossary's own act, is a
  sound answer too.

## Confirmed

- R1 [rules] message removed-case-leaves-its-claim-proven (strict) apps-shape-v3.md:177 — The commit
  plan fixes subjects only. The table of removed or replaced cases (line 165) shows what proves each
  claim, but no line says it goes into the commit messages, where the rule asks for it: "the
  change's message names it". — n/a — second reader: confirmed: The proofs exist in the draft, but
  it never says the commit messages carry them. Smallest change: one sentence under the commits
  table, saying that the messages of the L10.6, L10.7 and L10.8 diffs each carry their own rows of
  that table. The second rule cited, red-test-questions-the-code-first, does not bind WebApp.layer:
  commit-L10.8.diff touches test files alone, so no source change turned that case red. Its row
  belongs in the message under the first rule. — fix: State that the messages of L10.6 and L10.7
  carry their rows of the table, and that the message of L10.8 names the edited WebApp.layer case
  and why (red-test-questions-the-code-first, form).

- R2 [rules] rule one-concept-one-form (form) v3-commits/commit-L10.2.diff:9 — The new constant
  askPath (chat.handler.test.ts:49 as the diffs leave it) holds the ask's path, while four rows that
  ask the same endpoint still write it in place (:219, :249, :269, :289). One file then has two
  forms, and the agreeing neighbours write the path in place. — shown — second reader: confirmed:
  One file writes the ask's path in two forms, and the draft adds the second. Form only, no
  behaviour at stake. Smallest change: `path: askPath` in the four ask rows (:219, :249, :269,
  :289). Lines 340 and 475 read the messages list, a different operation on the same URL, and stay
  as they are. — fix: Read askPath in those four rows too, or drop the constant and write the path
  in place.

- R3 [rules] rule comment-says-why (form) v3-commits/commit-L10.8.diff:44 — The body comment "A port
  no process listens on now." (vite.config.test.ts:35 as the diffs leave it) was the doc of
  findFreePort. In the body it says what the next statement gives, not why. — n/a — second reader:
  confirmed: In the body the comment only names the value, which the removed name findFreePort used
  to do. Form only. Smallest change in the L10.8 diff: rename `port` to `freePort` in that case,
  with its two readers (the WEB_PORT stub and the port assertion), and drop the comment. — fix: Name
  the value freePort and drop the comment.

- R4 [rules] doc module-publishes-a-small-surface (form) apps-shape-v3.md:211 — The draft cites
  module-publishes-a-small-surface for unexporting ApiCompletedRun and ApiAssistantMessage. The rule
  binds what an entry exports, and these two leave chat-api.model.ts, a file behind the entry
  apps/rest-api/index.ts, which never listed them. Of row 10's names only ApiChat was exported by
  the entry. — shown — second reader: confirmed: The pick is right and its cited reason is wrong:
  the rule covers ApiChat leaving the entry (RB1), not two names an entry never listed. Smallest
  change: on line 211 replace 'by `module-publishes-a-small-surface`' with 'as each is read in its
  own file alone'. No code changes. — fix: Give the reason as "read in their own file alone"; for
  the type aliases nothing reads, cite dead code in minimal-inside-each-unit.

- R5 [rules] message commit-format (form) apps-shape-v3.md:191 — Three subjects name one of several
  unrelated changes. L10.12 also renames Apps and Browsers to AppsTest and BrowsersTest. L10.11 also
  drops the doc of WebApp. L10.8 also runs the health suite in turn, moves two test files and
  inlines findFreePort. — n/a — second reader: confirmed: The facts hold, though the draft's rows 8
  and 10 do name every part, so nothing is hidden from the owner. What is missing is only a note on
  the bodies. Smallest change: extend the sentence added for R1, so that the bodies of L10.8, L10.11
  and L10.12 also name the parts their subjects leave out. — fix: Name the other parts in the body
  of each of the three commits.

- D1 [design] test test-checks-a-requirement (form) apps/web/__tests__/web.layer.test.ts:46 —
  Strong. The case now runs over the real index.html but its pattern pins the tag and the whole
  opening tag (`<main id="root">`), so adding a class to <main> or using a <div> turns it red
  although the page is still filled under rootId, which is all the case claims. — shown — second
  reader: confirmed: The case claims the ids the browser looks up, yet also pins the tag and its
  lack of attributes; before, the tag was the test's own template, now it is the real document's.
  Form only. Smallest change: let any tag hold the id. A plainer pattern than the one proposed gave
  the same results on the same five documents, without pinning the page's inner `<div>` or comments:
  new RegExp(`<(\\w+)[^>]* id="${rootId}"[^>]*>.*<p class="health">API status:
  checking…</p>.*</\\1>`). — fix: Match the element by its id alone: new RegExp(`<[^>]*
  id="${rootId}"[^>]*>(?:<!--[^>]*-->)*<div>.*<p class="health">API status: checking…</p>`).

- D3 [design] design minimal-inside-each-unit (form)
  application/core/chat/__tests__/testing/chat-queue.test-fake.ts:23 — Worth exploring. Row 11 drops
  `layerMessageQueueTest` and rewrites that function's body by hand (`MessageQueue.layerSends(…, ()
  => Effect.succeed({ send }))`) only because it is not handed the queue, diverging from the
  neighbour the row names with no reason given. — shown — second reader: confirmed: The facts hold,
  but the drawn code breaks no rule: it takes the neighbour's own form, a stub over the public
  `MessageQueue.layerSends`, and the neighbour offers no queue to read. The alternative works too,
  at the cost of widening a shared helper of packages/ for one reader. Smallest change: one clause
  in row 11, 'over `layerSends` directly, as `layerMessageQueueTest` does not hand its `send` the
  queue'. The code change is optional. — fix: Let `layerMessageQueueTest`
  (packages/aws/queue/__tests__/testing/queue.test-fake.ts:9) hand its `send` the queue as a second
  argument, and keep the refusing double over it: `layerMessageQueueTest(chatQueues, (_, { queueName
  }) => …)`.

- D5 [design] test assertion-sees-what-it-claims (form)
  apps/api/__tests__/chat/chat.handler.test.ts:130 — Speculative. The refused-payload table computes
  its expected path from the input, `[Struct.keys(body)]`, using a list of keys as one path. It is
  right only while each body has exactly one key; a row with two keys would expect a nested path. —
  claimed — second reader: confirmed: The expected path is computed from the input and is right only
  for bodies of one key. All six rows have one key, and a row with two fails loudly instead of
  passing wrongly, so nothing is hidden today and no clause of assertion-sees-what-it-claims is
  broken. It is a matter of plainness. Smallest change, optional: give each row `field: 'text'` or
  `field: 'title'` and assert `[[field]]`. — fix: Give each row its `field` ('text' or 'title') and
  assert `[[field]]`, so the expected value is stated in the row.

## Refuted

- D2 [design] design one-concept-one-form (form) apps/api/__tests__/testing/api.test-layer.ts:64 —
  Worth exploring. `recognised` and `unrecognised` double `IdentityAuthenticator.authenticate`
  alone, while the service has another method named `recognise`, which never refuses (it registers a
  new user). The name points at the method the double lacks, beside `newcomer` and `known`, which do
  double `recognise`. — shown — second reader: refuted: `recognised` and `unrecognised` are the
  domain's words for a browser whose secret is or is not known, and their docs say which method they
  double. Naming them after the method would undo the settled end of RD5 for a matter of taste. No
  change of the draft. — fix: Name the pair for the method it doubles, `authenticated` and
  `unauthenticated`. The owner was told the drawn name in part 292 and did not object, so propose
  it.

## The `Assumed:` lines, tagged by the Rules pass

- open: line 209, L10 takes the refusing double of application/. No rule settles which step takes
  it. lab.md's Later (the item from L8's build) only proposes "the double with L10".
  `behaviour-only-as-asked` does not bind it, as a double adds no behaviour. It needs the owner's
  taste on scope: no assertion reads the queue's name today, so the gain is a truthful double and
  the cost is one more file outside apps/.

- open: line 211, `ApiCompletedRun` and `ApiAssistantMessage` stop being exported. The cited
  `module-publishes-a-small-surface` binds an entry's exports, and these two sit in a file behind
  the entry (R4). Both are read in their own file, so they are not dead code under
  `minimal-inside-each-unit` either. It needs taste; nothing speaks against pick (a).

- open for its first half: line 210, the doc at packages/aws/queue/queues.ts:74. It is false today,
  as `QueueHandlers` has no `poll`, but no rule says which step corrects it, and lab.md's Later
  proposed "L9 or the roadmap". It needs taste on scope; nothing speaks against pick (a).

- decided for its second half: line 210, docs/knowledge/architecture.md:334.
  `one-change-per-commit`: one deliverable unit, "its tests and docs with it". The cell gives the
  list a `poll(urls)`, "a process's long polls of every queue", which is the work `pollQueues` takes
  in the same commit.

- decided: line 212, emoji and letters show the limit. `test-checks-a-requirement` (strict): "the
  last value accepted and the first refused", "each by the case that can show it". By the draft's
  own run, only the letters refuse a limit of 40,000 UTF-16 units.

- decided: line 213, the api's case checks the field and does not tell U+0000 from a missing key.
  `rule-tested-once-at-its-lowest-unit`: the rule is proved at
  application/core/chat/__tests__/domain/message/message.model.test.ts:25 and
  domain/chat/chat.model.test.ts:34. `assertion-sees-what-it-claims`: the issues of a decode are
  compared by "the path of each field refused".

- decided: line 214, the health suite runs in turn. `case-owns-its-environment` (strict): a suite
  "runs its cases one after another and says so", and a value only a runtime global carries is
  "stubbed inside the case and restored after it". The root CLAUDE.md gives the form `describe(name,
  { concurrent: false }, …)`.

- decided: line 215, `pollQueues` is a value and the double is `unrecognised`. The name `pollQueues`
  is the owner's (part 274, answer 18). `verb-marks-the-kind-of-work` leaves out "a value that is no
  function", and `AppEnv.logSource` (kernel/config/app-env.ts:78) is the same form
  (`one-concept-one-form`). `unrecognised` follows the root CLAUDE.md: "an anonymous browser
  recognised by its user secret". lab.md:7087 records that both stand.

## Not judged

- rules not judged: the bodies of the twelve commits and the PR's text (none is drawn); the e2e run
  of apps/e2e/api/chat.e2e.ts and apps/e2e/testing/stand.test-layer.ts (read, type-checked and
  linted, not run)

- design not judged: `application/` code of the fix `L11.7` and the drafts of the steps after L12,
  which the brief kept out of reach; `docs/knowledge/architecture.md` and `aws.md` only at the lines
  the diffs change; `apps/web/shared/api.generated.ts` only for its names; `apps/e2e` read, not run;
  hydration in a browser and the language model not run.
