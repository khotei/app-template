# Data and async work: effect-ui, stage 1 research

Tree: `/Users/v/lab/app-template/.claude/worktrees/effect-ui` at `49d79405da`, `effect` 4.2.1; paths are relative to it.
Method: one `researcher` (`opus high`) read the area; a second (`opus medium`) tried to refute each claim, and its verdict stands in brackets. A corrected claim reads as its correction, with the first wording under it. Workflow run `wf_aa7a2e89-23d`, 2026-12-25.

## Summary

Reads and writes are two separate things. A Query is a typed, cached read: a class with a name, Schemas for args, success and error, a required staleTime, and a Layer holding the fetcher. A component lists its queries in the static `queries` record; `args` is computed from Model and props. The runtime watches, fetches and re-renders, and the result sits beside the Model, never in it. The view reads an `AsyncResult` value (`Initial`, `Success`, `Failure`, each with a `waiting` flag) and branches on it: nothing suspends or throws for expected errors. Only a defect (a bug) crashes the instance, and every child is an error boundary. A write is a Command issued from `update`. It declares `invalidates`, `optimistic` patches and `writes` on the cache, and has a `mode` (concurrent, switch, queue) for races. Stream queries follow server pushes in the same cache. `UiHttpApi` and `UiRpc` derive queries and Commands from an API definition.

## Claims

- **data-1** [confirmed] A Query is a class made by `Query.Service<Self>()(name, { args, success, error, staleTime, ... })`, and its fetcher is attached separately with `toLayer`. `success` and `staleTime` are required, `args` defaults to none, `error` to `Schema.Never`. Options: idleTimeToLive, refetchInterval, tags, persist, reactivityKeys, server.
  - Evidence: repos/effect/packages/effect/src/ui/Query.ts:384-408 and 491-528; repos/effect/ai-docs/src/90_ui/fixtures/notes/queries/GetNote.ts:8-26
  - React: queryOptions({ queryKey, queryFn, staleTime }) of React Query. It breaks in that the fetcher is a service supplied by a Layer, so a missing fetcher is a type requirement and a test swaps it with `GetNote.toLayer(fake)`, with no module mock.
- **data-2** [confirmed] A component declares its reads in the static `queries` record: `{ note: { query: GetNote, args: ({ props, model, queries, reads }) => args | undefined } }`. The runtime watches, fetches and re-renders. Results are read as `h.queries.note` in the view and `$.queries.note` in update. Returning `undefined` from `args` disables the query.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:4121-4131 and 3751-3781; repos/effect/ai-docs/src/90_ui/04_data/10_component-queries.ts:38-63
  - React: useQuery({ ..., enabled }). It breaks: it is declared data and not a hook, so there is no call order, no deps array and no call inside the view; `enabled: false` becomes `args: undefined`.
- **data-3** [confirmed] The states are exactly `AsyncResult.Initial | Success | Failure`, and each carries the boolean `waiting`. Success has `value` and `timestamp`; Failure has `cause` and `previousSuccess`. There is no fourth 'loading' tag: loading is `Initial` with `waiting: true`, a background refetch is `Success` with `waiting: true`, a disabled query is `Initial` with `waiting: false`.
  - Evidence: repos/effect/packages/effect/src/reactivity/AsyncResult.ts:58,88,168-170,249-253,290-294; repos/effect/packages/effect/src/ui/Component.ts:4144-4150
  - React: React Query's status x fetchStatus, in one value: _tag is about status, `waiting` about isFetching. A discriminated union, so there is no way to read `value` without checking.
- **data-4** [confirmed] Loading and typed failure are explicit branches in the view, with `AsyncResult.match` (onInitial, onFailure, onSuccess), `matchWithError`, `matchWithWaiting` or `AsyncResult.builder(...).onInitial().onErrorTag().onSuccess().render()`. No Suspense-like mechanism was found: a tracked-file search for suspense, useTransition, useOptimistic and TanStack over the UI guides, sources and examples returned nothing about it.
  - Evidence: repos/effect/packages/effect/src/reactivity/AsyncResult.ts:609,642,683,808,845-899; `git grep -nEi 'suspense|useOptimistic|useTransition|react query|tanstack|swr' -- ai-docs/src/90_ui packages/effect/src/ui examples/ui` in repos/effect: only a substring hit in UiAtom.ts:161; repos/effect/ai-docs/src/90_ui/04_data/10_component-queries.ts:84-88
  - React: The opposite of use() plus Suspense: no promise is thrown, no parent fallback, no automatic reveal coordination. To wait on several reads as one, combine them with `AsyncResult.all`.
- **data-5** [confirmed] A `child.fallback` is not a data-loading fallback. It shows while a lazy module loads, while a feature's Layer builds, or after the child failed; it does not show while the child's queries load.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:1514-1520; repos/effect/packages/effect/src/ui/View.ts:340-351; repos/effect/ai-docs/src/90_ui/fixtures/pages/notes/NotePage.ts:79-93
  - React: Looks like <Suspense fallback>, but it covers only React.lazy and the error boundary halves, never data.
