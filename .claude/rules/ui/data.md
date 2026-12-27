---
paths:
  - "apps/web/**/*.ts"
  - "packages/ui/**/*.ts"
---

# Effect UI: a query's model, outcomes and poll, a Command's reach, repeat and result

### interface-work-by-its-lifetime
- **Subject:** work an effect/ui component starts outside its pure functions: a read, a write, a
  timer, a listener, a widget attached to an element.
- **Requirement:** it takes the form of how long it lives:
  - data a view shows: a query in the component's `queries`;
  - one act, once: a `Command`;
  - work that runs while something holds ("while the menu is open"): a `Subscription`, its key the
    values whose change starts it over;
  - work tied to one element: a `Mount`.
- **Applicability:** effect/ui in Effect 4. A read whose answer is one act's result (a file the user
  picked, a check before a write) is a Command.
- **Purpose:** the cache shares a query between components, refetches it and lets the server render
  it, while a Command's answer kept in the Model is none of these; a Subscription and a Mount end
  with what they served, and a Command started in their place runs on.
- **Tier:** strict: data a view shows is a query; form: the other three.

### query-answers-the-interfaces-model
- **Subject:** the `success` and `error` of a query, and what its fetcher calls.
- **Requirement:** it is a `Query.Service` whose `success` is the interface's own core model or a
  model computed from it, whose `error` is the interface's own, and whose `toLayer` calls the
  repository that assembles that model from the api's answer, or a service over that repository.
- **Applicability:** effect/ui in Effect 4, where the project's instructions give the interface
  models of its own. An answer no model stands for (a health check) has no repository: its fetcher
  calls the client and turns the client's errors into the interface's own. `UiHttpApi.QueryService`
  fits neither: its `success` is always the endpoint's, and its `error` always holds the client's.
- **Purpose:** the cache, an optimistic patch and every view then hold the interface's model, and a
  changed api stops compiling in the repository alone, not in each view.
- **Tier:** strict.

### query-result-drawn-in-every-outcome
- **Subject:** a view of a query's result.
- **Requirement:** each outcome is drawn as what it is:
  - the choice names the first load, the answer and each typed failure, by
    `AsyncResult.matchWithError` or a builder ended by `.exhaustive()`, never by `.render()`;
  - a failure is never drawn as an empty answer or a missing record;
  - a failed refetch leaves the earlier answer on the screen, the failure said beside it: the
    failure's arm reads `AsyncResult.value(result)`;
  - a fetcher's defect is in no result: it fails the component, so the parent's `fallback` says that
    it failed (`fallback: () => h.p('Loading…')` → `h.p('The orders cannot be shown.')`).
- **Applicability:** `AsyncResult` of Effect 4, whose matches choose the failure and hide the
  earlier answer. While new arguments load, the old answer stays with `waiting: true`; the
  component's `queries` item sets `dropPrevious: true` where it would mislead (another customer's
  orders). A `fallback` also shown while a chunk or a `Layer` loads tells the two apart by its
  argument.
- **Purpose:** `.render()` compiles with a failure left out and throws it inside the view; a user
  told "no orders" by a dropped connection acts on it; one failed poll must not wipe a page being
  read; and a component that died behind "Loading…" is waited for without end.
- **Tier:** strict.

### poll-ends-on-an-answer
- **Subject:** a query's `refetchInterval` written as a function of its result.
- **Requirement:** it reads the last answer by `AsyncResult.value(result)` and returns `undefined`
  only where that answer says the work ended, or where a typed failure says no later read can
  succeed (the record is gone, the user is unknown). After any other failure it returns the wait.
- **Applicability:** effect/ui in Effect 4.
- **Purpose:** the function is asked again only when a fetch settles, so `undefined` after one
  dropped connection ends the poll for good, and the page shows ended work as under way.
- **Tier:** strict.

### command-names-the-queries-it-stales
- **Subject:** a `Command` whose work changes what a query answers.
- **Requirement:** it declares that change: `invalidates` with each query, one cached answer of it or
  `Query.Tag` it makes stale, or `writes` where its success holds the query's new value.
- **Applicability:** effect/ui in Effect 4. A query that follows the source by a stream, or polls
  until the change shows, needs neither.
- **Purpose:** a query on the screen does not refetch by its age alone, so without this the user
  acts and sees the old data until something else refetches it.
- **Tier:** strict.

### command-issued-by-who-outlives-it
- **Subject:** the component whose `update` runs a `Command`.
- **Requirement:** it stays mounted until the work ends: a row's optimistic delete is issued by the
  list, a save that must survive leaving the page by the layout around it, to which the child emits
  an event; or the parent binds the child by `children`, so it lives while the view leaves it out.
- **Applicability:** effect/ui in Effect 4. Work that is worthless once its component is gone (a
  check of a name while it is typed) belongs to that component.
- **Purpose:** unmounting an instance interrupts its running Commands, drops its queued ones and
  delivers no result, so a row that removes itself cancels its own delete, with no error.
- **Tier:** strict.

### repeated-command-states-its-mode
- **Subject:** a `Command` a user can issue again while an earlier run of it is going.
- **Requirement:** what the second run does is decided, by the first that fits:
  - only one may run: the Model says it is under way and `update` runs nothing while it holds;
  - a read of which only the last answer counts (a check of what is typed): `mode: 'switch'`;
  - a write, each run in order: `mode: 'queue'`, with `group` naming the args that part one record's
    runs from another's; never `'switch'`, whose cut run may have reached the server.
- **Applicability:** effect/ui in Effect 4. Runs that do not touch each other (two uploads) keep the
  default, `'concurrent'`. A disabled button is what the user sees, not the guard. That the server
  refuses a repeat is outside this rule.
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
  layout, which its instructions name.
- **Purpose:** a Command that answers one component's messages from a file of its own imports that
  component back, a cycle, and no second component can run it.
- **Tier:** strict: a Command in a file of its own answers no component's messages; form: the rest.
