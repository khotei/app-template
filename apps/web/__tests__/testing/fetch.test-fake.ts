/**
 * A stub of `fetch`: it answers with `respond`, for `FetchHttpClient.Fetch` provided to a test's
 * effect in place of a stubbed global `fetch`. Bun types `fetch` with a `preconnect`, which no client of the
 * web calls, so it is a no-op here, as in Effect's own `FetchHttpClient` test.
 */
export const buildFetch = (
  respond: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
): typeof globalThis.fetch => Object.assign(respond, { preconnect: () => {} })
