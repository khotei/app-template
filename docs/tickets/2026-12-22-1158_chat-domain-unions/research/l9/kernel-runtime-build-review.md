# The review of L9 as built

Intent and Rules (`reviewer`, `opus medium`), Hunt and Design (`opus high`) over the thirteen commits `L9.36` to `L9.48`, then a second reader (`opus high`) on each finding; 1,065,296 tokens. Kept as it came. Each finding's end is in `lab.md`, `## L9`.

## The answer

9 findings from 4 of 4 reviewers; second reader: 8 confirmed, 1 refuted, 0 unsettled; of a kind never deferred: 0

## Confirmed by the second reader

- I1 [intent] doc docs/knowledge/database.md:18 — The docs now say a table has `<Name>Columns` "where a read nests the table's row" (same rule in docs/knowledge/architecture.md:329). No read nests a message's row: kernel/data/relations.ts has no relation pointing to `messages`. Yet `MessageColumns` exists (kernel/data/chat/message.table.ts:47), as the outer row of a read that nests Runs (application/core/chat/infra/data/message.repository.ts:41-46). A reader applying the sentence would drop `MessageColumns` or look for a nesting that is not there. The text is as drawn, so the Shape has the same slip; L9.44's message repeats it and no later message corrects it. — shown — second reader: confirmed: `MessageColumns` exists because the message repository types its read's own row by it, not because a read nests it. The old words ("where a repository or a test reads it") were true of it. Smallest fix: in both places say "where a repository types a read's row by it", which holds for MessageColumns (:42) and RunColumns (:43-44). It edits docs/knowledge/ only, no rule and no CLAUDE.md. It departs from the drawn wording (v5-commits/commit-9.diff:39 and :53), but from no Decision or Assumed line. Same defect as D1: one fix closes both. — fix: In both places say "where a repository types a read's row by it" instead of "where a read nests the table's row".
- I2 [intent] message claim-only-what-was-seen (strict) runtime/app.stack.ts:81 — L9.40's message says "In three generators a service is read before the settings", but its diff reorders four: WebDeploy, WebDev, AppEnvResource.declare and also AppsDev, where Path.Path now comes before AppEnvResource.declare(resources). The fourth reorder is named nowhere, and no later message of the range corrects it. No behaviour changes, by reading. — shown — second reader: confirmed: The omission is real, but the sentence is not false: in exactly three generators the read moved ahead of a settings read (`AlchemyStage.config.*`); in AppsDev it moved ahead of the resource's declaration. So it is an incomplete message (commit-format, form), not a strict break of claim-only-what-was-seen. No behaviour changes, by reading. Smallest fix: one clause in the PR's description naming the fourth reorder; the commit stays. No rule or CLAUDE.md edit, no departure from the Shape (row 9 says "services read first" and commit-5.diff draws this hunk). — fix: State the fourth reorder in the next text the trunk keeps of the change, the PR's description; the commit stays.
- R1 [rules] rule effect-module-for-the-shape (form) runtime/__tests__/common/app-process.test.ts:32 — The new test calls the native string methods `.replace` (lines 32 and 33) and `.match` (line 45) where the clause "over a value: its type's Effect module (String as Str)" asks for `Str.replace` and `Str.match`, both exported at the pin (repos/effect/packages/effect/src/String.ts:267 and :833). No unit in the same folder met the choice, so the clause's text decides; another test already takes the module's form (application/supporting/usage/__tests__/infra/adapters/llm-price-page.client.test.ts:76, :88, :94). — n/a — second reader: confirmed: A form break in new test code, with no effect on what the test checks. Smallest fix: `Str.replace` at :32 and :33, `Str.match` at :45 with its Option read at :48. No rule or CLAUDE.md edit. It departs only from the snippets drawn in the Shape's sections 5 and 6, not from a Decision or an Assumed line. — fix: Use `Str.replace(text, from, to)` at lines 32 and 33, and `Str.match` at line 45, comparing the group read from its Option.
- H1 [hunt] test runtime/__tests__/common/app-process.test.ts:46 — Nit. The Makefile case compares the offset alone: with INSPECT_PORT= misspelt as INSPECTPORT=, or $(TREE_PORT_BASE) + 2 made 9000 + 2, the case named "starts api by hand on the inspector's port the stack gives it" stays green. With the misspelling, make api-dev runs --inspect=localhost:0/api, a new port on each restart. The Shape settled "compares the offset alone", so it is the owner's to take or leave. — shown — second reader: confirmed: The Makefile case holds only the offset; the variable's name and the base it is added to can break while it stays green. Smallest fix: the anchored pattern at app-process.test.ts:46, now seen to turn both breaks red and to stay green over a respacing. No rule or CLAUDE.md edit. It departs from the settled Shape (section 6: "compares the offset alone"), so it goes to the owner as a question; a nit. — fix: Anchor the pattern on the whole assignment, INSPECT_PORT=.*?TREE_PORT_BASE\) *\+ *(\d+), which should still allow a respacing (pattern not run).
- H2 [hunt] wiring runtime/apps/web.app.ts:38 — Nit; today's value is right (60). Nothing holds the unit of readTimeout: Alchemy types a route's origin as Record<string, any> (repos/alchemy/packages/aws/src/Website/shared.ts:339), so readTimeout: apiDeadline, the Duration itself as api.app.ts passes it, compiles, and the route's JSON would hold {"_id":"Duration","_tag":"Millis","millis":60000} where the edge reads seconds. The slip became possible when the literal 60 became a Duration shared with a reader that takes the Duration. What the edge does with such a value is claimed, not run. — shown — second reader: confirmed: The code as built is right: the edge gets the number 60. What is confirmed is a missing guard against a later slip, not a defect of today's behaviour; what CloudFront does with such an object stays unrun. Smallest fix: `satisfies { readonly timeouts: { readonly readTimeout: number } }` on `apiOrigin`. No rule or CLAUDE.md edit. It adds to the line the Shape draws in section 4 and contradicts no Decision; optional, a nit. — fix: Add satisfies { readonly timeouts: { readonly readTimeout: number } } to apiOrigin, so tsc refuses a Duration there (not run).
- D1 [design] doc docs/knowledge/database.md:19 — L9.44 rewrote when a table has its `<Name>Columns` to "where a read nests the table's row" (the same in docs/knowledge/architecture.md:329). That is false of `messages`: no read nests a message's row (kernel/data/relations.ts nests only runs and credentials), and message.repository.ts:42 uses `MessageColumns` as the type of the read's own outer row. By the sentence, `MessageColumns` should not exist; the old words were true. — shown — second reader: confirmed: A duplicate of I1: the new sentence is false of `messages`. Smallest fix: "where a repository types a read's row by it" in both places, in docs/knowledge/ alone; no rule or CLAUDE.md edit. It departs from the drawn wording only, not from a Decision. — fix: In both places say "where a repository types a read's row by it".
- D2 [design] doc docs/knowledge/architecture.md:384 — Nit: L9.38 turned the sentence into "`runtime/common/` holds what the rest of `runtime/` shares: `EffectClass` ... and `CurrentStage.pick`", a list that leaves out `projectName`, the one value both stacks import from that folder and which README.md:135 names. — shown — second reader: confirmed: The paragraph names four of the folder's five files and leaves out `projectName`, which both stacks share, so its new wording should cover it. The omission itself is older than the range; the new wording made it a gap. A nit. Smallest fix: add "and `projectName`, which names both stacks" to the list. No rule or CLAUDE.md edit; it adds to the text drawn in v5-commits/commit-3.diff and contradicts no Decision. — fix: Add "and `projectName`, which names both stacks" to the list.
- D3 [design] design runtime/app.stack.ts:84 — Worth exploring: each process names its app three times (logical id, command, `cwd`), and `cwd` is a plain string. `buildCommand('workers', ports)` with the folder `../apps/api` passes tsc and the new test, and the process then finds no `workers.main.ts`. — claimed — second reader: confirmed: The facts hold, but the wiring as built is right, and the gap is older than the range, which narrowed it: `buildCommand` now ties the port, the path and the entry to one argument, leaving the id and `cwd`. It is a design proposal, not a defect. Smallest fix: a local `start(app, props?)` in app.stack.ts that builds the id, the command and the `cwd` from one argument, the ids unchanged. No rule or CLAUDE.md edit. It adds a unit the settled Shape (row 5, section 5) does not draw, so it goes to the owner as a question. — fix: One local function over the app, `start(app, props?)`, that builds the id `${app}-dev`, the command and `cwd: resolve(import.meta.dir, `../apps/${app}`)` from one argument; the api passes `{ port: ports.api }`. The logical ids stay.

