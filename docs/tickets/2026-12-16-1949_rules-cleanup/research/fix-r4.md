# Round 4: one pass of edits to the clauses that still fail

Lab `rules-cleanup`, step L1, 2026-12-17. Tree `/Users/v/lab/app-template` at `bdc0d0d113`
(`git rev-parse --short HEAD`), `git status --porcelain` empty before and after; nothing written in
the tree. Edited copies: `scratchpad/audit/consolidated-r4/` (from `research/consolidated/`) and
`scratchpad/audit/tiers-r4.md` (from `research/tiers.md`). Inputs: the seven rule files and
`tiers.md` read whole; the FALSE, TWO-READINGS and tier sections of `research/tier-replay-seen.md`,
`tier-replay-unseen.md`, `tier-replay-fresh.md`. Today's `.claude/rules/` were not used.

## Answer

23 false or two-way items in the three replays. **14 edits of text** (9 Applicability, 4 tier,
1 neighbour test) close 17 of them to one reading; **3 are owner's calls** (text left); **3 are
drifts** where the rule is right and the code moved (text left; a `Later` line would make each
TRUE). 17 rows below, under the 20 limit. No rule added or deleted. Two of the 17 items (fresh W4,
W5) close toward the flag: the finding now stands one way, and the code lacks the case it asks
for.

## Edits

Ids: `seen`, `unseen`, `fresh` name the replay file; F/W/T-x the finding there.

