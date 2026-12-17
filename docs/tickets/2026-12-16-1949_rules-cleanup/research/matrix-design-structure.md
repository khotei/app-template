# Matrix: design-structure slice (10 files of `.claude/rules/design/`)

Lab `rules-cleanup`, L1 phase 2. Researcher, 2026-12-16. Read-only; facts and proposed verdicts,
the owner decides. Tree `/Users/v/lab/app-template`, branch `docs/rules-cleanup`.

Units: 39 `###` blocks plus composition.md's "Where a change goes" list (not a `###`, but it binds
and the first inventory scored it) = 40. Lines today: 560 (`wc -l` of the 10 files).

Axes: **worth** A bug/data/security/irreversible · B structure · C reading · D taste. **text**
good or its defect. **code** shows / mixed / contradicts / no-code / not-in-code. **record** from
history.md (fixed:later:rejected per file, owner overrides, churn); "none" = no record names it.

File-level record (history.md §2, §4): modules.md 11:1:0, 28 modifications (7 REVIEW, 8 OWNER);
module-entries.md 7:1:0, 23 mods, the published-surface ids rewritten in 6 rounds; layering.md
6:0:0, 25 mods; domain-rules.md named 2×; rule-conflicts.md named 1× (L1.6, reversed by owner);
composition.md and minimal.md carry 5 of the 13 owner overrides (§3C); comments.md,
module-imports.md, module-reactions.md: no record names them.

## composition.md (60 lines, `**/*.ts`)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| unit-keeps-one-purpose | B | good | not-in-code | A6: cited by design reviewer, owner reversed it two rounds later | keep | Operative copy of decisions.md#composition-wrap-or-compose; `.claude/CLAUDE.md` makes it mandatory reading. |
| Where a change goes (list 1–4 + example) | B | several-requirements; bad-example | mixed | owner override C11 (`6683f79de6`: a use case inside one module); roadmap C15 | owner | Item 4 packs five placements; example spreads `...inner`, the one real wrap refuses it: chat-messager.service.ts:167. See Owner 1, 3. |

## minimal.md (66 lines, `**/*.ts`)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| less-code-never-fewer-units | B | vague ("less code") | not-in-code | decisions-coverage spend-limits-10: owner overrode minimal.md | owner | Memory minimal-means-simple-not-short: "few concepts, flat"; rule: "less code in each unit". See Owner 2. |
| deletion-test | B | absolute-but-broken ("delete it") | not-in-code | owner overrode twice: `cffb6c59e8` L1.71 (forwarding services kept), `4f420c4cc8` | sharpen | "Delete it" → "propose its deletion as fold-is-the-owners-call says"; the owner kept pass-throughs twice. |
| variation-is-a-value | B | absolute-but-broken ("never an option") | contradicts | owner override `33b1222d0f` L9.1: `selectOne(where, { orderBy })` | sharpen | Add boundary: an order or page option is a value; code llm-usage.repository.ts:58. Clashes naming-verbs `aggregate<By>` (no code yet). |
| tests-are-no-caller | C | absolute-but-broken | not-in-code | owner override `b1021b196c` L1.51 (three public names kept) | merge -> minimal.md#what-still-goes | "Dead code" there already covers it; stops Q6 restates it. |
| what-still-goes | B | several-requirements | not-in-code | none | merge -> minimal.md#deletion-test | Pass-through defined in deletion-test, copy per variant in one-definition-per-fact; move its Applicability (predicate is no copy) there. |
| fold-is-the-owners-call | B | good | not-in-code | owner overrides above show the owner settles folds | keep | Tension with memory ask-only-critical (a fold is reversible); the record shows the owner wants folds asked. |
| one-definition-per-fact | B | several-requirements | mixed | none | sharpen | Cut layer-provide clause to effect/layers.md; guard copy: point to run.model.ts:111 + test run-store.service.test.ts:78. Sweep 4, 14, 91 real. |

