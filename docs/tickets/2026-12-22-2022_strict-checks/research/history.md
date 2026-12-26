# strict-checks, stage 1 research: classes of mistake and the constraints on turning checks up

Tree: `/Users/v/lab/app-template/.claude/worktrees/strict-checks` (HEAD = main `71dcb35995`).
Pins (package.json): bun 1.5.0, typescript 7.0.2, @effect/tsgo 0.77.1, effect 4.2.1.

## Sources and how counted

- S1, review and fix commits: `git log --all -E --grep='\(REVIEW\)|^:bug:|Fixes L'` → 291 commits,
  2026-11-06 .. 2026-12-22, 296 `Fixes L<n>.<r>:` paragraphs (extracted to `fixes-lines.txt` beside
  this file). By scope: alchemy-move 238, rules-alignment 33, bun-lint 10, chat-domain-unions 5,
  others 5. Each paragraph was tagged by reading (one or more classes; `tags.txt`, line number =
  line of `fixes-lines.txt`). The tags are my reading, not a command.
  One more commit appeared on another session's branch during the run (`6dad4493dc`, chat-domain-unions
  L2.29 REVIEW), read but not in the counts.
- S2, the rules-alignment audit list (`docs/tickets/2026-12-18-1411_rules-alignment/research/found-by/*.md`,
  made 2026-12-17 at `fc554c4f7a`): 465 places where the code broke a rule (62 strict, 403 form,
  lab.md:47-48). Caveat: many rules were written or restored after the code, so a place is a
  departure found by audit, not always a mistake at the time.
- S3, bun-lint L6 (turning type-aware rules on): 17 findings in existing code (lab.md at
  `944288236c`, L6 Shape table).

## Part 1. Classes found after the code was written (S1), by count

