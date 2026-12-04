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
| L3 | The code follows E1–E5, one commit per item · visible: `make check` | minimal | build | done |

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

### Output

The code follows E1–E5: lambdas in place of `flow` and tacit calls; `Transaction.layerTest`;
each service's `layer` provides its services, repositories and the transaction, the processes'
`layer.ts` keep what stays open; `AskChatUseCase` is a service; `chat` and `identity` each fail
one error with a `reason` union. The wire is unchanged (`apps/api/openapi.json`, the status and
body tests untouched); a failed Run still stores `<Reason>: …`, pinned by
`reply-chat.service.test.ts`. Seen from outside: the span `askChat` is now
`AskChatUseCase.ask`; `tsc` no longer refuses a reason a handler leaves out, review does
(`decisions.md › Use cases as services`). Visible: `make check` (337 unit, 86 e2e).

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

- `docs/knowledge/` lines in the old form — done in L3 (L3.2, L3.24, L3.25)
- `.misc/readme/infrastructure.svg` stale against `python3 .misc/readme/build.py`, already on `feat/alchemy-move` — dropped: `alchemy-move`'s
- False sentences in the bodies of L2.5, L2.6, L3.1 and L3.8's subject length — dropped: commits are not amended
- Drizzle rc.6's `bulkInsert`, `bulkUpdate`, `pipeline` only on `drizzle-orm/postgres/effect`, not our `drizzle-orm/effect-postgres` (`repos/drizzle/changelogs/drizzle-orm/1.0.0-rc.6.md:177,187`) — roadmap Later
- `ChatNotFoundError` stored in a Run without its id (`application/chat/services/reply-chat.service.ts:56`); `effect/failures.md` asks for the full text — roadmap Later
- `.misc/lint/biome.base.json:529,534` admit test support in all of `application/*/` and `application/use-cases/**`, not only their tests — roadmap Later
- `reply-chat.service.ts:31-36` promises an interrupt in the stored text; `Cause.pretty` drops one beside a fail — roadmap Later
- `effect/test-support.md` and `drizzle/row-codec.md`, `drizzle/model-rules.md`: `paths:` miss `packages/testing/**`, `packages/schema/**`, `scripts/**/*.model.ts` — dropped: owner, 2026-12-04, minor; on the next edit of that file
- `application/CLAUDE.md:25-31` restates `naming.md` and `design/handlers.md` on the API contract — dropped: owner, 2026-12-04, minor; on the next edit of that file
- `effect/style.md` still asks for `Predicate.and` over two named predicates; whether E1 covers it — dropped: owner, 2026-12-04, minor; on the next edit of that file
- `ChatError`'s `message` getter has no reader in code since L3.16; kept for logs — dropped: owner, 2026-12-04, minor; on the next edit of that file