## layering.md (80 lines, `application/**, apps/**`)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| model-imports-only-utils | B | stale | mixed | none at id level | sharpen | Purpose ".util imports only effect": 6/6 `.util.ts` import packages/schema. 6/7 model imports hold a field; assistant-reply.model.ts:13 reads `Message.fields.text`. |
| port-speaks-the-domain | B | good | no-code (0 `.port.ts`) | none | keep | Applies through "a service over a client": AssistantReply decode, chat-assistant.llm.ts; a forbidden alternative code cannot show. |
| store-owns-its-records | A | several-requirements | shows | none | sharpen | Cut to "one store per model, every caller through it, no rule"; exemplar run-store.service.ts; 6/6 stores import only repo, own model. |
| composed-service-reaches-records-through-the-store | B | good | shows | none | merge -> layering.md#store-owns-its-records | Same purpose ("each row has one owner"); 0 non-store services import a repository (git grep). |
| aggregator-writes-its-models | A | good | shows | none | keep | Only ChatAggregator writes messages/runs: chat-aggregator.service.ts:73,87,93,105,118,140,145; a prohibition one exemplar cannot teach. |
| role-service-is-the-last-grouping | B | several-requirements | shows | owner override C11 | sharpen | Cut the Biome-override mechanics (= architecture.md Add a module) and the use-case Purpose (Owner 1); keep "a role service, calls no use case". |

## modules.md (80 lines, `application/**, kernel/**`)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| decision-read-before-an-exception | C | good | not-in-code | none at id level | merge -> .claude/CLAUDE.md (decisions bullet) | Same line, wider there; memory decisions-are-situational pulls on both (roadmap-memory C3). |
| module-sits-in-its-subdomain-type | B | good | shows | none | keep | 4/4 modules in core/, generic/, supporting/; the type pick is a procedure (decisions › Subdomains). Restated architecture.md Add a module. |
| layer-folders-by-entry-and-model | B | several-requirements | shows | file 11 fixed, churn 28; A1 `.util` row vs folder-per-model (`4ca130854b`) | sharpen | Code 4/4: no file at services/ or domain/ root but domain/index.ts; 4/4 settings beside service. Keep tree + tie-break, point to application/supporting/usage. |
| rules-and-models-stay-in-modules | B | good | shows | stops Q3 cites it | keep | 7 Policy/Move groups, all in application/**/domain; none in kernel (git grep). Forbidden alternative. |
| rule-called-never-copied | A | good | shows | none | keep | identity writes users only via user's entry `UserStore` (identity-authenticator.service.ts:5); the change test is judgement code cannot show. |

