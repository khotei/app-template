# The stricter gates: the research of part 476

One read-only workflow over `dc94660669` (the lab's branch with L18): six researchers, one a tool (the
linter, the formatter, the Effect diagnostics, the compiler, the shell with make and CI, the docs' lint),
each counting what a candidate would refuse by a run in a copy of its own, then a critic of the whole. Seven
agents on `opus high`, 1,529,989 tokens. Its answer: 107 candidates from 6 of 6 researchers: 29 on as they are, 24 on with code changes, 8 on in some folders, 46 left off; the critic: 17 missing, 16 contradictions, 6 counts that differ.

The reports, as their agents wrote them: [bun-lint](report-bun-lint.md), [formatter](report-formatter.md), [effect-diagnostics](report-effect-diagnostics.md), [compiler](report-compiler.md), [shell-make-ci](report-shell-make-ci.md), [docs-and-rules-lint](report-docs-and-rules-lint.md), [critic](report-critic.md).

## The critic's order

By bugs caught per line changed, the strongest first. A group can be answered with one yes.

0. The policy line. Rewrite the clause of difference-ends-in-rule-or-code that bars new lint rules and checks, or name it as bent in each commit. Everything below depends on it.

1. Repair the gates (about 20 lines, no app code). It is the only group that fixes faults present today.
- pipefail for make's shell, with migration-check's `grep -q` changed in the same commit.
- doc-lint's config keys built from its rule list, with the cache.
- vitest.config.ts in the typecheck.
- The husky hooks in sh-lint.
- The .env.example test, which already finds APP_MODE.
- Anchors in link-check, docs/tickets left out.
- actionlint, if a third Docker image is fine.
- By hand: actions pinned by commit, and permissions and timeouts in ci.yml.

2. Import boundaries (about 31 zones in bunfig.toml, 0 code changes). The 23 proposed zones and the 8 I add. They hold strict clauses that nothing holds today. Cost: a probe per zone, and a line per new module.

3. Bug finders with little or no code change.
- At 0 findings: no-unnecessary-condition, prefer-nullish-coalescing, no-param-reassign, oxc/missing-throw, oxc/const-comparisons, no-import-type-side-effects, bun/no-restricted-text.
- One to six places each: noImplicitReturns (1), no-deprecated (1), schemaNumber (5, one in source), schemaClassMissingBrand with ["Class"] (6), no-extraneous-dependencies (one exemption), yieldInCallArgument outside tests (4).
- make fmt without the eqeqeq rewrite.

4. Effect diagnostics that hold a written clause or close a way around Effect, all at 0.
- Groups 1a and 1b (20 names).
- The ambient date, id, fetch and environment bans in every folder but tests.
- strictEffectProvide in the behaviour ring.
- globalJson in the behaviour ring.

5. Selectors, 9 of the 12: without Match.orElse, the ternary and `key: undefined`; with no-restricted-properties. The ban on AnthropicClient goes here, with its exemption for kernel/llm.

6. Your choice, small gain.
- no-unsafe-type-assertion: about 8 disables with a reason for one real cast.
- rule-shape and known-rule-id.
- The 38 Markdown rules, with MD033 first, as it finds words a reader cannot see.
- types: [] for the web.
- The allow-list for experimental Effect modules.
- sh-lint and doc-lint in pre-push.

7. Form only, last or never.
- The 48 Effect spellings of group 1c: 48 probes for no written clause.
- array-type, filename-case and the vitest forms.
- The jsdoc option (90 files), shfmt, MD049.
- noPropertyAccessFromIndexSignature.
- preferTypedSchemaDecoder and instanceOfSchema.

Leave off:
- The commit-message hook, which you refused twice.
- Everything the researchers marked leave off; I found no new reason for any of it.
- Of my own list: gates for secrets, licences, suffixes, catalogs, HTML, Python and coverage.

## Contradictions

- The whole task against difference-ends-in-rule-or-code (strict): no end of a difference is 'a new hook, lint rule or check script that refuses the break'. Your order overrides it for this change, but the commit must name that line and its cost; if stricter gates are the policy now, the clause should be rewritten.

- The zones and the Effect selectors against the closed bun-lint lab (docs/tickets/2026-12-19-1057_bun-lint/lab.md, Intent): 'no guard for a part's subpath or an Effect idiom', and your decision of 2026-12-15 that folders are held by rules and review. New reason: illegal imports planted in the copies passed today's gates.

- Selector on Match.orElse: refuses kernel/data/data-where.ts:68, a choice over an open value. choice-over-a-closed-set-is-total lets an open set end in a default arm, and effect-module-for-the-shape asks for Match on three or more conditions, which needs orElse. A planted three-band Match was refused too. Drop this selector.

- Selector on a ternary over _tag, status, kind or stage: refuses the chat's own test, application/core/chat/__tests__/infra/adapters/chat-assistant.llm.test.ts:31, whose other side only fails the test, and two more test files (kernel/llm/__tests__/llm.client.test.ts:45, kernel/llm/__tests__/testing/anthropic.test-fake.ts:55). Drop it, or turn it off in tests.

- Selector on `key: undefined`: absence-spelled-by-its-kind allows it on a library's input whose type admits undefined. A planted `const init: RequestInit = { body: undefined }` was refused. 0 places today; drop it or accept a disable with a reason.

- Selector on throw: also refuses apps/web/app/main.ts:11, the browser's entry, which throws before any Effect runs. Exempt that file.

- @typescript-eslint/no-unsafe-type-assertion against absence-spelled-by-its-kind, which puts a cast that only restores a generic's keys outside the rule: packages/schema/schema-model.ts:68, packages/schema/schema-row-codec.ts:106, packages/config/config-fields.ts:48 and :75. packages/aws/queue/queues.ts:109, :185, :218 and packages/db/db-filter.ts:27 are WORKAROUND casts. Only apps/web/app/main.ts:17 is a plain cast of any. The fix is mostly disable comments.

- no-restricted-imports on AnthropicClient: one of its 3 findings is the client's permitted home, kernel/llm/llm.client.ts:1, and two are tests. It needs an exemption for kernel/llm, and an override there replaces the options, so it must repeat the ban on relative paths.

- import/no-extraneous-dependencies: its one finding, kernel/data/drizzle.config.ts:1, is deliberate, as the Makefile says drizzle-kit is a root devDependency. The fix is an exemption, not a code change.

- instanceOfSchema: its one finding is a chat test, application/core/chat/__tests__/infra/adapters/chat-assistant.llm.test.ts:32. preferTypedSchemaDecoder also refuses three places in chat tests (run-limit.model.test.ts:9 and :20, run-pickup.test.ts:18). No chat production code is refused by either.

- unicorn/no-array-callback-reference covers array methods only; callback-is-a-lambda is mainly about Effect's combinators, and Arr.map(xs, parseInt) passes. It holds a small part of the rule.

- bun/no-restricted-text and no-warning-comments both guard @effect-diagnostics comments and disagree: the first allows one with a reason after --, the second refuses all. Take the first alone; it matches the disable form read-key-order-is-stated prescribes.

- Commit-message hook: shell-make-ci says on, docs-and-rules-lint says leave off. You refused a body-width check twice: 'don't care about it' (docs/tickets/2026-12-16-1745_lab-team-harness/research/corpusB.json, ddd-structure-2) and 'Why this? if we could just write rules?' (docs/tickets/2026-12-16-1949_rules-cleanup/research/verify-tr-disputes.md:77). Leave off.

- SHELL with pipefail against migration-check: its `| grep -q` closes the pipe early, and `yes | grep -q y` under pipefail gave 141. Change it to grep … >/dev/null in the same commit. The gate itself was not run.

- Formatter against lint: no loop found. With jsdoc, the import rules and the full lint set together, the tree gave 22 findings, the expected sum. On a planted file, make fmt's steps leave `import type { A }` beside `import { B }` from one module for no-duplicate-imports to report, so a person merges those. A WORKAROUND marker in a reflowed doc stayed whole.

- The jsdoc formatter option finds no bug and rewraps 90 files, the chat's docs among them, so it makes git blame and open branches noisier. It is taste, not strictness.

## Counts the critic's rerun gives otherwise

- doc-lint over docs/tickets: 22,054 findings in 356 files with every built-in rule but MD013, against about 21,000 in 365 files. The three largest match exactly: MD060 10566, MD050 4264, MD032 2420. The verdict stays: leave off.

- Commit bodies with a line over 72 (lines holding a URL left out): 25 of the last 60 on main against 23, and 26 of 71 against 24. main..dc94660669 matches at 15 of 563. My script leaves out only URL lines; theirs may skip more.

- The researchers' zone config is right at 0. My first form of the kernel/llm zone gave 1 false finding (application/supporting/usage/services/user-llm-usage-meter.ts:3), because the entry /llm/model is the file kernel/llm/llm.model.ts. With that file in the exception it is 0.

- No difference in the ten largest: apiStabilityLeak 1478, unstableApiUsage 1066, isolatedDeclarations 883, sort-imports 731, strictEffectProvide 335, import/group-exports 315, yieldInCallArgument 276, newSchemaClass 251, skipLibCheck false 231, jsdoc 90 files (+330 -300).

- No difference in the groups at 0: 23 zones, bun/no-restricted-text, no-restricted-properties, the no-unnecessary-condition family, no-import-type-side-effects with import/first and newline-after-import, the 68 Effect diagnostics, the 38 Markdown rules with rule-shape, actionlint 1.7.7, shfmt 3.15.0 with -i 2, vitest.config.ts typechecked.

- Not rerun: preferNamespaceImport (1248) gave nothing in my run, as it needs its package option set; schemaClassMissingBrand at its default (21); knip-like counts; the .env.example comparison; the cost of doc-lint's known-rule-id.

## What no researcher covered

- Eight more import boundaries that CLAUDE.md states and only review holds: services, use cases and controllers import no @effect/*, of kernel/llm only /llm/model, never kernel/data/migrations; a module's root index.ts imports no workspace; infra/data takes only db and schema of the packages; a unit test never imports /testing/e2e; a table imports no other kernel part; the api's chat folder reads no other api folder. 0 findings today, all eight seen failing on a planted import. Config: /private/tmp/claude-501/s/964436684703/scratchpad/lint-strict/zones2.toml. Recommendation: on, together with the 23 zones.

- Boundary clauses about names, which no zone can hold: of packages/db a service takes DbTransaction alone; no Database… name of kernel/data in a service. no-restricted-imports could hold them only in a per-folder override, which replaces the base options and so must repeat the ban on relative paths. Recommendation: leave to review.

- Import cycles through `import type`: `bun lint --explain import/no-cycle` says import type is ignored and lists no option for it, while dependencies-point-one-way (strict) includes type-only imports. 0 today by the bun-lint researcher's figure, not rerun.

- GitHub Actions pinned by commit: 10 of 10 `uses:` lines go by tag, and actions/checkout is v7 in ci.yml and v4 in the two Claude workflows, while the Makefile pins its Docker images by digest. actionlint reports none of this. Recommendation: pin by hand.

- Minimum package age on install (`minimumReleaseAge`, in the docs shipped with bun-types 1.5.0): not set. It would delay the beta and rc pins. Your choice.

- Known vulnerabilities: no gate. `bun audit` exists in the pinned Bun but asks the registry, so it was not run. Better as a scheduled CI job than a gate.

- Secrets in tracked files: no gate. My scan of tracked files outside repos/ found 0 AWS, Anthropic, GitHub, Slack, npm, JWT or private-key shapes, and 16 URLs carrying a password (4 in test files, 12 in docs/tickets), whose values I did not read. A tool such as gitleaks would need a baseline.

- Licences: no gate. 296 installed packages, 210 MIT and 54 Apache-2.0; the ones to look at are 1 LGPL-3.0-or-later (@img/sharp-libvips-darwin-arm64) and 2 MPL-2.0 (lightningcss). One look before a hand-off is enough.

- Migration safety: migration-check compares the entities with the migrations and does not judge the SQL. There is 1 migration, the regenerated init, so a tool such as squawk pays only once a deployed database holds data. `drizzle-kit check` was not run.

- File suffixes (the closed list in CLAUDE.md): held by review; unicorn/filename-case does not check them. 0 real breaks by my script; vite.config, vitest.config, drizzle.config and api.generated would need an exemption.

- Catalog rule (every version in a named catalog, exact) and service keys under @app-template: held by review. 0 breaks over all manifests and 0 in 19 keys, by my script.

- Unused exports, files and dependencies: one researcher covered them by a name-matching script only. No built-in rule works here, and knip was not tried. The six dependencies it lists can go once, after an e2e run.

- HTML, CSS and accessibility: 1 HTML page (lang, title and viewport present), no CSS file and no JSX, so the jsx_a11y rules have nothing to read. Leave off.

- Python and generated SVGs: .misc/readme/build.py (637 non-blank lines) has no gate; it compiles. I found no gate comparing the SVGs it prints with its output.

- JSON: 29 tracked files outside docs/tickets parse with no duplicate key; tsconfig.base.json has comments and was skipped. No schema check exists; the json rules of bun lint need an ESLint config.

- Test coverage: no threshold; it needs a new package. Not run.

- The work of proving each ban: check-change-seen-failing (strict) asks for a probe per ban, which no researcher counted. The full set is roughly 23 zones, 12 selectors, 25 lint rules, 68 Effect diagnostics and 38 Markdown rules.

## Not run

- bun-lint not run: - **8 of the 23 new zones** were run (0 findings) but not seen failing: infra/data to other kernel parts, use-cases to controllers, supporting to core, kernel/config, packages/config, and the entry zones of identity, usage and chat. The change that adds them must probe each. The same goes for the `Option` half of the ternary selector and the `Brand` ban.
  - **Dead exports:** `import/no-unused-modules` does nothing without an ESLint 8 config, by its own docs. No built-in rule I found covers them.
  - **Vitest rules on `it.effect`:** shown by a planted file; I found no setting that changes it.
  - **Automatic fixes:** only `consistent-type-definitions --fix` was run. For the other rules, whether a fix exists is read from their docs.
  - **Rules whose probe I did not write:** some 0-finding rules, such as other `oxc/*` ones, were run but never seen failing, so I left them out of the recommendations.
  - **React, Next, Jest, jsx-a11y, JSON and Markdown rules:** not run. The project does not use those libraries, and the JSON and Markdown rules need an ESLint config.
  - **`bun lint --staged` with the new config, the unit tests, and `make doc-lint`, `sh-lint`, `link-check`:** not run, as the proposal changes only `bunfig.toml`.
  - **The 21 findings** were counted, not fixed.
  - **Two slips, both cleaned up:** one command wrote a rules list to `/tmp/x`, outside my directory, which I removed; and I killed one hung `eza` listing that I had started myself.
  
  Your tree is unchanged: `git status` is empty at dc94660669. The copy and the draft config are in `/private/tmp/claude-501/s/964436684703/scratchpad/lint-strict/` (`v-full.toml` holds groups 1-4 without the `AnthropicClient` and `Brand` bans).

- formatter not run: - `json/sort-keys`: bun lint refuses it without an `eslint.config.js`.
  - `max-len`: bun lint refuses the name ("is a formatting rule, bun fmt does that"), so no lint can hold 100 columns on strings and `//` comments.
  - `eslint-plugin-perfectionist`: not installed; decided against by the owner. The counts of unsorted exports come from a script of mine.
  - Formatting of shell files, the Makefile and husky hooks: bun fmt has no parser for them. shfmt was not tried, as the project does not have it.
  - Alchemy's Lambda bundle: not run, so whether it loads a module imported only for its types is unknown. Only Bun, `bun build` and Vite were run.
  - The exact recommended set as one full run: `make typecheck` and the 598 unit tests passed with `import/no-duplicates` in place of `no-duplicate-imports`. The latter was run alone on the tree and with its companions on planted files.
  - The Makefile change for `eqeqeq` was tried as a `bun lint` command on a planted file, not as an edited recipe.
  - The word-by-word comparison of doc comments was done for the default `jsdoc` options, not again for the "keep" variant.
  - e2e tests and `make check`: excluded by the brief.
  
  One command outran its timeout and finished on its own in the background; nothing is left running from it. All copies are under /private/tmp/claude-501/s/964436684703/scratchpad/lint-strict/ (formatter, v, and fmt-*).

- effect-diagnostics not run: Every one of the 137 diagnostics outside the base error map was run alone on the tree. Ten documentation examples did not fire their own diagnostic: five are for Effect 3 (genericEffectServices, missingEffectServiceDependency, nonObjectEffectServiceType, schemaUnionOfLiterals, scopeInLayerEffect); preferBarrelImport, preferNamespaceImport and effectFnOpportunity need an option and fire once it is set; classSelfMismatch and duplicatePackage were not seen firing, and both are already on by default. The tool's own auto-fixes were not run (they are editor quick fixes; "auto-fix" is what each rule page states); fixes in the copy were made by hand. The fix for flatMapConditionalToFilterOrFail and for apps/e2e/api/chat.e2e.ts:96 was not applied. No e2e test ran, so Schema.Finite on the Aurora port was not seen on a deploy. The options that only affect the editor (completions, hovers, layer graph links) were read in the schema, not tried. My copy, /private/tmp/claude-501/s/964436684703/scratchpad/lint-strict/effect-diagnostics, still holds the hand-made fixes; /private/tmp/claude-501/s/964436684703/scratchpad/lint-strict/full.jsonc is the config with all proposals on, used for the timing.

- compiler not run: Not run, by the brief's limits: e2e tests, app start and deploy, so the six dependency removals and the queue-poll.ts fix are shown only by typecheck and unit tests. knip was not installed, so its findings and behaviour here are unverified. Not built: a second tsconfig for apps/web's tests, vitest.config.ts inside the tsc -b setup, and the lint override for kernel/data/drizzle.config.ts. Run-time costs are approximate, as other agents loaded the machine (load average 25 to 84). The unused-export counts come from a name-matching script, not from type analysis. allowSyntheticDefaultImports: false and esModuleInterop: false cannot be tested: TypeScript 7.0.2 rejects them (TS5108).

- shell-make-ci not run: - migration-check, api-client-check: outside the runs my brief allows. So pipefail is unproven on them, and migration-check's `| grep -q` is the one to watch.
  - link-check: allowed but not run, with or without pipefail.
  - The unit project ran once (598 passed) but not under pipefail; the e2e run is forbidden to me.
  - make --warn-undefined-variables on the other targets: I dry-ran only help, doc-lint, sh-lint, link-check, lint, typecheck and test-unit.
  - checkmake, hadolint, zizmor: not installed, and installing was not allowed. zizmor (a workflow security linter) might hold group D's permissions line; unverified.
  - commitlint: not installed. The commit counts come from a throwaway script of mine whose width check may count diagrams and tables.
  - actionlint and shfmt ran from copies already on this machine (the image rhysd/actionlint:1.7.7 with no network, shfmt 3.15.0), not from versions the project pins. The images' current versions and digests were not looked up.
  - Makefile:38 and :41 (make setup taking a git failure for the main tree) is read from the code and ShellCheck's SC2312, not run.
  - .misc/readme/build.py (Python, 637 non-blank lines): no Python lint was tried; the project has none.
  - Gate times were taken while other agents used the machine, so they are rough.

- docs-and-rules-lint not run: - cspell, typos and commitlint: not in the project, so not installed. The spelling count is a rough script over /usr/share/dict/words that reads lower-case words of four or more letters outside code spans; it misses a typo that forms another word.
  - known-rule-id (C2): counted by a script, not built as a lint rule, so its run time is not measured.
  - The group B replay covered 32 of the 38 rules; MD014, MD020, MD021, MD024, MD035 and MD054 were left out of it. It read each changed file version, not each commit's whole tree.
  - The built-in counts come from one run with every rule on, not from each rule alone; markdownlint reports each rule separately. The config with group B and rule-shape was then run through make doc-lint itself.
  - Wall times are unsteady: the machine's load was 18-54 during the runs, so user CPU is the figure to compare.
  - The commit form check is my own script; its count of body lines over 72 leaves out lines that hold a URL.
  - External links were not checked: lychee runs offline and I made no request outside.
  - GitHub's rendering was not looked at. That an unescaped `<value>` disappears, and that bare URLs become links there, is from how Markdown and GitHub treat them, not from a page I opened.
  - Not run, as outside my part or barred: make check, the e2e tests, bun lint, typecheck and sh-lint.
  - One slip: a probe wrote a copy of a rule file to /tmp/_x, outside my folder; I deleted it. I did not check first whether a file of that name already existed. I ran no command that writes in a worktree.

## On as it is (29)

- [bun-lint] import/no-restricted-paths (23 more zones) (1. Folder zones) — An import from a folder that the declared order puts out of reach, a file behind a module's entry, or test support in production. Example, in application/core/chat/domain/: import { DatabaseClient } from '@app-template/kernel/data'; import { UserId } from '#user/domain/user/user.util' — today: On as an error with one zone, for apps/web only — findings: 0. Sixteen planted illegal imports passed make typecheck (exit 0) and today's lint; the new zones refused all 16. 15 of the 23 zones seen failing, 8 not probed. — holds: dependencies-point-one-way (strict), depend-toward-stability (strict), module-publishes-a-small-surface (strict: only names an entry exports), test-support-stays-in-tests (strict), and the import orders in the CLAUDE.md files — It is the largest strict gap found: forbidden imports pass every gate I ran today, and closing it costs no code change.

- [bun-lint] bun/no-restricted-text (comments) (2. Written forms as selectors) — A disable or @effect-diagnostics comment with no reason after --, a WORKAROUND without its reference, and TODO or FIXME. Example: // eslint-disable-next-line sort-keys; // WORKAROUND: the client drops the header — today: Off, and in no category — findings: 0; all four patterns seen failing — holds: read-key-order-is-stated (a disable names what reads the order), comment-says-why (the workaround marker) — It closes the open roadmap item that no gate holds an @effect-diagnostics comment, and it makes every exception in the other groups explain itself.

- [bun-lint] no-restricted-properties (Math.min/max, Object.keys/entries/values/fromEntries) (2. Written forms as selectors) — A language global that an Effect module names. Example: Math.min(1, 2); Object.keys(order) — today: Off — findings: 0; seen failing on Math.min and Object.keys — holds: effect-module-for-the-shape (form) — The code already follows it everywhere.

- [bun-lint] @typescript-eslint/no-unnecessary-condition, prefer-nullish-coalescing, prefer-optional-chain, no-unnecessary-type-conversion, no-unnecessary-template-expression (3. Casts and bug finders) — A condition that can never change, || where ?? is meant, and needless conversions. Example: f ? 1 : 2 where f is an object; x || 'd' — today: Off; need types — findings: 0; each seen failing — holds: None directly — They find dead branches and a real bug class (|| replacing 0 or an empty string) at no cost today.

- [bun-lint] unicorn/no-array-callback-reference, oxc/missing-throw, oxc/const-comparisons, bun/no-negative-repeat-count, bun/no-env-at-module-scope, n/no-process-exit, no-param-reassign (props) (3. Casts and bug finders) — A function passed by name to an array method, an error built and dropped, an impossible comparison, a repeat count that can go negative, environment reads at load, process.exit, a changed argument. Example: ['1'].map(parseInt); a > 5 && a < 3 — today: Off — findings: 0; each seen failing — holds: callback-is-a-lambda (strict half, array methods only; Arr.map(xs, parseInt) passed) — Real bug classes with nothing to fix today.

- [bun-lint] @typescript-eslint/array-type (generic), unicorn/filename-case, unicorn/prefer-node-protocol (4. One form, already followed) — string[] in place of Array<string>, a file name not in kebab-case, 'fs' in place of 'node:fs'. Example: const a: string[] = []; import * as fs from 'fs' — today: Off — findings: 0; each seen failing — holds: name-carries-its-role (kebab-case files), one-concept-one-form — They fix forms the whole tree already uses, so review need not look at them.

- [bun-lint] vitest/no-hooks (afterEach allowed), consistent-test-it (it), no-identical-title, no-conditional-in-test, expect-expect (4. One form, already followed) — Setup hooks, test() in place of it(), two cases with one title, an if in a case, a case with no assertion. Example: beforeEach(() => {}); it('a', () => {}) — today: Off; expect-expect is in correctness — findings: 0; each seen failing on plain it — holds: case-reads-whole (no setup hook, each case named) — Free, and correct for the sync tests; just don't read them as covering the Effect tests.

- [formatter] @typescript-eslint/no-import-type-side-effects (A. Imports) — An import whose every name is marked `type` inside the braces: `import { type User } from 'x'` instead of `import type { User } from 'x'`. — today: off (absent from bunfig.toml) — findings: 0 — holds: none — Vite 8.3.4 still loads the module for the inline form while Bun drops it, so the same line behaves differently in the web and the backend.

- [formatter] consistent-type-imports option fixStyle = "inline-type-imports" (A. Imports) — Nothing new; it changes what the fix writes: `import { type A, b }` instead of two statements. — today: default, separate-type-imports — findings: 0 — holds: none — Without it `make fmt` would split a mixed import into two statements that no-duplicate-imports then refuses.

- [formatter] import/first (A. Imports) — An import below other code: `const a = 1` then `import { b } from 'x'`. — today: off (absent from bunfig.toml) — findings: 0 — holds: none; .claude/CLAUDE.md says a test file starts with its imports — bun fmt leaves an import below code where it is, outside its groups.

- [formatter] import/newline-after-import (A. Imports) — Code directly under the last import, with no blank line. — today: off (absent from bunfig.toml) — findings: 0 with default options (1 with considerComments, 195 with exactCount) — holds: none — bun fmt does not add this blank line.

- [formatter] make fmt: add --rule 'eqeqeq: off' to its bun lint --fix call (C. Open items on make fmt) — Nothing; it stops make fmt from rewriting `x == undefined` to `x === undefined`. make lint still reports the line. — today: make fmt rewrites it through --fix-suggestions; no eqeqeq option prevents that (six configurations tried) — findings: 0 uses of == in the tree — holds: none — The rewrite changes what the code does when the value is null, and nobody is told.

- [formatter] @typescript-eslint/no-unnecessary-condition (C. Open items on make fmt) — A condition the types already decide: `x === undefined` where x is `string | null`. — today: off (typeAware does not turn it on) — findings: 0 — holds: none checked — It refuses the wrong result of the == rewrite, which tsc accepts. It misses the case where the type has both null and undefined.

- [effect-diagnostics] allOfMapToForEach, forLoopPushToForEach, preferEffectRecord, optionMatchToFromOption, resultMatchToFromResult, catchIfTagToCatchTag, catchAllTagDispatchToCatchTag, multipleCatchTag, catchTagToCatchReason, effectDoNotation, unnecessaryFailYieldableError, catchRefailToTapError, onExitFailureToOnError (1a. On as they are, each holds a written clause) — The hand-written form a rule already forbids. Example: Effect.all(ids.map(load)) -> Effect.forEach(ids, load, ...); yield* Effect.fail(new E()) -> return yield* new E(). — today: effectDoNotation, forLoopPushToForEach and preferEffectRecord are off by default; the rest are suggestions hidden from the gate — findings: 0 each; each fired on its own documentation example — holds: effect-module-for-the-shape (effect operations, Struct.keys not Object.keys), effect-generator-form (never Effect.Do; return yield* new E), log-recover-annotate-apart (a passed-on failure is logged by a tap), effect-write-to-its-follow-up-uninterruptible (the tail is Effect.onError) — Each turns a clause held only by review into a compile error, and the tree and the chat already follow it.

- [effect-diagnostics] errorPayloadShadowsName, abortControllerInEffect, newPromise, extendsNativeError, globalTimers, globalConsole, globalRandom (1b. On as they are, a bug or a step around Effect) — An error field called name that hides the error's own name, new Promise, a class extending Error, setTimeout, console or Math.random in any code. Example: class E extends Error {}; const p = new Promise(...). — today: the first two are suggestions hidden from the gate; the rest off. The in-Effect twins of the three globals are already errors — findings: 0 each; each fired on its documentation example — holds: none by id; in the spirit of the project's line that a capability comes from an effect module first — They close the plain-code half of bans that already hold inside Effect code, at no cost today.

- [effect-diagnostics] acquireReleaseDisposable, catchAllToMapError, catchChainToFirstSuccessOf, catchConditionalRefailToCatchIf, catchDieToOrDie, catchToIgnore, catchToOrElseSucceed, effectMapFlatten, effectMapVoid, effectSleepZeroToYieldNow, effectSucceedWithUndefined, effectSucceedWithVoid, failCauseToConstructor, flatMapIdentityToFlatten, flatMapIgnoredParamToAndThen, flatMapMapToZipWith, flatMapProvideServiceToProvideServiceEffect, flatMapToMap, flatMapToTap, manualMetricTapToTrack, mapConstToAs, mapMapErrorToMapBoth, mapSomeCatchNoSuchElement, mapSomeToAsSome, matchBooleanToIsSuccess, matchEffectToMapBoth, matchEffectToMatch, matchToResultOrOption, preferSchemaTypeProperty, preferSucceedSomeOrNone, preferUnsafeConstructor, provideLayerSucceedToProvideService, provideMergeAllToArray, raceFirstWithSleepToTimeout, redundantMapError, redundantOrDie, redundantSchemaTagIdentifier, runOfExitToRunExit, schemaStructWithTag, serviceNotAsClass, sqlTaggedRowTypeToSqlSchema, suspendFailToFailSync, syncToSucceed, timeoutCatchTagToTimeoutOrElse, typeUnionToSchemaUnion, unnecessaryArrowBlock, unnecessaryPipe, unnecessaryPipeChain, unnecessaryTypeofType (1c. On as they are, one spelling for one thing) — A longer spelling of what one Effect function does. Example: Effect.map(() => undefined) -> Effect.asVoid; Effect.flatMap((x) => Effect.succeed(f(x))) -> Effect.map(f). — today: suggestions hidden from the gate; mapMapErrorToMapBoth, preferSchemaTypeProperty, provideMergeAllToArray, serviceNotAsClass, sqlTaggedRowTypeToSqlSchema, typeUnionToSchemaUnion and unnecessaryArrowBlock are off — findings: 0 each; each fired on its documentation example — holds: none stated — They make code uniform for review and cost nothing today, but hold no rule, so they come last.

- [effect-diagnostics] no-warning-comments = ["error", { terms = ["@effect-diagnostics"], location = "anywhere" }] in bunfig.toml (4. The disable comment) — Any comment that silences an Effect diagnostic. Example: // @effect-diagnostics-next-line floatingEffect:off. — today: off; an unused directive already fails make typecheck (TS377000), a used one passes — findings: 0 in the tree; 11 of 11 probe directives refused (line, block, JSDoc, *:off, :skip-file) — holds: none; closes the roadmap's open item from bun-lint — One built-in lint line closes the item, and an exception stays possible but visible.

- [compiler] vitest.config.ts in a type-checked project (1. Turn on) — A type error in the root test configuration, such as a misspelt option. — today: The only tracked .ts file outside repos/ that no tsconfig includes. — findings: 0 — holds: None — The file is clean and simply unchecked today.

- [shell-make-ci] vitest.config.ts in make typecheck (A. Gates that pass where they should not) — A type error in the root test config, for example `const wrong: number = "text"`, which passes today (planted, make typecheck exit 0). — today: Absent: no tsconfig includes the file; bun lint and bun fmt do cover it. — findings: 0 — holds: none — It decides which tests run, and it is the only .ts file outside the type gate.

- [shell-make-ci] actionlint (seen at 1.7.7) (B. New tools, clean today) — A wrong workflow: `runs-on: ubuntu-latst`, `${{ matrix.gat }}`, an unquoted `$FOO` in a run block, a PR title placed inside a run block (all four refused on a planted file). — today: Absent from the project. — findings: 0 in 3 workflows at defaults; 2 with ShellCheck's optional checks (minus SC2250 and SC2249). — holds: none — It finds a bug class that today shows only when CI runs, and nothing has to change.

- [shell-make-ci] shfmt -i 2 (seen at 3.15.0) (B. New tools, clean today) — Shell formatted another way, for example tab indents. — today: Absent from the project; a copy is on this machine. — findings: 0 of 4 files with -i 2, also with -ci or -s; 2 files with -bn. — holds: none — The code already has the form, so it costs nothing to keep. Worth it only if more shell is expected.

- [shell-make-ci] sh-lint and doc-lint in pre-push (D. When and how the gates run) — A push whose shell or Markdown fails its lint, which today shows first in CI or a hand-run make check. — today: Absent: pre-push runs make test alone. — findings: 0; both are green on this tree. — holds: one-change-per-commit (green under the command that runs every gate), in part — It finds a red gate before CI does, for little beside the e2e run already there.

- [shell-make-ci] ShellCheck SC2249 (add-default-case) (E. Leave off, and one small extra) — A case with no default: `case $x in a) f;; esac`. — today: Off by disable=SC2249 in .misc/lint/shellcheckrc:12. — findings: 0: neither script has a case statement. — holds: none — The reason written beside it describes scripts that are gone.

- [docs-and-rules-lint] Config keys built from the customRules list (A. Close the gate's own holes) — Nothing in the docs: it stops a custom rule from being silently off. Example: `customRules: [overLimit]` with the key missing or mistyped as 'over-limits' reports nothing today. — today: The four custom rules are listed twice in .misc/lint/markdownlint-cli2.mjs, in customRules and as keys of config, under default: false. — findings: 0. Seen in the copy: with the key removed, and again with it mistyped, a 240-line rule file passed make doc-lint with no output; with the right key it failed. — holds: none; it is the roadmap's open item from the chat-domain-unions sweep — A gate that can be off without saying so is the worst failure here, and the fix is trivial.

- [docs-and-rules-lint] Cache of unmatched-filter's git call per pattern (A. Close the gate's own holes) — Nothing new: the same check, run once per distinct pattern. — today: 331 git ls-files calls for 76 distinct patterns. — findings: 0 — holds: none — It halves the gate's CPU time and leaves room for the rules below.

- [docs-and-rules-lint] Folder CLAUDE.md files added to link-check (A. Close the gate's own holes) — A broken relative link in application/, apps/, kernel/, packages/, runtime/ or scripts/ CLAUDE.md. — today: Not reached by lychee's globs. — findings: 0; these files hold no relative link today. .github would add 2 false errors from the PR template's placeholders, so it stays out. — holds: none — It closes a gap in reach at no cost, though it protects nothing yet.

- [docs-and-rules-lint] 38 built-in markdownlint rules: MD003 (atx), MD004 (dash), MD005, MD007, MD009 (br_spaces 0), MD010, MD011, MD014, MD018, MD019, MD020, MD021, MD022 (lines_below 0), MD023, MD024 (siblings_only), MD025, MD026, MD027, MD028, MD029 (ordered), MD030, MD035 (---), MD037, MD038, MD039, MD042, MD045, MD046 (fenced), MD047, MD048 (backtick), MD050 (asterisk), MD051, MD052, MD053, MD054 (inline only), MD055 (leading_and_trailing), MD056, MD059 (B. Built-in rules at 0 findings) — Markdown that renders wrong or loses content, and forms the docs do not use. Example: a row `| 1 | 2 | 3 |` under a two-column header loses its third cell (MD056); `(text)[url]` is no link (MD011). — today: Off, by default: false. — findings: 0 in 85 files with these settings — holds: none — They fit the present text whole, cost nothing and catch text that vanishes when rendered.

- [docs-and-rules-lint] Custom rule rule-shape (C. Rule-file rules held by machine) — A rule block out of its form, a non-kebab or duplicate id, or a front matter key other than paths. Example: `### Bad_Id`, or Purpose placed before Requirement. — today: Absent; held by review. — findings: 0 in 148 rules — holds: rule-is-one-trait (the block's id, fields, their order and the Tier word); rule-loads-where-it-can-be-broken (the front matter holds paths alone); one-home-per-requirement (an id in one file) — It holds the mechanical part of a strict rule on the files every agent reads. The owner's word is needed because the rules now bar a new check.

- [docs-and-rules-lint] Custom rule known-rule-id (C. Rule-file rules held by machine) — A backticked id of three or more words in an agent, a skill or a CLAUDE.md that is neither a rule nor a make target. Example: `one-owner-per-record` after that rule was removed. — today: Absent; held by review. — findings: 0, counted by a script and not built as a lint rule — holds: one-home-per-requirement (a definition, a skill or a CLAUDE.md names its rule by the rule's id) — A renamed rule would leave an agent looking for one that does not exist. It is weaker than rule-shape, as review has missed none so far.

## On, with the code brought to it (24)

- [bun-lint] no-restricted-syntax (12 selectors for the project's written forms) (2. Written forms as selectors) — Forms the rules ban: it.effect.only, this in a static, an intersection of function types, { key: undefined }, enum, switch, Match.orElse, a ternary on _tag or status, throw, try, extends Error, Effect.Do, Effect.all over a mapped list, JSON.stringify in a log, == undefined. Example: static m() { return this.x }; const o = { note: undefined } — today: On as an error with one selector, for relative paths — findings: 6 — holds: static-calls-static-by-class-name, overloads-are-call-signatures, absence-spelled-by-its-kind, invariant-lives-in-the-schema, choice-over-a-closed-set-is-total, effect-module-for-the-shape (strict clauses); error-channel-holds-what-callers-settle, effect-generator-form — It holds six strict clauses that only review holds now, refuses none of the chat's production code, and catches it.effect.only, which the vitest rule misses.

- [bun-lint] no-restricted-imports (AnthropicClient, Brand by name) (2. Written forms as selectors) — AnthropicClient outside kernel/llm, and the Brand module as a value. Example: import { AnthropicClient } from '@effect/ai-anthropic' — today: On as an error for relative paths only — findings: 3 for AnthropicClient; 0 for Brand when type imports are allowed — holds: invariant-lives-in-the-schema (never the Brand module); the roadmap item on the unmetered client — It refuses a client that would bill with no usage row written.

- [bun-lint] @typescript-eslint/no-unsafe-type-assertion (3. Casts and bug finders) — A cast to a narrower type than the checker knows. Example: raw as UserId; (x as string) where x may be undefined — today: Off; needs types, which the lint already builds — findings: 11 (9 in production, 2 in tests) — holds: absence-spelled-by-its-kind (strict: no cast that drops an absence), invariant-lives-in-the-schema (strict: a brand comes from its schema) — Both banned casts were seen failing under it, and nothing else refuses them.

- [bun-lint] @typescript-eslint/no-deprecated (3. Casts and bug finders) — Use of a name its library marks @deprecated. Example: optimizeDeps(config) — today: Off; needs types — findings: 1 — holds: None directly; supports library-facts-from-the-pinned-version after a version bump — The stack is on beta and rc libraries, where a deprecation is the first notice of a break.

- [bun-lint] no-console, no-nested-ternary, @typescript-eslint/require-array-sort-compare (3. Casts and bug finders) — A console call, a ternary inside a ternary, a sort with no comparator. Example: console.log(x); [3, 20].sort() — today: Off — findings: 3, one each, all in .misc/lint — holds: None — The app code is already clean; only two tool scripts change.

- [formatter] no-duplicate-imports (A. Imports) — Two import statements for one module: `import type { A } from 'x'` beside `import { b } from 'x'`. — today: off (absent from bunfig.toml) — findings: 1 in 1 file — holds: none — One statement per module, as the chat's code already writes it. It only reports, unlike import/no-duplicates, whose fix can delete a side-effect import.

- [formatter] [fmt] jsdoc = { capitalizeDescriptions = false, commentLineStrategy = "keep" } (B. Doc comments) — A `/** … */` comment not wrapped to the 100-column width. — today: off (default) — findings: 90 files, +330 -300 lines — holds: none; it leaves comment-says-why's forms alone — Doc comments get one width with no hand wrapping. Lines over 100 columns drop from 48 to 20; the leftovers looked at are 101-103 columns.

- [effect-diagnostics] schemaClassMissingBrand with brandedSchemaClasses: ["Class"] (2. On, with a little code brought to it) — A Schema.Class without a nominal brand, which lets one class stand for another with the same fields. Example: class A extends Schema.Class<A>('A')({...}) -> Schema.Class<A, { readonly brand: unique symbol }>('A')({...}). — today: suggestion, hidden from the gate; brandedSchemaClasses at its default of five kinds — findings: 6 with ["Class"], none in chat; 21 at the default, which adds the error classes, chat's own among them — holds: none exactly; invariant-lives-in-the-schema asks a brand for two mixable values of one primitive, and its clause would need widening to a class — It closes a hole a review recorded: LlmUsageGlobalBudgetTerm is accepted as LlmUsagePeriod today and is TS2322 with the brand (both run); 598 unit tests pass after the change.

- [effect-diagnostics] schemaNumber (2. On, with a little code brought to it) — Schema.Number, which accepts NaN and Infinity. Example: port: Schema.Number -> port: Schema.Finite. — today: suggestion, hidden from the gate — findings: 5: 1 in source, 4 in one test file — holds: invariant-lives-in-the-schema (a range is declared on the value's schema) — It finds a bug class (NaN in a port, a count, a sum) and the fix is mechanical; typecheck and unit tests pass after it.

- [effect-diagnostics] yieldInCallArgument, off in __tests__ and __e2e__ (2. On, with a little code brought to it) — A yield* inside a call's arguments. Example: runAll(yield* build(stage)) -> const commands = yield* build(stage); runAll(commands). — today: off — findings: 276 in all, 4 with tests off (3 in source, 1 in apps/e2e) — holds: flow-reads-in-run-order (no call takes as its subject the result of a call that does work); its line on assertions is why tests stay off — Chat's source has 0, so it holds the reference form, and three source places break it today.

- [effect-diagnostics] flatMapConditionalToFilterOrFail (2. On, with a little code brought to it) — A flatMap that fails or passes its input on. Example: Effect.flatMap((m) => bad(m) ? Effect.fail(e) : Effect.succeed(m)) -> Effect.filterOrFail(...). — today: suggestion, hidden from the gate — findings: 1, a test — holds: effect-module-for-the-shape (a check of open data is Effect.filterOrFail). The rule's flatMap into Effect.fromResult passes — One place, and it holds a clause.

- [effect-diagnostics] preferTypedSchemaDecoder (2. On, with a little code brought to it) — decodeUnknown on an input the compiler already knows fits. Example: Schema.decodeUnknownEffect(RunLimit)(1) -> Schema.decodeEffect(RunLimit)(1). — today: suggestion, hidden from the gate — findings: 9: 2 in source, 7 in tests — holds: none — The compiler then checks the decoded input; useful but the weakest worth taking in this group.

- [effect-diagnostics] instanceOfSchema (2. On, with a little code brought to it) — instanceof on a Schema class. Example: run instanceof FailedRun -> Schema.is(FailedRun)(run). — today: off — findings: 1, a chat test — holds: none — Cheap, but its gain is small; drop it if the group should be shorter.

- [compiler] import/no-extraneous-dependencies (bun lint), devDependencies limited to test globs (1. Turn on) — Source that imports a package its workspace does not declare, or declares only as a devDependency: `import { vi } from 'vitest'` in application/zz.ts. — today: Off by default in bun lint, absent from bunfig.toml. The planted import passes both typecheck and lint today. — findings: 1 (one more with includeTypes: true) — holds: None under .claude/rules/ that I found. It completes the isolated linker's check described in docs/knowledge/tooling.md, TypeScript section. — Closes a hole shown by a probe: test-only and root-only packages can be imported by production source and no gate reports it.

- [compiler] noImplicitReturns (1. Turn on) — A function that returns a value on one path and falls off the end on another: `if (n > 1) return 'big'` with nothing after it. — today: Off, absent from the config; lint does not report it either. — findings: 1 — holds: None directly; it does not fight principles/choices.md's early return. — Finds a forgotten return value, inside Effect generators too, which nothing catches today.

- [compiler] .env.example compared with AppEnv and AlchemyStage (unit test) (1. Turn on) — A setting declared in the code's config schemas and missing from .env.example. — today: Absent; CLAUDE.md and docs/knowledge/tooling.md:389 say nothing checks it. Roadmap line 1119 postponed it until every setting is declared. — findings: 1 of 15 declared names — holds: No rule; the CLAUDE.md line that .env.example lists every variable the code reads. — The new reason against the roadmap's delay: the declared part can be compared now and already finds a miss.

- [compiler] noPropertyAccessFromIndexSignature (2. Your choice) — Dot access to a key the type does not declare: `process.env.PATH` must be `process.env['PATH']`. — today: Off, absent from the config. — findings: 1 — holds: None — Makes an undeclared key visible to the reader for the price of one edit; noUncheckedIndexedAccess already covers the undefined value.

- [shell-make-ci] SHELL = /bin/bash -o pipefail (Makefile) (A. Gates that pass where they should not) — A recipe whose pipe hides a failed first command: `git ls-files ... | xargs -r docker run ...` is green when git fails. — today: Absent; make uses /bin/sh without pipefail. — findings: 1 real hole: `GIT_DIR=/nonexistent make sh-lint` exits 0 today and 2 with pipefail. sh-lint, doc-lint, lint and typecheck stay green under it. link-check, api-client-check, migration-check and the tests were not run under it. — holds: none — A gate that is green when it checked nothing is the worst kind of failure, and the fix is one line.

- [shell-make-ci] sh-lint reaches .husky/pre-commit and .husky/pre-push (A. Gates that pass where they should not) — Any ShellCheck finding in a git hook, for example `rm $1` unquoted (SC2086, seen on a planted hook). — today: Off: the recipe lists '*.sh' only. — findings: 2, both SC2148 (no shebang or shell directive); 0 once the shell is named. — holds: none — The hooks are shell that every commit runs and no gate reads.

- [shell-make-ci] commit-msg hook for the subject and body width (commitlint or a small script) (C. The commit message) — A subject outside `<gitmoji> <type>(<scope>): <Subject>`, a wrong gitmoji and type pair, a subject over 50 characters, a body line over 72. — today: Absent; review holds it. — findings: main~60..main (60 commits): 2 without the form, 23 with a wide body line. main..dc94660669 (563 commits): 1 subject over 50, 15 with a wide body line, 0 wrong pairs. Some wide lines may be diagrams or tables. — holds: gitmoji-and-type (only the named pairs), subject-line (capital, no period, length), commit-format (body width) — The one part of the workflow rules a machine can hold whole. Past commits stay; it binds new ones.

- [shell-make-ci] permissions: contents: read and timeout-minutes in ci.yml (D. When and how the gates run) — Nothing by itself: a hand edit that limits the job's token and its longest run. — today: Absent in ci.yml; both Claude workflows set permissions. — findings: 2 jobs without either — holds: none — Cheap safety for a template others copy; no tool I could run holds it.

- [docs-and-rules-lint] MD033 no-inline-html, allowed_elements img, details, summary (D. On, with the text brought to it) — Raw HTML, including an unescaped placeholder. Example: `the <value> the instructions name` outside a code span is read as an HTML tag, and the rendered page drops the word. — today: Off — findings: 5 in 3 files — holds: none — Each finding is a word a reader of the rendered page does not see.

- [docs-and-rules-lint] MD049 emphasis-style (consistent) (D. On, with the text brought to it) — Two emphasis marks in one file: `*word*` beside `_word_`. — today: Off — findings: 50 in 1 file — holds: none — Uniform source for a mechanical fix; form only.

- [docs-and-rules-lint] MD012 no-multiple-blanks and MD031 blanks-around-fences (D. On, with the text brought to it) — Two blank lines in a row, and a code fence with no blank line before or after it. — today: Off — findings: 2 and 2, in 2 files — holds: none — Nearly free, and it completes group B.

## On in some folders (8)

- [effect-diagnostics] globalDate, globalDateInEffect, cryptoRandomUUID, cryptoRandomUUIDInEffect, globalFetch, globalFetchInEffect, processEnv, processEnvInEffect in every folder (3. On in some folders) — Ambient time, ids, HTTP and environment. Example: const now = Date.now(); process.env['X']. — today: error in application/, apps/rest-api and apps/queues; off elsewhere — findings: 0 with tests outside those folders off; without that, 12, 20, 1, 1, 0, 1, 0, 1, all in tests — holds: no rule id; the ambient-read line of application/CLAUDE.md, widened to kernel/, packages/, runtime/, scripts/ and the web — All production code already follows it; a probe in kernel/ was refused under this config.

- [effect-diagnostics] asyncFunction, tests off (3. On in some folders) — An async function. Example: const f = async () => 1 -> an Effect. — today: off — findings: 3, all in tests; 0 with tests off — holds: none — The tree's source writes no async function, and an unhandled rejection cannot enter by one.

- [effect-diagnostics] strictEffectProvide in application/, kernel/, apps/rest-api, apps/queues, tests off (3. On in some folders) — Effect.provide of a Layer below the composition root. Example: work.pipe(Effect.provide(Store.layer)) inside a service. — today: off — findings: 0 in that scope; 335 everywhere, 9 everywhere with tests off — holds: unit-closes-over-its-own-dependencies — A service that provides a Layer per call rebuilds it each time; the behaviour ring has none today.

- [effect-diagnostics] preferEffectString, preferEffectArray outside packages/, apps/web and apps/e2e, tests off (3. On in some folders) — Native string and array methods. Example: names.filter(f).join(' ') -> Arr.join(Arr.filter(names, f), ' '). — today: off — findings: 0 in that scope; 47 and 15 everywhere — holds: effect-module-for-the-shape (over a value: its type's Effect module) — It holds the clause exactly where the code already follows it.

- [effect-diagnostics] globalJson, globalJsonInEffect in application/, apps/rest-api, apps/queues, tests off (3. On in some folders) — JSON.parse and JSON.stringify. Example: JSON.parse(text) -> Schema.decodeEffect(Schema.fromJsonString(S))(text). — today: off — findings: 0 in that scope; 6 and 5 everywhere — holds: effect-module-for-the-shape, strict part: never JSON.stringify for a log's text — JSON.stringify throws on a cycle or a bigint, and unparsed JSON enters untyped; the ring has neither today.

- [effect-diagnostics] experimentalApiUsage with allowedExperimentalApis: ["effect/ui"] for apps/web (3. On in some folders) — An experimental Effect module outside the web. Example: import * as Route from 'effect/ui/Route' in kernel/. — today: suggestion by choice, as each import would fail — findings: 17 without the allow-list, all in apps/web; 0 with it — holds: none — New reason against the present choice: the allow-list keeps the web's use and makes any other experimental module a visible decision; a probe in kernel/ was refused.

- [compiler] types: [] in apps/web (2. Your choice) — Bun globals in browser code: `Bun.file('x')`. — today: types: ["bun"] for every workspace, so the planted call passes the typecheck today. — findings: 0 in source, 4 in one test — holds: None found; related to the web's import zone in bunfig.toml. — Catches code that compiles and would fail in the browser, but only in apps/web and at the price of another project.

- [docs-and-rules-lint] lychee --include-fragments (anchor-only), docs/tickets left out (A. Close the gate's own holes) — A relative link whose #anchor names no heading. Example: `[hooks](tooling.md#git-hooks-and-ci)` passes, `[hooks](tooling.md#no-such-heading)` fails. — today: Off; link-check checks the file alone. — findings: 0 outside docs/tickets, 2 inside it (the roadmap's figure of 22 is out of date). — holds: none directly; it keeps links to a rule's id true after a rename — The one candidate that shows a real fault in this project's history: a dead anchor that stood through 21 commits touching docs.

## Leave off (46)

- [bun-lint] @typescript-eslint/consistent-type-definitions (interface) (5. Your taste) — A type alias for a plain object shape. Example: type Answer = { readonly a: string } — today: Off — findings: 7, against 45 interfaces — holds: one-concept-one-form (form) — Readability only, and its automatic fix is unsafe on two types.

- [bun-lint] @typescript-eslint/naming-convention, n/no-process-env (5. Your taste) — A constant in UPPER_CASE, a type not in PascalCase; a read of process.env. Example: const MAX_AGE = 5; process.env.PATH — today: Off — findings: 4 and 1 — holds: name-carries-its-role (PascalCase types); the CLAUDE.md line that a literal constant is camelCase — The app code already complies, and the Effect service bans process.env in application/ already. Turn them on if you want the form fixed.

- [bun-lint] @typescript-eslint/no-misused-spread (6. Leave off) — Spreading a class instance into an object. Example: new Chat({ ...chat, title }) — today: Off; decided in bun-lint — findings: 94 (83 in tests) — holds: None; it refuses the form fixture-is-a-default-and-its-variants shows — It fights the chat's own pattern, and there is no new reason to reopen the decision.

- [bun-lint] @typescript-eslint/no-shadow, no-extraneous-class, no-redeclare, strict-void-return, unicorn/throw-new-error (6. Leave off) — A reused inner name, a class of statics, a schema and type sharing a name, an Effect main, a TaggedError class. Example: UndefinedOr.map(note, (note) => ({ note })); export type ChatId = typeof ChatId.Type — today: Off — findings: 35, 68, 31, 3 and 10 — holds: None; they contradict absence-spelled-by-its-kind and operations-grouped-by-meaning — Each refuses a form your rules or the chat's code use.

- [bun-lint] max-params at 2, max-lines, max-lines-per-function, max-statements, import/no-namespace, and the noisy style and restriction rules (6. Leave off) — A third parameter, long units, import * as. Example: import * as AWS from '@alchemy.run/aws' — today: Off — findings: 14, 15, 102, 35 and 27; the noisy ones 313 to 1,593 each — holds: parameters-readable-at-the-call only in part: it allows more parameters where their types differ, which the lint cannot see — They refuse allowed code or count lines, which your rules exclude.

- [bun-lint] [lint.categories] correctness, suspicious, perf, nursery (6. Leave off) — Every rule of a category at once. Example: correctness = "error" — today: None on — findings: 101, 169, 1 and 0 — holds: None — Naming the useful rules gives the same catch with a list you can probe and explain.

- [formatter] import/no-unassigned-import (A. Imports) — An import that binds no name: `import './setup'`. — today: off (absent from bunfig.toml) — findings: 1, a false one; 0 with allow = ["**/*.css", "@app-template/packages/aws/testing/e2e"] — holds: none — The tree has no side-effect import today. Take it only if the owner wants them banned outright, which also closes the roadmap item on lost side effects.

- [formatter] import/no-duplicates with prefer-inline (A. Imports) — Two imports of one module, merging them by itself. — today: off (absent from bunfig.toml) — findings: 2 in 1 file (0 without prefer-inline) — holds: none — no-duplicate-imports holds the same thing without the unsafe fix.

- [formatter] @typescript-eslint/member-ordering, interfaces and type literals A-Z (D. More sorting) — Members of a type out of alphabetical order: `{ b: string; a: number }`. — today: off (absent from bunfig.toml) — findings: 90 in 49 files; 24 in 15 files for interfaces only — holds: none — It refuses the chat's service contract, whose operations are listed create, list, get, rename, delete.

- [formatter] @typescript-eslint/member-ordering, classes (D. More sorting) — Class members out of a fixed order, by kind or by name. — today: off (absent from bunfig.toml) — findings: default groups 14 in 6 files; A-Z 60 in 32 files — holds: none — It counts a static arrow function as a method, so it separates members our classes keep side by side; A-Z refuses the chat's factories.

- [formatter] sort-imports and import/order (D. More sorting) — Imports out of the rule's own order. — today: off (absent from bunfig.toml) — findings: 731 in 275 files and 24 in 22 files — holds: none — [fmt.sortImports] already holds the owner's order, and these two refuse it.

- [formatter] import/consistent-type-specifier-style (D. More sorting) — Inline `type` specifiers (prefer-top-level) or `import type` statements (prefer-inline). — today: off (absent from bunfig.toml) — findings: 207 in 110 files (prefer-top-level) or 146 in 91 files (prefer-inline) — holds: none — The chat uses both forms by one principle, which group A holds; either setting refuses half of it.

- [formatter] import/group-exports and import/exports-last (D. More sorting) — `export` written on each declaration, or an export followed by other code. — today: off (absent from bunfig.toml) — findings: 315 in 76 files and 100 in 29 files — holds: none — They refuse the chat's own form.

- [formatter] json/sort-keys (D. More sorting) — JSON object keys out of order (tsconfig, package.json exports). — today: off; cannot be configured from bunfig.toml — findings: not run: `"json/sort-keys" needs an ESLint config` — holds: none — It needs a second linter config file. Order also carries meaning in package.json exports and imports.

- [formatter] eslint-plugin-perfectionist (named exports, export statements, enums, switch cases, destructuring) (D. More sorting) — Any of these lists out of order. — today: absent; decided against in the bun-lint lab — findings: not run; by a script of mine 4 of 30 export lists and 8 files' export-from statements are out of order — holds: none — The owner decided against it, and four unsorted lists are no new reason.

- [formatter] [fmt] objectWrap = "collapse" (E. Formatter options) — A short object the author kept on several lines. — today: preserve (default) — findings: 56 files, +200 -371 lines — holds: none — It gives one form to short objects but makes several of the chat's flows harder to read.

- [formatter] [fmt] printWidth other than 100 (E. Formatter options) — Lines wrapped for 100 columns. — today: 100, equal to the docs lint's limit — findings: 80: 299 files; 90: 226 files; 120: 226 files — holds: none — 100 already matches the docs, and narrower widths did not settle in one run.

- [formatter] [fmt.sortImports] type group, default groups, newlinesBetween = false (E. Formatter options) — The present import groups. — today: the owner's groups, types beside values, a blank line between groups — findings: type group first 60 files, last 54; default groups 197; no blank lines 299 — holds: none — The present groups are the owner's decision, and a type group would part a module's types from its values.

- [formatter] [fmt] experimentalTernaries and experimentalOperatorPosition = "start" (E. Formatter options) — Today's layout of nested ternaries and of operators at the line's end. — today: off (default) — findings: 21 files and 5 files — holds: none — A small gain in reading for an unstable option.

- [formatter] bun fmt on Markdown (F. File kinds) — Markdown not in the formatter's form. — today: ignored by **/*.md; markdownlint holds it — findings: 73 of 85 files outside docs/tickets, +1234 -1062 lines — holds: none — The bun-lint lab excluded it, and what it does to the instruction files confirms that.

- [effect-diagnostics] unstableApiUsage with an allowedUnstableApis list (3. On in some folders) — An unstable module that the list does not name. — today: suggestion by choice — findings: 1066 without a list, 60 modules; 0 with a list of 24 entries — holds: none — It works, but the project uses unstable modules by choice and the list is long; take it only if each new unstable module should be a decision.

- [effect-diagnostics] effectFnOpportunity (5. Leave off) — A plain function returning Effect.gen. Example: (id) => Effect.gen(function* () {...}) -> Effect.fnUntraced(function* (id) {...}). — today: suggestion; at the default effectFn: ["span"] it fired on nothing, its own example included — findings: 0 at the default and with effectFn: ["untraced"]; 6 with the other three options — holds: effect-function-form, in part — It fights the rule's own exception; if that exception is dropped, ["untraced"] is worth turning on with 0 findings.

- [effect-diagnostics] deterministicKeys (5. Leave off) — A service key that is not the one the tool computes. — today: off — findings: 44 with each of the four keyPatterns — holds: fights the form of service-key-is-unique-by-its-path (folder and name, no file name) — No pattern writes our form; only a change of the rule's form would make it usable.

- [effect-diagnostics] preferSchemaTaggedError, noStaticLayerOnService, newSchemaClass (5. Leave off) — Data.TaggedError; a Layer as a static of its service; new on a Schema class. — today: off — findings: 22, 67, 251 — holds: they contradict wire-error-is-a-schema-tagged-error, layers-are-statics-of-their-service and the chat's construction by new — Each refuses the chat's pattern.

- [effect-diagnostics] apiStabilityLeak, missedPipeableOpportunity, missingPipeableSignature, schemaSync, nodeBuiltinImport, preferBarrelImport, preferNamespaceImport, preferSchemaOverJson, missingEffectServiceDependency, schemaUnionOfLiterals (5. Leave off) — Unstable types in exports; f(g(x)); a function with no pipeable overload; sync schema calls; node: modules; import style; a deprecated JSON rule; two rules for Effect 3. — today: off — findings: 1478, 26, 18, 5, 1, 1 (with effect listed), 1248 (with effect listed), 5, 0, 0 — holds: none; missingPipeableSignature fights pipeable-function-takes-its-subject-last — Noise, taste, a deprecated or Effect 3 rule, or a single place where the finding is not a fault.

- [compiler] erasableSyntaxOnly (2. Your choice) — TypeScript syntax that produces runtime code: `enum`, `namespace`, `constructor(readonly x: T)`. — today: Off, absent from the config; on in Effect's own repository. — findings: 7, all in one file — holds: None — The tree has no enum or namespace, so it would only refuse a short, readable constructor form.

- [compiler] noUnusedLocals and noUnusedParameters (3. Leave off) — A local, private member or parameter that is never read: `const unusedLocal = 1`. — today: Off. Lint's no-unused-vars and no-unused-private-class-members report the same, and maxWarnings = 0 makes them fail. — findings: 0 — holds: principles/simplicity.md, dead code removed; already held by lint for locals — On the planted file it added only an unused TypeScript `private` field to what lint reports.

- [compiler] allowUnreachableCode: false and allowUnusedLabels: false (3. Leave off) — Code after a return, and a label nothing uses. — today: Unset, so the build does not fail on them. Lint's no-unreachable and no-unused-labels report both. — findings: 0 — holds: principles/simplicity.md, dead code removed; already held by lint — Lint caught both planted cases.

- [compiler] isolatedDeclarations (3. Leave off) — An export whose type is inferred: `static readonly layer = Layer.effect(this, this.make)`. — today: Off. — findings: 883: application 304, web 203, kernel 131, scripts 86, packages 59, rest-api 36, runtime 32, api 21, queues 6, workers 4, e2e 1 — holds: None; it fights the Context.Service and Schema class forms — It refuses the chat's own pattern.

- [compiler] skipLibCheck: false (3. Leave off) — Type errors inside the .d.ts files of installed packages. — today: skipLibCheck: true. — findings: 231, none in our code: @alchemy.run/aws 125, @alchemy.run/sql 32, effect 27, drizzle-orm 27, alchemy 9, others 11 — holds: None — It only judges libraries at our pins.

- [compiler] checkJs for .misc/lint/*.mjs (3. Leave off) — Type errors in the two JavaScript config scripts. — today: Off; the files are in no project. — findings: 30 — holds: None — The errors I read are mostly missing parameter types in repo tooling, not in the template's code.

- [compiler] Script: every workspace:* dependency has a tsconfig references entry (4. Structure) — A workspace dependency missing from the workspace's tsconfig references, or the reverse. — today: Absent; CLAUDE.md says no gate checks it. — findings: 0 differences in 11 workspaces — holds: No rule; the CLAUDE.md line on references — I found no harm: with references removed from any of four workspaces the typecheck still passed, and with rest-api's removed a planted break in application was still reported.

- [compiler] import/no-unused-modules (bun lint) (4. Structure) — An export no other file imports. — today: Off. — findings: 0, but the rule is inert here — holds: principles/simplicity.md, dead code removed — By its own help it reports nothing in a project that has only bunfig.toml.

- [compiler] Unused exports and dependencies: knip or a one-time cleanup (4. Structure) — Files, exports and dependencies nothing uses. — today: No tool in the lockfile or tracked files. — findings: Approximate, by my name-matching script: 21 exports used only in their own file, 18 only re-exported, 1 used nowhere (probably read by the web framework); 6 dependencies that typecheck and 598 unit tests pass without — holds: principles/simplicity.md, dead code removed (form clause), held by review alone — No tool as a gate now: remove the six dependencies once, after an e2e run, and try knip separately if you want a permanent check.

- [shell-make-ci] CI matrix read from the Makefile (D. When and how the gates run) — Drift between check's gates and CI's hand-kept list. — today: Listed by hand in ci.yml; equal to check today. — findings: 0: the two lists match once test is split into test-unit and the e2e job. — holds: none — Nothing has drifted, and a comment in ci.yml already names the check target as the list's source.

- [shell-make-ci] ShellCheck SC2250 (require-variable-braces) (E. Leave off, and one small extra) — `$dir` where `${dir}` could stand. — today: Off by disable=SC2250 in .misc/lint/shellcheckrc:9. — findings: 11 — holds: none — Decided on purpose, with no bug class behind it and no new reason.

- [shell-make-ci] checkJs on .misc/lint/*.mjs (E. Leave off, and one small extra) — An untyped parameter or a possibly undefined value in the lint scripts. — today: Absent: both files are in no tsconfig, and a planted floating promise in one was not reported by the type-aware lint either. — findings: 30 in 2 files: 15 missing parameter types, 10 strictBooleanExpressions, 5 others — holds: none — I saw no bug among the 30, and doc-lint runs this code each time.

- [shell-make-ci] ShellCheck on the Makefile's recipes (E. Leave off, and one small extra) — A masked failure or missing quotes inside a recipe. — today: Absent. — findings: 6 over 36 recipes: 4 SC2312, 2 SC2248 — holds: none — Fix Makefile:38 and :41 by hand instead: if git fails there, make setup goes on as in the main tree (read from the code, not run).

- [shell-make-ci] make --warn-undefined-variables (E. Leave off, and one small extra) — Use of a make variable that is not set. — today: Off. — findings: 1 over seven targets, by dry run — holds: none — It fights the Makefile's optional variables and cannot fail a run.

- [shell-make-ci] A Makefile linter (checkmake) (E. Leave off, and one small extra) — Not read at a pinned version, so not stated. — today: Absent. — findings: Not run: not installed. By my own count 0 targets lack .PHONY and 0 lack a help line, of 30. — holds: none — What I would want from it is already true.

- [shell-make-ci] Check that each workspace:* dependency has its tsconfig reference (E. Leave off, and one small extra) — A workspace dependency missing from the workspace's tsconfig references, or the reverse. — today: Absent; .claude/CLAUDE.md says no gate checks it. — findings: 0 over 11 workspaces, both ways, by a throwaway script — holds: none; it is a line of .claude/CLAUDE.md — Nothing has drifted. Take it if you want that line of the instructions held by a machine.

- [docs-and-rules-lint] MD001 heading-increment, MD032 blanks-around-lists, MD060 table-column-style, MD041 first-line-heading, MD036 no-emphasis-as-heading (E. Leave off) — Forms the project prescribes or uses throughout. Example: `# Title` then `### rule-id`, with `- **Subject:**` on the next line. — today: Off — findings: 49, 149, 368, 8 and 4 — holds: none; MD001 and MD032 contradict rule-is-one-trait — Each would refuse a pattern the rules or the docs use on purpose.

- [docs-and-rules-lint] MD040 fenced-code-language, MD034 no-bare-urls, MD058 blanks-around-tables, MD013 widened (tables, stern, headings, code), MD044 proper-names, MD043 required-headings (E. Leave off) — A fence without a language, a bare URL, a table with no blank line after it, longer lines in exempt places, a name in the wrong case, a fixed list of headings. — today: Off; MD013 is on for prose alone. — findings: 7; 21; 2; 330, 46, 1 and 3; 69 with 21 names tried; MD043 does nothing without a list — holds: none — No bug class and little gain in review.

- [docs-and-rules-lint] doc-lint over docs/tickets (E. Leave off) — The same Markdown rules, applied to the labs' records. — today: Ignored by the config, on purpose. — findings: About 21,000 findings across 365 files with every built-in rule but MD013 on; the largest are MD060 10566, MD050 4264 and MD032 2420. — holds: none — Records say what was true when written, and nobody maintains their form.

- [docs-and-rules-lint] Commit message check (a commit-msg hook, or a CI step on the PR title) (F. Commit messages and spelling) — A subject outside `<gitmoji> <type>(<scope>): <Subject>`, a wrong pair, over 50 characters, or a body line over 72. — today: Absent: .husky holds pre-commit and pre-push only, and CI reads no message. Held by review. — findings: Trunk, 71 commits: 3 early subjects out of form, 0 wrong pairs, 0 over 50, 24 with a body line over 72. Lab branch, 563 commits: 0, 0, 1 and 15. — holds: commit-format, subject-line, gitmoji-and-type, round-id-opens-the-subject, pr-title (all form tier) — Subjects are already right almost without exception; only the body width slips, and the owner declined to guard that.

- [docs-and-rules-lint] Spell checker (cspell, or typos) (F. Commit messages and spelling) — A misspelled word, such as `deffer` for `defer`. — today: Absent: no such package in the catalogs. — findings: Neither tool was run. A rough check against the macOS word list gave 184 unknown words in 85 docs, one an apparent misspelling and inside a quotation, and 72 unknown words in the comments of 391 code and config files, none misspelled. — holds: none; the root CLAUDE.md's "written in English" line is not about spelling — One suspect word in the whole tree does not pay for a dictionary.