- **data-6** [confirmed] Errors split in two. A typed error is stored as `Failure` and the view handles it. A defect (`Effect.die`, or a service that ends with `Effect.orDie`) is never stored: it fails the instance, the parent's `fallback` shows until the child's key changes, and the parent's `onFailure` gets a message.
  - Evidence: repos/effect/packages/effect/src/ui/Query.ts:6020-6027,6070-6083; repos/effect/packages/effect/src/ui/internal/queryRun.ts:465-469; View.ts:303-305. Probe with effect 4.2.1 under TestHost: a fetcher that dies gave `/Root/Item[] failed in subscription Error: bug` and the parent text `crashed FALLBACK`
  - React: Error boundary, but automatic on every child and only for bugs. Expected errors are values, typed by the query's `error` Schema, not `unknown`. Reset is by a new key, as in React.
- **data-7** [confirmed] One cache entry exists per query name and canonical JSON of the Schema-encoded args. Object key order does not matter, and a top-level optional `undefined` field equals a missing one; but `{ id }` and `{ id, page: 1 }` are two entries even when the server treats them alike.
  - Evidence: repos/effect/packages/effect/src/ui/Query.ts:386-387,424-429,2759-2771; repos/effect/packages/effect/src/ui/internal/queryCore.ts:425-458
  - React: queryKey is derived, never hand-written: name plus typed args. No key factory and no key that drifts from the fetcher's inputs.
- **data-8** [corrected] Sharing, joining and 'a joining watcher never refetches' hold. But the zero-to-one transition is the only trigger among watchers, not the only trigger of a fetch: get, prefetch, visibility, connectivity, interval, invalidation, loadMore, reset and reconnect also start one (as data-9 says).
  - Checked by: repos/effect/packages/effect/src/ui/Query.ts:1746-1762 (Trigger list), 5948-5968 (ensureFetch joins), 6259-6264
  - As first reported: Identical reads share one entry and one fetch: a caller that finds a fetch in flight joins it, and only the zero-to-one watcher transition over a cold or stale entry triggers a fetch. A second component that joins a watched stale entry does not refetch.
  - Its evidence: repos/effect/packages/effect/src/ui/Query.ts:1746-1747,5948-5960,6259-6263; test names at repos/effect/packages/effect/test/ui/Query.test.ts:155 and QueryResults.test.ts:438
  - React: React Query dedupes in-flight requests too, but its refetchOnMount refetches a stale query for each new observer mounted; here a joining watcher never does.
- **data-9** [confirmed] A stale entry is still served at once and refetched in the background. Refetch triggers are a fixed list: watch, get, prefetch, visibility, connectivity, interval, invalidation, loadMore, reset, reconnect. A Failure always counts as stale. Unwatched entries are collected after `idleTimeToLive`, 5 minutes by default.
  - Evidence: repos/effect/packages/effect/src/ui/Query.ts:389-395,1740-1775,5551-5558,4563-4564; browser signals at repos/effect/packages/effect/src/ui/html/internal/documentServices.ts:23-36
  - React: staleTime = staleTime, idleTimeToLive = gcTime, focus and reconnect refetch included, refetchInterval = refetchInterval. It breaks: staleTime has no default and must be chosen per query.
- **data-10** [confirmed] The cache never retries a failed fetch. Retries go inside the fetcher with `Effect.retry`.
  - Evidence: repos/effect/packages/effect/src/ui/Query.ts:410-412
  - React: React Query retries failures by default; here the first typed failure reaches the view unless the fetcher retries.
- **data-11** [confirmed] When args change, the old Success stays with `waiting: true` until the new args have a result, so the default is 'keep previous data'. `dropPrevious: true` on the entry shows `Initial` instead. A previous Failure is not kept.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:4144-4150; repos/effect/packages/effect/test/ui/QueryResults.test.ts:328-345; probe: after switching a to b the view read `Success+waiting value=A`
  - React: placeholderData: keepPreviousData as the default, and the visible effect of useTransition or useDeferredValue around a suspending read (old UI, a pending flag). It breaks: it is per query data, not a deferred render of the tree, and `waiting` replaces isPending.
- **data-12** [corrected] The view never shows the wrong item, and a fetch in flight at unmount runs on. But on an args change only a fetch that a watch started is interrupted. An old-args fetch started by an invalidation, interval, visibility or connectivity runs to its end and fills the cache, even when nothing else needs it.
  - Checked by: Query.ts:6323-6334 (abandonFetch returns false unless fetch.trigger === 'watch'). Probe with effect 4.2.1 under TestHost: args a->b while an invalidation refetch of a was in flight logged no interruption; b->c while the watch fetch of b was in flight logged `interrupted b`
  - As first reported: Switching the item while its load runs cannot show the wrong item: the result written is the one for the current args, and the old args' fetch is interrupted unless another watcher, `get` or prefetch needs it. A fetch in flight at unmount is not interrupted; it finishes and fills the cache.
  - Its evidence: repos/effect/packages/effect/src/ui/Component.ts:4140-4142; repos/effect/packages/effect/src/ui/internal/queryRun.ts:373-376,419; repos/effect/packages/effect/src/ui/Query.ts:6323-6334; probe: switching back while b loaded logged `interrupted b`
  - React: Replaces the `let ignore = false` flag or AbortController of a useEffect fetch, and React Query's cancel-if-signal-is-used. No code is needed in the component.
