---
paths:
  - "application/ui/**/*.ts"
  - "apps/web/**/*.ts"
---

# Effect UI: how long a query's answer is trusted, its poll, its pages

### stale-time-counts-every-writer
- **Subject:** a query's `staleTime`.
- **Requirement:** it is as long as an answer may be wrong unseen, counting everyone who can change
  what was read: the same user in another tab, another user, the server's own work. `'Infinity'`
  stands only on what none of them changes while the page is open.
- **Applicability:** effect/ui in Effect 4. A Command's `invalidates` tells the page it runs in
  alone. `0` costs one read each time the query is watched again, or its tab is shown again or comes
  back online; a poll goes on by its own interval.
- **Purpose:** only a stale answer is read again when the user comes back, so a tab left open shows,
  for as long as it stays open, a record that was changed or deleted elsewhere, and its user acts on
  it.
- **Tier:** strict: `'Infinity'`; form: the length.

### poll-ends-on-an-answer
- **Subject:** a query's `refetchInterval` written as a function of its result.
- **Requirement:** it reads the last answer by `AsyncResult.value(result)` and returns `undefined`
  only where that answer says the work ended, or where a typed failure says no later read can
  succeed (the record is gone, the user is unknown). After any other failure it returns the wait.
- **Applicability:** effect/ui in Effect 4.
- **Purpose:** the function is asked again only when a fetch settles, so `undefined` after one
  dropped connection ends the poll for good, and the page shows ended work as under way.
- **Tier:** strict.

### paged-list-is-not-polled
- **Subject:** a list read page by page: a `Query.InfiniteService`.
- **Requirement:** it has no `refetchInterval`. What must stay fresh (the newest records, a reply
  under way) is a query of its own, joined to the pages where the view reads both.
- **Applicability:** effect/ui in Effect 4. A list short enough to read whole is one plain query.
  - The newest records, where this user's own Commands alone add them, may be kept fresh by the
    `invalidates` of those Commands in place of a query of their own: each act then reads the held
    pages again once, and one made in another tab shows only at the list's next read. A record that
    others add too (another user, the server's own work), or one that is polled, stays a query of
    its own.
- **Purpose:** each refetch reads every page held again, one after another from the first: a poll
  of a list scrolled thirty pages back sends thirty requests a tick.
- **Tier:** strict.
