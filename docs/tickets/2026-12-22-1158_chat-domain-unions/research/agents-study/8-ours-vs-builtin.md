# The project's own pieces against the built-in

An agent's report, as returned (workflow `own-agents-vs-builtin-study`, six agents `opus`,
989,983 tokens in all, read-only).

- **Answer:** Most of the machinery is project decisions no built-in can guess. By my line-by-line sort of the lab skill, about 75% is project decision, 14% fixes who or how many to spawn, and 12% is generic method. Keep the core. The replaceable parts are Hunt (by the built-in `code-review`), some fan-out rules and generic advice.
- **What the docs say:** They support both halves of the claim the owner heard. All pages are at code.claude.com/docs/en, read 2026-12-23, and show no date.
  - Claude "decides whether to delegate work to subagents" (best-practices, "Change a default").
  - A skill is the place for "how *your* team does a release", but "only write down what Claude can't find on its own" (same page).

## Evidence

### 1. The pieces

| Piece | Lines | What it does |
|---|---|---|
| `skills/lab/SKILL.md` | 450 | Main session's procedure: rails, micro or macro, moves, reviews, rounds, branches |
| `agents/implementer.md` | 89 | Builds a settled Shape test first, in green commits. A hook refuses its report while `make check` is red |
| `agents/shaper.md` | 42 | Drafts the Shape (units, neighbours, signatures, examples) and cannot edit |
| `agents/reviewer.md` | 92 | One pass: Intent, Hunt, Rules or Design; cannot edit |
| `agents/researcher.md` | 28 | Answers one fact question with evidence |
| `skills/rules-check/SKILL.md` | 107 | Checks instruction files against the rules for rules |
| `skills/review-brief/SKILL.md` | 52 (+81 example) | Prepares the owner to read a range; judges nothing |
| `rules/workflow/agents.md` | 58 | Model and effort table; limits on destroying and exposing |
| `rules/workflow/toolkit.md` | 39 | Procedures are skills; tool limits sit on the agent; replays on the owner's word |
| `CLAUDE.md` › Instructions and work | about 35 | Sends changes of substance to the lab; commit and trunk rules |
| `docs/knowledge/lab.md` | 210 | Explains the reasons to people; holds replays and ablations |

### 2. Map to the built-ins

| Piece | Nearest built-in | Project adds | Duplicates | Built-in has, project lacks |
|---|---|---|---|---|
| lab | Claude's own delegation, plan mode, Workflow, `/ship` | Owner's decisions as lines, rounds, stacked PRs, `Later`, Shape before code | When to spawn, parallel fan-out, briefing | Workflow: resumable runs, results kept out of context. `/ship`: watches the PR and pushes fixes for failing checks |
| implementer | general-purpose + a `Stop` hook | Green gate, commit form, `BLOCKED:`, git and secret limits | Little; `tdd` comes from the plugin | Nothing found |
| shaper | Plan | Neighbour per row, `Assumed:` lines, rules listed by path | "Read before you draft" | Plan mode's approval prompt |
| reviewer: Hunt | `/code-review` | Names what each error-absorbing construct hides; checks guards | Generic bug hunt | Effort levels, `--fix`, `ultra` in the cloud |
| reviewer: Intent, Rules | "Review against your spec" prompt (best-practices); `/code-review` with `CLAUDE.md` | Lost-guard check, a verdict per rule, tiers, tags on `Assumed:` lines | The spec comparison | `REVIEW.md` for review-only rules |
| reviewer: Design | `/simplify` | Neighbour check, vendored sources, ratings | Reuse and simplification | Four parallel agents that apply the fixes |
| researcher | Explore; `/deep-research` for the web | Pinned-version facts, fixed report | Generic primary-source method | `/deep-research` cross-checks and votes on claims |
| rules-check | None found | Everything | Nothing | – |
| review-brief | None found | Everything | Nothing | – |
| agents.md | Model and effort inheritance; `maxEffortLevel` | Owner's say, notch per task | – | Enforcement by the harness |

Three facts limit a straight swap:

- **Explore and Plan** "start without your CLAUDE.md files" (sub-agents). Path-scoped rules still load when they work with matching files. The project's unscoped rules would be missing.
- **`/code-review` hides nits by default** below `max` on Opus 5.5 and later. The docs define a nit to include "code that breaks a `CLAUDE.md` rule" (code-review-local). `--include-nits` or a `REVIEW.md` changes that.
- **The lab already uses the built-in.** Its Outside pass invokes `code-review` (`SKILL.md:360-365`).

