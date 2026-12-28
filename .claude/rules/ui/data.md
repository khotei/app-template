---
paths:
  - "apps/web/**/*.ts"
  - "frontend/**/*.ts"
---

# Effect UI: a query's args, model, outcomes and poll, pages, an optimistic change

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
  picked) is a Command. One element takes one Mount, and a component one listener per document
  event: what several need of it is joined in that one.
- **Purpose:** the cache shares a query between components, refetches it and lets the server render
  it, while a Command's answer kept in the Model is none of these; a Subscription and a Mount end
  with what they served, and a Command started in their place runs on.
- **Tier:** strict: data a view shows is a query; form: the other three.

### query-answers-the-interfaces-model
- **Subject:** the `success` and `error` of a query, and what its fetcher calls.
- **Requirement:** it is a `Query.Service` whose `success` is the interface's own core model or a
  model computed from it, whose `error` is the interface's own errors and, as the api's client gives
  them, the failures any call of it can end in, and whose `toLayer` calls the repository that
  assembles that model from the api's answer, or a service over that repository.
- **Applicability:** effect/ui in Effect 4, where the project's instructions give the interface
  models of its own. An answer no model stands for (a health check) has no repository: its fetcher
  is the client's call as it is. The failures any call of the interface's own api can end in (not
  reached, a refused request, an answer of another shape) are the one case where a client's error
  passes its edge as it came; an error an endpoint declares does not: the repository turns it into
  the interface's own. `UiHttpApi.QueryService` does not fit: its `success` and the endpoint's
  errors in its `error` are always the api's.
- **Purpose:** the cache, an optimistic patch and every view then hold the interface's model, and a
  changed answer or endpoint's error stops compiling in the repository alone, not in each view; the
  failures every call shares are few, and are told apart only where a text or a flow needs it.
- **Tier:** strict.

### query-asks-by-its-args
- **Subject:** when a component's query asks, and what for.
- **Requirement:** its `args` function answers it from what it is given, the Model, the props, the
  other queries' results and `reads`: `undefined` while there is nothing to ask (no record picked, a
  text its own rules refuse, a query it depends on not answered yet), and `debounce` on the
  component's `queries` item where a user types what it reads. No handler starts its first read or
  waits for it; one only asks again after a failure, or for a list's next page.
- **Applicability:** effect/ui in Effect 4. A server's check of what is typed is such a query, not a
  Command; the write checks again on the server.
- **Purpose:** the cache keeps each answer under what it answers, so a slow answer for an earlier
  text never replaces the present one's, as a Command's answer in the Model would. Until the
  present one loads, the earlier answer is still there under `waiting: true`, and is no verdict on
  the new text.
- **Tier:** strict.

### query-result-drawn-in-every-outcome
- **Subject:** a view of a query's result.
- **Requirement:** each outcome is drawn as what it is:
  - the choice names the first load, the answer and each error the endpoint declares, by
    `AsyncResult.matchWithError` or a builder ended by `.exhaustive()`, never by `.render()`; the
    failures any call of the api can end in may share one arm, a short text that the data is not
    available;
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

### optimistic-change-is-a-patch
- **Subject:** a change shown before the server confirms it: a sent message, a renamed row.
- **Requirement:** the Command declares it, `optimistic`, as the query's `patch`; the Model keeps no
  copy of it. The patch is computed from the Command's `args` alone, an id it shows included, and
  answers the same when the value already holds the change (it sets a field, or appends only an id
  that is absent).
- **Applicability:** effect/ui in Effect 4.
  - A patch applies only over a query's success. Where the user must see the change after a failed
    fetch too, the view draws it from the Model while the Command runs.
  - A query of pages runs the patch on each page held, as `(page, index)`, with no count of them: a
    new record goes into the page whose index is 0, the list being read newest first.
- **Purpose:** the cache drops the patch when the write fails and holds it until the server's answer
  arrives, so nothing flickers; a copy in the Model shows the message twice, or for ever.
- **Tier:** strict.

### paged-list-is-not-polled
- **Subject:** a list read page by page: a `Query.InfiniteService`.
- **Requirement:** it has no `refetchInterval`. What must stay fresh (the newest records, a reply
  under way) is a query of its own, joined to the pages where the view reads both.
- **Applicability:** effect/ui in Effect 4. A list short enough to read whole is one plain query.
- **Purpose:** each refetch reads every page held again, one after another from the first: a poll
  of a list scrolled thirty pages back sends thirty requests a tick.
- **Tier:** strict.
