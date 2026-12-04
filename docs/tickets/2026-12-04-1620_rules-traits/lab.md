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
| L2 | `.claude/rules/` in a folder per domain, each rule in the traits pattern, E1–E5 and the four missing Effect rules written in, no code changed · visible: `make check`, `ls -R .claude/rules` | minimal | build | done |
| L3 | The code follows E1–E5, one commit per item · visible: `make check` | minimal | build | in progress |

## L1 — What traits.sh and the library teams say

### Output

traits.sh gives a shape inside a rule, not a file layout we can copy: its schema rejects `paths:`,
and it brings no evidence of a quality gain. The Effect team conflicts with ours on six points
(E1–E6), the Alchemy team on four points of `alchemy-move`'s infrastructure, Drizzle on none that
binds; the answers and their sources are in the Notes.

## L2 — Rules in folders, in the traits pattern

### Output

The rules live in `.claude/rules/{effect,drizzle,alchemy,design,workflow}/`, 44 files, each at
most 80 lines; every flat requirement is a block `Subject / Requirement / Applicability /
Purpose`, decision trees stay trees, `paths:` kept. E1–E5 and the four missing Effect rules are
written in; `decisions.md › Instructions within size limits` lets a rule over its limit split,
at the cost of 984 rule lines loaded for a `.ts` file, 467 before
(`grep -rlF '"**/*.ts"' .claude/rules | xargs wc -l`). Visible: `make check`, `ls -R .claude/rules`.

## L3 — The code follows E1–E5

### Shape

One commit per item, each green: E1 lambdas in place of `flow` and tacit calls; E2 one error per
module with a `reason` union, the existing errors moved to it; E3 each use case a service,
`<Verb><Object>UseCase`, one method unless its logic splits; E4 each service's `layer` provides
its services, repositories and the transaction, `layerNoDeps` leaves them open, clients, ports'
implementations and platform services stay open; E5 each service's double a `layerTest` static.
`docs/knowledge/` lines that describe the old form change in the commit that changes the code.

## Knowledge

- A rule's flat requirement is a traits block (`Subject`, `Requirement`, `Applicability`,
  `Purpose`) inside the rule file, which keeps its `paths:`; traits.sh's one-file-per-trait
  layout is not taken, because its schema rejects `paths:` and Claude Code loads rules by it.
- Rules sit in a folder per domain under `.claude/rules/`; Claude Code loads subfolders
  recursively by `paths:`. A rule over 80 lines splits into files of its folder.
- The Effect team's guidance wins over a local rule; where it contradicts itself,
  `repos/effect/LLMS.md` decides. E6 (`| undefined` on optional fields) is rejected: it is for
  Effect's own API. A use case is a service with one method unless its logic splits.
- The Alchemy team's four conflicts belong to `alchemy-move`, sent to its session 2026-12-04.

## Later

- `docs/knowledge/database.md:222`, `decisions.md:351`, `decisions.md:696`: tacit calls describing today's code — L3
- `docs/knowledge/architecture.md:214,236`, `decisions.md:1435,2004`, `glossary.md:421`, `tooling.md:73`: the old test-fake form and `askChat` — L3
- `.misc/readme/infrastructure.svg` is stale against `python3 .misc/readme/build.py` (11 lines), already on `feat/alchemy-move` — open
- Commit bodies of L2.5 ("every rule but one passed 80 lines") and L2.6 ("the plugin's tests") hold a false sentence; not amended — dropped: history

- Drizzle rc.6's `bulkInsert`, `bulkUpdate`, `pipeline` exist only on `drizzle-orm/postgres/effect`, not on our `drizzle-orm/effect-postgres` (`repos/drizzle/changelogs/drizzle-orm/1.0.0-rc.6.md:177,187`) — open