| # | Class | Count (S1) | Examples | Refused today by | A mechanical check exists in principle |
|---|---|---|---|---|---|
| 1 | A doc, comment, lab record or commit message stating a false or stale fact | 162 | `1e0d63f142` L8.211 (aws.md said a process restarts); `cd5d18fe80` L8.116 (line refs to beta.87) | nothing (`claim-only-what-was-seen`, review) | no (except stale `path:line`, ~11 of them) |
| 2 | Behaviour/logic bug (wrong value, wrong order, wrong config) | 17 | `ee3c2e8c12` L4.17 port ranges overlap (`scripts/worktree/worktree-setup.ts`); `6fe4153687` L1.4 char_length vs UTF-16 in `chats_title_check` | tests only | no |
| 3 | Width/format: commit body > 72 cols (5), code doc > 100 cols (2), Markdown that left `make check` red on doc-lint/link-check (7) | 15 | `a6fc79cf19` L8.187 doc-lint red at head; `dbc7210e2a` L13.8 109-col doc in a test | doc-lint and link-check in `make check`/CI, not in the hook; nothing for commit bodies or code-comment width | yes (commit-message lint; comment width; doc-lint in the hook) |
| 4 | A test case that cannot fail or is missing for a branch | 15 | `262596f853` L8.53 (bundle read per request untested); `49d6115755` L2.8 (`decodeUnknownMany` had no case red without its body) | nothing (`test-checks-a-requirement`, review) | no (mutation testing only) |
| 5 | Effect/house form in code (generator of one step, global instead of Effect module, one-caller helper, positional params, spread instead of `Arr.appendAll`) | 13 | `69688ba358` L9.4 `Object.hasOwn` → `Record.has` (`packages/schema/schema-row-codec.ts`); `dbc7210e2a` L13.8 `serveRoutes` a one-step generator | `effect-generator-form`, `effect-module-for-the-shape`, `step-used-once-stays-in-its-flow`, `parameters-readable-at-the-call`, review. `unnecessaryEffectGen` is OFF (6 findings in tests) | partly: globals (restricted-properties family), one-step generator (Effect diagnostic family); positional same-type params and one-caller helpers: no plain check |
| 6 | Wrong comparator / weak assertion | 10 | `9d51cb3550` L8.6 `assertSchemaEquals` where identity was asked (`apps/queues/__tests__/...`); `99e1089614` L4.12 substring match let `30000` pass | `assertion-sees-what-it-claims`, `effect-test-comparators`, review | partly: banning a comparator by name (S2 lists 46 `assertEquals`) |
| 7 | Failure handling: raw platform error reaches the user, cleanup only on failure (not interrupt/defect), exit code dropped | 10 | `e70dc29a17` L3.13 `Effect.tapError` → `Effect.onError` (`ConfigWriter.write`); `a94c26365d` L6.20 `spawner.string` dropped git's exit code | review | no |
| 8 | Type too wide or allowing a wrong value: `Effect.Effect<unknown, unknown>` annotation, `as const` table losing E/R, a key of any string, empty handler record typechecks, `@ts-expect-error` passing for the wrong reason | 9 | `8bed85b003` L2.23 senders annotated `Effect.Effect<unknown, unknown>`; `bfcad40a99` L8.243 `@ts-expect-error` case could pass for the wrong reason | `anyUnknownInErrorContext` refuses `unknown` in an exported effect's E channel (probe line 14, TS377030) but NOT a `Record<string, Effect.Effect<unknown, unknown>>` annotation (probe: no error); the rest review | partly (the unknown-channel case); type-design holes no |
| 9 | Shell / Makefile (unquoted var, `YES=0` taken as yes, env var leaking STAGE, `$PWD` vs `pwd -P`) | 9 | `fc856a6d04` L8.42 `YES=0` approved a deploy; `fff8e904ea` L6.23 `--dir $(DIR)` unquoted | `sh-lint` covers `.sh` only, not Makefile recipes | yes for recipes extracted to scripts (ShellCheck) |
| 10 | One fact written twice (duplicate literal or hand-written type beside an exported one) | 9 | `547665ef43` L8.229 `/api` pattern twice; `b797c54a30` L8.144 fake re-wrote `EventQueueShape` | `one-source-per-fact`, review | no |
| 11 | Security / secret (secret as plain string, path `//host` in `new URL`, flag injection via a stage, destroy on prod) | 8 | `be7a198530` L3.8 `AWS_SECRET_ACCESS_KEY` not `Redacted`; `9e01000b39` L5.35 `new URL(path, apiUrl)` open redirect | review | no |
| 12 | Lint-guard config hole (a guard that admitted too much) | 6 | `4b10af179a` L2.21 subpath regex admitted `__tests__`; `ac581db7cf` L8.54 admitted `kernel/postgres` in all `runtime/` | `check-change-seen-failing` (probe per ban) | the guards themselves; Biome guards removed in bun-lint |
| 13 | Layer composition (sibling layer not provided, provideMerge leaking, per-request pool) | 5 | `6154a57c16` L5.26 LOG_LEVEL never reached handlers; `9c9ac0d4e1` L2.24 provideMerge published Db | `provide-from-the-nearest-dependency`, review | no |
| 14 | Dead code: unused export entry/reference, parameter that varies nothing, branch that never runs | 4 | `ae85d93c5d` L8.96 dead `exports` entry + reference; `151f5b58a6` L5.41 `createAppStack` parameter varied nothing | `@typescript-eslint/no-unused-vars` (on as warning, fails by `maxWarnings = 0`) covers locals only; exports: nothing | yes for unused exports/entries (a dead-export finder family); no for parameters that vary nothing |
| 15 | Name drift (two names for one thing) | 3 | `dbd1e42a39` L8.177 `toCompact` vs `summarise`; `8d35c1d692` L6.46 `tree` vs `treeDotEnv` | review | no |
| 16 | Structure (barrel import loading everything, entry doing work) | 4 | `45a4414503` L8.86 barrel import from `kernel/data` | review | partly (barrel-import ban family) |
| 17 | Missing dependency in a workspace manifest (requirements collapsed to `any`) | 1 | `88345b5059` L4.16 `@effect/sql-pg` undeclared in `apps/api` | tsc on a clean install (CI caught it), Bun's isolated linker | yes, already |
| 18 | Irregular whitespace (literal U+00A0 in a test) | 1 | `6fe4153687` L1.4 | nothing | yes (irregular-whitespace family) |

