### Shape of the fix: "newest first" keeps one form

A fix of L11 on the owner's word (`request.md`, part 437, "OK" to one form of "newest first"). It ends four findings of
the build's review: R3 and D1 (two definitions in one class), H4 (the list's tie-break by id is held by no case), R4 (an
order that is a function has no verb in its name). Drawn as [newest-first.diff](newest-first.diff): 8 files, +14 −15, of it
4 source files, +5 −7. Paths are the tree's at `f328819912`.

`Already there:`

- `EntityOrder.buildNewestFirst` (`kernel/data/data-entity-order.ts:8`), the callback, built by `L11.9`.
- Drizzle takes a callback wherever it takes the object. The option's type is their union
  (`repos/drizzle/drizzle-orm/src/relations.ts:641`), and one function renders both, for a top-level read and for a nested
  relation (`relationsOrderToSQL`, `:2500`, its branch for a function at `:2512`).
- `SelectOptionsOf` (`kernel/data/relations.ts:31`), the options every repository's `select` takes, is picked from that
  union, so no repository's type changes.
- The case that holds the tie-break by id: "orders chats created in one instant by id, the greater first"
  (`application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:191`).

`Decisions:` no question is open.

**1. The one form is the callback `buildNewestFirst`; the object `newestFirst` goes.**

- The message's read sorts by the active status first, an expression no object can hold, so that read needs the terms as a
  list. The callback gives the list and serves the other reads as it is.
- *Not taken:* the object kept and the list derived from it. That needs a function of ours that walks the object's keys and
  picks `asc` or `desc`: one more unit for two terms.

**2. The tie-break by id needs no new case (H4).** With one definition, the case named above holds it for both reads. Seen: with
`desc(row.id)` left out, and with the lesser id first, that case alone is red. That the message's read still spreads the
shared order is held by two cases of `MessageRepository`, both red without the spread
([runs/wrong-bodies.txt](runs/wrong-bodies.txt)).

**3. The message's order is named `buildActiveThenNewestFirst` (R4).** `verb-marks-the-kind-of-work` asks a function for its
kind's verb, and `build` is the verb of the function it spreads.

- *Not taken:* the lambda inline in `withRuns`. That constant is not typed by Drizzle's options, so the lambda's parameter has no
  type (`error TS7006: Parameter 'run' implicitly has an 'any' type`). The named constant takes it from `SelectOptionsOf<'runs'>`.

**Assumed**

- `[N:ai] Assumed:` (`open`) **`inCreationOrder` stays an object.** It has one definition, nothing spreads it, and no finding
  names it (`minimal-inside-each-unit`; `read-key-order-is-stated` leaves out an object whose keys are in the lint's order, as
  these are). Cost: the class keeps one function and one object, as it has today, though a caller writes both alike
  (`{ orderBy: EntityOrder.<order> }`). Touches row 1. Other option, drawn and green:
  [alt-both-orders.diff](alt-both-orders.diff), both as callbacks, `buildInCreationOrder` the second, for `one-concept-one-form`
  (form): 13 files, +42 −33 over the base, nearly all of it renames at the readers.

**Units**

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `kernel/data/data-entity-order.ts` `EntityOrder` | `newestFirst` goes; `buildNewestFirst` keeps its body, its doc no longer names the other | itself, `:8` |
| 2 | `application/core/chat/infra/data/message.repository.ts:69` `buildActiveThenNewestFirst` | renamed, with its one use at `:77` | `EntityOrder.buildNewestFirst` |
| 3 | the readers of `newestFirst`: `application/core/chat/infra/data/chat.repository.ts:31`, `application/core/chat/controllers/user-chat-controller.ts:105` | name `buildNewestFirst` | — |
| 4 | the same in cases: `chat.repository.e2e.ts:185,198`, `user-chat-controller.test.ts:101`, `application/supporting/usage/__e2e__/infra/data/llm-usage.repository.e2e.ts:250` | name `buildNewestFirst` | — |
| 5 | `docs/knowledge/database.md:149,156-158` | the same name; "by a callback" goes, as both orders of a Run now are | — |

Searched: `git grep -n "EntityOrder\|newestFirst"` outside `repos/` and `docs/tickets/`. `architecture.md:333` and
`application/CLAUDE.md:97` name the class alone and stay true. `chat-context-reader.ts:46`, `llm-usage-period-calculator.ts:31` and
`user-chat-controller.ts:139` read `inCreationOrder` and do not change.

```ts
// kernel/data/data-entity-order.ts
/** The orders a read sorts rows by, on the `createdAt` and `id` every table holds. */
export class EntityOrder {
  /** A callback, so a read that sorts by another term before it spreads its terms. */
  static readonly buildNewestFirst = (row: {
    readonly createdAt: AnyColumn
    readonly id: AnyColumn
  }) => [desc(row.createdAt), desc(row.id)]

  static readonly inCreationOrder = { createdAt: 'asc', id: 'asc' } as const
}
```

**Cases.** None added or removed. Four lines of three files name the member that stays; the controller's unit case still tells the
two orders apart, as it compares the order it is handed by reference.

**Commit,** one:
`:recycle: refactor(chat-domain-unions): L11.16 (OWNER) Keep one form of newest first`

Its body names: the two definitions it makes one (R3, D1, H4) and the owner's word (part 437); `Decision:` the callback, as a read that
puts a term before it needs a list; `Decision:` `inCreationOrder` stays an object, nothing spreading it; that the SQL is the same, by the
run below. Reading order: `data-entity-order.ts`, `message.repository.ts`, the callers, the cases.

**No behaviour changes.** The chat's and the usage's integration cases were run at the base and with the change on a Postgres that logs
each statement. Every statement with an `order by` that the server got is the same, text and count: 14 distinct ones, the chat list
(top level), the chat's nested Run, the message's nested Run and usage's limited read among them
([runs/order-sql-base.txt](runs/order-sql-base.txt), [runs/order-sql-v1.txt](runs/order-sql-v1.txt)). The build shows it by the existing
cases; no case that compares SQL text is added.

`behaviour-only-as-asked`: nothing is added.

**Visible check:** `git grep -n "newestFirst" -- application kernel docs/knowledge` prints nothing, and
`git grep -n "EntityOrder.buildNewestFirst" -- application` prints seven lines.

**Run,** in a copy at `f328819912` ([runs/checks.txt](runs/checks.txt)): type check, lint, format, `make doc-lint` exit 0; 610 unit cases of
every workspace; 72 integration cases, the chat's and the usage's.

**`Unverified:`** `make check`, `make test-e2e` and `apps/e2e` were not run; the integration cases ran on a Postgres 18 container migrated by
the tree's migrations. The alternative was run on types, lint, `make doc-lint`, the unit cases of `application` and the same 72, with the
same SQL.
