# Rules as traits

Flow: lab · Base: b507ff2264 (`feat/alchemy-move`) · Worktree: /Users/v/lab/app-template/.claude/worktrees/rules-traits

## Intent

The owner's words, 2026-12-04:

> maybe we could organise it in sub folders of rules for each "domain"?
> like review detilas https://traits.sh/ how it do and create rules.
> then change existing rules by https://traits.sh/ pattern.
> find rules of effect team and apply them too, if something conflics with ours show it.
> probably do it on as new branch out of alchemy, because there lateset vertions.
> besically we use effect,alchemy,dirzzle.

Agreed before, same day: each rule's flat requirements become `subject / requirement / purpose`
blocks inside the rule (variant A); a decision tree such as "Where a change goes" stays a tree.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | How traits.sh writes and creates rules; the Effect, Alchemy and Drizzle teams' agent rules and where they conflict with ours · visible: the step's Output | minimal | learn | done |
| L2 | `.claude/rules/` in a folder per domain, each rule in the traits pattern, E1–E5 and the four missing Effect rules written in, no code changed · visible: `make check`, `ls -R .claude/rules` | minimal | build | in progress |
| L3 | The code follows E1–E5, one commit per item · visible: `make check` | minimal | build | todo |

## L1 — What traits.sh and the library teams say

### Output

traits.sh gives a shape inside a rule, not a file layout we can copy: its schema rejects `paths:`,
and it brings no evidence of a quality gain. The Effect team conflicts with ours on six points
(E1–E6), the Alchemy team on four points of `alchemy-move`'s infrastructure, Drizzle on none that
binds; the answers and their sources are in the Notes.

### Notes

