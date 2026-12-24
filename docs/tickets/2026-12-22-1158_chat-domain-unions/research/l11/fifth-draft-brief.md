# The brief of L11's fifth draft, as it stands after the owner's parts 383 to 393

Kept so that a session after a restart can start the fifth draft's `shaper` again, or finish its
work, without the session that wrote it. It is a record of what the `shaper` was told on
2026-12-24 (the first brief at `L4.144` and six messages after it, folded into one text); the
owner's words it rests on are in `request.md` and their decisions in `lab.md`, Knowledge, which
hold where this text and they differ.

## The task

The fifth draft of L11's Shape ("the acts of the domain", the chat module `application/core/chat/`
as the reference), which folds into the fourth draft everything the owner decided since it, as a
Shape a build can start from. Agent: `shaper`, `opus high`. It never writes in the tree: it works
in a copy made by `git archive HEAD | tar -x` with its own `bun install --frozen-lockfile`, and
hands back files.

## Read first

1. `.claude/skills/lab/SKILL.md` › Every move, step 5, and `step.md` › `step`.
2. `lab.md`: `## L11` whole, then Knowledge from part 307 to its end; with care parts 314, 319, 324,
   325, 330, 331, 341, 344, 353 to 361, 370, 371 and 373 to 393.
3. `request.md`, parts 373 to 393.
4. The fourth draft: `domain-acts-shape-v4.md` with its three diffs and seven patches, and the two
   reviews beside it, whose decided findings stand.
5. The writes: `../repositories/two-write-forms.md`, `forms-d-drafts-and-sets.diff`,
   `forms-mixed-insert-over-d.diff`, `forms-m-whole-models-source.diff`, `writes-take-models.md`
   with `models-u4-one-record.diff`, `lost-update-patterns.md`, `repository-contracts.md`.
6. The generics: `../generics/overloads-and-generics.md`, `rule-revision.md`,
   `answer-type-rule-v3.diff`.
7. The names: `../names/domain-unit-names-from-usage.md`.
8. The rules `make review-rules PATHS="<the files its rows name>"` lists, each `CLAUDE.md` above
   them, and the code.

## What is decided

- **A repository's writes take the model** its caller prepared and only write it (part 383).
  `insert(model)`: the whole model of any variant, a failed Run too (part 375), one or a list
  (part 354), no relation (part 376). `update(model, where?)`: the row found by what the model
  holds (its id; a chat's user too) (part 385); no repository requires a where, and a where is
  passed only where the caller narrows the write (part 387). An update of many is drawn in the
  main diff (part 387). The four draft classes go.
- **The whole chat on an update** bends `update-writes-only-what-it-changes` (strict) on the
  owner's explicit instruction: `Decisions:` names that line and its cost (a column a rival
  changed put back with no error), and no finding is raised against it.
- **A factory is pure** and checks no rule (part 390). Its functions follow one pattern across
  the models, picked from their callers: `create…` for a new record, one word of its kind for a
  change (parts 383, 388). No function says `draft…`; no bare `queue` or `retry`.
- **The unit that combines policies and factories stays**, named for what it does, never
  `Aggregate` or `Service`, never the act of its use case (parts 388 to 390); this is asked of
  the domain's units alone, and infrastructure keeps its system names (part 391).
- **The names taken** (part 392): `MessageAdmission.createUserMessage(chat, text)`,
  `RunRetry.createQueuedRun(chat)`, `RunPickup.startOrAbandonRun(newest)` answering
  `RunPickupOutcome`, `ChatContextCutter.cutIfDue(…)`, no unit for the end of a reply;
  `LlmUsagePricing.createLlmUsage` is usage's, for L4. The glossary gains "admission" and
  "pickup". The second reader's conditions hold: the ask use case's local `createMessage` renamed
  so that it reads as a store; a home for `ChatAsk.isNew`; the factory's functions that make a
  queued Run named apart from the unit's method; the doc comment of `startOrAbandonRun` saying
  that a completed or failed Run is refused.
- **Composable generic types** (part 383, with parts 344 and 355): the shared types the
  factories, the units and the repositories rest on are named, and no call the draft draws writes
  a type argument or an annotation.
- **Reads** are `select` and `getOne` (part 354). **The Run's lists**: `finishedRuns` with an
  exported `FinishedRun`; the glossary's "settled" becomes "finished" (parts 359, 361).

## What is drawn as a pick with its other side a patch

- **The guard of a write** (part 388, an objection, not decided): pick, the model prepared from a
  read made in the transaction that writes it, and the guard in the where wherever a rival writer
  exists (`concurrent-rule-is-a-guard-in-the-write`, strict, as it stands). Other sides, each
  probed with the same rival writes on a Postgres of the agent's own and reported with counts:
  the read alone with no where; a locking read (`SELECT … FOR UPDATE`) with the rule in the domain
  and no where, which replaces that rule's "Never a lock" on the owner's word; and
  `update({ from, to })`. `Decisions:` holds the three in one small table.
- **A new record's id and times**: pick, the use case makes them and hands them to the pure
  factory; other side, the factory as an Effect, with the rule line it bends.
- **A delete or a read that takes a model** (part 386, "maybe"): `delete(model)` beside
  `delete(where)`, and a sentence on a read by a model.

## What it hands back

Under the ticket's `research/l11/`: `domain-acts-shape-v5.md` (the Shape, ready for `### Shape`
under `## L11`: `Already there:`, `Decisions:` as one short list, a row per unit with its
neighbour, signatures, `Examples:`, tagged `Assumed:` lines, at most three `[Q:ai]`, the visible
check, the commits the build lands as, and "The flows" with "Update one, update many" and "How
the factories work" first), `domain-acts-shape-v5.diff` (code and tests),
`domain-acts-rules-v5.diff`, `domain-acts-docs-v5.diff`, the `alt-…-v5.diff` patches, and the
output of each check and probe. Each diff passes `git apply --check` over an export of the commit
it names; the main diff is green under the type check, the lint, the format check, the unit
cases and the chat repositories' integration cases on a Postgres of the agent's own.

## Limits

Those of `destroy-or-expose-only-on-the-owners-word`, and: nothing written in the tree; no
`make reset`, `make app-start`, `make test-e2e`, `make test`, `make check`, `make llm-prices`,
`alchemy` or a deploy; no test that talks to AWS or the emulator; only a container the agent
starts itself, removed by its exact name before it reports; no `docker … prune`; no `kill` of a
process it did not start; before every `rm -rf` the target's absolute path printed and looked at,
removal by that path only; nothing under `/tmp` but its scratch folder; no request to an outside
site that carries anything of the project.