### 3. Generic procedure or project decision

I sorted the 406 non-blank body lines by hand, so treat the shares as ±5 points.

| Kind | Lines | Share | Examples |
|---|---|---|---|
| Generic method | 47 | 12% | `:67` "Answer a question from the code"; `:14` "each brief carries what earlier agents settled"; `:328` "A `reviewer` agent per pass below, in parallel" |
| Fixed orchestration | 55 | 14% | `:341` "past ~1,000 changed lines, a reviewer for each ~1,000"; `:343` "up to three reviewers"; `:39` "before a build step's 13th round" |
| Project decision | 304 | 75% | `:397` "`L<step>.<round>`"; `:61` "A commit the owner has seen is never amended"; `:85` "Never deferred: a security hole, a loss of stored data" |

Some project lines record harness behaviour learned here, such as which tree's rules a session loads (`:114-120`). A model would not guess those either.

### 4. Where a choice is fixed

**Could be decided case by case:**
- The pass list per kind of range, and the split thresholds (`:332-349`).
- The number of agents at `init` (`:188-207`).
- The notch within `opus low` to `high`. The rule itself calls this "form" (`agents.md`, Tier).

**The fixing protects something:**
- **Cost.** L3's code-pass review used ten agents and 1,500,072 tokens for 17 findings, "no bug, no strict break" (commit `2bc201343c`). The build it reviewed cost 237,328 tokens (`d8b03c130b`).
- **The skill did not cause all of that cost.** Each pass there was checked by a second reviewer. The skill asks for a second agent only in research (`:233-235`), so the session added it. Freer choice does not mean cheaper.
- **The owner's say** on `fable` and `opus xhigh`. `maxEffortLevel` could enforce a ceiling, but it would also block runs he approves.
- **Irreversible actions.** These are prompt text in `agents.md`. The docs say a prompt alone "can't guarantee" something never happens, and point to hooks and deny rules. Settings already hold 11 deny and 22 ask entries; I did not compare them with the rule.

## Options

**Replace or trim, with little loss:**

| Candidate | Reason | Trade-off |
|---|---|---|
| Hunt → `code-review` | Two bug hunts run on one range. `docs/knowledge/lab.md:199` already lists this ablation | Hunt named a known bug in 3 of 3 replays (`docs/knowledge/lab.md:76`). Run R2 first |
| The 47 generic lines | The docs describe this as default behaviour | Small saving; the skill loads only when used |
| Fixed splits and counts → a goal plus a token or agent budget | The model can size the work to the range | Less predictable cost |
| researcher → Explore, for plain code lookups | Same read-only search | Loses unscoped rules and the evidence format |
| `init`'s web research → `/deep-research` | It cross-checks sources | More tokens; not for private facts |

**Must stay:**

| Piece | Reason |
|---|---|
| implementer and its hook | Deterministic gate; the docs recommend this pattern |
| Shape, `Assumed:` and `Decisions:` lines | They carry the owner's decisions. In 29 of 68 past overrides a written line already held his answer (`docs/knowledge/lab.md:69`) |
| Intent and Rules passes | `code-review` does not know the Shape or the tiers. The docs endorse a fresh reviewer against a spec |
| Rounds, branches, `Later` | Pure project convention |
| Limits and the `fable`/`xhigh` gate | Irreversible harm and subscription cost |
| rules-check, review-brief | No built-in counterpart found |

**Evidence on the built-in's yield is thin.** At one lab's close, `code-review high` gave one finding: a database check that admits tabs-only text (`ac93cab141`). The close's other passes "found no behaviour bug" (`b90981661c`). The project planned to count this pass's yield and drop it if it found nothing new (`docs/tickets/2026-12-16-1745_lab-team-harness/lab.md:692-694`).

## Unverified

- Whether Hunt or `code-review` finds more on this code; I ran no replay.
- Whether `code-review` applies the path-scoped files under `.claude/rules`. The docs name only `CLAUDE.md` and `REVIEW.md`.
- Whether L3's "Outside" section came from the `code-review` skill. Its text reads like a custom brief (`docs/tickets/2026-12-22-1158_chat-domain-unions/research/l3/review-code-pass.md:388`).
- The internals of `/ship`, `/simplify` and `/deep-research`; I read only their documentation.
- Anthropic's blog posts; I read only the product docs.