- **data-13** [confirmed] `debounce` on an entry delays only a fetch for changed args. The first args at mount, args that are fresh or already being fetched, and a change to `undefined` pass at once; during the wait the previous Success shows as `waiting`.
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:4133-4138; repos/effect/packages/effect/src/ui/internal/queryRun.ts:485-507; repos/effect/ai-docs/src/90_ui/fixtures/pages/search/SearchPage.ts:31-42
  - React: Replaces a useDebounce hook plus state copy. Unlike useDeferredValue, it is a time delay on the request and not a low-priority render.
- **data-14** [confirmed] A refetch that fails turns the result into `Failure`, whose old value is in `previousSuccess`. `AsyncResult.match` then takes `onFailure`, so the data vanishes from screen unless the view reads `AsyncResult.value(result)`, which returns the current or previous success.
  - Evidence: repos/effect/packages/effect/src/ui/Query.ts:6007-6018; repos/effect/packages/effect/src/reactivity/AsyncResult.ts:452-466,624-632; probe: `refetch failed  Failure value=A`, then `retry in flight  Failure+waiting value=A`
  - React: React Query: status 'error' with `data` still set. Same trap as checking isError first.
- **data-15** [confirmed] A component has no `refetch()`. A 'Try again' button is a message, answered by a Command that runs `Query.invalidate(args?)`: `Command.make('Retry', { args: {} }, () => Effect.as(SearchDomains.invalidate(), Component.noop))`. `Query.Cache` is a framework service, so `Command.make` may use it.
  - Evidence: repos/effect/examples/ui/domains/src/App.ts:98-102 and 1183-1186; repos/effect/packages/effect/src/ui/Query.ts:288-293; repos/effect/packages/effect/src/ui/Command.ts:350-354
  - React: queryClient.invalidateQueries({ queryKey }) from a mutation; no refetch function is returned from the read.