## module-entries.md (72 lines, `application/**, kernel/**`)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| model-entry-exports-by-name | B | several-requirements (half restates a guard) | shows | file 7:1:0, churn 23 | sharpen | Biome holds the file kinds and "no policy or move group": biome.base.json:124. Keep "by name, only what an outside reader takes today". 4/4 named. |
| entry-exports-the-services-others-call | B | absolute-but-broken | contradicts | ids rewritten 6 rounds (L1.61–`3ac95d95e0`) | sharpen | "a supporting module's Store" → "supporting or generic": user/index.ts:1-5 exports UserStore, domain-map.md:136. Facade part held by biome.base.json:160. |
| entry-changes-by-addition | C | good | not-in-code | none | delete | One repo: `make check`'s tsc refuses every reader a removed export or changed signature breaks; listing readers adds no protection. |
| queues-entry-reads-them-alone | B | good | shows | id renamed from queue-messages-… | keep | 5/5 importers in apps/queues (2 handlers `import type`, queues.ts, 2 tests). `paths:` omit apps/**: never loads there (rule-filters). |
| other-layers-take-the-entries-names | B | several-requirements (restates guard) | shows | none at id level | sharpen | biome-imports.grit:130-142 holds all but `import * as` (architecture.md:603-605); cut to that; 0 namespace imports of a workspace entry. |

## module-imports.md (60 lines, `application/**, kernel/**`)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| no-cycle-between-modules | B | good | shows | none | keep | Edges chat→usage, chat→user, usage→user, identity→user: no cycle. Unique: `import type` cycle unseen by `noImportCycles`. |
| depend-toward-stability | B | good | shows | none | owner | 4/4 edges toward stability (chat→usage 18, chat→user 14, usage→user 9, identity→user 5). Rule "critical finding" vs decisions.md:89-90 "review alert". Owner 4. |
| no-import-of-a-part-above | B | good | shows | none | keep | architecture.md table rows kernel/packages: "noImportCycles on a cycle, else review". `paths:` omit packages/** (rule-filters on db-transaction.ts). |
| test-support-stays-in-tests | B | good | shows | none | keep | 0 testing imports in source (only packages/testing's own index); known gap architecture.md:610-615 confirms review-only. Loads in application/kernel only. |
| kernel-taken-narrowly | B | several-requirements (half restates guard) | shows | none | sharpen | Runtime half held by biome-imports.grit:74-107; keep the data's-tests half, a known gap (architecture.md:613-615). |

## module-reactions.md (38 lines, `application/**, kernel/**`)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| reaction-is-an-event | B | good | no-code | none | merge -> module-reactions.md#sync-call-or-event | No cross-module listener exists (queues.ts:29-31 all chat's). "Otherwise an event" there; send-after-commit holds the commit part. Owner 1. |
| ordered-flow-is-a-use-case | B | several-requirements | no-code | none | sharpen | Keep "one synchronous use case, never a chain of events" (said nowhere else); cut transaction (= writes-and-sends) and check clause (6 copies). |
| sync-call-or-event | B | no-boundary | mixed | none | sharpen | Limiters fit (answer needed); UserLlmUsageMeter is a sync call whose answer chat ignores, decided at decisions.md:1060-1068. Add that boundary. |

## rule-conflicts.md (18 lines, `**/*.ts`)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| two-rules-pull-apart | B | several-requirements; absolute-but-broken | not-in-code | 5 of 121 rejections "two rules pull apart"; L1.6 use reversed by owner | owner | One of four precedence mechanisms; its Q4 sentence contradicts name-and-body Q4. toolkit C1, decisions C6. Owner 5. |

## domain-rules.md (41 lines, `application/**, apps/**`)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| status-move-is-a-pure-transition | A | good | shows | named 2× (file) | keep | RunMove dies with RunStatusInvalidError run-move.ts:26; 3/3 calls `runs.update(run, yield* RunMove.x)` chat-aggregator.service.ts:73,118,145. Why-dies is not-in-code. |
| rule-is-a-pure-function | B | good | shows | none | merge -> drizzle/model-rules.md#rules-in-groups-beside-the-model | 7 groups, called from services (aggregator, messager, replier, limiters); 0 stores import a Policy. "Store holds none" = store-owns-its-records. |
| method-applies-its-own-rules | A | vague ("its rules") | mixed | owner override C7 (`d256b1ee58`: handler calls Messager after Controller's `getOne`) | sharpen | Name "its model's Policy checks"; say the owner check is the Controller's read; plain-write part shows: run-store.service.ts:70. |

## comments.md (45 lines, `**/*.ts, Makefile, **/package.json`)

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| comment-says-why | C | several-requirements | mixed | none | sharpen | Form clause broken: 20 `/* */` vs ~7 `//` runs (sweep 83 real); test-support role prefix 13 vs 35 (sweep 103 real). Cut to why-not-what plus form. |
| what-a-comment-never-holds | C | several-requirements | shows | none | sharpen | 0 `@param/@since/@category` (git grep); only breaks: ticket id "roadmap 39" chat-messager.service.ts:145,150. Cut to the ticket-id ban. |
| workaround-is-labelled | C | several-requirements | mixed | none | sharpen | Form 29/29 (my grep); "when it can go" missing 7/29 (sweep 82 real). Point form at database.resource.ts:25; keep exit clause; 0 in Makefile, package.json. |

## Totals

