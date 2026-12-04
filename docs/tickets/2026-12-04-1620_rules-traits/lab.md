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
| L1 | How traits.sh writes and creates rules; the Effect, Alchemy and Drizzle teams' agent rules and where they conflict with ours · visible: the step's Output | minimal | learn | in progress |
| L2 | `.claude/rules/` in a folder per domain, each rule in the traits pattern, the teams' rules applied · visible: `make check` | minimal | build | todo |

## L1 — What traits.sh and the library teams say

### Notes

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

## Knowledge

## Later
