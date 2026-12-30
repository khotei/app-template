---
paths:
  - "application/ui/**/*.ts"
  - "apps/web/**/*.ts"
---

# Effect UI: a Command's reach, its repeat, its result, and trying again

### command-names-the-queries-it-stales
- **Subject:** a `Command` whose work changes what a query answers.
- **Requirement:** it declares that change: `invalidates` with each query, one cached answer of it or
  `Query.Tag` it makes stale, a patch in `optimistic`, which implies it, or `writes` where its
  success holds the query's new value, with `invalidates` beside it.
- **Applicability:** effect/ui in Effect 4. A query that follows the source by a stream needs none.
  One that polls does: a poll that has ended is asked again only when something refetches it.
- **Purpose:** a query on the screen does not refetch by its age alone, so without this the user
  acts and sees the old data until something else refetches it.
- **Tier:** strict.

### command-issued-by-who-outlives-it
- **Subject:** the component whose `update` runs a `Command`.
- **Requirement:** it stays mounted until the work ends: a row's optimistic delete is issued by the
  list, a save that must survive leaving the page by the layout around it, to which the child emits
  an event; or the parent binds the child by `children`, so it lives while the view leaves it out.
- **Applicability:** effect/ui in Effect 4. Work that is worthless once its component is gone (a file
  read for a preview) belongs to that component.
- **Purpose:** unmounting an instance interrupts its running Commands, drops its queued ones and
  delivers no result, so a row that removes itself cancels its own delete, with no error.
- **Tier:** strict.

### repeated-command-states-its-mode
- **Subject:** a `Command` a user can issue again while an earlier run of it is going.
- **Requirement:** what the second run does is decided, by the first that fits:
  - only one may run: the Model says it is under way and `update` runs nothing while it holds;
  - a read of which only the last answer counts (a file picked again): `mode: 'switch'`;
  - a write, each run in order: `mode: 'queue'`, with `group` naming the args that part one record's
    runs from another's; never `'switch'`, whose cut run may have reached the server.
- **Applicability:** effect/ui in Effect 4. Runs that do not touch each other (two uploads), and
  runs that each write the same value (one text copied twice), keep the default, `'concurrent'`. A
  disabled button is what the user sees, not the guard. That the server refuses a repeat is outside
  this rule. A result that can arrive after the user moved to another record carries that record's
  id, and `update` drops one that is no longer shown.
- **Purpose:** runs are concurrent by default and no mode ignores a new one, so a double press sends
  an order twice and two quick renames may land in the wrong order.
- **Tier:** strict.

### command-answers-in-its-readers-terms
- **Subject:** the `success` and `error` of a `Command.Service`.
- **Requirement:** declared in a file apart from its component, it answers its own result and its
  typed error, and each component that runs it maps both by `Command.match`. Declared in the file of
  the one component that runs it, it answers that component's messages, each typed failure turned
  into one by `Effect.match`.
- **Applicability:** effect/ui in Effect 4. Which of the two places a Command takes is the project's
  layout, which its instructions name. `Command.make` is for work that reaches no service (a timer,
  a focus): what it reaches otherwise no test can replace.
- **Purpose:** a Command that answers one component's messages from a file of its own imports that
  component back, a cycle, and no second component can run it.
- **Tier:** strict: a Command in a file of its own answers no component's messages; form: the rest.

### try-again-fits-what-failed
- **Subject:** the act a view offers after a failure.
- **Requirement:** it restarts what failed:

  | What failed | "Try again" |
  |---|---|
  | a query | a Command that reports nothing and `invalidates` it |
  | a write | the same Command, its args still in the Model |
  | a page of a `Query.InfiniteService` | `$.loadMore` again |
  | a component's `Layer`, or the child itself | its parent draws the child under a new `key` |

- **Applicability:** effect/ui in Effect 4. A failure no repeat can fix (the record is gone) offers
  none. A transient failure retried unseen is retried in the fetcher, as the cache never retries.
- **Purpose:** a failed `Layer` and a failed child stay failed until their key changes, so a button
  that only sends a message to them does nothing.
- **Tier:** strict.
