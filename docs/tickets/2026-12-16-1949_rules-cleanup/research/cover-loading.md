# Cover: the loading design (where the basis rules live, and who holds them)

Lab `rules-cleanup`, L1. Researcher, 2026-12-16. Tree `/Users/v/lab/app-template` at `13cd16de37`
(`docs/rules-cleanup`), read-only. Claude Code 2.1.332 (`claude --version`). The only experiment
ran in a temp folder outside the tree:
`/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/loading/`
(the 130 basis rules extracted from section 1 of the five bases, written as rule files under three
layouts, and listed by the project's own `.misc/lint/rule-filters.mjs --paths` run in each).
Facts and options; the owner decides.

## Answer

- **Exact scopes help, but most of the saving is the basis being smaller.** A service file today
  loads 40 rule files, 160 traits, 2,108 lines (2,284 with front matter). Under the proposed layout
  it loads 94 traits, 1,397 lines, of which 80 traits / 1,201 lines are path-scoped. The floor is 48
  rules, 718 lines, that load on every own `.ts` file.
- **The implementer always holds at least the reviewers' list, because loading is a union over
  every file it touched.** What breaks "the same lines" is three things:
  1. the Rules pass is split three ways by rule folder;
  2. `make review-rules` lists no `CLAUDE.md`, so the project facts reach only one reviewer;
  3. three glob matchers disagree.

  On a four-file diff under the basis, 21 of the 26 cross-group pairs I checked load together;
  the folder split puts 18 of them in different reviewers. The one tie-break reaches the design
  reviewer alone.
- **Several traits per file, each file of one scope, loads exactly what one trait per file loads**:
  the same 80 path-scoped traits for the service, in 27 files instead of 80.
  - Topic files with a union scope, as today, load 6 to 41 more traits per file (+9% to +65%).
  - traits.sh's literal format would not load at all: Claude Code strips a rule's front matter
    and reads only `paths:` from it.
- **Q5: a rule that loads on every source file stays a rule, scoped to own `.ts` folders**, never
  a line of the root `CLAUDE.md`.
  - 48 such rules plus 40 lines already there is 88 lines, past the 40-line memo limit.
  - A one-line form drops each rule's Applicability, whose absence causes the "does not apply"
    rejections.
  - Only four rules have no file at all as Subject: the tie-break, the two library-facts rules
    and claim-only. Recommended home: one rule file without `paths:`.

## The table

Units: every line of today's loading design that decides what an agent holds. That is the
`paths:` of each rule file, the tools that list rules, the lab's review step and agent lines that
hand rules out, and the root `CLAUDE.md`'s pointer lines. Each unit gets a fate. "Basis rule" names
are those of the five bases.

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| `.claude/rules/design/{comments,composition,minimal,name-and-body,naming,naming-groups,naming-messages,naming-symbols,naming-verbs,rule-conflicts}.md:2-3` `paths: "**/*.ts"` | loads 10 design files on any `.ts` read | cut | replaced by the ANY scope (own-source `.ts`, section 1) | `**/*.ts` matches 351 own files and **26,035 vendored files** in `repos/` (`bun kindcheck.mjs`). Today one `sed` of `repos/effect/packages/effect/src/Layer.ts` injects 24 files and 1,270 lines (`rule-filters.mjs --paths`), and reading library source is what `library-facts-from-the-pinned-version` asks for |
| `.claude/rules/effect/{callbacks,composing,core,error-classes,errors-and-logs,failures,functions,layers,layers-clients,schemas,services,style}.md:2-3` `"**/*.ts"` | loads 12 Effect files on any `.ts` | cut | ANY scope (Effect is imported in at least 270 of the 321 own `.ts` files counted per folder, `apps/rest-api` not counted: `git grep -l "from 'effect"`) | same vendored-source injection |
| `design/comments.md:4-5`, `naming*.md:4` `"**/package.json"`, `"Makefile"` | naming and comments on manifests | cut | comments → BUILD scope (`Makefile`, `.misc/**/*.mjs`, `.husky/**`); naming: `name-carries-its-role`'s Applicability exempts files whose tool fixes the name | `**/package.json` matches 12 own and about 950 vendored manifests |
| `design/{domain-rules,handlers,layering,use-cases,writes-and-sends}.md` `"application/**"`, `"apps/**"` | flow, handler and write rules on all of `application/` and `apps/` | cut | FLOW, DOMAIN, TRANSPORT scopes | `apps/**` also loads them on `apps/web` (17 files) and `apps/rest-api` (18), where none binds |
| `design/service-roles.md` `"application/**"` | role names on every application file | cut | SERVICES scope for `service-named-by-its-role`, `argument-shapes-derive-from-the-model` | — |
| `design/{module-entries,module-imports,module-reactions,modules}.md` `"application/**"`, `"kernel/**"` | module rules | cut | MODULE for structure; `module-publishes-a-small-surface` and `dependencies-point-one-way` move to ANY | these bind on `runtime/`, `packages/`, `apps/queues/`, where they never load today (`verified.md:142`, design-structure basis §6.10) |
| `drizzle/{entities,repositories,where}.md` `kernel/data/**`, `application/*/*/data/**`, `application/*/*/services/**` | data rules | cut | DATA = those plus `packages/db/**` | `packages/db` holds 8 Drizzle importers, the filter renderer among them, and is in no Drizzle scope today (`git grep -l drizzle-orm`) |
| `drizzle/{model-rules,models,row-codec}.md` `application/*/*/domain/**`, `.../services/**` | model rules | cut | MODEL; codec rules to DATA+SERVICES | — |
| `effect/{tests,test-doubles,test-fixtures,test-support,test-writing}.md` `**/__tests__/**` … | test rules | cut | TESTS = 11 per-workspace patterns, 145 own files, 0 vendored | `**/__tests__/**` matches 23 vendored files |
| `alchemy/alchemy.md:2-3` `"runtime/**"` | Alchemy rules | cut | HOST = `runtime/**`, `apps/*/*.layer.ts`, `apps/*/*.main.ts`, `kernel/config/**`, `scripts/main.ts` | reached 3 of 69 implementers (`verified.md:168`); Lambda init and plan-time reads live in `apps/*/*.layer.ts` |
| `workflow/{claude-md,instruction-patterns,toolkit}.md` `"**/CLAUDE.md"`, `".claude/**"`, `"docs/knowledge/**"` | rules for rules on any read of a doc or of `.claude/` | cut | INSTR = `.claude/rules/**`, `.claude/agents/**`, `.claude/skills/**`, `.claude/CLAUDE.md`, `*/CLAUDE.md` | Reading `docs/knowledge/architecture.md` or the lab's `SKILL.md` injects 5 files, 254 lines today (`--paths`). 23 of 55 implementers that got them edited no governed file (`verified.md:170`). `docs/knowledge/` binds no agent (`lab.md:202-208`). `.claude/**` also matches every file under `.claude/worktrees/`. Seen live: reading `reviewer.md` for this task injected all three |
| `workflow/commits.md`, `workflow/commit-scope.md` (no `paths:`) | 93 lines in every agent | process | commit-is-one-whole-change, commit-has-one-author, record-says-what-and-why, change-names-its-reading-order, commit-message-shape | They bind whoever commits, yet reach all 221 reviewers and 102 researchers. 7 of the 30 chat rejections cite them against pushed commits (`verified.md:250-252`). Where they load is for `lab-team-harness` (question 3) |
| `workflow/pull-requests.md` `".github/**"` | PR rules | process | trunk-takes-one-commit-per-change, github-squash-without-review-notes | 0 injections (`verify-tr-reads.md:127`); it binds at an action that touches no path |
| `workflow/tooling.md` `paths:` (manifests, `Makefile`, `.env*`, `kernel/config/**`, lint, `tsconfig*`) | guard and settings rules | cut | check-change-seen-failing → GUARD; alchemy-stack-value-not-read-at-plan → HOST; setting-read-by-who-knows-it → ANY | today the settings line never loads on `application/` or `kernel/llm` (A18 in `merged.md`) |
| `workflow/claude-md.md` › size-limits: "A rule over its limit splits into files of its folder, each with its parent's `paths:`" | how a long rule file splits | widen | instruction-file-within-its-limit | clause W3 below. Grouping by folder gives files a union scope (layout C). That loads 9–65% more traits than files of one scope |
| `workflow/claude-md.md` › requirement-is-a-traits-block, Purpose: "kept inside the rule file, which Claude Code loads by its `paths:`" | where a trait's fields sit | widen | rule-is-one-trait | clause W1 below: Claude Code reads only `paths` from front matter and strips the rest (docs › Path-specific rules: "`paths` is the only field Claude Code reads … removes the frontmatter before loading") |
| `.misc/lint/rule-filters.mjs:1-6,40-46` | lists the rules for a diff (`BASE`, via git `:(glob)`) or for files (`--paths`, via `Bun.Glob`) | process | — | The tool exists and both modes give parity. Three matchers disagree: (1) git's glob expands no braces (`git ls-files ':(glob)apps/{api,queues}/**'` → 0, without braces → 17); (2) `Bun.Glob` and git read `Makefile` or `*.ts` as root-only; (3) Claude Code expands braces and reads a pattern with no `/` as "anywhere" (docs table: `*.md` matches anywhere). So `paths:` must use one folder per pattern, `*` and `**` only |
| `rule-filters.mjs:36-47`: walks `.claude/rules` only | which files a Rules reviewer is handed | process | — | `make review-rules` lists no `CLAUDE.md`, yet under the cascade the project facts live there (question 5) |
| `.misc/lint/markdownlint-cli2.mjs:106-117` unmatched-filter | a `paths:` filter must match a tracked file | covered | line-earns-its-place (Applicability: "Where a check already prints the fix, no line is written") | It refuses a brace pattern and `application/use-cases/**`, which matches 0 files today; the first use case adds that path |
| `Makefile:149-150` `review-rules` | the command every role can share | project fact -> `.claude/CLAUDE.md` | — | line: "`make review-rules PATHS="<files>"` prints the rules that bind those files, `BASE=<rev>` those that bind a diff from that revision." |
| `.claude/skills/lab/SKILL.md:108-112` | the shaper reads the rules of `make review-rules PATHS="<the files its rows name>"` | process | — | keep: the one existing route by which the plan's writer holds the same list as the reviewers |
| `SKILL.md:119-122` "follows `repos/`, then the rule …, then the neighbour; where a unit lives and its name, `architecture.md`, `composition.md` and `naming.md` …" | an order of precedence, and three named files | process | library-facts-from-the-pinned-version and one-concept-one-form ("a neighbour that breaks a rule of its kind is no precedent") hold the order | It names a doc that binds no agent and files that will not exist under the basis; for `lab-team-harness` |
| `SKILL.md:122-126` | Rules and Design passes on a draft over `PATHS=` | process | — | keep |
| `SKILL.md:183-186` "in a worktree, the order to read rules from that tree" | an implementer in a worktree | process | — | Folder-scoped patterns do not match `.claude/worktrees/<x>/…` from a session started in the main tree. Today such a read loads 27 files through `**/*.ts` and `.claude/**`; under the proposed scopes, 0 path rules. Docs: "start Claude Code in that worktree" |
| `SKILL.md:222-227` | a reviewer per pass; a docs/config range gets Intent and Rules | process | — | — |
| `SKILL.md:233-239` "**Rules**, three reviewers, the output of `make review-rules BASE=<base>` split between them by folder" | the split of the list | process | — | Under the basis, on a four-file diff, 18 of 21 co-loaded cross-group pairs go to different reviewers. `two-rules-pull-apart` goes to the design reviewer only. The touched `CLAUDE.md` files go to the workflow reviewer only. The folders `design/`, `effect/` and `drizzle/` will not exist (section 3, question 1) |
| `SKILL.md:240-245` Design pass sources (`stops.md`, `drizzle/`, `composition.md`, `minimal.md`, `architecture.md`, `decisions.md`) | a fourth set of lines | process | — | `stops.md` reached 3 of 69 implementers; `architecture.md` reached 4 of 64 Rules reviewers (`verified.md:175,177`) |
| `SKILL.md:65-66` binds `docs/knowledge/testing.md › How bugs are caught` | where a bug's test sits | process | bug-fix-lands-with-its-failing-test + rule-tested-once-at-its-lowest-unit + backend-behaviour-proven-on-the-backend; the interrupt case by test-checks-a-requirement ("an interrupt") | the link goes once these load on source files (section 1) |
| `.claude/agents/reviewer.md:14-16` "Read the sources it names; open more only when …" | what a reviewer reads | process | — | — |
| `reviewer.md:31-34` "read each whole, and name each in the report with its findings, `none`, or `inconclusive`" | the Rules report | process | — | At one trait per file, a four-file diff lists 110 files. Naming each takes more than the 400-word limit. At one scope per file it lists 38 (section 4) |
| `reviewer.md:34-36` "on an instruction file, also judge it by `writing-for-agents`; … the rule wins" | skill against rule | process | — | — |
| `reviewer.md:36-37` "Where a rule's line asks for a name, a body or a doc that `name-and-body.md` refuses, report that line (`judgement`)" | a second tie-break that ranks one file | cut | — | the owner's one tie-break [D] (`lab.md:187-189`); the roles basis drops NB0's rank sentence (§3) |
| `reviewer.md:37-39` "A finding where two rule lines pull apart names both and the trade-off, as `rule-conflicts.md` asks" | how a pull is reported | covered | two-rules-pull-apart | its link goes |
| `reviewer.md:44-47` "each new or renamed module service is named as `service-roles.md › service-named-by-its-role` says, citing the row" | role names in a Design pass | covered | service-named-by-its-role (loads on SERVICES) | the path citation goes |
| `reviewer.md:47-50` "… a unit that wraps or composes it (`composition.md`)" | composition | covered | wrap-or-compose-by-who-needs-it | — |
| `reviewer.md:53-54` "None on import direction, which Biome and the Rules pass own" | which pass owns imports | process | — | — |
| `reviewer.md:73` "A test is judged by `.claude/rules/effect/tests.md` and the files it links" | the test rules a reviewer reads | process | — | under the basis, test rules reach the Rules reviewer through the list (TESTS scope); the link goes |
| `reviewer.md:75-77` "In code, removal is of pass-throughs and dead code … (`minimal.md`)" | removal | covered | minimal-inside-each-unit | — |
| `.claude/CLAUDE.md:8-9` the Map pointer to `architecture.md` | sends every agent into a doc | cut | — | Once its binding facts move into `CLAUDE.md` files, it goes (`lab.md:202-211`). Reach: 34 of 69 implementers against 4 of 64 Rules reviewers (`verified.md:20-22`) |
| `.claude/CLAUDE.md:20-21` "Before naming an Effect or Drizzle API, … read `.claude/rules/effect/core.md`" | read the library first | project fact -> `.claude/CLAUDE.md` | requirement: library-facts-from-the-pinned-version (always loaded, question 2) | line: "Effect, Drizzle and Alchemy are vendored at `repos/effect`, `repos/drizzle`, `repos/alchemy`, Effect's guide at `repos/effect/LLMS.md`; another package is read in `<workspace>/node_modules/<pkg>`." |
| `.claude/CLAUDE.md:22-23` "Composition … Before shaping …, read `.claude/rules/design/composition.md`" | composition, and a plan-time pointer | covered | unit-keeps-one-purpose + wrap-or-compose-by-who-needs-it (ANY) | the plan-time part is `SKILL.md:108-112`'s `PATHS=` read |
| `.claude/CLAUDE.md:24` "Update `docs/knowledge/` and `.claude/` in the commit that changes what they describe" | docs move with code | covered | commit-is-one-whole-change ("every doc or instruction it makes untrue") | — |
| `.claude/CLAUDE.md:34` "Before opening or pushing to a PR, read `.claude/rules/workflow/pull-requests.md`" | makes up for a rule no path can load | process | — | goes with question 3 |
| `.claude/CLAUDE.md:35-36` the glossary's home | where domain words live | project fact -> `.claude/CLAUDE.md` | name-and-body-say-one-thing and one-concept-one-form defer to "the project's glossary" | it binds through those two rules, yet loads for no agent (defect 6) |
| `.claude/CLAUDE.md:37-39` "read that decision first and state what breaks and what it costs" | a recorded decision is read before changing it | process | — | the shaper's `Decisions:` line (`SKILL.md:115-117`); under the owner's word `decisions.md` keeps the why |
| Workspace `CLAUDE.md` links to rule anchors: `runtime/CLAUDE.md:4,29`, `application/CLAUDE.md:11,22,27`, `apps/CLAUDE.md:26`, `kernel/CLAUDE.md:19`, `packages/CLAUDE.md:17` | sends a reader to a rule file | cut | the rule loads by `paths:` in that folder (one-home-per-fact) | these anchors break when the basis renames the files |
| Workspace `CLAUDE.md` links into `docs/knowledge/` (`application/CLAUDE.md:4-5,19,24,26`; `apps/CLAUDE.md:11,13-15,20,28,35,38`; `kernel/CLAUDE.md:10,16,26,30,32`; `packages/CLAUDE.md:12-13,18`; `runtime/CLAUDE.md:5,14,17,20,24,31`; `scripts/CLAUDE.md:7,13`) | sends agents into docs that reach implementers far more often than reviewers | cut | — | after the facts an agent needs move into that `CLAUDE.md` (owner, `lab.md:202-208`) |
| `memory/MEMORY.md` (index in every agent, 39 entries) | the owner's word as one line each | process | — | L6; no coding agent read a topic file (`verified.md:24-27`) |
| User-level `communication-style.md`, `worktrees.md` (116 lines in every subagent) | the main session's messages and worktrees | process | — | outside the project; the owner's own config |
| `verified.md:14-22` (N8): implementer median 37 rule files, Rules reviewer 14, other reviewers 6 | that a home must reach the checker too | widen | one-home-per-fact | clause W5 below |
| `basis-tests-drizzle-alchemy.md:936-942` "'Narrower wins by text' needs both rules loaded, and `paths:` decides loading" | co-loading of a narrower rule and its general rule | widen | rule-is-one-trait | clause W4 below |
| `basis-design-structure.md:178-181` (module-flow: "Nothing outside the module orders those calls … not an entry point") and `basis-design-roles-naming.md:52-53` ("Below the handler, no unit knows what called it") | a rule's break appears outside its Subject's kind | widen | rule-is-one-trait | clause W2 below: scoping by Subject alone would not load these rules where they are broken |
| `verify-tr-reads.md:17-21,48-55` (1,886 lines mean at a `.ts` write; 9,992 of 13,220 injections after a `Bash` read) | — | human only | — | the measurement behind this file |
| `docs/knowledge/sdd.md:64` (replays R6/R7: one reviewer 1 of 4 and 0 of 6, three reviewers 1 of 6, cost 1×/1.4×/1.9×) | — | human only | — | the only evidence for three Rules reviewers: two runs per arm |
| Claude Code docs, `code.claude.com/docs/en/memory` › Path-specific rules: a path rule loads on Read, Write, Edit and a single-file `Bash` read; braces expand; front matter is stripped; an on-demand file over 40,000 characters (200K window) is cut | — | human only | — | read this session; it matches the measured triggers |

Fates: 16 cut, 21 process, 5 widen, 7 covered, 3 project fact, 3 human only, 0 new rule (55 units).

## 1. Files and `paths:` for the basis

**Scopes.** Each is checked against `git ls-files` with `Bun.Glob`, and each pattern against git's
`:(glob)`, the doc lint's matcher. Every pattern matches at least one tracked file. None uses a
brace or matches `repos/`, except GUARD's `*/*/package.json` (6 vendored). Counts are own files.

| scope | patterns | own files |
|---|---|---|
| ANY | `application/**/*.ts`, `apps/**/*.ts`, `kernel/**/*.ts`, `packages/**/*.ts`, `runtime/**/*.ts`, `scripts/**/*.ts` | 350 |
| APP | `application/**`, `apps/api/**`, `apps/queues/**`, `apps/workers/**`, `scripts/**` | 220 |
| MODULE | `application/**`, `kernel/**` | 198 |
| PKG | `packages/**` | 53 |
| FLOW | `application/*/*/services/**`, `application/*/*/adapters/**`, `application/*/*/queues/**`, `apps/api/**`, `apps/queues/**`, `apps/workers/**`, `scripts/**/*.command.ts`, `scripts/**/*.service.ts` | 69 |
| SERVICES | `application/*/*/services/**`, `application/*/*/adapters/**` | 25 |
| DOMAIN | `application/*/*/domain/**`, `application/*/*/services/**`, `scripts/**/*.model.ts`, `scripts/**/*-policy.ts`, `scripts/**/*-state.ts` | 69 |
| MODEL | `application/*/*/domain/**`, `kernel/**/*.model.ts` | 42 |
| TRANSPORT | `apps/api/**`, `apps/queues/**`, `apps/workers/**`, `apps/rest-api/**`, `scripts/**/*.command.ts`, `scripts/main.ts` | 57 |
| QHANDLER | `apps/queues/**`, `apps/workers/**` | 14 |
| CONTRACT | `apps/rest-api/**` | 18 |
| DATA | `kernel/data/**`, `application/*/*/data/**`, `packages/db/**` | 56 |
| MESSAGES | `application/*/*/queues/**`, `apps/queues/**`, `packages/aws/queue/**`, `runtime/**` | 43 |
| TESTS | `{application,apps,kernel,packages,runtime,scripts}/**/__tests__/**` written out per folder, `application/**/__e2e__/**`, `kernel/**/__e2e__/**`, `packages/**/__e2e__/**`, `apps/e2e/**`, `packages/testing/**` | 145 |
| HOST | `runtime/**`, `apps/*/*.layer.ts`, `apps/*/*.main.ts`, `kernel/config/**`, `scripts/main.ts` | 33 |
| KERNEL | `kernel/**` | 48 |
| BUILD | `Makefile`, `.misc/**/*.mjs`, `.husky/**` | 5 |
| INSTR | `.claude/rules/**`, `.claude/agents/**`, `.claude/skills/**`, `.claude/CLAUDE.md`, `*/CLAUDE.md` | 66 |
| RULES / MEMO | `.claude/rules/**` / `.claude/CLAUDE.md`, `*/CLAUDE.md` | 51 / 7 |
| GUARD | `biome.json`, `.misc/lint/**`, `package.json`, `*/package.json`, `*/*/package.json`, `tsconfig.json`, `tsconfig.base.json`, `*/tsconfig.json`, `*/*/tsconfig.json`, `.github/workflows/**` | 35 |

**How a rule gets its scope.** The scope is the kinds of file where the rule can be broken, read
from its Requirement as well as its Subject. A ban on entry points loads on entry points.

| scope | traits | rules (basis names) |
|---|---|---|
| ANY (+BUILD for comments) | 48 | unit-keeps-one-purpose, wrap-or-compose, guard-wrap-names-every-operation, variation-is-a-value, minimal-inside-each-unit, one-source-per-fact, module-publishes-a-small-surface, dependencies-point-one-way, test-support-stays-in-tests, comment-says-why, workaround-is-labelled, name-carries-its-role, verb-marks-the-kind-of-work, name-and-body-say-one-thing, one-concept-one-form, new-abstraction-copies-its-precedent, parameters-readable-at-the-call, boundary-function-states-its-type, flow-reads-in-run-order, plumbing-sits-on-the-step-it-serves, step-used-once-stays-in-its-flow, policy-is-parts-and-a-preset, variation-by-a-closed-key, service-only-for-what-the-context-gives, unit-closes-over-its-own-dependencies, setting-read-by-who-knows-it, error-channel-holds-what-callers-settle, error-type-is-exactly-what-it-raises, failures-handled-once-in-a-tail, bug-fix-lands-with-its-failing-test; TypeScript: operations-grouped-by-meaning, static-calls-static-by-class-name; Effect: wrap-provides-the-same-tag, effect-layer-names, and the 14 Effect idioms of effect-core other than json-schema-annotation-on-the-encoded-side |
| FLOW | 9 | aggregate-has-one-writer, module-flow-in-its-own-service, sync-call-or-event, ordered-flow-has-one-coordinator, one-entry-unit-per-actor-and-aggregate, cross-module-flow-has-one-orchestrator, flow-commits-whole-or-writes-nothing, started-work-always-ends, effect-commit-to-send-uninterruptible |
| FLOW+DATA, FLOW+MESSAGES, TRANSPORT+FLOW, DOMAIN+FLOW, DATA+FLOW, APP+DATA | 8 | record-written-by-its-producer, concurrent-rule-is-a-guard-in-the-write; fact-sent-after-its-commit, delivery-is-safe-to-repeat; transport-stays-in-the-handler; method-applies-its-own-rules; not-found-is-a-value-below-its-reader; one-owner-per-record |
| DOMAIN, DOMAIN+TRANSPORT | 3 | business-rule-is-pure, status-move-is-a-checked-transition; failed-record-keeps-its-text |
| SERVICES | 3 | argument-shapes-derive-from-the-model, service-named-by-its-role, service-where-is-model-values |
| MODULE, MODULE+PKG | 6 | domain-lives-in-modules, entry-per-kind-of-reader, files-sit-with-what-changes-with-them, depend-toward-stability; port-speaks-the-domain, no-interface-before-a-second-implementation |
| DATA, DATA+SERVICES | 8 | invariant-held-by-the-database, implied-value-is-stored, repository-question-is-a-where, write-names-its-rows, drizzle-where-is-its-filter; storage-crossed-in-one-place, write-opens-no-transaction, update-writes-only-what-it-changes |
| MODEL, CONTRACT+MODEL | 4 | model-rules-beside-the-model, stored-record-declared-once, effect-model-variants; json-schema-annotation-on-the-encoded-side |
| MESSAGES, MESSAGES+CONTRACT+DATA, CONTRACT, QHANDLER | 4 | message-names-the-fact; deployed-contract-renamed-by-migration; nested-route-is-the-link; effect-delivery-tail-ends-by-tag |
| TESTS, TESTS+DATA | 15 | the 11 test principles that are not bug-fix, plus the 4 Effect test idioms; backend-behaviour-proven-on-the-backend (TESTS+DATA) |
| HOST, HOST+PKG+KERNEL+TESTS | 2 | alchemy-stack-value-not-read-at-plan; disposable-resource-in-the-scope-that-closes-it |
| INSTR, RULES, RULES+MEMO, GUARD | 6 | line-earns-its-place, one-home-per-fact, lesson-replaces-a-line; rule-is-one-trait; instruction-file-within-its-limit; check-change-seen-failing |
| no `paths:` (always) | 4 | two-rules-pull-apart, library-api-checked-at-its-source, library-facts-from-the-pinned-version (one requirement, defect 1), claim-only-what-was-seen |
| process (out of the rule set, question 3) | 10 | the commit, merge, PR, effort and costly-run rules of the workflow basis |

**Test rules on tests, and on the source a test covers?**
- **Rules on how a test is written** load on tests only: 15 traits. A diff with no test has
  nothing for them to judge.
- **Rules whose Subject is a change of source that owes a test** load on that source:
  - `bug-fix-lands-with-its-failing-test` on ANY;
  - `backend-behaviour-proven-on-the-backend` on TESTS+DATA.

  So a source-only diff still puts the missing-test check in front of the reviewer. The tests
  basis (§6.3) found that its text alone could not do this.

**The proposed files** (built and listed in the experiment folder, `layoutA/`):
- one folder per layer or library: `principles/`, `effect/`, `typescript/`, `drizzle/`, `alchemy/`,
  `always/`;
- one file per scope, split at the 80-line limit;
- 47 files without `process/` (today: 51).

A library's folder can be dropped in or taken out whole, which is the owner's "plugin" without a
mechanism. Inside a file every trait shares the file's `paths:`.

## 2. Rules and lines loaded, six typical files

Counted by running `.misc/lint/rule-filters.mjs --paths <file>` in each layout. Lines are what
reaches context: front matter stripped, as the harness does. Today: the same command on the tree.

| file | today: files / traits / lines | proposed (one scope per file): files / traits / lines | of which path-scoped | topic files, union scope (layout C), path-scoped: traits / lines |
|---|---|---|---|---|
| `application/core/chat/services/facade/chat-messager/chat-messager.service.ts` | 40 / 160 / 2,108 (2,284 by `wc -l`, as `verified.md:77`) | 30 / 94 / 1,397 | 27 / 80 / 1,201 | 93 / 1,370 |
| `application/core/chat/domain/run/run.model.ts` | 37 / 147 / 1,955 | 24 / 77 / 1,129 | 21 / 63 / 933 | 93 / 1,370 |
| `kernel/data/file/file.repository.ts` | 31 / 126 / 1,653 | 26 / 83 / 1,205 | 23 / 69 / 1,009 | 110 / 1,617 |
| `application/core/chat/data/chat.repository.ts` (extra) | 37 / 151 / 1,978 | 25 / 82 / 1,188 | 22 / 68 / 992 | 108 / 1,587 |
| `apps/api/chat/chat.handler.ts` | 29 / 117 / 1,526 | 25 / 80 / 1,208 | 22 / 66 / 1,012 | 72 / 1,100 |
| `application/core/chat/__tests__/services/chat/chat-store.service.test.ts` | 39 / 164 / 2,104 | 23 / 85 / 1,250 | 20 / 71 / 1,054 | 95 / 1,421 |
| `runtime/resources/database.resource.ts` | 25 / 101 / 1,333 | 20 / 68 / 1,015 | 17 / 54 / 819 | 89 / 1,326 |
| a read of `repos/effect/packages/effect/src/Layer.ts` | 24 / 95 / 1,270 | 3 / 14 / 196 (no-paths only) | 0 | 0 path-scoped |
| a read of `docs/knowledge/architecture.md` or the lab's `SKILL.md` | 5 / 22 / 254 | 3 / 14 / 196 (no-paths only); `SKILL.md` adds INSTR, 3 traits | 0 / 3 | 0 / 3 |
| **diff of 4** (the service, `run.model.ts`, `chat.handler.ts`, the service's test) | 45 / 186 / 2,387 | 38 / 114 / 1,697 | 35 / 100 / 1,501 | 110 / 1,617 |

How to read it:
- The proposed column includes 3 files that load everywhere:
  - `always/` (4 traits, 68 lines; 57 once the duplicate library rule merges);
  - `process/` (10 traits, 128 lines). If question 3 moves the process rules out, subtract 128
    from every row.
- **The floor**: 48 traits, 718 lines on every own `.ts` file. It is 60–88% of each code file's
  path-scoped load.
- **What saves**:
  - Path-scoped lines are 34–52% fewer than today's whole load (handler 1,526 → 1,012; service
    2,108 → 1,201; model 1,955 → 933). Most of that is the basis having fewer lines: 1,873 against 2,942 for the
    corpus.
  - The rest is exact scopes on non-ANY rules. The runtime resource loads 54 path-scoped traits
    under exact scopes against 89 under union scopes.
  - Reading library source or a doc stops injecting code rules or rules for rules.
- **Against the measured implementer**: the grouped-era mean is 1,886 rule lines at a `.ts` write
  (`verify-tr-reads.md:293`). The diff of 4 loads 1,697 lines under the basis, 1,569 without the
  process rules.

## 3. Same lines for the implementer and each reviewer

What each role holds, from the docs, the transcripts and the tools:

```
implementer ──Read/Write/Edit/Bash-read of each file──▶ union of the rules of every file it touched
shaper      ──make review-rules PATHS=<its rows' files>──▶ the list for the planned files
reviewer ×3 ──make review-rules BASE=<base>, split by folder──▶ about a third of the list each
main session ──root CLAUDE.md + no-paths rules + what its own reads inject──▶ decides each finding
```

- **The implementer holds at least the reviewers' whole list.** Every file of the diff was
  touched, so its rules loaded. On top it holds rules of files it only read.
  - Under exact scopes those extras bind files it did not write, so no reviewer needs them.
  - Under union scopes, as today, extras ride in because of the file grouping.
  - Two narrow reverse gaps exist. A file deleted or moved without a read (`git rm`, `git mv`) is in
    the reviewers' list and not in the implementer's context. So is a worktree file read from a
    session started in the main tree: folder patterns do not match `.claude/worktrees/<x>/…`.
- **Parity from what exists**:
  - the shaper already reads `make review-rules PATHS=<rows' files>` (`SKILL.md:108-112`);
  - the reviewers read `BASE=` over the same files once written;
  - the two lists match when the diff's files are the Shape's rows.

  The implementer can be briefed to read the same `PATHS=` list at its start. That is a brief line
  for `lab-team-harness`, not a new tool.
- **Where the three-way folder split hides a pull.** Under the basis, on the diff of 4, the split
  gives:

  | reviewer | traits | lines |
  |---|---|---|
  | design | 44 | 718 |
  | effect, drizzle and alchemy | 56 | 748 |
  | workflow | 10 process rules, plus the touched `CLAUDE.md` files | 126 |

  Today the same diff splits 20 / 23 / 2 files, or 1,121 / 1,384 / 93 lines by `wc -l` (front
  matter included).

  Of the 26 cross-group pairs I checked, 21 load together on that diff, and 18 of those 21 go to
  different reviewers (`bun pairs.mjs`):
  - **write and transaction rules:** flow-commits-whole-or-writes-nothing × write-opens-no-transaction;
    concurrent-rule-is-a-guard-in-the-write × update-writes-only-what-it-changes;
    method-applies-its-own-rules × update-writes-only-what-it-changes;
    argument-shapes-derive-from-the-model × service-where-is-model-values;
  - **pure rules:** business-rule-is-pure × model-rules-beside-the-model;
    business-rule-is-pure × rule-tested-once-at-its-lowest-unit;
  - **layer names:** effect-layer-names × layers-are-statics-of-their-service;
    wrap-provides-the-same-tag × layers-are-statics-of-their-service;
  - **failures:** transport-stays-in-the-handler × failures-handled-once-in-a-tail;
    verb-marks-the-kind-of-work (`get` fails when absent) × not-found-is-a-value-below-its-reader;
  - **placement and test support:** test-support-stays-in-tests × test-support-lives-with-its-users;
    module-publishes-a-small-surface × error-type-is-exactly-what-it-raises (R14 in `verified.md`,
    rejected twice); operations-grouped-by-meaning × step-used-once-stays-in-its-flow;
    operations-grouped-by-meaning × model-rules-beside-the-model;
  - **one fact, many copies:** one-source-per-fact × unit-closes-over-its-own-dependencies;
    one-source-per-fact × fixture-is-a-default-and-its-variants;
    minimal-inside-each-unit × pure-code-returns-plain-values;
  - **commits:** commit-is-one-whole-change × bug-fix-lands-with-its-failing-test.

  Three more gaps:
  1. **The one tie-break** (`two-rules-pull-apart`) sits in the design folder. The other two
     reviewers cannot apply it.
  2. **The project facts** go to the workflow reviewer alone (`SKILL.md:235`). The principles
     that need them (dependency order, folder names, the role and suffix lists) go to the design
     reviewer. Measured today: `kernel/CLAUDE.md` reached 1 of 64 Rules reviewers and 19 of 69
     implementers; `runtime/CLAUDE.md` 0 of 64 against 6 of 69 (`verified.md:119-124`).
  3. **A narrower rule in one folder** that bends a general rule in another becomes a "does not
     apply here" finding. That reason is 52% of recorded rejections (`verified.md:48`).

  Options, each using only `make review-rules` and the brief:

  | option | what each reviewer holds | cost |
  |---|---|---|
  | **R1. One Rules reviewer** | the whole `BASE=` list plus the touched `CLAUDE.md` files: about 1,700 lines on the diff of 4, close to what the implementer holds | `sdd.md:64` measured three reviewers finding 1 of 6 known defects at 1.9× one reviewer's cost, two runs per arm. Recall at this size is unmeasured |
  | **R2. Three reviewers split by the diff's files** | each runs `make review-rules PATHS=<its share>` and reads the `CLAUDE.md` of its share's workspaces, so it holds what the implementer held for those files, both sides of each pull included | the ANY floor (718 lines) is paid three times; a pull between two files in different shares is hidden, though exact scopes already co-load most such pairs on one file (write-opens-no-transaction loads on services and repositories) |
  | R3. Keep the folder split; move the tie-break into the always-loaded set and give every reviewer the touched `CLAUDE.md` files | fixes gaps 1 and 2 | leaves the 18 split pairs |
  | R4. Folder split plus a hand list of cross-group pairs | — | a second, hand-kept source of truth (one-home-per-fact) |

- **The main session that decides findings** holds no code rules unless its own reads inject them.
  It judges from the reviewer's quoted line. Having it read the cited trait whole is a process
  item for `lab-team-harness`.

## 4. One trait per file or several per file

| | one trait per file (layout B, 126 files) | several per file, one scope each (proposed, 47 files + process) | topic files, union scope (layout C, 29 files) |
|---|---|---|---|
| traits loaded on the service / repository / runtime resource, path-scoped | 80 / 69 / 54 | 80 / 69 / 54 | 93 / 110 / 89 |
| lines, service, path-scoped | 1,254 (a heading per file) | 1,201 | 1,370 |
| files injected for the service (each one attachment) | 80 | 27 | 21 |
| files a Rules reviewer must name for the diff of 4 (`reviewer.md:32-33`) | 110 | 38 | 27 |
| copying one rule out | copy the file; its `paths:` is the project's and is re-pointed, or dropped so it loads always | cut one `###` block, whole by rule-is-one-trait, into a file of the target project's scope | same as the middle column |

Facts behind the table:
- **Exactness comes from grouping by one scope, not from one trait per file.** Both left columns
  load the same traits for every file.
- **Union scopes add 6 to 41 traits per file**: +9% on the handler, +65% on the runtime resource.
- **traits.sh's own file puts the trait's fields in YAML front matter** (`format.md:6-13`). Claude
  Code reads only `paths` there and strips the rest before loading (docs › Path-specific rules).
  Either layout keeps the fields in the body, as the project does today.
- **Size limit.** At one trait per file the 80-line limit never binds: the longest basis trait is
  39 lines. At one scope per file it splits ANY into 12 files.
- **Report length.** At one trait per file the reviewer's "name each file" duty outgrows the
  400-word report.

## 5. Rules so general that they load everywhere

**Two kinds of "general".**
- **48 rules (718 lines)** have a Subject that matches every own `.ts` file (ANY).
- **4 rules (67 lines)** have no file as Subject: the tie-break, a claim, a library fact (×2). They
  bind plans, reports and reviews where no `.ts` is touched.

**The 48 ANY rules stay rules, scoped to own source.**
- As one root line each, the root `CLAUDE.md` grows from 40 to 88 lines, past its 40-line memo
  limit (`claude-md.md` size-limits).
- A one-liner drops each rule's Applicability, its "says where it bends". The missing boundary is
  root cause 1: 61 of 118 rejections with a reason (`verified.md:48`).
- Root also loads in agents that write no code: researchers (139 spawns) and general-purpose
  (130). Scoped to own `.ts`, the rules reach every agent that touches code, the Rules reviewers
  through the list included.

**The 4 always rules go to one rule file without `paths:`**, not to the root `CLAUDE.md`.
- The docs say such a file loads "at launch with the same priority as `.claude/CLAUDE.md`".
- The trait keeps its Applicability. Example: the tie-break's "equal scope only; a stated narrower
  scope is no pull; an owner's explicit word stands".
- It costs 57 lines once the duplicate library rule merges.
- The root `CLAUDE.md` stays the cascade's layer of project facts.
- The option of root one-liners costs about 4 lines and loses those boundaries.

## Drafted clauses (widenings) and rules

- **W1, rule-is-one-trait (Applicability):** "Where the loader reads only a scope from a rule
  file's front matter and strips the rest, the front matter holds that scope alone and the trait's
  fields sit in the body."
- **W2, rule-is-one-trait (Requirement):** "Its Subject names every kind of artifact where the rule
  can be broken, not only where the thing it asks for belongs. A rule that keeps a concern out of
  entry points names entry points."
- **W3, instruction-file-within-its-limit (Requirement):** "Rules that share a file share one scope
  of files; a file over its limit splits into files of that same scope, each rule kept whole."
- **W4, rule-is-one-trait (Applicability):** "Where rules are scoped to files, a narrower rule's
  scope lies inside its general rule's, so both are in context wherever the narrower one holds."
- **W5, one-home-per-fact (Requirement, after "whenever the thing it governs acts"):** "and whenever
  that thing is checked, so the one who writes and the one who reviews hold the same home."

New rules: none. The loading design is project-side (`paths:`, the brief), and every portable part
fits a clause above.

## Defects of the basis, as loading shows them

1. **library-api-checked-at-its-source (effect-core) and library-facts-from-the-pinned-version
   (tests group) state one requirement.** Both have no file Subject, so both land in the
   always-loaded set: the same text twice in every agent.
2. **Three rules on Effect layer statics and names, all on ANY.** layers-are-statics-of-their-service
   (effect), effect-layer-names (roles) and wrap-provides-the-same-tag (structure) load on every
   `.ts`, and under the folder split they go to two reviewers.
3. **ordered-flow-has-one-coordinator (structure) and cross-module-flow-has-one-orchestrator
   (roles)** state one requirement on one scope (FLOW).
4. **A guarded write is stated across four or five rules.** method-applies-its-own-rules and
   concurrent-rule-is-a-guard-in-the-write (design) against write-names-its-rows,
   update-writes-only-what-it-changes and invariant-held-by-the-database (data). They co-load on
   services and repositories and sit with different reviewers.
5. **business-rule-is-pure (structure) and model-rules-beside-the-model (data)** both say "a pure
   function beside the model".
6. **name-and-body-say-one-thing and one-concept-one-form bind "the project's glossary".** It sits
   in `docs/knowledge/glossary.md`, which binds no agent by the owner's word and reached 13 of 64
   Rules reviewers. The clause is idle unless the role words it means become a `CLAUDE.md` fact.
7. **Subjects name where the asked-for thing belongs, not where it can be broken.** Examples:
   module-flow-in-its-own-service, transport-stays-in-the-handler, one-owner-per-record,
   business-rule-is-pure's "the unit that owns the records holds no rule". "Load where the Subject
   names" would miss the break site; W2 fixes this.
8. **The workflow basis has 10 rules that bind at an action** (commit, merge, PR, spawn, costly
   run). They match no path, so in the cascade's terms they are process. Its own §"Where the
   cascade model does not fit" item 1 says so.
9. **All four bases ask for a binding third layer "scoped by `paths:`".** See design-structure
   §6.3, design-roles §7.1, tests §6.1 and effect §5.3. The owner put project facts in `CLAUDE.md`
   files (`lab.md:202-211`), which load per workspace folder and which `make review-rules` never
   lists.
10. **effect-core's step-used-once-stays-in-its-flow and failures-handled-once-in-a-tail use
    vocabulary defined by narrower-scoped rules.** "A model's group" is defined on MODEL and "a
    message handler" on transport. On a file outside those scopes the definition is not in
    context (effect basis §5.4).

## Questions for the owner

1. **Rules pass: split the three reviewers by the diff's files (R2), not by rule folder?** Each
   reviewer gets `make review-rules PATHS=<its share>` and its workspaces' `CLAUDE.md`. Today's
   split puts 18 of the 21 co-loaded cross-group pairs in different reviewers. Recommendation:
   yes, written by `lab-team-harness`. If you prefer one reviewer (R1), say so.
2. **Keep the four rules with no file Subject as traits** in one rule file without `paths:`
   (57 lines after merging the duplicate library rule), not as root `CLAUDE.md` lines?
   Recommendation: yes.
3. **Move the 10 process rules (126 lines) out of the always-loaded set** into the agent files and
   the lab skill (`lab-team-harness`)? Today they reach every reviewer and researcher, and 7 of 30
   chat rejections cite them against pushed commits. Recommendation: yes.
4. **Several traits per file, each file one scope, in a folder per layer or library** (47 files
   plus process), rather than one trait per file (126)? It loads the same traits, with about a
   third as many files to inject and to name in a report. Recommendation: yes.
5. **Hand workspace `CLAUDE.md` facts to reviewers by the brief, leaving `rule-filters.mjs`
   unchanged?** The alternative changes the existing script so the list carries the touched
   workspaces' `CLAUDE.md` too, which makes parity automatic. Recommendation: yes, the brief.

## Evidence

- Each `paths:` of today: `awk` over the front matter of `.claude/rules/**/*.md` (section "The
  table").
- Today's counts:
  - `make -s review-rules PATHS=<file>`, then `xargs cat | wc -l`;
  - for the body lines, the same with front matter subtracted (`count.sh`);
  - the service gives 40 files and 2,284 lines, matching `verified.md:77`.
- Basis rules and line counts: `extract.py` over section 1 of the five bases. 130 rules, 1,873
  lines, "Absorbs" and "Layer" lines excluded.
- Layouts: `build.py`, `buildA2.py`, `buildC.py`; counts by `count.sh` and `union.sh`, which run the
  project's `rule-filters.mjs --paths` in each layout folder. Pairs: `pairs.mjs`. Scopes against
  the tree: `kindcheck.mjs`, plus `git ls-files ':(glob)<pattern>'` for each pattern (no pattern
  matched 0).
- Matchers:
  - `bun globtest.mjs` (Bun 1.4.5): `*.ts` → root only; `Makefile` → root only; `!…` inverts the
    match;
  - `git ls-files ':(glob)apps/{api,queues}/**'` → 0, against 17 for `apps/api/**`;
  - docs › Path-specific rules: braces expand, a slash-less pattern such as `*.md` matches anywhere.
- Vendored instructions injected into our agents: `grep -rh -o '"type":"nested_memory","path":"[^"]*repos/[^"]*"'`
  over the transcripts. `repos/alchemy/CLAUDE.md` and `AGENTS.md` came in 94 times each, worktrees
  included.
- `sdd.md:64`, `SKILL.md:66,108-126,183-186,222-245`, `reviewer.md:14-77`, `.claude/CLAUDE.md:8-40`,
  `markdownlint-cli2.mjs:65-69,106-117`, `rule-filters.mjs:1-48`, `Makefile:149-150`.

## Unverified

- **Claude Code's matcher was not probed.** That it reads a slash-less pattern as "anywhere" and
  expands braces is from the docs. Whether it supports `!` negation is undocumented. Under
  `rule-filters.mjs` a `!` filter would match nearly every file.
- **Worktree subagents:** whether a subagent started with worktree isolation gets the worktree as
  the base directory of its path rules.
- **Line counts are estimates.** They come from the basis drafts' text, examples included, not
  from written rules. File titles are my build's.
- **No run shows that fewer or co-loaded lines make an implementer and a reviewer agree.** Only a
  replay of a past range under each split would.
- **The 26 pairs were picked from the bases' own cross-group lists and my reading.** They are not
  exhaustive.
- **The vendored-instruction count is not filtered.** It covers all transcripts, this audit's
  session included.
