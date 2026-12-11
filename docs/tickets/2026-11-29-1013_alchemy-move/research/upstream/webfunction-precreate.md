<!-- Draft, not filed: upstream issues are collected until the lab's focus on them (lab.md › Knowledge). -->

Title: AWS.Lambda.WebFunction has no precreate, so two WebFunctions cannot bind each other's URL

🤖 **Claude:**

## What happens

In `2.0.0-beta.87` (not checked on `main`), `AWS.Lambda.Function` has a `precreate`
(`packages/aws/src/Lambda/Function.ts:3051`), but `AWS.Lambda.WebFunction`'s provider has
`diff`, `read`, `reconcile` and `delete` and no `precreate`
(`packages/aws/src/Lambda/WebFunction.ts:1120-1421`).
So when two `WebFunction`s each need the other's URL, the plan refuses the cycle on a fresh stage
(`packages/alchemy/src/Plan.ts:2429`):

```
UnsatisfiedResourceCycle: Circular dependency detected that cannot be resolved: [<a>, <b>].
Resources lacking a precreate handler: [<a>, <b>]. All resources in a dependency cycle must
implement precreate to allow early signaling.
```

The guide on circular bindings (`website/src/content/docs/infrastructure-as-effects/circular-bindings.mdx`)
says each provider's `precreate` reserves the resource and its URL, so the cycle reads as supported.

## Where it hurts

A web front and its API, each a `WebFunction`, is the common case: the web needs the API's URL
to call it, and the API needs the web's URL for its CORS origin.

```ts
const api = yield* ApiFunction
const web = yield* WebFunction
yield* web.bind`Env(${api})`({ env: { API_URL: api.url } })
yield* api.bind`Env(${web})`({ env: { CORS_ORIGIN: web.url } }) // refused on a fresh stage
```

Today the API's side must come from a setting per stage (a known domain, or `*`).

## Repro

1. A stack with two `WebFunction`s, each bound the other's `url` as above, under `alchemy dev`
   on floci.
2. Deploy to a stage that has no state yet.
3. The plan dies with `UnsatisfiedResourceCycle`, both functions listed as lacking a precreate.

## Proposal

A `precreate` on `WebFunction` like `Function`'s: create the execution role, a stub function and
its URL from the unresolved props, so the URL is known before either reconcile runs, and the
second pass wires each one's env.
