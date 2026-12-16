# Tiered replay: the consolidated set on the 25 unseen units

Lab `rules-cleanup`, after L1.5. Researcher, 2026-12-17. Tree `/Users/v/lab/app-template` at
`8ca23fe4ea`; `git diff --stat 1d75635821 HEAD -- . ':!docs'` is empty, so the code is the code
round 3 read. Read-only; this file is the only write.

Held: the seven files of `research/consolidated/` (`always`, `principles-structure`,
`principles-roles-naming`, `effect`, `typescript`, `tests`, `data-and-deploy`) and the tiers of
`scratchpad/audit/tiers.md`. Nothing else: not `allocation.md` or `claude-md-lines.md` (round 3
took them as the project's instructions; here a rule that defers to "the project's instructions"
finds none), and not today's `.claude/rules/`, which the harness injected while files were read.

Units: the 25 of `research/check-code-unseen-r3.md` §1, each read whole.

How each line was judged:
- **Strict** rule, or the strict clause of a split rule: flagged from its text.
- **Form** rule, or form clause: a finding only where the unit departs from at least two
  existing units of the same kind in the same folder or module that agree with each other, cited
  by `path:line`. Neighbours that differ, fewer than two, or none: no finding.
- **TRUE**: the spot is `real: true` in `research/code-sweep.json` (cited by 0-based index, as
  the earlier rounds cite it) or a defect `docs/knowledge/roadmap.md` records. Any other finding
  on accepted code is **FALSE**. A line two careful reviewers could read differently is **TWO**.
- **Clean**: no FALSE and no TWO (a TRUE does not spoil a unit).
- **MISSED**: a verified inconsistency or a recorded defect inside a unit that drew no finding.

## Answer

**15 of 25 units are clean**, against 6 in round 3 on the same units with the same set read
flat. The other 10 draw **4 FALSE and 7 TWO** findings.

- 3 of the 4 FALSE findings come from strict clauses: `repository-question-is-a-where` once,
  and `assertion-sees-what-it-claims`'s "a failure compared whole" at two units. The fourth comes
  from a form rule read against agreeing neighbours, and it is a drift: the neighbours and the
  rule agree, the code moved, and nothing records it.
- 6 of the 7 TWO findings come from strict clauses, 1 from a form rule.
- **3 TRUE findings stand** (round 3: 6). The tiered reading lost 4 of round 3's true findings
  and found 1 that round 3 missed.
- **11 spots are MISSED**: 9 sweep-verified inconsistencies and 2 roadmap defects. 5 of the 9
  were dropped because the neighbours differ, the code's own two styles, which the tiered
  reading leaves to an alignment of the code by design.

## 1. The units