Classes the brief named with 0 in S1: an effect built and never yielded (refused by `floatingEffect`, seen in
L6 notes: TS377001); a floating Promise (0 in S1; 1 found by turning `no-floating-promises` on, S3); an
unused variable (0; lint warns); a non-determinism in a test (0 found by keyword search).

### Ranked: classes where a check could have saved a review round (S1 + S2)

| Class | S1 | S2 (audit) | S3 | Refused today? (probe in a scratch copy, `effect-tsgo -b` + `bun lint`) |
|---|---|---|---|---|
| Effect/house form, of which mechanical in principle: one-step generator, globals (`Object.keys`, `Math.min`, `Object.hasOwn`), `Effect.forEach` without `discard`, `Effect.all(xs.map(f))` | 13 (4 mechanical) | forEach no discard 17, effect-function-form 33, globals 4, all(map) 4 | `unnecessaryEffectGen` 6 | NOT refused: a one-step `Effect.gen`, `Object.keys`, `Math.min` passed both gates |
| Callback passed by name / partial call (incl. a callback taking an extra arg, `['1'].map(Number.parseInt)`) | 0 | 27 | — | NOT refused (probe passed) |
| Width/format (commit body, code doc width, doc-lint not in hook) | 15 | — | — | doc-lint only in `make check`/CI |
| Weak/wrong comparator | 10 | 46 `assertEquals`, 22 tuple assertions, 12 failures not compared whole | — | NOT refused |
| Type too wide (`unknown` channels, casts) | 9 | 3 `.as<T>()` casts hiding absence (since fixed) | 4 `no-unsafe-*` | `anyUnknownInErrorContext` partly; `as unknown as` NOT refused |
| Branch on one member of a closed set (ternary / `===`) | 0 | 3 (+1 in `6dad4493dc`) | — | NOT refused (probe ternary passed); a switch-exhaustiveness family covers `switch` only |
| Positional params of one type | 2 | 6 | — | NOT refused |
| Unbounded / unspecified concurrency | 0 | — | `missingConcurrencyOption` 46 (19 outside tests), off | NOT refused (`{ concurrency: 'unbounded' }` and no option both passed) |
| Dead export | 1 | — | — | NOT refused |
| Floating Promise / unsafe any | 0 | — | 1 / 4 | refused since L6 |

## Part 1.3 Escape hatches (tracked `*.ts`/`*.js`/`*.mjs`, outside `repos/` and `docs/`)

Command: `git ls-files -- '*.ts' '*.tsx' '*.mts' '*.js' '*.mjs' ':!repos' ':!docs' | xargs grep -nE <pattern>`;
tests = path matching `__tests__|__e2e__|apps/e2e/|.test.ts|.e2e.ts|.test-`.

| Hatch | Outside tests | In tests | Refused today by |
|---|---|---|---|
| `eslint-disable` (any form: file, `-next-line`, `-line`) | 0 | 0 | `unicorn/no-abusive-eslint-disable` refuses a disable without a rule name; nothing requires a `-- reason`; `reportUnusedDisableDirectives` is 1 (warn) in the effective config |
| `@ts-expect-error` | 0 | 3 (`packages/schema/__tests__/schema-row-codec.test.ts:59,153,164`, each with a reason) | TS refuses an unused one; nothing requires a description |
| `@ts-ignore`, `@ts-nocheck` | 0 | 0 | nothing |
| `as any`, `: any`, `<any>` | 0 | 0 | `no-unsafe-*` refuse the use of an `any`, not the cast |
| `as unknown as` | 4 (`packages/aws/queue/queues.ts:185,194,227`, `packages/config/config-fields.ts:43`) | 0 | nothing (probe passed both gates) |
| other `as T` assertions | 8 (`apps/web/app/main.ts:17`, `queues.ts:108,297`, `config-fields.ts:49,63,66`, `packages/db/db-filter.ts:35`, `packages/schema/schema-row-codec.ts:86`) | 2 (`config-writer.test.ts:67`, `runtime/__tests__/common/app-env.test.ts:42`) | `no-unnecessary-type-assertion` (only a redundant one); `unsafeEffectTypeAssertion` (only Effect E/R narrowing) |
| non-null `!` | 0 | 0 | `@typescript-eslint/no-non-null-assertion` |
| `@effect-diagnostics` directive | 0 | 0 | nothing (roadmap.md:1161-1163) |
| `.as<T>()` (Alchemy Output) | 0 | 0 | nothing (3 removed in rules-alignment L4.7) |