keep 12 · sharpen 17 · pointer 0 · merge 6 · delete 1 · owner 4 = 40. Estimated lines after every
verdict: ≈ 460 of 560 (merges ≈ 37, delete ≈ 7, sharpen cuts ≈ 55).

`paths:` gaps (rule-filters.mjs): module-entries, module-imports, module-reactions, modules never
load for `runtime/`, `packages/`, `apps/queues/`, where queues-entry-reads-them-alone,
kernel-taken-narrowly, no-import-of-a-part-above and test-support-stays-in-tests bind.
comments.md loads on `package.json`, which holds no comment.

## Owner decisions

1. **Who sends an event for another module: a use case, or the module's own service.**
   - composition.md:40-42 (item 4): "what an entry adds to one service's call (the event a
     module's fact raises after it), → a use case"; layering.md:77-79 Purpose and use-cases.md
     say the same.
   - decisions.md:147-151: "the events sent after them, sits in that module's `Messager`";
     module-reactions.md:15: "an event the fact's module sends after its commit".
   - Code: no use case exists (`ls application`); `ChatMessager.ask` sends `ChatInitialized`
     itself after its commit (chat-messager.service.ts:105-112).
   - Recommendation: the module's service sends; cut the event clause from composition item 4
     and layering's Purpose, and split item 4 into one line per placement.
   - Question: Drop "the event a fact raises → a use case" from composition and layering?
2. **What "minimal" counts.**
   - minimal.md:12: "less code in each unit and no dead code, never fewer units".
   - memory minimal-means-simple-not-short: "the easiest solution, few concepts and flat; never
     rank variants by line count".
   - Code: not checkable; the record has the owner overriding minimal.md (spend-limits-10).
   - Recommendation: Requirement becomes "the simplest body (few concepts, flat), no dead code,
     never fewer units"; the never-fewer-units half stays.
   - Question: Replace "less code in each unit" by the memory's "few concepts, flat"?
3. **A wrap: spread the inner service or list each method.**
   - composition.md:29-30: "the spread forwarding what it leaves as is"; example
     `OrderStore.of({ ...inner, delete: remove })`, `Layer.provide(this.layer)`.
   - Code, the one wrap: "No spread of `inner`: a command added later fails tsc here until it
     names its checks" (chat-messager.service.ts:167); named `layerWithLimitsNoDeps` /
     `layerWithLimits` over `layerNoDeps` (:132, :174).
   - Recommendation: the code's form; replace the example by a pointer to
     chat-messager.service.ts:131-175 (a guard every method must pass) and keep the spread only
     for an audit of one method, if the owner wants both.
   - Question: Make the code's wrap (no spread, `layerWith<Variant>[NoDeps]`) the rule's example?
4. **Severity of an import against stability.**
   - module-imports.md:31-33: "a critical review finding … kept only with a decision".
   - decisions.md:89-90 and :116-118: "a review alert … the direction stays as a review alert".
   - Code: 4/4 edges point toward stability; no exception exists. (decisions inventory C3's
     "usage imports chat" is false: `git grep application/chat -- application/supporting` → 0.)
   - Recommendation: keep the rule's "critical, kept only with a decision", and align
     decisions.md's wording to it.
   - Question: Align decisions.md to "critical finding, kept only with a decision"?
5. **One way to settle two rules that pull apart.**
   - rule-conflicts.md:11-13: "apply the one whose loss does concrete harm, and when neither does,
     leave the code"; :15-17 "a step leaves it … only when two places use it".
   - name-and-body.md:16-17: "a line these refuse is a defect of that line"; Q4 "when two places
     use it or its model's rule holds it". Also shaper.md:29-30 (ask) and SKILL.md:117-119 (fix).
   - Code: none; record: 5 of 121 rejections cite two rules; L1.6 used rule-conflicts and the
     owner reversed it.
   - Recommendation: rule-conflicts stays the one mechanism (owner's 2026-12-16 words: implement,
     run audits, then argue); drop its Q4 sentence and name-and-body's "defect of that line".
   - Question: Make rule-conflicts.md the only precedence rule and cut the other two sentences?

