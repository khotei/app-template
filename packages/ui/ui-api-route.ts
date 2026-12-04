const prefix = '/api'

/**
 * The api's paths on the web's own origin, which the page calls it under: `prefix` the client's
 * base; the paths a router sends on to the api, the prefix's own and those below it, as a glob
 * (`pattern`) and as a regular expression over a path with its query (`match`), for the router
 * that takes each; and `rewrite` what takes the prefix off, so the api's own routes stay as they
 * are (`/api/health` reaches it as `/health`).
 */
export const apiRoute = {
  prefix,
  pattern: `${prefix}/*`,
  match: `^${prefix}(/|\\?|$)`,
  rewrite: { regex: `^${prefix}/?`, to: '/' },
} as const