## Part 2.4 Binding rules (`make review-rules PATHS="bunfig.toml tsconfig.base.json"` lists
always.md, rules-for-rules.md, principles/comments.md, tests/checks.md, workflow/{agents,commit-scope,commits,pull-requests}.md)

- `check-change-seen-failing` (tests/checks.md:26-39, strict, loads on `/bunfig.toml`, `/tsconfig.base.json`,
  `/Makefile`, `.github/workflows/**`): "each ban the change can affect is seen failing on one probe, an
  import or line that this ban alone refuses, reverted before the change lands: the bans it adds, changes
  or removes, and every ban another configuration holds over the same files." Not formatters, not
  report-only checks.
- `difference-ends-in-rule-or-code` (rules-for-rules.md:80-81, strict): "No end is a new hook, lint rule or
  check script that refuses the break, nor one that counts a unit's lines." It forbids closing a
  difference (a finding, a doubt, an outvoted form clause, a lesson) by adding a refusing check, and any
  end that counts a unit's lines. It does not, in its text, forbid a change whose own goal is a check;
  origin: owner decisions 2026-11-03 (`no-guards-for-unseen-harm`), 2026-12-15
  (`architecture-rules-not-biome`), 2026-12-16 (`shape-over-size`), per
  `docs/tickets/2026-12-16-1949_rules-cleanup/research/cover-memory.md:118-125`, which also carried "a
  mechanism may be offered as a separate option, with its cost" and "No lesson, check or hook is about
  size alone (a line's width, a count of lines)".
- `library-facts-from-the-pinned-version` (always.md, strict): each rule name, option and default from the
  tool's code at the pin (Bun 1.5.0, @effect/tsgo 0.77.1, TS 7.0.2); a guide that differs loses to the code.
- `comment-says-why` (comments.md:52-53, form): "Linter and compiler directives are code, not comments";
  `//` for a directive. Typed rule `read-key-order-is-stated` (typescript.md:88) prescribes
  `// eslint-disable-next-line sort-keys -- <what reads the order>`.
- `tier-sets-how-a-rule-is-read` (rules-for-rules.md, strict): a form clause binds changed code from its
  text and unchanged code only against two agreeing neighbours; a lint that refuses a form clause binds all
  code, so each existing place must change or be disabled.
- `line-earns-its-place` (form): "Where a check prints the fix, no line is written" — a rule line a new check
  covers becomes a candidate cut.
- `.claude/CLAUDE.md:46-50`: the checks that refuse code are `package.json` `exports`, the isolated linker,
  `tsc -b` references, `bun lint` by `[lint]` of `bunfig.toml`, the Effect language service's
  `diagnosticSeverity` in `tsconfig.base.json`, `migration-check`, `api-client-check`; "A constraint beyond
  them is a rule held by review". `make check` runs every gate cheapest first; CI lists them by hand.
- Lines that name a lint rule or diagnostic by name and must stay true: `.claude/CLAUDE.md:49`
  (`import/no-restricted-paths` zone); comments.md:47-48 and typescript.md:71
  (`@typescript-eslint/sort-type-constituents`, `bun lint --fix(-suggestions)`); typescript.md:88-95
  (`sort-keys` on, no fix, the disable form, the tables' override); schemas.md:52
  (`exactOptionalPropertyTypes`); `.claude/agents/reviewer.md:67` (`bun lint` owns import direction);
  bunfig.toml's comments on `require-await`, `unbound-method`, `no-base-to-string`; tsconfig.base.json's
  comment on the diagnostics.
- `agent-model-fits-the-task`, `one-change-per-commit` (every commit green under `make check`),
  `destroy-or-expose-only-on-the-owners-word`.

## Part 2.5 Standing decisions (bun-lint lab.md › Knowledge, roadmap.md:1146-1166)

- 2026-12-15: folders are held by rules and review, not lint (bun-lint lab.md:41); 2026-12-19 the web's zone
  departs from it for `apps/web` alone (lab.md:515-517).
- 2026-12-19 No-gos (lab.md:30-34): no port of the GritQL plugins; no `eslint` or perfectionist; no linter
  config outside `bunfig.toml`; type gate stays `make typecheck` (no `bun check`, no `--type-check`); no
  hook that rewrites; "no guard for a part's subpath or an Effect idiom". The removed `biome-effect.grit`
  refused: a combinator over a call (`flow-reads-in-run-order`), a service read by a combinator
  (`effect-generator-form`), `=== undefined` (`UndefinedOr`/`Option`), a lookup that dies on a miss, a sort
  by a comparator lambda (git show 593f8fadc0:.misc/lint/biome-effect.grit).
- 2026-12-19: `eqeqeq` with `null = "ignore"`; `unicorn/no-abusive-eslint-disable` on (lab.md:553-555).
- 2026-12-19: `make fmt` runs `bun lint --fix --fix-suggestions` (lab.md:533-535, 546-547).
- 2026-12-19: `// eslint-disable-next-line sort-keys -- <what reads the order>` (lab.md:596-600).
- 2026-12-19: `sort-keys` skips only `kernel/data/**/*.table.ts`; no fix, keys placed by hand.
- 2026-12-22 type-aware: `typeAware = true`; `require-await` off (async that awaits nothing are fetch stubs;
  Effect writes no async), `unbound-method` off (refuses destructure of an Effect service method),
  `no-misused-spread` off (refuses `new X({ ...x })` on Schema classes, 32 findings); `Redacted` in
  `no-base-to-string` `ignoredTypeNames`.
- 2026-12-22: 15 Effect diagnostics at error (0 findings); `missingConcurrencyOption` (46, 19 outside
  tests), `unnecessaryEffectGen` (6, tests), `lazyEffect` (6, outside tests) left off, "each a choice of form
  to make before it is turned on" (roadmap.md:1157-1160). Eleven more found noisy (e.g.
  `noStaticLayerOnService` 72, `deterministicKeys` 46).
- 2026-12-22, owner: "ok lets leave as it is. bun lint format typecheck" — no Oxlint (lab.md:634).
  Bun 1.5.0 cannot use effect-tsgo as its type engine and refuses the `effecttsgo` preset.
- `strictBooleanExpressions` binds all code, not only Effect code (L6.9).
- Roadmap Later: `make fmt` rewrites `== undefined` to `===`; `consistent-type-imports` fix can drop a
  side-effect import (claimed); `@effect-diagnostics-next-line` held by nothing.

## Part 2.6 Gates and times

- Hook `.husky/pre-commit`: `bun lint --staged`, `bun fmt --staged --check`, `make typecheck`.
  Not in the hook: doc-lint, link-check, tests.
- `make check` (Makefile:130): api-client-check lint typecheck link-check migration-check sh-lint doc-lint test.
- CI (`.github/workflows/ci.yml`): matrix job `gate` over the same list with test-unit, `fail-fast: false`; e2e
  a separate job.
- Times, scratch copy `copy/` (git archive HEAD ':!repos', `bun install --frozen-lockfile`), this machine:
  `make lint` cold 2.10 s, warm 1.33 / 1.30 / 1.41 s (`bun lint` 1.25-1.36 s of it, 361 files);
  `make typecheck` cold 4.40 s, warm 0.68 / 0.64 s, after a one-line edit 0.77 s (`/usr/bin/time -p`).
  Hook `--staged` not timed (copy has no git); L6 recorded 0.32-0.33 s for 3 staged files.