## Refuted

- D4 [design] design runtime/common/app-process.ts:14 — Speculative: `AppProcess` takes its ports' type by `ReturnType<typeof AppEnvResource.buildPorts>`, reaching into the settings file's class for a fact about processes. `buildPorts` ("the ports of a tree's processes") fits `AppProcess` better than `AppEnvResource`. — n/a — second reader: refuted: The type's source was settled on purpose, and `buildPorts` serves the settings record and the web's dev server as well as the two processes, so it is not misplaced in `AppEnvResource`. The finding itself says to leave it until a third fact about a process appears. Nothing to change. — fix: Move `buildPorts` to `AppProcess`, with `AppEnvResource.declare` calling it, once a third fact about a process appears; leave it until then.

## Unverified

- intent not judged: none of the 45 files; the e2e suites were read, not run.
- hunt not judged: a Lambda's real bundle and a real Alchemy plan (forbidden here, so read only); kernel/data/__e2e__/file/file.repository.e2e.ts and runtime/__tests__/testing/e2e/e2e.test-setup.ts were type-checked, not run, as they need floci.

## The reports

### intent

Intent pass (I) over 5a356c1f15..8eaf360deb, thirteen commits, L9.36 to L9.48.

VERDICT: the build is the drawn step. All 18 rows are built as their sections say, and no hunk is unexplained. Two small findings: one doc sentence that is false of `MessageColumns`, and one commit message that leaves out a reorder. Neither changes behaviour.

FINDINGS
- I1 `docs/knowledge/database.md:18` (same rule in `docs/knowledge/architecture.md:329`), doc. The docs now say a table has `<Name>Columns` "where a read nests the table's row". No read nests a message's row: `kernel/data/relations.ts` has no relation that points to `messages`. Yet `MessageColumns` exists (`kernel/data/chat/message.table.ts:47`), as the outer row of a read that nests Runs (`application/core/chat/infra/data/message.repository.ts:41-46`). A reader who applies the sentence would drop `MessageColumns` or look for a nesting that is not there. Shown by git show and git grep. The text is the drawn one, so the Shape has the same slip and the build did not deviate. L9.44's message repeats the sentence, and no later message corrects it. Fix: "where a repository types a read's row by it", in both places.
- I2 `runtime/app.stack.ts:81`, message, claim-only-what-was-seen (strict). L9.40 says "In three generators a service is read before the settings". Its diff reorders four: `WebDeploy`, `WebDev`, `AppEnvResource.declare`, and `AppsDev`, where `Path.Path` now comes before `AppEnvResource.declare(resources)`. The fourth is named nowhere, and no later message corrects it. It has no effect on behaviour that I can see by reading. Fix: state it in the next text the trunk keeps, the PR's description.

COMMITS AGAINST THE DRAWING
I compared the added and removed lines of each built commit with `v5-commits/commit-<n>.diff`.
- Commits 1, 2, 5, 6 and 8 to 13: no line differs. Row 13's two hunks sit at L12's path, `__e2e__/infra/data/`.
- Commit 3 (L9.38): only the reported `tooling.md` hunk is extra.
- Commit 4 (L9.39): only the reported `README.md` hunk is extra.
- Commit 7 (L9.42): only the `architecture.md` row differs, by L12's words "and its `infra/settings/`".
- Decision 13 and Question 1 are in no hunk: `data-where.ts`, `.claude/` and every `CLAUDE.md` are untouched.

THE TWO EXTRA HUNKS ARE TRUE
- `tooling.md:250-252` prints what `AppProcess.buildCommand` builds, and the unit test holds that equal to the `dev` scripts.
- `README.md`'s `runtime/` row matches `runtime/common/`, which has `app-process.ts`, `app-env.ts` and `project-name.ts`, and no naming rule.

