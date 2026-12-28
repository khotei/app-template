/**
 * A stub of `fetch`: it answers with `respond`, for `FetchHttpClient.Fetch` provided to a test's
 * effect in place of a stubbed global `fetch`. Bun types `fetch` with a `preconnect`, which no
 * client of the web calls, so it is a no-op here, as in Effect's own `FetchHttpClient` test.
 */
export const buildFetch = (
  respond: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
): typeof globalThis.fetch => Object.assign(respond, { preconnect: () => {} })

/** A scripted sequence of `fetch`: each call takes the next of `answers`, one call more fails. */
export const buildFetchInTurn = (
  answers: ReadonlyArray<() => Promise<Response>>,
): typeof globalThis.fetch => {
  const rest = [...answers]

  return buildFetch(async () => {
    const answer = rest.shift()

    return answer === undefined
      ? Promise.reject(new Error('one call more than the case answers'))
      : answer()
  })
}