- **data-16** [confirmed] A write is a `Command.Service` issued from `update` with `$.run(...)`. On the cache it can declare `invalidates` (tags, whole queries, or one `Query.entry(args)`), `optimistic` patches and `writes` (store the server's answer with `Query.set`). Omitted `invalidates` invalidates nothing. Invalidation applies on failure as well as success of a started run.
  - Evidence: repos/effect/packages/effect/src/ui/Command.ts:894-929,1346-1349; repos/effect/packages/effect/src/ui/Query.ts:7014-7020; repos/effect/ai-docs/src/90_ui/fixtures/notes/components/NoteEditor.ts:38-61
  - React: useMutation with onMutate, onSettled invalidate and setQueryData, or a Server Action with revalidateTag. It breaks: the cache effects are declared on the write itself and computed from args at issue, and the outcome is a message to `update`, not a promise you await.
- **data-17** [confirmed] Optimistic updates are pure patches on a cache entry: `GetUser.patch({ id }, (user) => ({ ...user, name }))` or `patchAll`. They are live from issue, visible to every component on that entry, dropped at once on failure, interrupt or defect, and held after success until the refetch settles, so there is no flicker. `h.patched.<name>` tells the view the value is unconfirmed.
  - Evidence: repos/effect/packages/effect/src/ui/Query.ts:1590-1605; repos/effect/packages/effect/src/ui/Component.ts:2149-2159; probe: `optimistic Success value=A2 patched=true`, `run ok, refetching Success+waiting value=A2 patched=true`, `refetched ... patched=false`; typed failure went back to the server value and refetched
  - React: useOptimistic: a reducer over the real value that lives as long as the action. It breaks: it is in the shared cache rather than one component, needs no transition, no snapshot and no manual rollback. A patch on an entry with no Success is silently skipped (Query.ts:6824-6832).
- **data-18** [confirmed] Races between writes are set by the Command's `mode`: `concurrent` (default), `switch` (interrupt the earlier run, start after its cleanup) or `queue` (in order), split by `group` args fields. `Command.interrupt(Cmd, group?)` cancels on user request, and an interrupted run delivers no message. There is no 'ignore while running' mode.
  - Evidence: repos/effect/packages/effect/src/ui/Command.ts:189-215,294-319,1949-1998; repos/effect/examples/ui/interrupting-commands/src/Uploads.ts:56-71,176-193; repos/effect/examples/ui/file-preview/src/FilePreview.ts:27-44,109-114
  - React: AbortController and mutation scope, without wiring. A double submit is prevented by a Model state or `h.isRunning(Cmd)`, the counterpart of useFormStatus or isPending.
- **data-19** [confirmed] A Command run belongs to the instance that issued it: on unmount it is interrupted and queued ones are dropped. A row that optimistically deletes itself unmounts and so cancels its own delete; issue it from the list. A save that must survive leaving the page is issued from the layout.
  - Evidence: repos/effect/ai-docs/src/90_ui/01_basics/40_command-results.ts:55-71; repos/effect/packages/effect/src/ui/Command.ts:1356-1359
  - React: The opposite of React, where a fetch or a useMutation keeps running after unmount.
- **data-20** [confirmed] `Query.StreamService` puts server-pushed data into the same cache: its fetcher returns a Stream, all watchers of one args share one open stream, each element replaces the value, and the entry is fresh while the stream is open. `Query.reconnecting` marks the last value `waiting: true` while the transport retries. The stream closes `idleTimeToLive` after the last watcher leaves.
  - Evidence: repos/effect/packages/effect/src/ui/Query.ts:1326-1367,1482-1509; repos/effect/ai-docs/src/90_ui/04_data/20_stream-queries.ts:16-54,104-107
  - React: useSyncExternalStore over a WebSocket, or setQueryData from a socket effect, with sharing, reference counting and reconnect state built in.
- **data-21** [corrected] Roles, keying and close-before-open hold, and the builder is only passed its deps. Stale closures can still happen: the builder is written inside `subscriptions({ model })` and may capture `model`, which stays at the value it had when the key started. Everything the stream reads must be put in deps, as with useEffect, or read in `update` from $.model. I saw no exhaustive-deps check in the module.
  - Checked by: Subscription.ts:163-170,207-223 (build is an ordinary closure run at stream start). Probe under TestHost: `subscriptions: ({ model }) => [Subscription.make('s','fixed', () => ... model.n)]` compiled by Bun and sent `closure n=0` while the Model held n=1
  - As first reported: A `Subscription` is another tool: a keyed Stream that sends messages to `update` while it is listed. Data to show goes into a query; a Subscription is for 'while ...' behaviour such as a timer, an autosave or a tick. A changed dep closes the old stream before the new one starts, and the builder sees only its deps.
  - Its evidence: repos/effect/packages/effect/src/ui/Subscription.ts:4-14,163-170; repos/effect/ai-docs/src/90_ui/fixtures/notes/components/NoteEditor.ts:259-278
  - React: useEffect with a cleanup and a deps array. It breaks: stale closures cannot happen because the Model is not passed to the builder, and it returns messages instead of calling setState.
- **data-22** [confirmed] Two kinds of pagination. A page that replaces the last one is an ordinary query with `page` in its args; the old page stays with `waiting`. A growing list is `Query.InfiniteService` (page, items, key, cursor, next), read as `{ items, pages, more }` where `more` is End, Available, Loading or Failed, driven by `$.loadMore(name)` and `$.reset(name)`. A refetch reloads every held page in sequence.
  - Evidence: repos/effect/packages/effect/src/ui/Query.ts:826-830,985-1019,1025; repos/effect/packages/effect/src/ui/Component.ts:2453-2469,891-902; repos/effect/ai-docs/src/90_ui/fixtures/pages/search/SearchPage.ts:30-43,88-103
  - React: useQuery with page plus keepPreviousData, and useInfiniteQuery. Additions: items deduplicated by key, and a failed load-more leaves the list a Success with `more: Failed`.
- **data-23** [confirmed] `queryMany` runs one query at many args and gives a list of `{ args, result, patched }`, each row loading on its own and sharing entries with the rest of the app. A query's `args` can read the other queries' results in `queries`, which makes a dependent query (and a waterfall).
  - Evidence: repos/effect/packages/effect/src/ui/Component.ts:2471-2502,4258-4270; repos/effect/ai-docs/src/90_ui/04_data/10_component-queries.ts:51-56,89-97; repos/effect/examples/ui/domains/src/App.ts:235-246
  - React: useQueries, and `enabled: !!user` for dependent queries.
- **data-24** [confirmed] `UiHttpApi.QueryService` and `CommandService` take `api`, `client`, `group`, `endpoint` and derive args, success, error and a ready `layer`; transport and decode failures become `HttpApiClientError`. `UiRpc` does the same from an RpcGroup by `group` and `tag`, with `UiRpcError`, and adds a reconnecting `StreamService`. Their Commands are always `Unmatched`, so `Command.match` is required. The project's health panel uses this path.
  - Evidence: repos/effect/packages/effect/src/ui/UiHttpApi.ts:41-55,264-300,472-487; repos/effect/packages/effect/src/ui/UiRpc.ts:42-61,628-656; apps/web/features/health/health-panel.ts:13-16,41-68
  - React: tRPC or an OpenAPI-generated React Query client, with errors typed as well as data.
- **data-25** [confirmed] Around the render: on the server only queries fetch, within one `budget`; the results ship in the page state and hydration does not fetch them again. `Router.prefetch` fetches a route's queries on link hover, focus or touch and on navigation. `persist: true` plus `QueryPersistence.layerKvs({ prefix, maxAge, version })` restores the last Successes after a reload, stale. The router also saves query results with a history entry and restores them on Back.
  - Evidence: repos/effect/ai-docs/src/90_ui/09_server/10_server-rendering.ts:33-45; 09_server/20_hydration.ts:23-24,37-42; repos/effect/packages/effect/src/ui/Router.ts:1476-1492; repos/effect/packages/effect/src/ui/QueryPersistence.ts:9-20,156-160; ai-docs/src/90_ui/05_state/70_history-restore.ts:11-13
  - React: Next.js prefetch on Link, prefetchQuery with HydrationBoundary, persistQueryClient. It breaks: components are not async server components; the same component runs `init` and its queries on both sides, and I saw no streaming of late data into the HTML in the guide.

## Building blocks

| Name | Where | Role | Signature |
|---|---|---|---|
| `Query.Service` | `repos/effect/packages/effect/src/ui/Query.ts:491` | Defines a cached read; its class also has the statics toLayer, get, prefetch, invalidate, changes, peek, entry, patch, patchAll, set | `<Self>() => (name, { args?, success, error?, staleTime, idleTimeToLive?, refetchInterval?, tags?, persist?, reactivityKeys?, server? }) => Service<Self, Name, Args, Success, Error>` |
| `Query.InfiniteService` | `repos/effect/packages/effect/src/ui/Query.ts:1079` | A growing list whose pages live in one entry | `<Self>() => (name, { args?, page, items, key, cursor, next, error?, staleTime, ... }) => InfiniteService<...>` |
| `Query.StreamService` | `repos/effect/packages/effect/src/ui/Query.ts:1429` | A query whose entry follows a Stream of server pushes | `<Self>() => (name, { args?, success, error?, idleTimeToLive?, tags?, persist?, reactivityKeys?, server? }) => StreamService<...>` |
| `Query.reconnecting` | `repos/effect/packages/effect/src/ui/Query.ts:1536` | Run inside a stream query when its transport drops: keeps the last value with waiting: true | `Effect.Effect<void>` |
| `Query.Tag` | `repos/effect/packages/effect/src/ui/Query.ts:1566` | Names a group of queries that a write invalidates together | `(name: string) => Tag` |
| `Query.layer / Query.Cache` | `repos/effect/packages/effect/src/ui/Query.ts:2156` | The cache as a Layer; a mounted app already has one per root, provide it to isolate a subtree or in plain Effect code | `(options?: { idleTimeToLive? }) => Layer.Layer<Cache>` |
| `queries option of a component` | `repos/effect/packages/effect/src/ui/Component.ts:3755` | Declares what the component reads: query or queryMany, args, debounce, dropPrevious, restore, onChange | `{ [name]: { query \| queryMany, args: ($) => Args \| undefined, debounce?, dropPrevious?, restore?: false, onChange? } }` |
| `h.queries / h.patched` | `repos/effect/packages/effect/src/ui/Component.ts:2157` | The results in the view, and whether a value has an unconfirmed optimistic patch | `{ queries: QueryResults<L>; patched: { [K]: boolean } }` |
| `InfiniteData` | `repos/effect/packages/effect/src/ui/Component.ts:2465` | What an infinite query opens to in the view | `{ items, pages, more: Query.More<E> }` |
| `AsyncResult` | `repos/effect/packages/effect/src/reactivity/AsyncResult.ts:58` | The value of every query: three tags and a waiting flag | `Initial<A, E> \| Success<A, E> \| Failure<A, E>` |
| `AsyncResult.match` | `repos/effect/packages/effect/src/reactivity/AsyncResult.ts:609` | The usual way a view branches; siblings are matchWithError (642), matchWithWaiting (683), all (736) | `(result, { onInitial, onFailure, onSuccess }) => X \| Y \| Z` |
| `AsyncResult.builder` | `repos/effect/packages/effect/src/reactivity/AsyncResult.ts:808` | Fluent branching with per-error-tag cases, checked at the type level; the project uses it | `(result) => Builder with onInitial, onWaiting, onErrorTag, onError, onDefect, onSuccess, render, exhaustive` |
| `Command.Service` | `repos/effect/packages/effect/src/ui/Command.ts:1403` | A write or other effect that needs services; declares its cache effects | `<Self>() => (key, { args?, success?, error?, mode?, group?, stream?, invalidates?, optimistic?, writes? }) => Service<...>` |
| `Command.make` | `repos/effect/packages/effect/src/ui/Command.ts:1267` | A Command that needs only framework services, such as a retry that invalidates a query | `(name, { args?, mode?, group?, stream? }, (args) => Effect<Msg, never, FrameworkService>) => Factory` |
| `Command.match` | `repos/effect/packages/effect/src/ui/Command.ts:1724` | Maps a fallible Command's success and typed failure to this component's messages | `({ onSuccess, onFailure }) => (self: Unmatched<A, E, R, K>) => Issued<...>` |
| `Command.afterRefetch` | `repos/effect/packages/effect/src/ui/Command.ts:1831` | Holds the success message until the invalidated, watched entries have refetched, or a budget ends | `(budget: Duration.Input) => (self) => self` |
| `Command.interrupt` | `repos/effect/packages/effect/src/ui/Command.ts:1985` | Cancels running and queued runs, of one group or all | `(definition, group?) => Interrupt` |
| `Subscription.make` | `repos/effect/packages/effect/src/ui/Subscription.ts:194` | A keyed Stream of messages that runs while it is listed | `(name, stream) \| (name, deps, (deps) => Stream<Msg, never, R>) => Subscription<Msg, R>` |
| `UiHttpApi.QueryService / CommandService` | `repos/effect/packages/effect/src/ui/UiHttpApi.ts:420` | Query and Command derived from an HttpApi endpoint (CommandService at line 493, hand-written variant through schemas at 327) | `<Self>() => (name, { api, client, group, endpoint, staleTime, args?, request?, clientError?, ... }) => Query.Service & { layer }` |
| `UiRpc.QueryService / StreamService / CommandService` | `repos/effect/packages/effect/src/ui/UiRpc.ts:604` | The same from an RPC in an RpcGroup (StreamService at 657, CommandService at 703) | `<Self>() => (name, { group, client, tag, staleTime, ... }) => Query.Service & { layer }` |
| `QueryPersistence.layerKvs` | `repos/effect/packages/effect/src/ui/QueryPersistence.ts:156` | Saves and restores the Successes of persist: true queries | `({ prefix, maxAge, version? }) => Layer.Layer<never, never, KeyValueStore>` |
| `Router.prefetch` | `repos/effect/packages/effect/src/ui/Router.ts:1537` | Fetches a route's queries on link intent and on navigation, returned from subscriptions | `(routes, { [tag]: (route) => ReadonlyArray<Page> }) => Subscription` |

## Patterns

### Declare a read, branch in the view

When: Any component that shows fetched data; the default pattern to teach first

Source: `repos/effect/ai-docs/src/90_ui/04_data/10_component-queries.ts:57-62 and 106-113`

```ts
    results: {
      query: SearchNotes,
      debounce: "300 millis",
      // `undefined` disables the query: an empty box sends no request.
      args: ({ model }) => model.q === "" ? undefined : { q: model.q, page: 1, sort: "asc" as const }
    }
// ...
      AsyncResult.match(h.queries.results, {
        onInitial: ({ waiting }) => waiting ? h.p("Searching…") : null,
        onFailure: () => h.p("The search failed."),
        onSuccess: ({ value, waiting }) =>
          h.ul.attr("aria-busy", `${waiting}`).children(
            value.notes.map((note) => h.li.key(note.id).children(note.title))
          )
      })
```

### Query over a service, tagged for invalidation

When: Defining one read per file; the Layer captures the service once

Source: `repos/effect/ai-docs/src/90_ui/fixtures/notes/queries/GetNote.ts:8-26 (lines 13-14, a comment, left out)`

```ts
export class GetNote extends Query.Service<GetNote>()(
  "notes/GetNote",
  {
    args: { id: Schema.String },
    success: Note,
    error: Schema.Union([NoteNotFound, NoteLoadError]),
    staleTime: "30 seconds",
    tags: [NotesTag]
  }
) {
  static readonly layer = this.toLayer(
    Effect.gen(function*() {
      const notes = yield* Notes
      return ({ id }) => notes.get(id)
    }))
```

### Optimistic write with rollback and server answer

When: A mutation whose result should show at once in every view of the entity

Source: `repos/effect/packages/effect/test/ui/fixtures/users.ts:133-148`

```ts
export class RenameUser extends Command.Service<RenameUser>()("users/RenameUser", {
  args: { id: Schema.String, name: Schema.String },
  success: User,
  error: RenameFailed,
  mode: "queue",
  group: ["id"],
  invalidates: () => [ListUsers],
  optimistic: ({ id, name }) => [
    GetUser.patch({ id }, (user) => ({ ...user, name })),
    ListUsers.patchAll((page) => ({
      ...page,
      users: page.users.map((user) => user.id === id ? { ...user, name } : user)
    }))
  ],
  writes: (user) => [GetUser.set({ id: user.id }, user)]
```

### Retry button

When: A failed query must be tried again from the view

Source: `repos/effect/examples/ui/domains/src/App.ts:98-102`

```ts
export const RetrySearch = Command.make(
  "domains/RetrySearch",
  { args: {} },
  () => Effect.as(SearchDomains.invalidate(), Component.noop)
)
```

### Shared Command mapped at the call site

When: Several components issue one write, or it comes from UiHttpApi or UiRpc and can fail

Source: `repos/effect/ai-docs/src/90_ui/01_basics/40_command-results.ts:71-79`

```ts
    ClickedDuplicate: ($, { note }) =>
      $.run(
        DuplicateNote.make({ note }).pipe(
          Command.match({
            onSuccess: (copy) => NoteListMessage.SucceededDuplicateNote({ id: copy.id }),
            onFailure: (error) => NoteListMessage.FailedDuplicateNote({ reason: error.reason })
          })
        )
      ),
```

### Preview from the list while the detail loads

When: List to detail navigation: show the known title at once, keep it apart from the detail's cache entry

Source: `repos/effect/ai-docs/src/90_ui/04_data/40_preview-from-list.ts:85-98`

```ts
    const heading = Option.match(
      Option.filter(h.reads.preview, (card) => card.id === h.props.id),
      { onNone: () => null, onSome: (card) => h.h1(card.title) }
    )

    return AsyncResult.match(h.queries.note, {
      onInitial: () => h.article(heading, h.p("Loading note…")),
      onFailure: () => h.article(heading, h.p.attr("role", "alert").children("Couldn't load this note.")),
      onSuccess: ({ value: note }) =>
        h.article(
          h.h1(note.title),
          h.p(note.body)
        )
    })
```

### Reconnecting stream query

When: Data pushed by the server over a socket or a sync engine

Source: `repos/effect/ai-docs/src/90_ui/04_data/20_stream-queries.ts:16-23`

```ts
export const reconnect = <A>(changes: Stream.Stream<A, SyncDisconnected>): Stream.Stream<A> =>
  changes.pipe(
    Stream.tapError(() => Query.reconnecting),
    // Backs off from 1 second up to 30, and never gives up.
    Stream.retry(Schedule.min([Schedule.exponential("1 second"), Schedule.spaced("30 seconds")])),
    // The schedule never ends, so the error never gets here.
    Stream.orDie
  )
```

### Cancel a run on the user's word

When: An upload or a long read with a Cancel button; the state lives in the Model

Source: `repos/effect/examples/ui/file-preview/src/FilePreview.ts:103-114`

```ts
    ChoseFiles: ($, { files: [file] }) =>
      file === undefined
        ? $.model
        : $.set(Preview.Reading({ name: file.name })).run(
          ReadFile.make({ file })
        ),
    ClickedCancel: ($) =>
      $.model._tag === "Reading"
        ? $.set(Preview.Cancelled({ name: $.model.name })).run(
          Command.interrupt(ReadFile)
        )
        : $.model,
```

## Traps for a React developer

- Copying a query result into the Model, as with useState plus useEffect, is the wrong habit: fetched data stays in the query results. repos/effect/ai-docs/src/90_ui/04_data/10_component-queries.ts:33-35
- The kept Success after an args change belongs to the OLD args. Before acting on it in `update`, check `!results.waiting`, or set `dropPrevious: true` where old data would mislead. repos/effect/ai-docs/src/90_ui/04_data/10_component-queries.ts:68-79 and 102-105
- A failed background refetch lands in `onFailure` and hides the data that was on screen; read `AsyncResult.value(result)` or `failure.previousSuccess` to keep it. repos/effect/packages/effect/src/reactivity/AsyncResult.ts:459-466, repos/effect/packages/effect/src/ui/Query.ts:6007-6018
- `AsyncResult.matchWithWaiting` calls `onWaiting` for every waiting state, a refetching Success included, so it swaps the data for a spinner on each refetch. repos/effect/packages/effect/src/reactivity/AsyncResult.ts:702-704
- `Initial` does not mean loading: a disabled query is `Initial` with `waiting: false`. repos/effect/packages/effect/src/ui/Component.ts:4147-4149
- No automatic retry: put `Effect.retry` in the fetcher. repos/effect/packages/effect/src/ui/Query.ts:410-412
- `Effect.orDie` in a service turns a network failure into a crash of the component, not a `Failure`; the fixture's ListNotes does so on purpose. repos/effect/ai-docs/src/90_ui/fixtures/notes/services/Notes.ts:42-47
- The fallback of a failed child stays until the child's key changes; there is no reset function. repos/effect/packages/effect/src/ui/View.ts:303-305
- A Command dies with the instance that issued it: do not issue a self-removing optimistic delete from the row. repos/effect/ai-docs/src/90_ui/01_basics/40_command-results.ts:55-62
- A Command that omits `invalidates` invalidates nothing, with no warning at that point. repos/effect/packages/effect/src/ui/Command.ts:900-902
- A patch on an entry with no Success is silently not applied. repos/effect/packages/effect/src/ui/Query.ts:6824-6832
- A patch must return a new value and, over a stream query, be idempotent (set a title, do not add one). repos/effect/packages/effect/src/ui/Query.ts:1929-1931 and 1382-1384
- An optimistic write to a stream query is held only until the next element, which may predate the write; the guide needs a version overlay. repos/effect/ai-docs/src/90_ui/04_data/30_stream-writes.ts:12-16
- The default Command mode is `concurrent`, so two quick saves can overlap; choose `queue` or `switch` with a `group`. repos/effect/packages/effect/src/ui/Command.ts:304-308
- `group` names two things: the run group in `Command.Service`, but the API or RPC group in UiHttpApi and UiRpc, where runs are grouped by `runGroup`. repos/effect/packages/effect/src/ui/UiHttpApi.ts:482-484
- `UiHttpApi` and `UiRpc` query options do not declare `server`, though the docs say cache options follow `Query.Service`; the project keeps its query off the server with `Component.provide(..., { server: false })`. repos/effect/packages/effect/src/ui/UiHttpApi.ts:372 against 434-454; UiRpc.ts:328-345; apps/web/features/health/health-panel.ts:60-68
- Refetching an infinite list of 30 pages is 30 sequential requests; `$.reset` keeps it small. repos/effect/packages/effect/src/ui/Query.ts:1025-1032
- In InfiniteService write `items` before `key`, or the item type is inferred as unknown. repos/effect/packages/effect/src/ui/Query.ts:1023-1024
- A query name must be unique in a cache: the first definition wins and the second is only reported by console.warn. repos/effect/packages/effect/src/ui/Query.ts:1828-1840
- `refetchInterval: 5` throws: a bare number under 1000 is rejected, use a string such as "500 millis". repos/effect/packages/effect/src/ui/Query.ts:110-116
- Server page state holds every settled query and must be treated as public; persisted entries are not cleared on sign-out, so put the user id in `prefix`. repos/effect/ai-docs/src/90_ui/09_server/10_server-rendering.ts:42-45; repos/effect/packages/effect/src/ui/QueryPersistence.ts:27-28

## Options

- Preview while a detail loads: a shared `UiAtom` slot (the guide's way, keeps a partial card out of the full entity's cache) or the kept previous Success (no code, but it shows the previous item) or `Router.prefetch` on hover (often no loading state at all, costs requests for links never followed).
- After a write: `invalidates` alone (simplest, one extra request, the new value shows after the refetch), plus `optimistic` (instant, needs a pure patch), plus `writes` (stores the server's answer, saves the refetch of that entry, needs the endpoint to return the entity).
- When `update` needs the refetched data with the success message: `Command.afterRefetch(budget)`, at the cost of a later success message and of `h.isRunning` staying true meanwhile.
- Invalidation style: Command `invalidates` (declared on the write, visible in story tests) or `reactivityKeys` with `Reactivity.mutation` (published only on success, needs the Reactivity service). The docs say to pick one per query.
- Defining a query against an API: `UiHttpApi`/`UiRpc` (least code, error type includes the client error, no `server` option) or a hand-written `Query.Service` over a domain service such as `Notes.layerHttp` or the domains example (own error types, a seam for fakes, more code).
- Pagination: `page` in the args of an ordinary query (each page cached apart, URL-friendly) or `InfiniteService` (one growing entry, refetched page by page).

## Unverified

- The React, React Query and Next.js side of each comparison is from general knowledge, not checked against their sources.
- The absence of any Suspense-like feature rests on a text search and on reading Query, Component options and View.Child, not on a proof over the whole package.
- The vendored test suite was not run; tests are cited as text. What I ran is one probe (effect 4.2.1, TestHost, TestClock) covering args switch, interruption, failed refetch, retry, optimistic success and failure, and a defect.
- Not run: infinite queries, stream queries, persistence, prefetch, server rendering and hydration, UiHttpApi and UiRpc; these come from doc comments and code.
- That server output is not streamed late into the HTML is my reading of the server guide's budget comment; HtmlServer.ts was not read for it.
- Whether passing `server: false` to UiHttpApi.QueryService through an untyped options object works at run time: the code forwards the rest of the options (UiHttpApi.ts:273-286), but I did not run it.
- examples/ui/auth holds no Query; it loads the session through a service in the root props and uses Commands, so it teaches guards more than data. Read in part (App.ts:1-130, SessionStore.ts).

## Reading order

1. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/apps/web/features/health/health-panel.ts`: The smallest real query, in the owner's own project: definition, view branches, Layer
2. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/repos/effect/ai-docs/src/90_ui/fixtures/notes/queries/GetNote.ts`: The shape of a query class over a service, with tags and typed errors
3. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/repos/effect/ai-docs/src/90_ui/fixtures/notes/services/Notes.ts`: Where the I/O lives, and the choice between a typed error and a defect
4. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/repos/effect/ai-docs/src/90_ui/04_data/10_component-queries.ts`: The core guide: args, queryMany, debounce, disabling, waiting, onChange
5. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/repos/effect/ai-docs/src/90_ui/fixtures/pages/notes/NotePage.ts`: Typed errors in a view, and the child failure boundary beside a query
6. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/repos/effect/ai-docs/src/90_ui/fixtures/pages/search/SearchPage.ts`: Search and pagination with the URL as the only state
7. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/repos/effect/ai-docs/src/90_ui/01_basics/40_command-results.ts`: Writes: results as messages, Command.match, who owns a run
8. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/repos/effect/packages/effect/test/ui/fixtures/users.ts`: The compact optimistic, writes and invalidates example (lines 133-166); the guides show optimistic only for streams
9. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/repos/effect/examples/ui/interrupting-commands/src/Uploads.ts`: group, switch and Command.interrupt in a whole app
10. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/repos/effect/ai-docs/src/90_ui/04_data/40_preview-from-list.ts`: List to detail without a blank screen, dropPrevious
11. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/repos/effect/ai-docs/src/90_ui/04_data/20_stream-queries.ts`: Server-pushed data in the same cache
12. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/repos/effect/ai-docs/src/90_ui/04_data/30_stream-writes.ts`: The hardest case, optimistic writes over a stream; read last
13. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/repos/effect/examples/ui/domains/src/App.ts`: A full app: dependent queries, ranges by queryMany, a retry button (lines 98, 222-248, 899-931)
14. `/Users/v/lab/app-template/.claude/worktrees/effect-ui/repos/effect/packages/effect/src/ui/Query.ts`: Reference only: the doc comments at lines 376-490, 981-1078, 1326-1428, 1590-1605