ROWS AND DELETED CODE
- I read rows 1 to 18 in the diff against their code and signatures; none deviates.
- `isFinished` and `toUnfinishedError` now live in the body of `ensureFinished`.
- `buildDeadLetter` is now the template string in `sqs-queue.template.ts`.
- The 60 seconds are in `api-deadline.ts`.
- The notes cut from `AppsDev`'s doc are in `AppProcess`'s doc.
- No guard is lost.

CASES
- Every test hunk is one the Shape's table names, plus blank lines that the drawing also has.
- Literal `it(`/`test(` calls go from 411 to 413 in unit files. That is two new table cases of two rows each, one new destroy case and one case removed, so +4 cases, which fits 604 to 608.
- They stay at 129 in e2e files, with one row added to a table, which fits 166 to 167.
- The unit project gives 608 passed in a copy of the tree, and 54 passed for `kernel runtime` in the tree, as the Shape predicts.

EXAMPLES AND "SEEN" LINES I REPEATED
All in my own copy, except the unit files run in the tree. For the mutation runs I re-linked the copy's workspaces, after which one unrelated case (`apps/web` `vite.config`) was always red because `vite` was not found. I subtract it below.
- `TransportError: false`: 3 red. `stop: false`: 15 red. `length: true`: 2 red.
- The check left out of `ask`: 2 red. Its `Result` not raised: the same 2 red, and `tsc -b kernel` exits 0.
- `Effect.flatMap` for `Effect.tap`: 14 red, and TS2375.
- The arm `RateLimitError` deleted: TS2345. `EncodeError` left out: TS2339.
- The source before L9.48 under the new tests: 2 red of 18, "answer.pipe is not a function".
- `--watch` before `--inspect`: 2 red. `+ 4` in the Makefile: 1 red, "expected '4' to equal '2'". `base + 4` in `buildPorts`: 2 red.
- The api's script without its settings file: 1 red. A `delete` of another path: the destroy case alone.
- `WORKAROUND(` in `runtime/`: 12 lines, 10 before. No `AppEnvResource.write`, `ResourceName` or `resource-name` is left at L9.39 outside `docs/tickets/` and `repos/`.
- One import of the four packages is left in `kernel/`.

ANCHORS
- The line numbers the range wrote land: `llm-call.ts:20` (`toLlmError`), `DBCluster.ts:248` and `:256`, `Redaction.ts:168`.
- The anchors by name (`isWorthRetrying`, `failAsLlmError`, `network`, `apiUrl`, `ClusterEndpoint`, `ClusterPort`) exist.
- `app-env.ts:69-75` and `e2e.test-setup.ts:42-46`, which the range did not rewrite, still land. `make doc-lint` exits 0.

MESSAGES
- The reading order, the Refs paragraph and the edited cases with their reasons are there in each message that needs them.
- The corrections in L9.39 (of L9.38) and L9.43 (of L9.42) are true. The one body line over 72 characters is L9.42's, as reported.

NOTES, NOT FINDINGS
- The Shape keeps `MessageColumns` and `RunColumns` because the message repository "decodes them". It imports both as types only (`message.repository.ts:6`, `:8`) and decodes with `Message`. As schema values, only their own table tests read them. L9.44's "the message repository reads them" holds for the types. Keeping them is settled, but the owner may want to know that the reason given is off.
- L9.48 says `ensureFinished` answers a `Result<void, …>` "as every `ensure` that has nothing to narrow". The four in `application/` do. `ConfigWriter.ensureWritable` in `packages/` answers `Effect<void>`. I read the sentence as being about handing nothing back, so I do not raise it.

NOT REPEATED
- The `make check` and e2e results, every "Seen" line that needs a database (L9.44, L9.46), the inspector run under Bun, `bun install --frozen-lockfile`, the four-password comparison of L9.37, the 0644 edit of L9.41, and the type errors quoted for L9.37, L9.38, L9.42, L9.43, L9.44 and L9.47. The Shape's own run files bear out part of these; I did not run them.

Not judged: none of the 45 files; the e2e suites were read, not run.

### rules

**Rules pass (R): steps L9.36 to L9.48, `git diff -M 5a356c1f15..8eaf360deb`**

There is one finding, of the form tier. I found no strict break. Probes ran in my own copy of 8eaf360deb, removed since; nothing was edited in the tree.

## Finding

- `runtime/__tests__/common/app-process.test.ts:32` (also `:33` and `:45`) — `effect-module-for-the-shape`, clause "over a value: its type's Effect module (… `String as Str` …)" — form. The new test calls the native `scripts.dev.replace(…)`, `command.replace(…)` and `makefile.match(…)`, where `effect/String` exports `replace` (`repos/effect/packages/effect/src/String.ts:267`) and `match` (`:833`). No unit in `runtime/__tests__/common/` met the same choice, so the clause's text decides. Elsewhere tests already take the module's form: `application/supporting/usage/__tests__/infra/adapters/llm-price-page.client.test.ts:76`, `:88`, `:94`. — Fix: `Str.replace(text, from, to)` at `:32` and `:33`. At `:45` use `Str.match`, comparing the group read from its `Option`.

## The points read hardest

**The match over the 19 reasons**, `choice-over-a-closed-set-is-total` and `effect-module-for-the-shape`: none.
- `Match.valueTags` is the form the rule names for a `_tag` union, and there is no default arm.
- The inner three-word choice is an object literal indexed at once by the union, which the rule allows.
- Shown: with the `RateLimitError` arm deleted, `tsc -p kernel` gives TS2345 at `kernel/llm/llm-call.ts:35`.

**The finish check**, `pure-code-returns-plain-values`, `verb-marks-the-kind-of-work`, `two-rules-pull-apart`: none.
- `ensureFinished` is pure, answers `Result<void, LlmError>` and hands nothing back.
- L9.48's message names the "effect operations" clause of `effect-module-for-the-shape` as the line bent, the owner's instruction (part 319) and the cost. That is the form the rule asks for.
- `plumbing-is-functions-and-a-preset`: the doc's "one order tsc admits" is still true. With the tap moved first, `tsc` gives TS2345 at `llm-call.ts:115`.