| # | Unit | Findings (rule tier) | Clean |
|---|---|---|---|
| U1 | `application/generic/user/services/facade/user-store.service.ts` | TWO one-owner-per-record (strict) `:41-48` | no |
| U2 | `application/supporting/usage/services/facade/llm-price-refresher.service.ts` | none; MISSED roadmap `:44` | yes |
| U3 | `application/core/chat/services/chat/chat-context-builder/chat-context-builder.service.ts` | TRUE port-speaks-the-domain (strict) `:15,40`; MISSED roadmap `:18` | yes |
| U4 | `application/supporting/usage/domain/llm-price/llm-price-policy.ts` | none; MISSED sweep #16/#49 `:3-4` | yes |
| U5 | `application/core/chat/domain/run/run-state.ts` | none | yes |
| U6 | `apps/api/chat/chat.mapper.ts` | none | yes |
| U7 | `apps/rest-api/chat/chat.http.ts` | none | yes |
| U8 | `application/core/chat/queues/chat.queues.ts` (+ `chat.events.ts`) | none | yes |
| U9 | `application/core/chat/domain/run-limit/run-limit.model.ts` | TWO error-carries-what-its-readers-read (strict clause) `:9-13` | no |
| U10 | `application/generic/user/domain/user/user.model.ts` | none | yes |
| U11 | `application/generic/user/data/user.repository.ts` | TWO one-owner-per-record (strict) `:17-18,29-32`; MISSED sweep #27/#42 and roadmap `:26,30,34` | no |
| U12 | `application/supporting/usage/data/llm-price.repository.ts` | FALSE repository-question-is-a-where (strict clause) `:24,50-53`; MISSED sweep #26/#41 `:46` | no |
| U13 | `application/supporting/usage/data/llm-usage.entity.ts` | none | yes |
| U14 | `apps/workers/workers.main.ts` | none | yes |
| U15 | `application/core/chat/__tests__/testing/chat.test-layer.ts` | none | yes |
| U16 | `packages/aws/s3/s3.client.ts` | TWO absence-spelled-by-its-kind (strict clause) `:69-75`; TWO verb-marks-the-kind-of-work (form) `:171,173`; MISSED sweep #78 `:154` | no |
| U17 | `kernel/data/chat/chat.table.ts` | TWO invariant-held-by-the-database (strict) `:24-26` | no |
| U18 | `application/supporting/usage/__tests__/domain/llm-price/llm-price-policy.test.ts` | none | yes |
| U19 | `application/core/chat/__tests__/services/chat/chat-aggregator.service.test.ts` | none; MISSED sweep #14 `:31,33,44` | yes |
| U20 | `application/generic/user/__e2e__/data/user.repository.e2e.ts` | FALSE assertion-sees-what-it-claims (strict clause) `:86-87,115-117,129-131`; MISSED sweep #35 `:52-53,68`, #35/#101 `:22` | no |
| U21 | `kernel/data/__e2e__/chat/run.entity.e2e.ts` | FALSE assertion-sees-what-it-claims (strict clause) `:114-115` and 6 more; TRUE one-concept-one-form (form) `:32`; MISSED sweep #40/#105 (file name) | no |
| U22 | `apps/api/__tests__/identity/identity.handler.test.ts` | none; MISSED sweep #56 `:111` | yes |
| U23 | `runtime/apps/api.app.ts` | TRUE comment-says-why (form) `:64-66`; FALSE effect-function-form (form, drift) `:46-56` | no |
| U24 | `scripts/stage/deploy-app.command.ts` | none | yes |
| U25 | `apps/web/app/main.ts` | TWO error-channel-holds-what-callers-settle (strict clause) `:10-11` | no |

## 2. FALSE findings (4)

### From strict clauses (3)

**F-a · repository-question-is-a-where (strict clause: a record key or bound required) · U12
`llm-price.repository.ts:24,50-53`.** `selectMany: () => db.select().from(llmPrices)` takes
no where. The clause reads: "a read or a write takes a where typed from the entity, one of its
record keys required, or, for a read over every user's records, the bound that narrows it". The
table holds no user's records, one row per language model, and its one reader needs it whole
(`llm-price-refresher.service.ts:38`, `prices.list()`, the verb `verb-marks-the-kind-of-work`
admits for "every record"). Not in the sweep or the roadmap. The tier is right: a where that
matches every row is a bug. **What is wrong is the text: it has no case for a whole read of a
table that holds no user's records.** Round 3 reached the same verdict (its F28).