- [D:ai] → [D] (owner, "ok", 2026-12-04): accept E1 lambdas instead of tacit calls and `flow`, E2
  one error per module with a `reason` union for new errors, E3 a use case is a service, E4
  `layer` provides its dependencies and `layerNoDeps` leaves them open, E5 test layers as a
  `layerTest` static; reject E6 (`| undefined` is for Effect's own API); where the team
  contradicts itself, `repos/effect/LLMS.md` decides. Rules in L2, code in L3.
- [D:ai] → [D] (owner, "ok", 2026-12-04): the four Alchemy conflicts (public database, queue
  binding, pool per invocation, direct `alchemy` calls) go to `alchemy-move`'s Later, sent to
  its session; none is handled here.

- [R] How traits.sh shapes a trait and derives it from feedback (site and `crosshatch/traits`).
  - [A:ai] One flat file per trait, `.agents/traits/<name>.md`, median 15 lines; frontmatter
    `name`, `subject`, `requirement`, optional `applicability`, `purpose`, extra keys rejected
    (`traits/Trait.ts:21-42`, `traits/_util/Frontmatter.ts:72`); the body is examples only. The
    agent generalises; the server classifies the proposal against each stored trait (distinct,
    covered, clarification, conflict) and writes it on approval (`traits/TraitDerivation.ts:96-192`).
    Not loaded by glob: `check_traits` asks a model one question per trait per 200-line chunk.
    No evidence of a quality gain: the bench measures latency only (`tasks/bench/README.md:3-5`).
    Source: `crosshatch/traits` at `76bb7151fa`. Our `paths:` key would be rejected by their schema.
- [R] The Effect team's rules for agents, and each conflict with `.claude/rules/`.
  - [A:ai] Sources: `repos/effect/LLMS.md`, `ai-docs/`, `migration/`, `.agents/`, effect.website/docs/v4.
    Conflicts: tacit calls and `flow` (website code-style/guidelines vs `effect-style.md:52-58`);
    one wrapper error with a `reason` union (`ai-docs/src/51_http-server/fixtures/domain/UserErrors.ts:16-22`
    vs `effect.md:75`); services first (`LLMS.md:124-126` vs `layering.md:60`, a use case is a
    function); `layer` closes its dependencies (`ai-docs/src/40_sql/10_basics.ts:151-153` vs
    `effect-services.md:60-61`); test layers as `layerTest` statics (`migration/services.md:196-199`
    vs `naming.md:77`); `| undefined` on optional fields (`.agents/skills/effect-development/SKILL.md:20-21`,
    for Effect's own API, vs `effect.md:52`). Ours missing: always `return yield* new <Error>`,
    `R = never` on service methods, no `runSync`/`scoped` in tests, `it.effect.prop`.
    The team contradicts itself on tacit calls (`ai-docs/src/40_sql/10_basics.ts:118`), on
    `layerTest` (website still names `<Service>Test`) and on `.pipe` inside `Effect.fn`.
- [R] The Alchemy and Drizzle teams' rules for agents, and each conflict with `.claude/rules/`.
  - [A:ai] Both pins are the newest upstream (Alchemy 2.0.0-beta.88, Drizzle 1.0.0-rc.6).
    Conflicts with `docs/knowledge/aws.md` and `runtime/`, not with a rule: queue send by binding
    (`repos/alchemy/website/src/content/docs/infrastructure-as-effects/binding.mdx:105-106`);
    pool per invocation (`repos/alchemy/AGENTS.md:716`); database without a public address, IAM
    auth (`.../aws/data/rds.mdx:30`, our `runtime/resources/database.resource.ts:43` opens 5432 to
    `0.0.0.0/0`); no direct `alchemy` call in a worktree (`.../environments/worktrees.mdx:134`).
    With a rule or the Makefile: Drizzle's bundled skill (`repos/drizzle/drizzle-kit/skills/drizzle/SKILL.md:3`),
    never `bunx drizzle-kit` (`.../SKILL.md:31` vs `Makefile:63`), migrations never edited once
    applied (one `init` until the first deploy, `docs/knowledge/database.md:364`).
    Drizzle rc.6's `bulkInsert`/`bulkUpdate` exist only on `drizzle-orm/postgres` and its new
    `postgres/effect` driver, not on our `drizzle-orm/effect-postgres`.

## L2 — Rules in folders, in the traits pattern

### Shape

- Folders under `.claude/rules/`, each file moved with `git mv`, every link to it updated in the
  same commit: `effect/` (`effect.md`→`core.md`, `effect-services.md`→`services.md`,
  `effect-style.md`→`style.md`, `effect-tests.md`→`tests.md`), `drizzle/` (`repositories.md`,
  `models.md`), `alchemy/` (`alchemy.md`), `design/` (`composition.md`, `layering.md`,
  `modules.md`, `name-and-body.md`, `naming.md`), `workflow/` (`commits.md`, `pull-requests.md`,
  `claude-md.md`, `tooling.md`).
- Each flat requirement becomes a block: `### <kebab-name>` then `Subject`, `Requirement`,
  optional `Applicability`, `Purpose`, and its example; everything binding lives in Requirement or
  Applicability. A decision tree (an ordered list of questions) stays a tree. `paths:` stays.
- A rule over the 80-line limit splits into files of its folder; no requirement is dropped.
- E1–E5 and the four missing Effect rules (`return yield* new <Error>`, `R = never` on a
  service's methods, no `runSync` or `Effect.scoped` in tests, `it.effect.prop`) written in, each
  with its source path; `drizzle/repositories.md` points to
  `repos/drizzle/drizzle-kit/skills/drizzle/SKILL.md`. `claude-md.md` states the block shape.

### Notes

- [D:ai] → [D] (owner, "B", 2026-12-04): keep the traits blocks and the split files; rewrite
  `docs/knowledge/decisions.md › Instructions within size limits` so a rule over its limit splits
  into files of its folder, stating the cost: a `.ts` session loads 972 rule lines, 467 before
  (Intent review, `wc -l`); `workflow/claude-md.md` drops "Over a limit, cut; never append".
- [D:ai] → [D] (owner, "OK", 2026-12-04): keep the implementer's five additions (a pipe step by
  name is no tacit call; `<Verb><Object>UseCase`; clients stay open under E4;
  `layerTest<Variant>` and `<Model>Test`; a method handed an effect passes its `R`); E4 narrows to
  services and repositories, a port's implementation and platform services stay open. The owner
  on the use case: "use case с одним методом, it could have methods, if it complex to split
  logic" — one method by default, more when its logic is complex enough to split.
- [N:ai] Review fixes for one pass: `design/handlers.md:15` (E4 leftover), `application/CLAUDE.md:20`
  (E5 leftover), E2 alignment (`effect/failures.md:26,41`, `effect/test-writing.md:30`,
  `design/handlers.md:14` vs `:29`, `effect/error-classes.md:13` vs `:26`, `:32`), restore the
  Rejected line of `decisions.md:124`, `decisions.md:392` link to `effect/callbacks.md`, revert the
  `glossary.md:225` reflow, `// why` on `drizzle/where.md:45`, Purpose lines that restate a
  prohibition (`design/minimal.md:32`, `design/modules.md:39`, `drizzle/where.md:26`,
  `effect/services.md:16`, `design/naming-messages.md:24`, `design/module-reactions.md:20`), the
  `layerTest` fact restated in `design/naming.md:52`, `effect/tests.md:43,57`.

## Knowledge

- A rule's flat requirement is a traits block (`Subject`, `Requirement`, `Applicability`,
  `Purpose`) inside the rule file, which keeps its `paths:`; traits.sh's one-file-per-trait
  layout is not taken, because its schema rejects `paths:` and Claude Code loads rules by it.

## Later

- Drizzle rc.6's `bulkInsert`, `bulkUpdate`, `pipeline` exist only on `drizzle-orm/postgres/effect`, not on our `drizzle-orm/effect-postgres` (`repos/drizzle/changelogs/drizzle-orm/1.0.0-rc.6.md:177,187`) — open