**One source per fact**, `one-source-per-fact`: none.

| Fact | How it is held now |
|---|---|
| Settings file's name in the log line | read from `appEnvFileName` |
| Master user's fields | one schema; the type is derived from it and the JSON is its encode |
| The api's 60 seconds | both the Lambda's `timeout` and the Router's `readTimeout` read `apiDeadline` |
| The `dev` command | still written twice, as a `package.json` cannot import; compared whole by a test |
| The inspector's offset in the `Makefile` | still written twice; compared by a test |

Both comparing tests were seen failing on a drift. `+ 2` made `+ 4` in the `Makefile` turns the api's port case red alone. `--watch` removed from the workers' `dev` script turns the workers' command case red alone.

**The master user's schema**, `invariant-lives-in-the-schema`, `absence-spelled-by-its-kind`: none. I called `buildSecretString` with four wrong users: a number as username, an unwrapped password, a wrapped number, and a missing username. Each threw a `SchemaError` naming the path only. For the three that carried the sentinel password, neither `String(error)` nor `Bun.inspect(error)` held it.

**The deadline and the process command**, `setting-read-by-who-knows-it`: none. `apiDeadline` is a fixed value of the code, and `buildCommand` takes the ports as an argument.

**Groups and constants**, `operations-grouped-by-meaning`, `static-calls-static-by-class-name`: none. `buildCommand` is a static of its group. `apiDeadline` and `projectName` are top-level constants, each read by two files. Every static names its class.

**Names**, `name-carries-its-role`, `verb-marks-the-kind-of-work`, `name-and-body-say-one-thing`: none.
- `AppEnvResource.declare` says what its body does, and its span has the same name.
- `project-name.ts` and `api-deadline.ts` are the kebab form of their one export.
- The three renamed suites mirror `<name>.table.ts`.

**Entries**, `module-publishes-a-small-surface`, `dependencies-point-one-way`: none.
- `git grep` over `apps`, `application`, `runtime`, `scripts` and `packages` finds no import of a kernel file behind an entry.
- It finds no reader of `relations`, `FileObject` or the four dropped `…Columns` outside the kernel.
- `migrationsFolder` is read only through `/data/migrations`, so it is exported by one entry. The wildcards left are over tables, which the rule allows.

**Stated types**, `composed-function-states-its-type`: none. `buildHostName` and `layerClientFromUrl` are stated in full. `layerClientFromAurora` stays inferred by the Shape's row 12.

**Comments and markers**, `comment-says-why`: none.
- Both new markers open with `WORKAROUND(no issue):`, say what they work around and say when they go.
- Their facts hold in the vendored source: `DBCluster.ts` types `endpoint` and `port` `| undefined`, and `redactStream` matches every form as a substring.

**The kernel's dependencies**, root `CLAUDE.md`: none. Every version is `catalog:<namespace>`. `client-s3` is a dev dependency read by one suite, `kernel/data/__e2e__/file/file.repository.e2e.ts:1`. The three dropped packages have no import in `kernel/`.

**The commit messages:** none.
- Subjects are 31 to 40 characters past the prefix and the round id, and every gitmoji and type pair is on the list.
- `Refs:` is the last paragraph before the trailers. A computed line check finds one body line over 72, in L9.42, already decided.
- The corrections in L9.39 and L9.43 are themselves true.
- L9.46 names the removed case and the case that holds its claim. L9.44 and L9.48 name each edited case and why.

## Each rule that loads

Every rule file `make review-rules` lists was read whole.

