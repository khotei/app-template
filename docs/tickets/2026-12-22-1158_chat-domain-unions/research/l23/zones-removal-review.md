# L23.9 review

One `reviewer` (`opus medium`, 165,871 tokens), Intent and Rules in one pass over `L23.9`, with
plants in a copy of the commit outside any dotted folder; `bun lint --all` and `make typecheck`
alone.

No strict break and no behaviour bug. The commit removes exactly the two zones and the two
statements of `apps/CLAUDE.md`, and no zone, `CLAUDE.md`, rule, agent, skill, `README.md` or doc
under `docs/knowledge/` still states or leans on either limit.

## Findings

- F1, `docs/knowledge/architecture.md`, the rows of `apps/api` and `apps/workers`: every cell is
  true, but with the api folders' row gone neither says that a file behind a module's entry is
  refused, where the row of `apps/queues` does. Shown: `make typecheck` on a planted
  `apps/api/chat/` file importing
  `@app-template/application/usage/services/user-llm-usage-calculator`: TS2307. Taken, `L23.10`.
- F2, the message of `L23.9`: it quotes part 500 with a dash the owner did not write. Corrected in
  `L23.10`'s message and in the PR's description.

## Questions for the owner

- Q1, `apps/queues`: the sentence of `apps/CLAUDE.md` that keeps it to the kernel's `/config`
  stays, and his "any top could import low" reads the other way; the removed zone was its one
  guard on `kernel/data`, so a planted `DatabaseClient` in `apps/queues/chat/` now passes lint
  and typecheck. A reason to keep it: `runtime/CLAUDE.md` says the stack's static graph loads the
  queues with their handlers. The reviewer would keep it.
- Q2, `apps/rest-api`: the zone that keeps the contract to a module's `/domain` stays; read
  literally, part 501's "any applications" would let it import a module's entry, which loads the
  module's services and the data layer. The reviewer would keep it.

## Plants

Refused before the commit and passing after, by lint (typecheck passes both times):
`DatabaseClient` of `kernel/data` in `apps/api/chat/`, `apps/api/health/`, `apps/api/`,
`apps/workers/`, `apps/queues/chat/`, `apps/queues/`, also by `import()`; in `apps/api/chat/`
usage's entry, usage's and user's `/domain`, the chat's `/queues`, a neighbour's handler and the
api's layer (from the real `chat.handler.ts` the layer is refused by `import/no-cycle`).

Refused both times: a file behind a module's entry (TS2307 by the package's name or `#chat/…`,
`no-restricted-imports` by a relative path); `@app-template/workers`, `@app-template/runtime` and
`drizzle-orm` in `apps/api/chat/` (TS2307); `packages/testing` in a source file of an app (zone);
the chat's entry in `apps/rest-api` (zone); `DatabaseClient` in the chat's `domain/`,
`drizzle-orm` and `kernel/config` in its `services/` (zones); the chat's entry from usage, usage's
entry and a chat file from identity, identity's entry from user (zones); a part of the kernel
above its own (zone).

Not judged: the message's unit run, `make doc-lint`, `make link-check`, `bun fmt --check` and its
runs in the worktree under `.claude/`.