| # | rule id | kind | before (quote) | after (quote) | findings closed | still flagged | no longer flagged |
|---|---|---|---|---|---|---|---|
| 1 | data-and-deploy › invariant-held-by-the-database | applicability | Applicability ends "…Object storage, which no foreign key reaches, takes none." The Requirement lists three kinds of child ("a child that dies with its parent: `ON DELETE CASCADE`; a child that a total over a past period sums…; a child counted only while it is in flight…") and is silent on a child of none of them | added: "A delete action is chosen for the deletes something runs: where nothing the system runs (no flow, no script) deletes the parent, a child that no total sums may keep a foreign key with no delete action, whose only effect is to refuse such a delete loudly; a child a total sums takes no delete action wherever it stands." | unseen T-d (`kernel/data/chat/chat.table.ts:24-26`; own source deletes chats, never users: `git grep -nE "delete\((users\|chats)\)" -- '*.ts'` outside `repos/` → only `chat.repository.ts:67`) | a charge summed by a monthly quota declared `ON DELETE CASCADE`, whether or not anything deletes its customer; work counted while in flight with no cascade, under a parent a flow deletes | a child no total sums, under a parent no flow or script deletes, declared with no delete action |
| 2 | tests › assertion-sees-what-it-claims | applicability | Requirement "a failure is compared whole, never by its message, its tag or its class alone", with no case for a failure a test cannot build whole | added case: "a failure that holds what a library or a backend writes (a driver's refusal and its cause, the messages of a decode's issues), which a test cannot build whole or would restate: by its kind and every part of it the code's own declarations decide (the name of the constraint that refused, the path of each field refused), so that no other failure of that kind passes;" | seen W1 (`chat.handler.test.ts:93-101`), unseen F-b (U20 `user.repository.e2e.ts`, U21 `run.entity.e2e.ts`), fresh W3 (`llm-usage.table.e2e.ts:66-67,75-76`) | a database refusal asserted by its kind alone (`reason._tag === 'ConstraintError'`, any constraint passes); an error class of the codebase with fields compared by its tag alone | a database refusal asserted by its kind and the refusing constraint's name in its cause; a decode failure asserted by the paths of its issues |
| 3 | data-and-deploy › repository-question-is-a-where | applicability | "a read or a write takes a where typed from the entity, one of its record keys required, or, for a read over every user's records, the bound that narrows it (a lower time), so no where matches every row" | added case: "a table whose rows belong to no user and do not grow with use (a catalogue: one row per currency, per plan, per product offered) may be read whole by a select-many that takes no where: what it returns is bounded by the catalogue, and no user's records cross into it;" | unseen F-a (`llm-price.repository.ts:24,50-53`) | a select-many with no where over users' orders, or over an append-only log that grows with use; any write with no record key | a select-many with no where over a price list of one row per product |
| 4 | principles-structure › one-owner-per-record | applicability | Subject: "A repository is the data access object of one table or one object store"; no case for a stored row no model declares | added: "A stored row that no model declares and that is written only with its parent's record, in that record's own write (a credential stored with its user, the join row of a link), is part of the parent's kind of record, and its table part of the parent's storage: the parent's record owner owns it, and the parent's repository reads and writes it. Written apart from that write, it is a kind of its own." | unseen T-a (U1 `user-store.service.ts:41-48`, U11 `user.repository.ts:17-18,29-32`) | a second service that inserts or deletes such rows itself; such a row written apart from its parent's write with no record owner of its own | a user's record owner that writes the user and its credential row in one write, through the one repository of the user's storage |
| 5 | effect › error-carries-what-its-readers-read | tier | tiers.md: "Strict: keeps the record key and the client's report as text or `cause`. Form: fields, wording" | tiers-r4.md: "Strict: an error that re-types an outside client's failure keeps the client's report as text or `cause` (the only evidence of that failure). Form: the record key and the other fields, the text's wording and getter (a missing or other key costs an operator's reading; the flow's ids sit on every line by log-recover-annotate-apart)". Rule text unchanged: the two are separate bullets | unseen T-b (`run-limit.model.ts:9-13`, which key a quota refusal carries); unseen §8 | an error that re-types a client's failure and drops both its message and its cause (strict); an error with no key where two agreeing neighbours that faced the choice carry one, e.g. seen T4 against `RunActiveError { id }`, `RunStartedError { id }` (`run.model.ts:58,65`) | which key a quota refusal carries, where no neighbour in its module faced that choice |
| 6 | effect › absence-spelled-by-its-kind | applicability | "A library's own types keep the spelling its API demands." | added: "An object built as a library's input keeps the spelling the library's type declares: where that type admits `undefined` on a key (`key?: T \| undefined`), the key may carry `undefined`, which the library accepts as no value. An object of the codebase's own type never does, as a key set to `undefined` is seen by `in`, by a listing of keys and by a spread, which overwrites a present value." | unseen T-c (`s3.client.ts:69-75`; the SDK declares `ContentDisposition?: string \| undefined` in `PutObjectRequest`, `node_modules/.bun/@aws-sdk+client-s3@3.1161.0/…/models_0.d.ts:15132`, same line in 3.1154.0) | `{ id, note: undefined }` built as the codebase's own type, or spread over a value of it | an SDK request's input built with a key set from `Option.getOrUndefined`, where the SDK's type admits `undefined` |
| 7 | effect › absence-spelled-by-its-kind | applicability | Requirement "never with `{ note: undefined }`, a ternary on `undefined`, a cast or `!`"; no statement of which cast | added: "The cast and the `!` it bans are those that drop from a value's type an absence the type checker sees (`undefined`, `null`, an optional key), by `as`, `!` or a library's own cast. A cast that only restores keys a generic type loses, and makes present no key or value the checked type held as possibly absent, spells no absence and is outside this rule." | fresh W1 (`schema-row-codec.ts:81`: `Struct.pick` over a computed key list is typed `Simplify<Pick<S, Keys[number]>>`, `repos/effect/packages/effect/src/Struct.ts:226-230`, effect 4.2.1; the cast widens it to `Partial<A> & Pick<…>`) | `value as string` over `string \| undefined`; a library's `.as<string>()` over a possibly absent output (fresh T5 stays TRUE); `user!.id` | a cast that types a pick over a computed key list as a partial of the generic type |
| 8 | principles-roles-naming › error-channel-holds-what-callers-settle | tier | rule: "A failure is never a `throw`, and never an empty value that carries no reason."; tiers.md: "Strict: a settled failure is typed, never a defect, throw, empty value, `unknown`" | rule: "A failure is never an empty value that carries no reason. A failure some caller settles is never a `throw`; one no caller settles is not thrown either, but raised as a defect."; tiers-r4.md: "Strict: a failure some caller settles is typed, never a defect, a `throw` or `unknown`; no failure is an empty value. Form: a failure no caller settles raised as a defect rather than thrown (a throw there ends the work as the defect would); flat classes, no re-wrap, unions…" | unseen T-e (`apps/web/app/main.ts:10-11`; the sentence belonged to no tier clause) | a service that throws a not-found its caller catches to answer 404; a parse that returns `undefined` for a failure | a program's top-level `throw` before any effect runs, for a failure no caller settles (now read against neighbours) |
| 9 | principles-structure › parameters-readable-at-the-call | tier | tiers.md: "Strict: no two positional parameters of one type that can swap unseen (wrong data). Form: the two-positional limit, the options object, the smallest whole value" | tiers-r4.md: "Strict, outside test code: …(wrong data). Form: …; and the whole rule in test code, which writes no data a system keeps (a swap there turns its case red, or is the test rules' matter)". Rule text unchanged | fresh F1 (`start-app.command.test.ts:35`) | a service's `charge(customerId: string, merchantId: string)` | a test helper `buildRun(command, mode: string, stage: string)` that builds an expected value (read against neighbours) |
| 10 | tests › backend-behaviour-proven-on-the-backend | applicability | "each constraint the schema adds (a check, a unique or partial index, a foreign key's delete action) has its case" | added: "A foreign key's delete action is the outcome its parent's delete has where a rule chose one: the children dropped (a cascade), or the delete refused because a total sums the children (no delete action, kept for that); each has its case. A foreign key no rule gives a delete outcome has its case in the insert it refuses." | fresh W4 (`llm-usage.table.ts:38-41`): now one reading, and it flags: the summed child's refused delete has no case (FALSE by the count until a `Later` line records it) | a summed child's table whose tests never delete its parent and see the refusal (a later change to a cascade would drop counted rows unseen) | a child with no delete action that no rule binds (a chat under a user nothing deletes), with only its refused insert as a case |
| 11 | tests › test-checks-a-requirement | applicability | "What a backend decides … is the code's behaviour; where and how that is proven is not covered here, nor at which unit a case sits." | "…is the code's behaviour, and its edges take their cases here as any rule's do (a check over a limit: the last value accepted and the first refused); over which backend and through which entry those cases run is not covered here, nor at which unit a case sits." | fresh W5 (`llm-usage.table.e2e.ts:40-61`): now one reading, and it flags (no case writes `0`; FALSE by the count until recorded) | a table's test that shows a `>= 0` check refusing `-1` with no case accepting `0` | none: the edit closes reading B (that "where and how" handed the edges to the backend rule); the clause's reach is what reading A gave it |
| 12 | tests › backend-behaviour-proven-on-the-backend | applicability | "atomicity: the backend made to refuse one write, then nothing of the flow found kept." | added: "The unit that runs transactions, whose contract is a rollback on any failure of the work handed to it, shows its atomicity by a failure the case raises inside that work: a backend's refusal is one such failure, and no flow's write exists there to refuse." | fresh W6 (`packages/db/__e2e__/db-transaction.e2e.ts:37-69`; the pinned `withTransaction` rolls back on any failed exit, `repos/effect/packages/effect/src/sql/SqlClient.ts:820-850`, effect 4.2.1) | a service flow's atomicity case that fails the flow by a raised failure instead of a write the backend refuses | the transaction runner's own case that fails its work with a raised failure |
| 13 | tests › unit-test-doubles-only-its-boundaries | tier | tiers.md: "strict | A doubled inner unit drifts from the real one…; another module's inner unit doubled crosses its boundary" | tiers-r4.md: "split | Strict: no inner unit of a module, the test's own or another's, is doubled (…). Form: where a handler's or a command's test cuts (the services it calls doubled, or more run real over the platform's doubles)". Rule text unchanged: "A handler's test doubles the services the handler calls" is its own sentence | fresh W7 (`start-app.command.test.ts:19-27`) | a service test that doubles another service of its own module, one that holds no client, with `Layer.mock` | a command's test that runs its service real over a double of the platform's process spawner (read against neighbours) |
| 14 | tiers-r4.md › neighbour test | neighbour test | "a finding stands only where the changed unit departs from at least two agreeing neighbours (`path:line`)" | "…at least two agreeing neighbours of its kind in its folder or module, each cited `path:line`. A neighbour counts only where it faced the same choice the line makes: at the cited line it settled the same question between the same options (a function passed by its name or written as a lambda; identity or a deep comparison for a value the unit hands back unchanged; which record key an error carries for a read by two keys). A unit of the same kind that never met the choice (its callback computes inline, so no named function stood to be passed; its unit returns a new value) is no neighbour for that line and agrees on nothing it decides." | fresh F2 (`runtime/app.stack.ts:66`), seen W2 (`run-policy.test.ts:19,40`); fresh D14 no longer depends on how the reviewer reads "same kind" | a callback passed by its name where two neighbours in the folder each had a named function and wrapped it in a lambda | `Output.map(Redacted.value)` against neighbours whose lambdas compute inline; identity on a check that hands its input back, against units that return new values |
| 15 | data-and-deploy › invariant-held-by-the-database | owner's call | "each value the model checks: a `check` no stricter than the model's, unless the column's type already refuses what the model refuses…" | unchanged | seen F1 (`run.table.ts:53,56`): open | — | — |
| 16 | principles-structure › variation-by-a-closed-key-is-a-total-table | owner's call | "never in a choice the code makes between two calls or a chain of `if`s on the key" | unchanged | fresh W2 (`stage.service.ts:90`): open | — | — |
| 17 | principles-roles-naming › verb-marks-the-kind-of-work (and the set's examples) | owner's call | Requirement "the name starts with a verb"; examples `bucket.url(…)` (effect-function-form) and `archive.head(…)` (flow-reads-in-run-order) | unchanged | unseen T-f (`s3.client.ts:171,173`): open | — | — |

## Lines

| file | before | after |
|---|---|---|
| always.md | 94 | 94 |
| principles-structure.md | 710 | 715 |
| principles-roles-naming.md | 567 | 568 |
| effect.md | 412 | 421 |
| typescript.md | 100 | 100 |
| tests.md | 395 | 408 |
| data-and-deploy.md | 284 | 291 |
| **seven files** | **2,562** | **2,597** |
| tiers.md → tiers-r4.md | 237 | 265 |

Counted by `wc -l` on `research/consolidated/<file>.md` and `scratchpad/audit/consolidated-r4/<file>.md`.
Tier counts after the edits (`tiers-r4.md` › Counts): strict 42, form 25, split 37 (was 43, 25, 36).

## Owner's calls

1. **Does a database `check` reach inside a document (JSON) column?** (invariant-held-by-the-database;
   seen F1, `kernel/data/chat/run.table.ts:53,56`). Reading A: the clause binds every value the
   model checks, a document's inner fields too, as `check`s over JSON paths. Reading B: it binds a
   value a column holds on its own; a document column's inside is checked by the row's decode. The
   harm does not pick one: under B a script's wrong document is refused on read, not on write,
   which is the same harm the clause prevents for a scalar. What differs is cost: a JSON-path check
   restates the document's schema in SQL and needs a migration at each change of its shape; the
   code has 3 `jsonb` columns, 16 `check` calls, none over a JSON path (seen replay's `git grep`).
   **Recommendation: B**, narrow to "each value a column holds on its own", cost stated in the
   Purpose. Narrow it so?
2. **Is one `if` on one member of a closed set a choice on the key?** (variation-by-a-closed-key;
   fresh W2, `scripts/stage/stage.service.ts:90`). Reading A: yes; every other member, a new one
   included, takes the else unseen, which is the rule's Purpose. Reading B: one extra step for one
   member is no variation, and "a chain" means several `if`s. **Recommendation: A**, as the text
   already says "a choice … between two calls". Cost, by `git grep -nE "=== '[a-z-]+'"` over own
   non-test source (9 lines): 3 branch on a closed set and would become rows:
   `stage.service.ts:90` (`AppMode`), `kernel/llm/llm-call.ts:12` (a library's `FinishReason`),
   `apps/web/vite.config.ts:84` (`command`, typed `"build" | "serve"` at
   `node_modules/.bun/vite@8.3.4+…/dist/node/index.d.ts:3330`). Accept A, with those three as
   `Later` lines?
3. **May a client's method take the name of the protocol operation it calls?**
   (verb-marks-the-kind-of-work; unseen T-f, `packages/aws/s3/s3.client.ts:171,173`). Reading A:
   `head` and `url` depart from their siblings `put`, `download`, `deleteMany`, which settled the
   same choice (so the tightened neighbour test keeps the finding). Reading B: the set's own
   examples write `bucket.url(…)` and `archive.head(…)`, so a reviewer takes them as its default.
   **Recommendation:** `head` stays, as the protocol's verb for that work (the Applicability's "a
   verb a library or a format fixes"); `url` takes a verb; and the example in
   effect-function-form becomes a verb-first name (`bucket.presign(…)`), so the set shows no name
   its own rule refuses. Cost: one rename of `url` and its callers, a `Later` line. Change the
   example so?

## Left untouched, and why

- **Drifts, the rule right:** seen F2 (`run.table.ts:55`, a sibling reference with no pair key),
  seen F3 (`chat-messager.service.ts:145,150-151`, ticket ids in comments), unseen F-c
  (`runtime/apps/api.app.ts:46-56`, an arrow over `Effect.gen`). Each is FALSE only because no
  `Later` line records it; a text edit would fit the rule to the code.
- **Missed spots** (the replays' MISSED lists, the neighbour test's folder scope that lost
  `S3Bucket`, three clauses that clear recorded defects, seen §6): not false or two-way findings,
  outside this pass.
- **Seen T2** (the neighbour test against `one-concept-one-form`'s "one noun wherever it is used"):
  a TRUE finding, not counted.
- **Rule examples and the `Derived` and `Left out` sections:** not edited; the one example that
  pulls against a rule is owner's call 3.
- **`tiers-r4.md` line counts** (its "Lines, counted by script" paragraph): the round-3 text's, not
  recounted; noted in its new "Round 4" section.

## Risks of these edits (not replayed)

- No second reviewer and no replay of the edited set ran: that each edit leaves one reading is my
  reading.
- Edit 2 allows a library failure "by its kind"; `effect-test-comparators` still says "never … the
  error's `_tag` string" (a form clause). A reviewer could read `reason._tag` as that string; I read
  it as the library reason's kind, which edit 2 names.
- Edit 4 reads a model-less child table as part of its parent's storage, so
  `name-carries-its-role`'s `Repository` row ("one table or one object store") stays true; a
  reader who takes "one table" literally would raise it again.
- Edits 10 and 11 resolve toward the flag: fresh W4 and W5 become one-way findings the code lacks
  (no case deleting a user who holds usages; no case writing `0`). Under the brief's scheme they
  count FALSE until a `Later` line records them.
- Edit 12 rests on the pinned `withTransaction` rolling back on any failed exit
  (`SqlClient.ts:820-850`, read, not run).