- `always/always.md`: `two-rules-pull-apart`, `library-facts-from-the-pinned-version`, `claim-only-what-was-seen` — none. The runs of `make check` and the e2e mutations the messages cite were not repeated.
- `always/rules-for-rules.md`: `one-home-per-requirement`, `tier-sets-how-a-rule-is-read`, `difference-ends-in-rule-or-code` — none; no instruction file is in the range.
- `data/models.md`: `stored-record-declared-once`, `storage-crossed-in-one-place`, `effect-model-variants` — none.
- `data/repositories.md`: `repository-question-is-a-where`, `write-names-its-rows`, `write-opens-no-transaction`, `update-takes-the-record-just-read`, `drizzle-where-is-its-filter` — none; no repository source changed.
- `data/tables.md`: `invariant-held-by-the-database`, `implied-value-is-stored`, `drizzle-descending-index-states-its-null-order` — none; no constraint or index changed.
- `deploy/deploy.md`: `disposable-resource-in-the-scope-that-closes-it`, `alchemy-stack-value-not-read-at-plan` — none.
- `effect/errors.md`: `wire-error-is-a-schema-tagged-error`, `error-carries-what-its-readers-read`, `log-recover-annotate-apart`, `effect-write-to-its-follow-up-uninterruptible` — none.
- `effect/functions.md`: `effect-function-form`, `effect-generator-form`, `callback-is-a-lambda` — none.
- `effect/layers.md`: `service-key-is-unique-by-its-path`, `layers-are-statics-of-their-service`, `provide-from-the-nearest-dependency`, `wrap-provides-the-same-tag` — none.
- `effect/modules.md`: `effect-module-for-the-shape` — R1; `pipeable-function-takes-its-subject-last`, `pure-code-returns-plain-values` — none.
- `effect/schemas.md`: `invariant-lives-in-the-schema`, `absence-spelled-by-its-kind`, `json-schema-annotation-on-the-encoded-side` — none.
- `principles/arguments.md`: `argument-shapes-derive-from-the-model` — none.
- `principles/business-rules.md`: `business-rule-is-pure`, `act-that-refuses-is-one-static`, `status-move-is-a-typed-function`, `fields-by-status-are-a-union` — none; no domain source is in the range.
- `principles/choices.md`: `choice-over-a-closed-set-is-total` — none.
- `principles/comments.md`: `comment-says-why` — none.
- `principles/deliveries.md`: `fact-sent-after-its-commit`, `started-work-always-ends`, `delivery-is-safe-to-repeat`, `domain-returns-no-event` — none; nothing in the range sends or handles a message.
- `principles/deployed-names.md`: `message-names-the-fact`, `deployed-name-renamed-by-migration`, `nested-route-is-the-link` — none; the logical ids, `<queue>-dlq` and the stacks' name are the same strings.
- `principles/failures.md`: `error-channel-holds-what-callers-settle`, `not-found-is-a-value-below-its-reader`, `failures-handled-once-in-a-tail`, `failed-record-keeps-its-text` — none.
- `principles/flows.md`: `transport-stays-in-the-handler`, `one-unit-per-actor-and-aggregate` — none.
- `principles/functions.md`: `new-abstraction-copies-its-precedent`, `parameters-readable-at-the-call`, `composed-function-states-its-type`, `plumbing-is-functions-and-a-preset` — none.
- `principles/imports.md`: `module-publishes-a-small-surface`, `dependencies-point-one-way` — none; `entry-import-measures-the-reload` — none, no import was added to a process's entry.
- `principles/module-edges.md`: `depend-toward-stability`, `no-interface-before-a-second-implementation` — none.
- `principles/module-flows.md`: `sync-call-or-event`, `cross-module-flow-is-one-use-case` — none.
- `principles/modules.md`: `domain-lives-in-modules`, `port-speaks-the-domain`, `files-sit-with-what-changes-with-them` — none.
- `principles/names.md`: `name-carries-its-role`, `verb-marks-the-kind-of-work` — none; `toLlmError`'s name is older than the range and on the roadmap.
- `principles/records.md`: `one-repository-per-record`, `command-runs-in-its-use-case`, `method-applies-its-own-rules` — none.
- `principles/services.md`: `service-only-for-what-the-context-gives`, `unit-closes-over-its-own-dependencies`, `setting-read-by-who-knows-it` — none.
- `principles/simplicity.md`: `minimal-inside-each-unit`, `one-source-per-fact`, `behaviour-only-as-asked` — none; the folds and removals are rows of the settled Shape.
- `principles/steps.md`: `flow-reads-in-run-order`, `plumbing-sits-on-the-step-it-serves`, `step-used-once-stays-in-its-flow` — none.
- `principles/units.md`: `unit-keeps-one-purpose`, `wrap-or-compose-by-who-needs-it`, `variation-is-a-value` — none.
- `principles/words.md`: `name-and-body-say-one-thing`, `one-concept-one-form` — none.
- `principles/writes.md`: `record-written-by-its-producer`, `flow-commits-whole-or-writes-nothing`, `concurrent-rule-is-a-guard-in-the-write` — none.
- `tests/backend.md`: `backend-behaviour-proven-on-the-backend` — none; both directions of `runs_failure_check` now have a row.
- `tests/cases.md`: `test-checks-a-requirement`, `rule-tested-once-at-its-lowest-unit`, `case-reads-whole`, `fixture-is-a-default-and-its-variants` — none.
- `tests/checks.md`: `check-change-seen-failing` — none; L9.47 reports TS2307 for each of the three packages dropped (its claim, not rerun).
- `tests/doubles.md`: `unit-test-doubles-only-its-boundaries`, `double-is-the-plainest-for-its-job`, `test-support-lives-with-its-users` — none; `envFilePath` is a setup of several calls that two cases of one file share.
- `tests/effect.md`: `effect-test-is-an-effect`, `effect-double-is-a-layer`, `effect-app-layer-fresh-in-a-test`, `effect-test-comparators` — none; `LlmError` is a `Data.TaggedError`, compared by class and message, and stored rows go through a schema or a claimed count.
- `tests/levels.md`: `behaviour-proven-at-its-lowest-level`, `removed-case-leaves-its-claim-proven` — none.
- `tests/source.md`: `behaviour-lands-with-its-failing-test`, `red-test-questions-the-code-first`, `test-support-stays-in-tests` — none.
- `tests/verdicts.md`: `test-verdict-is-determined`, `case-owns-its-environment`, `assertion-sees-what-it-claims` — none.
- `typescript/typescript.md`: `operations-grouped-by-meaning`, `static-calls-static-by-class-name`, `overloads-are-call-signatures`, `generic-carries-the-variant`, `read-key-order-is-stated` — none.
- `workflow/agents.md`: `agent-model-fits-the-task`, `destroy-or-expose-only-on-the-owners-word` — inconclusive: the range holds no spawn or session command to judge.
- `workflow/commit-scope.md`: `one-change-per-commit` — none; the thirteen are cut as the settled Shape lists them, and each names its reading order.
- `workflow/commits.md`: `commit-format`, `subject-line`, `scope-of-the-subject`, `decision-paragraph`, `refs-paragraph`, `round-id-opens-the-subject`, `gitmoji-and-type` — none beyond L9.42's long line, already decided.
- `workflow/pull-requests.md`: `squash-merge-with-the-description`, `pr-title`, `pr-body`, `how-to-read`, `reviewer-only-block`, `one-merge-at-a-time` — inconclusive: no PR is in the range.
- `.claude/CLAUDE.md`, `kernel/CLAUDE.md`, `runtime/CLAUDE.md`, and `application/CLAUDE.md` for the one test under it — none.

## Seen beside the pass, no rule to cite

`docs/knowledge/database.md:18` and `docs/knowledge/architecture.md:329` now say a table has its `<Name>Columns` "where a read nests its row". `MessageColumns` does not fit: no read nests a message. `application/core/chat/infra/data/message.repository.ts:42` takes it as the read's own row, and `database.md:24` itself says a message's row nests `RunColumns`. "Where a repository types a read's row by it" would cover both schemas that stay.

Not judged: none

### hunt

# Hunt over 5a356c1f15..8eaf360deb (L9.36 to L9.48)

No behaviour a user sees changed in anything I probed. There are two findings, both nits about what a check does not hold. No resource, secret, port, retry or exit differs between the two commits.

## Side effects of my run in the reviewed tree (all under git-ignored `node_modules`)

- **Compiler cache overwritten.** My first `tsc -b` in my copy wrote through a symlinked `node_modules` into the tree's `node_modules/.cache/tsc`. It overwrote the eleven `tsconfig.tsbuildinfo` files and about 30 `.d.ts` files.
  - I deleted the three probe `.d.ts` files it had added. The `.tsbuildinfo` files of `kernel` and `runtime` still name my probe files as roots, so I expect the next `tsc -b` there to check again. I did not run it there.
  - If you want certainty, delete `node_modules/.cache/tsc`.