## Where I differ from the first inventory (design.md)

- entry-changes-by-addition: keep → delete (tsc under `make check` refuses every broken reader).
- ordered-flow-is-a-use-case: merge → sharpen ("never a chain of events" is not in use-cases.md).
- model-entry-exports-by-name: keep → sharpen (biome.base.json:124 restates its file-kind part).
- kernel-taken-narrowly: keep → sharpen (biome-imports.grit:74-107 holds the runtime half).
- depend-toward-stability: keep → owner (decisions.md:89-90 calls it an alert).
- deletion-test: keep → sharpen (owner kept pass-throughs twice, history §3C).
- variation-is-a-value: conflict → sharpen (owner's `{ orderBy }` option settled it).
- entry-exports-the-services-others-call: conflict → sharpen (code and domain-map agree).
- comment-says-why, what-a-comment-never-holds, workaround-is-labelled: keep → sharpen (sweep
  83, 103, 82 real; ticket ids at chat-messager.service.ts:145,150).
- Where a change goes: rewrite → owner (decisions inventory C1 needs the owner's call).
- model-imports-only-utils: adds assistant-reply.model.ts:13 reading `Message.fields.text`.

## Checked

- `wc -l` and `grep -c '^### '` over the 10 files; `cat -n` of each.
- `git grep -n "WORKAROUND(" -- ':!repos' ':!.claude' ':!docs' | wc -l` → 29; a `grep -vE` of the
  required form → 0 lines; `git grep WORKAROUND -- Makefile '**/package.json'` → 0.
- `git grep -nE "@(param|since|category)\b" -- '*.ts' ':!repos'` → 0; ticket-id grep → 2 hits,
  chat-messager.service.ts:145,150.
- `git grep -nP "^\s+/\*\s*$"` → 20; awk count of `//` runs in bodies → 7.
- `sed -n 100,175p` chat-messager.service.ts (the wrap); `git grep "static readonly layer[A-Z]"`
  (one wrap); `git grep "\.\.\.inner"` → 0.
- `git grep activeRunStatuses`; run.model.ts:111, run.table.ts:91; application/CLAUDE.md:14-18.
- imports of each `*.util.ts` (6/6 import packages/schema); model→model imports (7).
- imports of each `*-store.service.ts`; `git grep -lE "from '#[a-z]+/data/.*\.repository'" --
  'application/**/services/**'` → the 6 stores only; writes to `messages`/`runs` → ChatAggregator
  and RunStore.update only.
- `git ls-files` of services/ and domain/ roots; `index.ts` files; settings files (4).
- `cat` of the 8 module entries; cross-module import counts per module.
- testing imports in source; runtime's `@app-template/*` imports; `.misc/lint/biome.base.json`
  messages :124, :160; `.misc/lint/biome-imports.grit` :74-142; architecture.md :560-618.
- queues entry importers (5 files in apps/queues); queues.ts:29-31.
- UserLlmUsageMeter source; decisions.md :85-118, :145-154, meter lines :1060-1068.
- RunMove, Policy groups and their callers (`git grep`).
- `bun .misc/lint/rule-filters.mjs --paths` for packages/db/db-transaction.ts,
  runtime/apps/api.app.ts, apps/queues/queues.ts, kernel/data/__e2e__/chat/run.entity.e2e.ts.
- code-sweep.json items 3, 4, 9, 14, 33, 34, 37, 45, 67, 68, 82, 83, 91, 103, 109, 110 with their
  `verified` verdicts; Conflicts of libraries.md, toolkit.md, decisions.md, roadmap-memory.md.

## Unverified

- Whether a Biome override refuses `@app-template/application/<module>/queues` from apps/api (not
  traced; queues-entry kept as review).
- Whether `export *` in a module's model entry passes Biome (the guard is by path, I did not run it).
- Line estimate after verdicts is by block spans, not a rewrite.