**F-b · assertion-sees-what-it-claims (strict clause: "a failure is compared whole, never by
its message, its tag or its class alone") · U20 `user.repository.e2e.ts:86-87,115-117,129-131`;
U21 `run.entity.e2e.ts:114-115,150-151,164-165,176-177,192-193,204-205,222-223`.** A database's
refusal is checked by `SqlError.isSqlError` (or `flipSqlError`), `reason._tag` and the
constraint's name in `reason.cause`. That is not the failure compared whole, and no Applicability
case fits: "an outcome checked for its kind alone" excludes a case about which failure ended it,
and these cases are about which constraint refused. A driver's refusal carries the driver's
cause and cannot be built whole in a test. Round 3 counted 26 such lines repo-wide
(`git grep -n "reason._tag\|catchDefect" -- '*.e2e.ts' '*.test.ts'`). Not in the sweep. The
tier is right: a partial comparison passes the wrong failure. **What is wrong is the text: it
has no case for a library failure the test cannot build whole.** It counts as one finding per
unit.

### From a form rule read against agreeing neighbours (1)

**F-c · effect-function-form (form) · U23 `api.app.ts:46-56`.** `runAsRequestRoot`, called by
name (`.pipe(runAsRequestRoot)`, `:83`), is an arrow whose body only returns `Effect.gen`. The
named effect functions of `runtime/` agree with each other on `Effect.fn` or `Effect.fnUntraced`:
`web.app.ts:49,92,111`, `common/app-env.ts:98`, `common/current-stage.ts:12`. The last of these
is a generic `fnUntraced(function* <ByKind …>`, so the form fits a generic function. The finding
stands under the tiered reading and the rule is right; it is FALSE only because no sweep entry
and no Later line records it. **A Later line would make it TRUE.** Round 3 called it a drift
(its F25).

## 3. TWO findings (7)

### From strict clauses (6)

**T-a · one-owner-per-record (strict) · U1 `user-store.service.ts:41-48`, U11
`user.repository.ts:17-18,29-32`** (round 3's F1, counted at each unit). The credential is a row
of its own table (`kernel/data/user/user.table.ts:22-32`) with no model. `UserStore` writes it
beside its user, and `UserRepository` writes both tables.
- Reading A: the credential is a kind of record, so it lacks a record owner, the aggregate lacks
  a writer "over the records' owners", and "a repository is the data access object of one table"
  is broken.
- Reading B: the rule's terms ("a kind of domain record", in `domain-lives-in-modules`) are
  models, the credential has none, and UserStore owns users with their credentials.

The tier is right. The definitions are what is missing: a child kind with no model of its own.

**T-b · error-carries-what-its-readers-read (strict clause: "keeps the record key") · U9
`run-limit.model.ts:9-13`.** `RunLimitReachedError { userId }` refuses an ask or a retry on a
chat.
- Reading A: the record key of the operation that failed is the chat's.
- Reading B: the key is the user whose Runs the limit counts, which the Applicability's "a
  refusal … whose own identity is the record key" supports.

`roadmap.md:592` names the error "naming no chat", but inside a deferred defect about stuck Runs
whose ways out never name the chat, so it does not make the finding TRUE. Acting on Reading A
changes a 429 wire error.

**T-c · absence-spelled-by-its-kind (strict clause: "never `{ key: undefined }`") · U16
`s3.client.ts:69-75`.** `ObjectMetadata.build` always writes the key `ContentDisposition`, as
`undefined` when no file name is given (`Option.getOrUndefined`).
- Reading A: an object of ours built with `{ key: undefined }`, so a finding.
- Reading B: the object is the SDK's request input, and "a library's own types keep the
  spelling its API demands" excuses it.

That bullet says "demands"; the SDK only accepts `undefined`. No earlier round raised this line.

**T-d · invariant-held-by-the-database (strict) · U17 `chat.table.ts:24-26`.** `chats.user_id`
references `users` with no delete action.
- Reading A: the rule names three kinds of child, and a chat is neither summed by a past total
  nor work in flight, so it "dies with its parent" (`ON DELETE CASCADE`).
- Reading B: the Subject covers "a child row whose life is bound to its parent's", and no rule
  and no flow (no user is ever deleted) binds a chat's life to its user's.

The neighbours split the same way: `credentials` cascades (`user.table.ts:29`), `llm_usages` has
no action (`llm-usage.table.ts:41`). Round 3 counted this line FALSE as a drift (its F23).

**T-e · error-channel-holds-what-callers-settle (Requirement "a failure is never a `throw`") ·
U25 `apps/web/app/main.ts:10-11`.** A top-level `throw` before any effect runs, when the
server-rendered page lacks its mount points.
- Reading A: the Requirement's sentence binds every failure.
- Reading B: the tiers table words the strict clause as "a settled failure is typed, never a
  defect, throw, …"; this failure is settled by no caller, and "a failure no caller settles is a
  defect where it is read".

Sweep #73 (`real: false`) judged the throw situational. **This is a gap in the tiering: one
sentence of the Requirement belongs to neither clause.** Round 3 counted it FALSE (its F17).

### From a form rule (1)

**T-f · verb-marks-the-kind-of-work (form) · U16 `s3.client.ts:171,173`.** `head` and `url`
depart from their sibling methods, which agree on a verb first (`put` `:161`, `download` `:167`,
`deleteMany` `:175`). But the set's own examples use the same names, `bucket.url(…)`
(`effect-function-form`) and `archive.head(…)` (`flow-reads-in-run-order`), so a reviewer can
take them as the set's default. **Sibling methods count as neighbours, so a form rule still
fires inside one class.**

## 4. TRUE findings (3)

- **port-speaks-the-domain (strict) · U3 `chat-context-builder.service.ts:15,40`.**
  `summarise` declares `ChatAssistantError`, which is the kernel's `LlmError`
  (`chat-assistant.llm.ts:17,97`). The roadmap records the same crossing for the replier and the
  title generator (`roadmap.md:1102-1104`); reading the builder as the same defect is round 3's
  extension, kept here.
- **one-concept-one-form (form) · U21 `run.entity.e2e.ts:32`.** `type RunRow = RunColumns` is
  an alias. The neighbours agree on naming the columns type itself: `message.entity.e2e.ts:25`
  (`MessageColumns`), `llm-price.table.e2e.ts:10` (`LlmPriceColumns`), `llm-usage.table.e2e.ts:13`
  (`LlmUsageColumns`). Sweep #48.
- **comment-says-why (form) · U23 `api.app.ts:64-66`.** A declaration's `WORKAROUND` note
  written as a `//` run between the doc and the class. Six neighbours in `runtime/` put such a
  note inside the declaration's doc: `app.stack.ts:81,123`, `apps/api.app.ts:40`,
  `apps/web.app.ts:87`, `common/app-env.ts:52`, `resources/database.resource.ts:25`. Sweep #83.
  **Round 3 missed this one.**

## 5. Form findings dropped

### Because the neighbours differ (the code's two styles)

| Unit, line | Rule (form clause) | Neighbours | Sweep-verified? |
|---|---|---|---|
| U19 `:31,33,44` (`withNewest`, `generating`, `runMoves` copied) | test-support-lives-with-its-users | copies at `chat-messager.service.test.ts:51`, `chat-replier.service.test.ts:71,124`; shared `buildRunAt` at `chat.test-fixture.ts:82` | **yes, #14** (round 3: TRUE) |
| U20 `:52-53,68` (`deepStrictEqual(x, Option.none())`) | effect-test-comparators (rows through the read's shape) | the same file compares `some` through `Schema.Option(UserEntity)` (`:35-36`); chat's e2e writes the same split; usage's e2e another form | **yes, #35** (round 3: TRUE) |
| U20 `:22` (`UserRepositoryDatabaseTest`) | layers-are-statics-of-their-service (a test's assembly name) | `RepositoriesTest`, `RepositoryTest` in other e2e files | **yes, #35, #101** |
| U21 (file named `.entity.e2e.ts` for `run.table.ts`) | name-carries-its-role (file suffix) | `chat.entity.e2e.ts`, `message.entity.e2e.ts` against `llm-price.table.e2e.ts`, `llm-usage.table.e2e.ts` | **yes, #40, #105** |
| U22 `:111` (raw body `{ _tag: 'IdentityUnknownError' }`) | effect-test-comparators (a Schema error encoded through its schema) | `apps/api` tests compare a route's error raw, by `deepInclude` of its tag, decoded, and through the typed client (`chat.handler.test.ts:65-81,283,386`) | **yes, #56** (round 3: TRUE). The strict clause did not fire: the error has no fields, so its whole body is `{ _tag }` |
| U3 `:50` (`//` above a helper inside `make`, saying what it returns) | comment-says-why | `//` why-comments at `chat-aggregator.service.ts:68,111`; `/** */` docs saying what and why at `chat-replier.service.ts:46`, `chat-messager.service.ts:75,89` | no (#83 covers notes of several lines; this one is a single line) |
| U16 `:225` (`//` on an inner declaration) | comment-says-why | `/** */` on an inner declaration at `:197` of the same function | no |
| U16 `:107-112` (a stream behaviour explained, no marker) | comment-says-why (workaround marker) | markers for tsc and floci defects (`queues.ts:102`, `message-queue.ts:94`); an unmarked note on a library's documented behaviour (`s3.client.ts:134`) | no |
| U23 `:54` (bare `Effect.ignoreCause`) | log-recover-annotate-apart | none in `runtime/`; repo-wide bare at `queue-poll.ts:131`, logged at `chat-messager.service.ts:112`, `queue-poll.ts:173` | no |

**5 of these 9 are sweep-verified inconsistencies.** These are exactly the spots the tiered
reading hands to an alignment of the code, and 4 of the 5 were TRUE in round 3.

### Because fewer than two neighbours exist

| Unit, line | Rule (form clause) | Why no neighbour | Sweep or roadmap |
|---|---|---|---|
| U16 `:154` (`S3Bucket` in a `.client.ts`) | name-carries-its-role ("`<System>Client`") | `packages/` holds one other `.client.ts`, `packages/db/db.client.ts` (`DbClient`) | **#78 verified** (round 3: TRUE). Repo-wide 6 clients agree |
| U12 `:46` (`select().limit(1)`) | none decides (drizzle-where-is-its-filter admits both forms) | the usage module has one other repository, `llm-usage.repository.ts` (`findFirst`) | **#26, #41 verified** |
| U11 `:26,30,34` (parameters annotated) | none of the set speaks of it | the user module has no other repository | **#27, #42 verified**; `roadmap.md:684-686` |
| U1 `:11-19` (`UserWhere`, `UserCredential`) | argument-shapes-derive-from-the-model (derivation and name) | the user module's only service | #28 `real: false` (round 3: its FALSE F4) |
| U11 `:17-18` (`insert` beside `insertCredential`) | repository-question-is-a-where (one method per kind of statement) | no other repository in the user module | not listed (round 3: its FALSE F2 and its duplicate F3) |
| U2 `:54-56` (`LlmPricePageClient.layer` closed) | unit-closes-over-its-own-dependencies (which construction provides what) | no other usage service holds an adapter (`git grep "static readonly layer = "` over usage's services) | `roadmap.md:1044-1047` records it as a judgement whose way out is the rule (round 3: its TWO F5) |
| U4 `:23,25` (`Arr.some` and a negated filter in place of `containsWith`, `differenceWith`) | effect-module-for-the-shape | no source file uses either function | not listed (round 3: its TWO F8) |
| U8 `:7-11` (a tool's cap, no marker) | comment-says-why | no `WORKAROUND` marker in the chat module | not listed (round 3: its F10) |
| U14 `:20-22` (`Effect.all` over `AppQueues.map`) | effect-module-for-the-shape (`Effect.forEach`) | no other per-element run in `apps/` | not listed |
| U15 `:31` (re-export of `Transaction`) | module-publishes-a-small-surface (a name exported by one entry) | no other test layer has the case | not listed (round 3: its lost requirement F20) |
| U23 `:32` (`Layer.effect` written in a provide list) | layers-are-statics-of-their-service | no named `Layer` constant in `runtime/` | not listed (round 3: its F14) |
| U23 `:83` (`HttpMiddleware.logger(routes)`) | plumbing-sits-on-the-step-it-serves | none in `runtime/` | not listed (round 3: its F26) |

### Because the unit agrees with its neighbours

- U7 `:44` `listMessages`: collection routes are `list*` (`:28`), single items `get*`
  (`:29,74,79`). Round 3: its TWO F7.
- U14 `:10-17` and U25 `:13-17`: the program's doc and the unnamed program agree with
  `apps/api/api.main.ts:9-21`. Round 3: its F12 and F13.
- U15 `:102`: `Layer.succeed` written in place, as at `chat-messager.service.test.ts:113` and
  `chat-assistant.llm.test.ts:47`. Round 3: its F14.
- U16 `:35-143`: groups of private statics, against loose lone helpers (`readBody` `:145`), as
  sweep #75 (`real: false`) describes. Round 3: its F19.
- U19 `:129-134,163-167,141-144`: a hook pushing counts into an array, and list positions named
  by comments, as at `chat-replier.service.test.ts:391-404`. Sweep #10 excludes these pushes.
  Round 3: its F21 and F22.
- U22 `:59-61`: `provideMerge` as in the shared `api.test-layer.ts:70-71`. Round 3: its F27.
- U23 `:27-34`: `ApiAppLambda` as a constant, as `workers.app.ts:15` `WorkersAppLambda`. Round 3:
  its F15.
- U18 `:9-13`: the price values stay local; the usage fixture exports none
  (`llm-usage.test-fixture.ts:7,10,13`).
- U19 `:81-92` (rule-tested-once): no two neighbouring service tests agree on a form this table
  departs from. Round 3: its F24.

## 6. MISSED (11)

Sweep-verified (9):
1. U4 `llm-price-policy.ts:3-4`: type and value imports of one module split (#16, #49). No rule
   of the set covers an import's form.
2. U11 `user.repository.ts:26,30,34`: parameters annotated where every other repository infers
   them (#27, #42; also `roadmap.md:684-686`). No rule covers it, and no neighbour in the module.
3. U12 `llm-price.repository.ts:46`: `select().limit(1)` beside `findFirst` (#26, #41). One
   neighbour only; no rule decides.
4. U16 `s3.client.ts:154`: `S3Bucket` (#78). One neighbour in `packages/`.
5. U19 `chat-aggregator.service.test.ts:31,33,44`: copied helpers (#14). The neighbours differ.
6. U20 `user.repository.e2e.ts:52-53,68`: `deepStrictEqual(x, Option.none())` (#35). The
   neighbours differ.
7. U20 `user.repository.e2e.ts:22`: the layer's name (#35, #101). The neighbours differ.
8. U21: the file's name `.entity.e2e.ts` (#40, #105). The neighbours differ.
9. U22 `identity.handler.test.ts:111`: the raw `{ _tag }` body (#56). The neighbours differ.

Recorded in the roadmap (2):
10. U2 `llm-price-refresher.service.ts:44`: `Effect.orDie` would also kill any typed error a
    later change adds (`roadmap.md:1039-1043`). No rule of the set flags it:
    `error-channel-holds-what-callers-settle` makes an unsettled failure "a defect where it is
    read".
11. U3 `chat-context-builder.service.ts:18`: `ContextChatWhere` keeps the old word order
    (`roadmap.md:894-900`). **The set's own `argument-shapes-derive-from-the-model`
    (`<Aspect><Model>Where`, pending the owner as P4) admits the name, so the set and the
    roadmap disagree here.**

Not counted, unlike round 3: sweep #17 at U15 `:74`. That line is `1_000_000`, cited as an
exemplar; the verified split is between four-digit literals elsewhere, so U15 holds no site of
it. Also not counted: the roadmap items that name U7 or U8 but whose defect sits elsewhere or is
a deferral (`roadmap.md:577,698-704,755,763,767`).

## 7. Against round 3, the same 25 units

| | Round 3 (flat) | Tiered |
|---|---|---|
| clean units | 6 | 15 |
| FALSE | 14 | 4 (3 from strict clauses, 1 form drift) |
| TWO | 10, plus 2 terms in two senses, 1 duplicate, 1 lost requirement | 7 (6 from strict clauses, 1 form) |
| TRUE | 6 | 3 |
| MISSED | 9 by its count (sweep only) | 11 (9 sweep, 2 roadmap) |

- TRUE findings lost: `S3Bucket` (fewer than two neighbours), the copied helpers, `Option.none`
  and the raw tag (the neighbours differ).
- TRUE finding gained: the `//` run at `api.app.ts:64`, which round 3 listed as missed.
- New TWO, which no round raised: U16 `:69-75` (`{ ContentDisposition: undefined }`).
- Moved from FALSE to TWO: U17 and U25 (the strict text, or the tier table's clause split, reads
  two ways).

## 8. Mis-tiered?

- **error-carries-what-its-readers-read, the "record key" clause, looks like form.** Losing or
  choosing the key costs an operator's reading. `log-recover-annotate-apart` already has the
  flow's ids annotated on every line, and U9's two readings are about which key, not about lost
  data. The "client's report as text or `cause`" clause stays strict: it is the only evidence of
  an outside failure.
- **error-channel-holds-what-callers-settle is split so that one Requirement sentence ("a failure
  is never a `throw`") belongs to neither clause.** That is a gap in the tiers table, not a wrong
  tier: each sentence of a split rule's Requirement needs a tier.
- **The other strict FALSE and TWO findings are missing cases in the text, not wrong tiers.**
  The missing cases: a child kind with no model of its own (one-owner-per-record); a whole read
  of a table that holds no user's records (repository-question-is-a-where); a library failure a
  test cannot build whole (assertion-sees-what-it-claims); a child whose parent no flow deletes
  (invariant-held-by-the-database); an object built as a library's input
  (absence-spelled-by-its-kind). Their harms are real: a where over every row, a partial
  comparison that passes the wrong failure, a parent delete that strands or drops rows.
- **The neighbour test's scope, not a tier, lost `S3Bucket`.** "Same folder or module" holds one
  other client for a kind that occurs about once per module, while repo-wide 6 of 7 `.client.ts`
  files agree (#78).
- **Sibling methods count as neighbours,** which makes a form rule fire inside one class (T-f).

## Evidence

- Code unchanged since round 3: `git diff --stat 1d75635821 HEAD -- . ':!docs'` printed nothing.
- Sweep lookups: a `python3 -I` script over `research/code-sweep.json` matched each unit's file
  name against every entry's text. 0-based indices match round 3's citations (its "#78" is
  `S3Bucket`).
- Roadmap lookups: `grep -n` over `docs/knowledge/roadmap.md` for each unit's path and symbols
  (lines 577, 592, 684, 698-704, 755, 763, 767, 894-900, 1039-1047, 1102-1104).
- Later lines: the `## Later` section of each `docs/tickets/*/lab.md`. None names a unit's line
  as a defect.
- `git grep -n "containsWith\|differenceWith"` over own source: no match.
- `git ls-files '*.client.ts'`: `packages/` holds `db/db.client.ts` (`DbClient`) and
  `aws/s3/s3.client.ts` (`S3Bucket`).
- `git grep -n "WORKAROUND" -- runtime`: 6 inside a declaration's doc, 1 `//` run at a
  declaration (`api.app.ts:64`), 3 `//` notes in bodies (`app.stack.ts:132`, `web.app.ts:63,98`),
  1 in test setup (`e2e.test-setup.ts:29`).
- `git grep -n "Effect\.ignore"` over own source: `chat-messager.service.ts:112`,
  `queue-poll.ts:131,173`, two in `db-transaction.e2e.ts`, `api.app.ts:54`.
- `git grep -nE "Layer\.(succeed|sync)\("` over application tests: all written in place, none
  named.

## Unverified

- That `DatabaseClient.layerClientFromAurora` acquires its pool per invocation, not at the
  Lambda's init: read from its doc (`kernel/data/database.client.ts:31`), not traced through
  `PostgresLayer`. U23's `disposable-resource-in-the-scope-that-closes-it` was left unflagged on
  that basis.
- That the AWS SDK's request types spell `ContentDisposition?: string | undefined` (T-c's
  Reading B): from memory of the SDK, not read at its pinned version.
- Whether the owner reads U3's crossing as the roadmap's defect (round 3's extension, kept).
- The two-way calls (T-a to T-f) are one reviewer's judgement of what a second careful reviewer
  could read; no second reviewer ran.