- **Four stray links, removed.** A bad `ln` loop created a self-pointing symlink inside each of four `.bun` packages: drizzle-kit, markdownlint-cli2, typescript and vitest. I removed each by its full path. A `find` for files newer than 09:50 in `.bun` then listed nothing, and `tsc --version` answers.
- **Vitest results file.** `node_modules/.vite/vitest/.../results.json` was probably rewritten by my first vitest runs.
- **Tracked files** are untouched (`git status --short` is empty). My own Postgres container `hunt-l9-probe-pg` is stopped and gone. Scratch files are under `a scratch copy`.

## Findings

- `runtime/__tests__/common/app-process.test.ts:46` — bug a guard lets pass (nit) — in the `Makefile`, `INSPECT_PORT=` misspelt as `INSPECTPORT=`, or `$(TREE_PORT_BASE) + 2` made `9000 + 2` → the case "starts api by hand on the inspector's port the stack gives it" stays green, while with the misspelling `make api-dev` runs `--inspect=localhost:0/api`, a new port on each restart — shown: each edit in my copy, then `bun --bun vitest run --project unit runtime/__tests__/common/app-process.test.ts`: `Tests 4 passed (4)` both times; `INSPECTPORT=3002 sh -c 'echo --inspect=localhost:${INSPECT_PORT:-0}/api'` prints `--inspect=localhost:0/api` — anchor the pattern on the whole assignment, `INSPECT_PORT=.*?TREE_PORT_BASE\) *\+ *(\d+)`, which should still allow a respacing (pattern not run). The Shape settled "compares the offset alone", so this is the owner's to take or leave; the case's name claims more than the offset.
- `runtime/apps/web.app.ts:38` — a unit nothing holds (nit) — `readTimeout: apiDeadline`, the `Duration` itself, as `api.app.ts` passes it → `tsc -b` exits 0 and the runtime unit cases stay green, and the route's JSON would hold `{"_id":"Duration","_tag":"Millis","millis":60000}` where the edge function reads a number of seconds. Alchemy types a route's `origin` as `Record<string, any>` (`repos/alchemy/packages/aws/src/Website/shared.ts:339`). Today's code is right: it gives 60. The slip became possible when the literal `60` became a `Duration` shared with a reader that takes the `Duration` — shown: that edit in my copy, `tsc -b` exit 0, `Tests 12 passed (12)`; what the edge does with such a value is claimed — add `satisfies { readonly timeouts: { readonly readTimeout: number } }` to `apiOrigin` (not run).

## What each part of the brief showed

**`kernel/llm/llm-call.ts`: no difference**

- **Members.** I read the union from `repos/effect/packages/effect/src/ai/AiError.ts:1552`. It has 19 members.
- **Old against new `isTransportError`.** One reason value of each member, and `NetworkError` in its three forms, went through both versions: `rows 21 members 19 diff 0`.

| Reason | 5a356c1f15 | 8eaf360deb |
|---|---|---|
| `NetworkError` / `TransportError` | true | true |
| `NetworkError` / `EncodeError`, `InvalidUrlError` | false | false |
| RateLimit, QuotaExhausted, Authentication, ContentPolicy, InvalidRequest, InvalidResponse, InternalProvider, InvalidOutput, StructuredOutput, UnsupportedSchema, Unknown, ToolNotFound, ToolParameterValidation, InvalidToolResult, ToolResultEncoding, ToolConfiguration, ToolkitRequired, InvalidUserInput | false | false |

- **Retries.** `isRetryableSoon`, the schedule and `times` are not in the diff, so the retries are the same.
- **`LlmCall.ask`, old against new.** I ran `stop`, `length`, `tool-calls`, `content-filter`, `error`, `pause`, `other`, `unknown`, an absent reason and an unknown word. All ten are the same: `stop` gives back the very same object, and every other one fails as `LlmError` with the same message and one `Fail`.
- **Types.** The type of `ask(req)` equals `Effect<A, LlmError, R>` exactly at both commits (a type-equality probe, `tsc` exit 0 on each).
- **Callers.** `ask` has three callers, `chat-assistant.llm.ts:154`, `:176` and `:186`. `ensureFinished` has one caller outside tests, `ask` itself.
- **A Result built and never raised.** There is none in the range: the one `Result` it adds is raised at `llm-call.ts:116`. With `Effect.succeed` in place of `Effect.fromResult`, 2 cases go red, as the message says.
- **Not held by a case, as before the range.** `InvalidOutputError` answering true (the Shape's Decision 7), `EncodeError` answering true, and `tool-calls` counted as finished each leave the 40 cases of `kernel/llm` and the chat's adapter green.

**`runtime/templates/aurora-database.template.ts`: no difference**

- **The secret's JSON.** Old and new strings are equal for nine invented passwords: quotes, backslash, unicode with U+2028 and NUL, a lone surrogate, newline with CR and tab, empty, a slash, `__proto__`, and 5000 characters. The key order is the same, and so is the database URL.
- **Leaks.** Neither `String()` nor `JSON.stringify` of the result shows the password. With a bad username, an unwrapped password or a wrapped non-string, both versions throw, and no message, stack or inspect output holds the value.
- **The id.** Both callers pass the literal `'database'` (`app.e2e.stack.ts:15`, `database.resource.ts:38`).

**The dev command and the ports: only the order differs**

- For bases 3000, 3010, 3020 and 3030 the tokens are the same multiset for both apps. Only `--inspect=…` and `--watch` swap places.
- `buildPorts` is equal at both commits. The `Makefile` adds 2 and 3, as it does.
- Bun 1.5.0 run in both orders: the inspector answers on its port before and after a save, the script restarts in the same process, and the env file is read.
- The comparing test went red on each drift I tried: the settings file, `--watch` or the root `.env` gone, the order, the ports swapped, `+ 4`, the offsets swapped, another host, another default port. It stayed green on the respaced arithmetic and on `@cd`. An extra space inside a `dev` script turns it red, a cost L9.38 states.

**The 60 seconds: 60 at both readers**

- The Lambda takes a `Duration` and Alchemy turns it into seconds. The Router takes `Duration.toSeconds(apiDeadline)`, 60, and the JSON is the same as before.
- No other reader of that number is left in `runtime/`, `apps/` or `kernel/`.

**The exports: no reader lost**

- `/data` lost exactly `ChatColumns`, `ChatContext` (as a value), `CredentialColumns`, `LlmPriceColumns`, `LlmUsageColumns`, `FileObject`, `migrationsFolder` and `relations`. `/llm` is unchanged. I compared `Object.keys` of both entries at both commits.
- `git grep -P` finds no reader outside the kernel for any of them. The one dynamic import of `/data`, `scripts/llm-price/refresh-llm-price.command.ts:23`, takes `DatabaseClient`. The `ChatContext` names in `application/` are the chat module's own model.
- `data-migrations.ts` did not move. The folder resolves to `<root>/kernel/data/migrations` and exists at both commits. The stack, and so each Lambda's entry through `database.resource.ts`, reads it through `/data/migrations` as before; the e2e setup now does too.
- `drizzle-kit generate --explain` in my copy answers `no_changes`.

**The dropped dependencies: none missed**

- Under `kernel/` there is no import of `type-fest`, `client-sqs` or `platform-bun`. `client-s3` is imported only in `kernel/data/__e2e__/file/file.repository.e2e.ts`, never by a file a Lambda bundles.
- Every workspace that imports one of the four declares it.
- `tsc -b` exits 0 in my copy with the kernel's reduced links.

**The tests: still collected, still able to go red**

- The e2e project's globs take 22 files at both commits. The three renamed suites are among them (`vitest list` with the global setup left out).
- On my own Postgres 18.6, 128 of 128 cases pass. With `runs_failure_check` weakened to "a failed Run has a failure", "refuses a queued Run holding a failure" is red alone.
- The case that left was about types only. Its run-time line is held by "turns a range into its bounds…". The two cascade cases compare a count of 0, as strong as an empty list.

**A deploy: no resource replaced, by reading**

- The logical ids in every resource call under `runtime/` are the same list at both commits. The dead-letter queue is still `<queue>-dlq`.
- Props are equal: timeout 60 s, `readTimeout` 60, the secret's text. The migrations folder has the same checksums.

**Absorbed errors.** The range adds no catch-all, fallback, retry or discarded result.

**Doc anchors.** The roadmap's `llm-call.ts:20`, `app-env.ts:69-75` and `e2e.test-setup.ts:42-46` still point where they say.

Not judged: a Lambda's real bundle and a real Alchemy plan (forbidden here, so read only); `kernel/data/__e2e__/file/file.repository.e2e.ts` and `runtime/__tests__/testing/e2e/e2e.test-setup.ts` were type-checked, not run, as they need floci.

### design

# Design pass, L9.36 to L9.48 (5a356c1f15..8eaf360deb)

No wiring break, lost guard or missing unit was found. All 18 rows are built as the Shape draws them. There are two doc findings, one of them a sentence the range made false, and two optional changes of shape.

## Findings

- `docs/knowledge/database.md:19` (and `docs/knowledge/architecture.md:329`) — sentence made false by L9.44 — a reader who asks why `messages` has `MessageColumns` reads "where a read nests the table's row" → no read nests a message's row. `kernel/data/relations.ts:14-26` nests only `runs` and `credentials`. `message.repository.ts:42` uses `MessageColumns` as the type of the read's own outer row. By that sentence `MessageColumns` should not exist. The old words ("where a repository or a test reads it") were true. — shown: `git grep -nwE "MessageColumns|RunColumns" 8eaf360deb` — say "where a repository types a read's row by it" in both places. (D1)
- `docs/knowledge/architecture.md:384` — nit, a list that now claims more than it holds — L9.38 turned "what else knows no app: …" into "holds what the rest of `runtime/` shares: `EffectClass` … and `CurrentStage.pick`" → `projectName`, which both stacks import from `runtime/common/project-name.ts`, is missing, though `README.md:135` names it. — shown: `grep -n "projectName\|project-name" docs/knowledge/*.md README.md` prints nothing — add "and `projectName`, which names both stacks". (D2)

## Wiring that still compiles

- `runtime/app.stack.ts:84-94` names each app three times: the logical id, the command and `cwd`. `cwd` is a plain string. The pair `buildCommand('workers', ports)` with `../apps/api` passes tsc and the new test, and the process then finds no `workers.main.ts`. D3 removes the possibility.
- `Effect.succeed` in place of `Effect.fromResult` in `ask` is known and decided (Decision 5). The nearer slip, returning the `Result` straight from the tap, is refused with TS2375 (my probe).
- No case is left out of a lookup. No library construct is built by hand.

## Changes to the shape

### D3. One function over the app in place of two `Command.Dev` calls — Worth exploring — `runtime/app.stack.ts:84`
```ts
// before
yield* Command.Dev('api-dev', {
  command: AppProcess.buildCommand('api', ports),
  cwd: resolve(import.meta.dir, '../apps/api'), env, port: ports.api,
})
yield* Command.Dev('workers-dev', {
  command: AppProcess.buildCommand('workers', ports),
  cwd: resolve(import.meta.dir, '../apps/workers'), env,
})
// after
const start = (app: 'api' | 'workers', props?: { readonly port: number }) =>
  Command.Dev(`${app}-dev`, {
    command: AppProcess.buildCommand(app, ports),
    cwd: resolve(import.meta.dir, `../apps/${app}`), env, ...props,
  })
yield* start('api', { port: ports.api })
yield* start('workers')
```
The logical ids stay. The command is relative to its folder, so the two belong to one argument. Not run.

### D4. `buildPorts` beside the command that reads it — Speculative — `runtime/common/app-process.ts:14`
```ts
// before
ports: ReturnType<typeof AppEnvResource.buildPorts>   // app-process.ts reaches into the env file's class
// after
AppProcess.buildPorts(base)       // app-process.ts imports nothing
AppProcess.buildCommand(app, ports)
AppEnvResource.declare            // calls AppProcess.buildPorts for the record
```
"The ports of a tree's processes" is what `AppProcess` is about, while `AppEnvResource` is about the settings file. It only pays if a third fact about a process appears. The Shape keeps the ports' type unnamed; this moves the function and does not name the type.

## The 18 rows, before against after

1. **`isTransportError`: truer, longer.** The one `true` sits in the only arm that is not `() => false`, and the doc above says what the question is, so it can be found at a glance. A new reason of the library costs one TS2345 at `kernel/llm/llm-call.ts:35`, "Property '<Reason>' is missing in type …". A second line at `:59` ("Unexpected `any`") is only its echo. Seen by deleting `RateLimitError` in a copy.
2. **Log line: simpler.** One name.
3. **Master user: simpler.** One schema and its type, as `StageKind` in `config-stage.ts:6`. It uses `RedactedFromValue` where the settings use `Schema.Redacted`. The difference is needed, as this schema encodes to plain JSON. A schema where a type served is not the case here: the schema was already there, and the interface is what went.
4. **`apiDeadline`: simpler.** One constant has one file because its two readers may not import each other (owner's 2b). The name says what it holds. No suffix is right: no other file is of its kind. The "45 s" in its doc is still a hand copy of `database.client.ts:70`. It was written in two places before and is in one now, and the static graph may not import `/data`.
5. **`AppProcess`: truer.** The comparing test is the weaker end. One source is reachable without breaking an import order: the stack runs `bun run dev` with `INSPECT_PORT`. That is already the Shape's `Later` line, waiting on a run of `alchemy dev`. Until then the whole-text comparison is the right hold. A class of one static matches `CurrentStage`, its neighbour in the folder.
6. **Makefile's ports: truer.** Make cannot import TypeScript, so a test is the strongest end there.
7. **Dead letter, `project-name.ts`: simpler.**
8. **`declare`: truer.** The provider writes, this declares.
9. **Markers, order of reads: truer.** The claim "whatever its length" holds: `secretForms` (`repos/alchemy/packages/alchemy/src/Util/Redaction.ts:66`) drops only an empty form.
10. **Env file's cases: simpler.** One claim each.
11. **Entries: truer.** See below.
12. **Stated types: truer.**
13. **Unread schemas: simpler**, but for D1. `ChatContext` must stay exported though nothing outside reads the kernel's: without `export`, tsc gives TS4020 and TS4023 (probe).
14. **Suites' names and cases: truer.**
15. **Manifest: truer.**
16. **`ensureFinished`: simpler.** `ask` reads in run order: retry, error, check. The doc's "one order tsc admits" is still true: the tap put before `failAsLlmError` is refused with TS2345 (probe). The tap is the plainest form part 319 leaves. The three callers in `chat-assistant.llm.ts` need to know only `LlmCall.ask`, whose signature did not move.
17. **`id: string`: simpler.**
18. **Lambda worker's comment: truer.** `QueueHandlers`, `map` and `fromConfig` exist, and the entry exports the type.

## The three claims

**Each unit follows its neighbour.** Checked: `health-panel.ts` (`Match.valueTags`), `run-limit-policy.ts` (`Result.void` or `Result.fail`), `run-limiter.ts` (`Effect.fromResult`), `queue-poll.ts` (`Effect.tap`), `app-env.ts`, `config-stage.ts`. One divergence: `run-limiter.ts` raises its check in a generator and `ask` in a tap, as `ask` is a pipe that must keep the answer (part 319).

**No existing unit has a new unit's purpose.** One grep each at 8eaf360deb, `repos/` hits left out:
- `apiDeadline`: `git grep -nE "timeout:|readTimeout|deadline|Deadline" -- runtime kernel packages apps scripts` → besides its own uses, `llm.client.ts:26` (the model's idle limit), `lambda-worker.template.ts:64` (a worker's timeout), a test's timeout and a comment. Other facts.
- `AppProcess.buildCommand`: `git grep -nE "\-\-watch|--inspect" -- '*.ts' '*package.json' Makefile README.md docs/knowledge` → the two `dev` scripts it is compared with, and docs. No other builder.
- `projectName`: `git grep -nE "'app-template'|\"app-template\""` → `apps/rest-api/api.http.ts:15` (the API's id), the root `package.json`, and two files of the editor's setup. Unchanged by the range.

**Names.** No new or renamed module service is in the range, so the roles table does not apply. `app-process.ts`, `project-name.ts` and `api-deadline.ts` carry no suffix, like `app-env.ts`, `current-stage.ts` and `effect-class.ts`: `name-carries-its-role` gives none to "a file of a kind no other file shares". `runtime/CLAUDE.md` names no order for `common/` and `apps/`. Its static-graph line covers `api-deadline.ts` as "all but a Lambda's file".

## The kernel's entries

- `/data` serves readers of tables and the client, `/data/migrations` the stack and the e2e setup, `/llm` whoever calls the model. One kind each. `migrationsFolder` now has one entry.
- Exported and read by nothing outside: `AuroraDatabaseAccess` and `AuroraDatabaseResource` (types a published method takes, so published by the rule); the four `File…` types and `FileRepository` (kept on purpose, `kernel/CLAUDE.md`); `ChatContext` (needed by tsc, above); the `pgEnum`s of the table files.
- Nothing is reached around: the typecheck reported green covers every import, and no file outside `kernel/` names a file behind an entry.

## Docs

- The old names (`ResourceName`, `AppEnvResource.write`, the four column schemas, `.entity.e2e`, `relations` and `migrationsFolder` from `/data`) are gone from code, `README.md` and `docs/knowledge/`. Only `.claude/skills/review-brief/example.md:50-51` keeps `.entity.e2e`, already decided.
- True as they stand: `ai.md` on `ensureFinished`, `aws.md:7` and `:69`, `tooling.md:114`, `:250-252` and `:410`, `architecture.md:86`, `:100`, `:342` and `:345`, the roadmap's two new rows and its anchors into the files the range touched.

## Added or left out against the Shape

- Left out: nothing.
- Added: the two reported hunks. `tooling.md:250-252` belongs to L9.38, which changes that very order. `README.md:135` belongs to L9.39 for "naming rule" → "the project's name". Its other half, "the processes' commands", describes L9.38's unit and came one commit late, which harms nothing.

Not judged: none

