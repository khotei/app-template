# Alchemy upstream issues: summary (2026-12-03, beta.88 is still `latest`; floci-io 2.6.0, fork 2.4.0-alchemy.6)
38 entries: file 11, wait 11, drop 16. Of the first 33: 24 verified, 8 corrected, 1 unverified (A26); 5 new (M1-M5, M2 unverified). Nothing is fixed in a release newer than beta.88; `main` (2d1a78e640) fixes no cited defect (only Bucket.ts and Platform.ts differ).

File now (title drafts):
- A2 alchemy: "aws/lambda: Function URL, ALB and API Gateway handlers skip HTTP pre-response handlers (HttpRouter.cors headers lost)"
- A3 alchemy: "Platform: Config read in a Lambda init at plan becomes Lambda env and overrides bind({ env })"
- A4 alchemy: "aws/lambda: WebFunction has no precreate, so a two-WebFunction binding cycle fails (UnsatisfiedResourceCycle)"
- A8 alchemy: "drift --repair recreates missing resources from stale stored props (InvalidVpcID.NotFound)"
- A9 alchemy: "aws/local: alchemy-floci is recreated without warning on image or FLOCI_* mismatch, wiping every stage"
- A14 alchemy: "aws/secrets-manager: GetSecretValue at plan dies with 'Service not found: RuntimeContext'; type it like S3 (#4025)"
- A15 alchemy: "frontend-frameworks: NodeServe answers a thrown handler with error.stack in the 500 body"
- A16 alchemy (docs): "secrets-env.mdx says Redacted stays out of state; true only with stateEncryption"
- F1 floci-io/floci: "Lambda Function URL answers OPTIONS itself and ignores the URL's Cors config"
- F2 alchemy-run/alchemy (fork has issues off): "floci fork: CloudFront edge path blocks floci-hosted origins (BlockedOriginHostException)"
- F3 floci-io/floci: "JVM image ships quarkus-app twice (COPY then chown -R); use COPY --chown"

Watch:
- A1 https://github.com/alchemy-run/alchemy/issues/3753 (our comment, no reply) | A10 https://github.com/alchemy-run/alchemy/pull/2822 | A11 https://github.com/alchemy-run/alchemy/pull/2826
- A17 https://github.com/alchemy-run/alchemy/pull/2897 (+ #2888) | A18 https://github.com/alchemy-run/alchemy/pull/3751 | M4 https://github.com/alchemy-run/alchemy/issues/3288
- Local, no link: A19 (verified; traceparent fileable), A22 (one floci per tree), A25 (distilled peer effect ~4.1.7), M2 (asset race, unverified), M3 (15 s migration connect)

Drop: A5 (#3427 covers), A6 (#3849 exists), A7, A12, A13, A20, A21, A23, A24, A26, F4, F5 (fixed in floci-io 2.5.0), F6 (by design), O1 (ours), M1, M5 (Effect, not Alchemy).
Before filing: run `bun install` (the edited FunctionBundle.ts copy); update DR drafts for A4 and F2 (lines, target repo).

---

# Upstream issues hit by the alchemy-move lab (Alchemy 2.0.0-beta.88, floci 2.4.0-alchemy.6)

Compiled 2026-12-03, read-only; verified in a second pass the same day (each section's
**Check** line). Path shorthands:

- `T` = `.`
- `LAB` = `T/docs/tickets/2026-11-29-1013_alchemy-move/lab.md` (line numbers as of HEAD `a76db5dff7`; another agent is still committing, so lines shift)
- `DR` = `T/docs/tickets/2026-11-29-1013_alchemy-move/research/upstream/` (the drafts)
- `AL` = installed `alchemy@2.0.0-beta.88`: `T/node_modules/.bun/alchemy@2.0.0-beta.88+a62645f1b11bbcfc/node_modules/alchemy/src`
- `AW` = installed `@alchemy.run/aws@2.0.0-beta.88`, the unmodified copy: `T/node_modules/.bun/@alchemy.run+aws@2.0.0-beta.88+dc4358c3923aeaf3/node_modules/@alchemy.run/aws/src`
- `MAIN` = alchemy-run/alchemy `main` at `2d1a78e640` (2026-12-03T19:00Z), cited files fetched with
  `gh api repos/alchemy-run/alchemy/contents/<path>?ref=main` into `scratchpad/upstream-issues/alchemy-main/`
- `F6` = floci `alchemy-run/floci@2.4.0-alchemy.6`, fetched with `gh api repos/alchemy-run/floci/contents/<path>?ref=2.4.0-alchemy.6` into `scratchpad/upstream-issues/floci-6/`

**Read this first (restored 2026-12-03: both copies match again).** The copy of `@alchemy.run/aws` that `runtime/` resolves
(`…@alchemy.run+aws@2.0.0-beta.88+73562f4af04f8ea1`) has been edited in place. `diff -rq` against
the other beta.88 copy differs only in `src/Lambda/FunctionBundle.ts` and `lib/Lambda/FunctionBundle.js`.
The edited copy lacks the line `if (moduleId.startsWith("@aws-sdk/")) return true;` (the file's
mtime is 18:50 today; the pristine copy's is 14:07). I assume a probe for #3753 made this edit. Line citations
below use the pristine copy. Until `bun install` restores that file, a run in this tree bundles
`@aws-sdk`.

**Release check (second pass).** `gh release list -R alchemy-run/alchemy --limit 15` lists
`v2.0.0-beta.88  Latest  2026-12-03T02:41:20Z`; `npm view alchemy dist-tags` gives
`{ next: '2.0.0-beta.72', latest: '2.0.0-beta.88' }`, `@alchemy.run/aws` and
`@alchemy.run/frontend-frameworks` the same `latest`. So no newer release fixes anything here.
`main` is 35 commits past `chore(release): 2.0.0-beta.88` (`2de9f7785a`). Of the 20 cited files,
`diff` against `MAIN` changes only `S3/Bucket.ts` (adds `defaultStorageClass`) and `Platform.ts`
(adds sandbox `Gateway`); neither touches a cited defect. One `main` commit bears on A14: PR #4025
(`0b70a296d8`, "S3 bindings require RuntimeContext"). floci: `gh release list -R floci-io/floci`
→ `2.6.0 Latest 2026-11-30`; alchemy-run/floci has no releases, its newest tag `2.4.0-alchemy.6`
is `4bfeedbb9e`, and `gh api repos/alchemy-run/floci/compare/2.4.0-alchemy.6...main` →
`identical ahead=0 behind=0`. **alchemy-run/floci has issues disabled** (`gh issue list -R
alchemy-run/floci` → "the 'alchemy-run/floci' repository has disabled issues").

LAB moved on: HEAD is now `9ef9a51283` (L8.151) and `lab.md` has 3033 lines, so the LAB line
numbers below (from `a76db5dff7`) are approximate; the Later lines are cited by their text.

State on 2026-12-03: `make preview` is gone (L8.146 `f3127d2e7e`, L8.148 `a76db5dff7`;
LAB:2010-2025). `make dev` runs the api, the worker and the web as host processes over floci, and
`make deploy` runs the Lambdas on AWS. The owner is also weighing a move to Cloudflare, and the
Router work is paused (LAB:2017). So most "floci runs the Lambdas" problems no longer block us.

## Watch list

What we filed or follow, checked 2026-12-04, and what to do when each fix reaches a release
(Alchemy's latest is v2.0.0-beta.88, 2026-12-03; floci-io's 2.6.0, 2026-11-30; Alchemy pins
`ghcr.io/alchemy-run/floci:2.4.0-alchemy.6`). Each release of Alchemy comes in as its own PR to
`main`, as beta.88 did.

A row marked `— (dropped)` waited on the goal that
[roadmap 37](../../../../knowledge/roadmap.md#37-dev-as-deploy) left under Out of scope on
2026-12-04 (the deploy's Router, a domain and https in dev; the deployed web run locally): the
row stays for its link, and nothing of ours is retried at its release.

| id | upstream | state | blocks for us | on release |
|---|---|---|---|---|
| A2 | alchemy#4079 | fixed, PR #4092 merged | nothing (`runAsRequestRoot` works around it) | drop `runAsRequestRoot` (`runtime/functions/api.function.ts:55`), check `Set-Cookie` |
| A4 | alchemy#4081 | fixed, PR #4089 merged | nothing since P7 | — |
| F1 | floci-io#10138 | fixed, floci-io#10142 merged | nothing since P7 | — |
| A8 | alchemy#4080 | PR #4090 open (`fix(core)!`, breaking) | `make dev`'s `drift --repair` after a lost floci | read what breaks, upgrade |
| F2 | alchemy#4082 | alchemy-run/floci#39 open | nothing since the goal was dropped (a local run of the deploy's web, with A7) | — (dropped) |
| A1 | alchemy#3753 (our comment) | assigned, no PR | the api as a `WebFunction` | may move the api back to `WebFunction` |
| A7 | alchemy#4100 | open | nothing since the goal was dropped (a local run of the deploy's web, `dev: { mode: "preview" }`) | — (dropped) |
| N3 | alchemy#4101 | open | renaming `DOMAIN` on a live stage together with its zone | until then rename the certificate's id |
| N2 | alchemy#4102 | open | nothing since the goal was dropped (the Router on a domain in dev, its zone in the same stack) | — (dropped) |
| N1 | alchemy#4103 | open (PR #3043 covers it) | nothing (`Struct.pick` in `runtime/resources/web.resource.ts`) | pass the Router whole |
| F7 | alchemy#4104 | open | nothing since the goal was dropped (the Router on a `.localhost` domain in dev) | — (dropped) |
| F8 | alchemy#4105 | open | nothing since the goal was dropped (any https domain in a browser in dev) | — (dropped) |
| F9 | alchemy#4106 | open | nothing since the goal was dropped (HMR through the Router in dev) | — (dropped) |

## Summary

| id | title | upstream state (rechecked) | check | fixed in | recommendation |
|---|---|---|---|---|---|
| A1 | Bundler always externalizes `@aws-sdk/*`, so a Web Function cannot load | alchemy#3753 OPEN, 1 comment (ours) | VERIFIED | — | wait |
| A2 | Function URL handler runs no pre-response handlers | filed alchemy#4079 (2026-12-04) | VERIFIED | — | fixed upstream by alchemy#4092 (`d34f7d08a0`, merged 2026-12-04), not released after beta.88; since P7 it bites through the identity cookie, until the upgrade |
| A3 | Config hook copies each `Config` an init reads into the Lambda env, above bound env | none | VERIFIED, re-rated 2026-12-04 | — | by design, not filed |
| A4 | `WebFunction` has no `precreate` | filed alchemy#4081 (2026-12-04) | VERIFIED | — | fixed upstream by alchemy#4089 (`13abc8be8c`, merged 2026-12-04), not released after beta.88; no longer reaches us since P7: the api is a `Function` and no two Lambdas bind each other |
| A5 | `WebFunction` is not rebuilt under `alchemy dev` | #3427 OPEN, PR #3516 OPEN | VERIFIED | — | drop |
| A6 | `WebFunction` has no log retention | #3849 OPEN | VERIFIED | — | drop |
| A7 | A framework site has no emulator mode | filed alchemy#4100 (2026-12-04, feature: `dev: { mode: "preview" }`) | VERIFIED | — | filed; needs alchemy-run/floci#39 for server routes |
| A8 | `drift --repair` recreates from stale props | filed alchemy#4080 (2026-12-04) | VERIFIED | — | file issue |
| A9 | Shared `alchemy-floci` recreated on image or `FLOCI_*` mismatch, wiping every stage | none | VERIFIED | — | file issue |
| A10 | Floci state lost on restart; the bucket skips its create | #2724 OPEN (0 comments), PR #2822 OPEN | CORRECTED (line) | — | wait |
| A11 | Emulated Router keeps only the last `Set-Cookie` | #2197 OPEN, PR #2826 OPEN | VERIFIED | — | wait |
| A12 | Router gaps (host, cache policy, `originPath`) | none | VERIFIED | — | drop |
| A13 | `SQSQueueEventSource` consume-or-die | none | VERIFIED | — | drop |
| A14 | `GetSecretValue` dies at plan | none; `main` PR #4025 types S3 bindings with `RuntimeContext` | CORRECTED (framing) | — | file issue (reframed) |
| A15 | Node serve entry answers a crash with `error.stack` | none | VERIFIED | — | file issue |
| A16 | Docs say a `Redacted` value stays out of state | none | CORRECTED (line, opt-in encryption exists) | — | file issue (docs) |
| A17 | `Command.Dev` lacks `NODE_EXTRA_CA_CERTS` | related #2888 OPEN, PR #2897 OPEN | CORRECTED (upstream found) | — | wait |
| A18 | `@alchemy.run/test` ignores `dotAlchemy` | #3750 OPEN, PR #3751 OPEN | VERIFIED | — | wait |
| A19 | `QueueEventSource` filters no ARN; `SendMessage` writes no `traceparent` | none (PR #3207 covers RPC only) | CORRECTED (now verified at beta.88) | — | wait |
| A20 | `ALCHEMY_DEV_ONCE` hangs after a failed apply | none | VERIFIED | — | drop |
| A21 | `alchemy dev` re-plans on any save; SIGINT orphan | none | VERIFIED (orphan UNVERIFIED) | — | drop |
| A22 | One floci per worktree | PR #3916 MERGED 2026-12-01 (env part) | VERIFIED | beta.88 (env part only) | wait |
| A23 | RDS create waits a whole 10 s poll | not searched | VERIFIED (`DBInstance.ts:1700` same at beta.88) | — | drop |
| A24 | `Bootstrap/*` exports point types at `src/` | #3492 CLOSED, PR #3532 MERGED | VERIFIED | `alchemy` package only | drop |
| A25 | distilled's peer `effect ~4.1.7` against `~4.2.0` | not searched | VERIFIED (npm) | — | wait |
| A26 | Lambda on Bun; IAM user per host process | none | UNVERIFIED (citations not rechecked) | — | drop |
| F1 | floci Function URL answers `OPTIONS` itself, ignores `Cors` | filed floci-io#10138 (2026-12-04) | VERIFIED (floci-io 2.6.0 and main) | — | filed; no longer reaches us since P7 (no preflight) |
| F2 | floci CloudFront edge path blocks floci-hosted origins | filed alchemy#4082 (2026-12-04) | CORRECTED (target repo) | — | filed; fix in alchemy-run/floci#39 (open, 2026-12-04); `make dev` uses Vite's proxy since P7, not the Router |
| F3 | floci JVM image ships the app twice | none | VERIFIED (2.6.0 `Dockerfile:49-50`) | — | file issue (floci-io) |
| F4 | floci Lambdas ignore host `HTTPS_PROXY` | none | VERIFIED (no forwarding in `Local/`) | — | drop |
| F5 | X-Ray `POST /TraceSegments` answers 500 | floci-io PR #7733 MERGED 2026-11-11 | CORRECTED | floci-io 2.5.0 (I assume; not in the fork) | drop |
| F6 | floci skips a taken 5432; RDS container outlives destroy | none | CORRECTED (by design, line) | — | drop |
| O1 | Api init killed at the default 128 MB | n/a (ours) | VERIFIED | — | drop |
| M1 | `runProcess` handles no SIGINT/SIGTERM (no finalizers on Ctrl-C) | not searched | NEW, VERIFIED | — | drop |
| M2 | Web Lambda and its asset upload reconcile in parallel (403 race), `FrameworkSite` too | not searched | NEW, UNVERIFIED | — | wait |
| M3 | Deploy-time migrations use a fixed 15 s connect timeout | not searched | NEW, VERIFIED | — | wait |
| M4 | Bindings for a process Alchemy does not deploy | #3288 OPEN | NEW, VERIFIED | — | wait |
| M5 | `effect/ui` `HtmlServerVite` never reloads the browser on a server-only save | Effect, not Alchemy | NEW, VERIFIED (ours: `apps/web/vite.config.ts:8`) | — | drop |
| F7 | floci: a `.localhost` alias of a distribution with a function answers S3 `NoSuchBucket` (edge filter sets no routed marker) | filed alchemy#4104 (2026-12-04; alchemy-run/floci has issues disabled) | VERIFIED (run) | — | filed; blocks the Router on a local domain |
| F8 | floci: over HTTP/2 the function event has no `host`, the Router's function throws, 502 | filed alchemy#4105 (2026-12-04) | VERIFIED (run) | — | filed; blocks any https domain in a browser |
| F9 | floci: a WebSocket handshake skips the viewer-request function (placeholder origin) or loses `Upgrade` on the edge port | filed alchemy#4106 (2026-12-04) | VERIFIED (run) | — | filed; blocks HMR through the Router |
| N1 | `Router` not assignable to `domain: { router }` under `exactOptionalPropertyTypes` | filed alchemy#4103 (2026-12-04); open PR #3043 covers it | VERIFIED (tsc) | — | filed; we pass `Struct.pick` |
| N2 | `domain.hostedZoneId` is `string`, not `Input<string>` | filed alchemy#4102 (2026-12-04) | VERIFIED (tsc, run with a cast) | — | filed; matters only for a zone in the same stack |
| N3 | ACM `Certificate` plans an update and keeps the old name when another prop is unresolved | filed alchemy#4101 (2026-12-04) | VERIFIED (run, no cast) | — | filed; check before renaming `DOMAIN` on a live stage |
| N4 | A framework site's dev server that exits is never started again under `alchemy dev` | none; not searched | NEW, VERIFIED (run, 2026-12-04) | — | wait: not filed, its section is the draft; until then a restart of `make dev` |

Count by recommendation (second pass): file issue 11 (A2, A3, A4, A8, A9, A14, A15, A16, F1, F2,
F3), wait 11 (A1, A10, A11, A17, A18, A19, A22, A25, M2, M3, M4), drop 16 (A5, A6, A7, A12, A13,
A20, A21, A23, A24, A26, F4, F5, F6, O1, M1, M5), total 38.

First-pass count: file issue 11, wait 8, drop 14, total 33.

Searches run (each `gh search issues --repo <r> "<q>" --include-prs`): on alchemy-run/alchemy,
"pre-response handlers lambda", "function url cors", "WebFunction precreate",
"UnsatisfiedResourceCycle", "FrameworkSite floci", "drift repair", "SQSQueueEventSource", "floci
recreate container", "Router host routing", "Router originPath", "Router cache policy", "config hook
lambda env", "ALCHEMY_DEV_ONCE", "NoSuchBucket floci", "Redacted state plaintext", "GetSecretValue
RuntimeContext", "error.stack NodeServe", "dotAlchemy", "Bootstrap types src", "QueueEventSource
filter", "traceparent SendMessage", "NODE_EXTRA_CA_CERTS Command.Dev", "HTTPS_PROXY floci",
"memorySize default 128 floci", "alchemy dev SIGINT orphan", "dev replan every save". On
floci-io/floci: "lambda url OPTIONS", "CORS function url", "preflight", "edge port web function",
"blocked address", "chown Dockerfile", "HTTPS_PROXY lambda", "exit 137 lambda memory". On
alchemy-run/floci: "OPTIONS", "blocked", "cors". None of these found a match except the
ones named in the table. GitHub search is keyword-based, so a match worded differently may exist.

---

## A1. The bundler always externalizes `@aws-sdk/*`, so a Web Function cannot load

- **Check (second pass):** VERIFIED. `AW/Lambda/FunctionBundle.ts:185` and `MAIN` `packages/aws/src/Lambda/FunctionBundle.ts` (no diff) keep `if (moduleId.startsWith("@aws-sdk/")) return true;`. The edited copy (`…+73562f4af04f8ea1`) has no `aws-sdk` line (`grep -n aws-sdk` → nothing; mtime `3 Dec 18:50` vs `14:07`). `gh issue view 3753` → `OPEN 2026-12-03T16:25:25Z … comments=1 last=<owner> 2026-12-03T16:12:25Z` (ours only, no maintainer reply). Fixed in: —.

- **Component:** Alchemy AWS provider.
- **What happens:** an api `WebFunction` whose bundle reaches `@aws-sdk` (through `@effect-aws`)
  deploys, then every request answers 502 with `Runtime.ImportCodeError: Cannot find package
  '@aws-sdk/client-s3'` (LAB:1945, commit `5c6c5b77f8`).
- **Why:** `AW/Lambda/FunctionBundle.ts:185` has `if (moduleId.startsWith("@aws-sdk/")) return true;`
  before the user's `external`, and `WebFunction` uses the same bundler. A Web Function's runtime
  ships no SDK (LAB:1942-1944: the AWS web-functions page; floci mirrors it with
  `NODE_PATH=/var/task`). The vendored `T/repos/alchemy/packages/aws/src/Lambda/FunctionBundle.ts:185`
  has the same line. The installed copy that `runtime/` uses was edited locally (see the top).
- **How we hit it:** P3, L8.138-L8.139, under `make preview` (LAB:1938-1963).
- **Workaround:** the api is an `AWS.Lambda.Function`, whose Node runtime provides the SDK
  (`T/runtime/functions/api.function.ts:78-90`). Cost: one request per environment, and the request
  root of A2.
- **Impact now:** costs. The api stays a `Function` on `make deploy`.
- **Upstream:** https://github.com/alchemy-run/alchemy/issues/3753 OPEN (updated
  2026-12-03T16:25Z). Our comment: https://github.com/alchemy-run/alchemy/issues/3753#issuecomment-7384447602.
  No cross-referenced PR (timeline API).
- **Draft:** none. The comment stands in for one.
- **Recommendation:** wait. When it lands, move the api back to `WebFunction` (LAB Later, "api back
  to `WebFunction` once alchemy-run/alchemy#3753…").

## A2. The Function URL handler runs no pre-response handlers

- **Check (second pass):** VERIFIED. `AW/Lambda/HttpServer.ts:76-81` pipes `Http.safeHttpEffect, withInvocationDeadline(), annotateRequestSpan, HttpMiddleware.tracer`; `grep -n toHandled` there → nothing; no diff on `MAIN`. Search "pre-response", "HttpEffect.toHandled" again: only Cloudflare items (#178, #2977, #3468, all closed). Fixed in: —.

- **Component:** Alchemy AWS provider.
- **What happens:** `HttpRouter.cors(...)` served from an `AWS.Lambda.Function` answers a `GET`
  that carries the web's `Origin` without `access-control-allow-origin`. Before our fix, a
  failed request (404, 500) lost them as well (L8.141, LAB:1964-1976).
- **Why:** `makeFunctionHttpHandler` (`AW/Lambda/HttpServer.ts:55-104`) runs the handler through
  `Http.safeHttpEffect`, `withInvocationDeadline`, `annotateRequestSpan` and `HttpMiddleware.tracer`
  (`:76-81`), and never through `HttpEffect.toHandled`. The ALB and API Gateway branches beside it
  do the same. Effect's CORS middleware appends its headers as a pre-response handler, which only a
  request root applies (draft's reading).
- **How we hit it:** L8.139 under `make preview`. Later L8.141 found the failure path (hunt).
- **Workaround:** `runAsRequestRoot` runs the routes as a request root through `HttpEffect.toHandled`
  (`T/runtime/functions/api.function.ts:47-73`). Cost: I assume a second `http.server` span when a
  tracer is installed (LAB Later; not run).
- **Impact now:** costs, small. The workaround stays while the api is a `Function` on deploy.
- **Upstream:** none found. https://github.com/alchemy-run/alchemy/issues/402 is CLOSED
  (2026-05-30) and covers the same class on the Cloudflare Worker.
- **Draft:** DR/function-url-pre-response-handlers.md. It cites `:55-104`, which still matches beta.88.
- **Filed:** https://github.com/alchemy-run/alchemy/issues/4079 (2026-12-04), linking #402.

## A3. The config hook copies each `Config` value an init reads into the Lambda's env

- **Check (second pass):** VERIFIED. `AL/Platform.ts:612-633` and `:703-707` as quoted. `MAIN` `Platform.ts:648-652` still calls `ctx.set(key, output)`, now under `Gateway.ProgramConfig` (sandbox gateways), so not fixed. The LAB Later line on `ANTHROPIC_API_KEY` still cites `Platform.ts:572-577` (beta.87). Fixed in: —.

- **Component:** Alchemy core (`Platform`).
- **What happens:** during plan, every `Config` an init reads is stored with `ctx.set(key,
  Output.literal(Redacted.make(value)))`. That env is then spread *after* the props' `env`, so it
  wins over values bound through `bind({ env })`, and a value missing at plan fails the deploy
  with a `ConfigError`. Correction (2026-12-04): the value is `Redacted`, and since beta.88
  (#3741/#3744) a Lambda keeps its `Redacted` env in an SSM `SecureString` (`ALCHEMY_SECRET_ENV`,
  `AW/Lambda/Function.ts:1976` `separateSecretEnv`), not in its plain environment; earlier lines
  of this file and of the lab saying "the Lambda's env as plain text" are wrong at beta.88. It
  stays plain text only in the state, without `stateEncryption` (A16). Re-rated: by design; our
  conflict was one key read both by the init and bound, so not filed.
- **Why:** `AL/Platform.ts:612-633` (the plan-phase `ConfigProvider`) and `AL/Platform.ts:703-707`
  (`env: { ...props?.env, ...runtimeContext.env }`).
- **How we hit it:**
  - L7 and L8 (the "Nothing checks that the stack yields `AnthropicApiKey` before the worker
    Lambdas" line in LAB Later).
  - `SqsFromBindings` reading queue URLs at plan would overwrite the bound URLs (gone since
    L8.233: the api's Lambda sends over `AWS.SQS.SendMessage(queue)`, which reads no `Config`).
  - `FLOCI_ENDPOINT` (moot since L8.147).
  - The `WORKTREE_N` redaction side effect (LAB Later, "The secrets reach `Command.Dev`'s env
    unredacted").
- **Workaround:**
  - Settings read on an invocation's first statement, never by the init:
    `T/runtime/resources/database.resource.ts` (`PgClientPerInvocation`); the queues' stand-in
    went with the binding (L8.233), the api's pool's with its pool per invocation (L8.234).
  - Secrets read over a binding at runtime: `T/runtime/resources/anthropic.resource.ts:28-55`.
  - The rule in `T/runtime/CLAUDE.md` (settings provided outside the init).
- **Impact now:** costs. Every new Lambda setting needs this care.
- **Upstream:** none found ("config hook lambda env").
- **Draft:** none.
- **Recommendation:** file issue. Ask for an opt-out, or for bound env to win over hooked
  reads, or at least for docs. Our case: a value read only to build a client at plan becomes Lambda
  env and overrides the binding.

## A4. `WebFunction` has no `precreate`

- **Check (second pass):** VERIFIED. `grep -c precreate AW/Lambda/WebFunction.ts` → `0`; `AL/Plan.ts:2463` holds "Resources lacking a precreate handler"; no diff on `MAIN`. Fixed in: —.

- **Component:** Alchemy AWS provider.
- **What happens:** two `WebFunction`s bound to each other's URL fail on a fresh stage with
  `UnsatisfiedResourceCycle: … Resources lacking a precreate handler: [...]`.
- **Why:** `grep -c precreate AW/Lambda/WebFunction.ts` gives 0. `Function` has one at
  `AW/Lambda/Function.ts:3520`. The message comes from `AL/Plan.ts:2463`.
- **How we hit it:** the web ↔ api CORS origin (LAB Later, "Upstream draft: `AWS.Lambda.WebFunction`
  has no `precreate`…").
- **Workaround:** `CORS_ORIGIN: '*'` as a setting, with URLs passed one way only (`T/runtime/CLAUDE.md`,
  "in one direction only").
- **Impact now:** low. The api is now a `Function`, which has `precreate`, so the cycle may plan
  (LAB Later; not run). The web is still a `WebFunction` (`T/runtime/resources/web.resource.ts:44`).
- **Upstream:** none found.
- **Draft:** DR/webfunction-precreate.md. It cites beta.87 lines; recheck `WebFunction.ts:1120-1421`
  and `Plan.ts:2429` (now `:2463`) before filing.
- **Recommendation:** file issue. The guide `circular-bindings.mdx` presents the cycle as
  supported.

## A5. `WebFunction` is not rebuilt under `alchemy dev`

- **Check (second pass):** VERIFIED. `gh issue view 3427` → `OPEN 2026-11-15`; `gh pr view 3516` → `OPEN upd=2026-11-20`. Fixed in: —.

- **Component:** Alchemy AWS provider and CLI dev.
- **What happens:** under `make dev`, a save of the client edited no `/client.js` and logged no
  reload in 30 s (LAB Later, the "Under `make dev` a save of the web's client…" line).
- **Why:** only `Function` has a dev watch loop (draft: `Local/Local.ts:19-24`,
  `Providers.ts:1416`, beta.87 lines).
- **How we hit it:** pieces 7 and 8 of L5 and L8.
- **Workaround:** the web runs as a Vite `Command.Dev` under `make dev` (L8.62, L8.75).
- **Impact now:** none. Preview is removed, and the dev web is a process.
- **Upstream:** https://github.com/alchemy-run/alchemy/issues/3427 OPEN and PR
  https://github.com/alchemy-run/alchemy/pull/3516 OPEN (updated 2026-11-20).
- **Draft:** DR/webfunction-dev-rebuild.md. LAB says it is not filed because #3427 covers it.
- **Recommendation:** drop. Optionally add a line about `this.addWatchFile` to #3427.

## A6. `WebFunction` log retention

- **Check (second pass):** VERIFIED. `gh issue view 3849` → `OPEN 2026-11-28T09:31:24Z`, 0 comments. Fixed in: —.

- **Component:** Alchemy AWS provider.
- **Upstream:** https://github.com/alchemy-run/alchemy/issues/3849 OPEN.
- **Detail:** we did not hit it in a run. It comes from the seed list, and no LAB line names it.
  Impact now: none.
- **Recommendation:** drop (watch #3849 only for `aws-deployment`).

## A7. A framework site has no emulator mode

- **Check (second pass):** VERIFIED. `AW/Website/FrameworkSite.ts:277-279` reads `ProviderModePolicy` once; no diff on `MAIN`. Fixed in: —.

- **Component:** Alchemy AWS provider.
- **What happens:** `AWS.Website.EffectUI(...).pipe(Alchemy.remote())` in a dev stack fails with
  `CredentialsRequired: AWS credentials are required…` for the bucket, distribution and server
  (draft, run on 2026-12-03).
- **Why:** `AW/Website/FrameworkSite.ts:277-279` reads `ProviderModePolicy` once
  (`isLocal = ctx.dev && remoted !== true`).
- **How we hit it:** L8.119, option D of the blocked attempt (LAB:1780-1804).
- **Workaround:** the pieces are composed by hand (`Website.Server` under `remote()`, a
  `WebFunction`, an `SsrSite`) in `T/runtime/resources/web.resource.ts:24-60`.
- **Impact now:** none for dev. Preview is gone. On `make deploy` the hand-composed site still
  differs from `EffectUI` (it uses `SsrSite`, not `makeKvSite`).
- **Upstream:** none found.
- **Draft:** DR/framework-site-emulator-mode.md.
- **Recommendation:** drop (moot without preview). Revisit if an emulator preview comes back.

## A8. `drift --repair` recreates from stale props

- **Check (second pass):** VERIFIED. `AL/Drift.ts:318` `news: old.props` and `:350-351` `news`/`olds: old.props`; no diff on `MAIN`. Fixed in: —.

- **Component:** Alchemy core.
- **What happens:**
  ```
  Plan: 26 to create
  [network/Vpc] VPC created: vpc-0d62f82c
  [network/InternetGateway] fail — InvalidVpcID.NotFound: The vpc ID 'vpc-584600fd' does not exist
  ```
  The subnets stayed "creating" for 8 minutes (LAB:1741-1745).
- **Why:** `AL/Drift.ts:318` (`news: old.props`, missing resource) and `:350-351` (`news` and `olds`
  both `old.props`, drifted resource). Stored props hold resolved ids of resources that floci lost.
- **How we hit it:** Piece U, the beta.88 upgrade, after floci was recreated. It failed in `make dev`
  and in `make test-e2e`.
- **Workaround:** `make reset` and a fresh deploy. `make dev` and `make test-e2e` still run
  `drift --repair` first (`T/scripts/__tests__/stage/stage-command.test.ts:14,44`).
- **Impact now:** costs. Every floci recreate (A9) needs the owner's word to drop stages.
- **Upstream:** none found ("drift repair": only unrelated #3884, #3564, #2829 and others).
- **Draft:** DR/drift-repair-stale-props.md.
- **Recommendation:** file issue.

## A9. The shared floci container is recreated on a mismatch, wiping every stage

- **Check (second pass):** VERIFIED. `AW/Local/Floci.ts:49` default `2.4.0-alchemy.6`; `:603-622` `needsRecreate` (also on `published.exposed === true`, an older alchemy's bind); `:634-642` `docker rm -f`; `:181-186` `FLOCI_TLS_DIR` survives recreates; no diff on `MAIN`. Correction for LAB: the Later line "Upstream drafts: … floci is recreated silently" cites `Local/Floci.ts:547-574` (beta.87). Fixed in: —.

- **Component:** Alchemy AWS provider, `Local/Floci.ts`.
- **What happens:** `floci: recreating alchemy-floci (image ghcr.io/alchemy-run/floci:2.4.0-alchemy.3
  -> ghcr.io/alchemy-run/floci:2.4.0-alchemy.6, …)` (LAB:1738-1740). Every tree's stages are
  emptied, with no prompt.
- **Why:** `AW/Local/Floci.ts:605-622` (`needsRecreate`: a different image, different requested
  ports, or a different `FLOCI_*` env digest when the run asks for any), then `docker rm -f`
  (`:634-642`).
  - `FLOCI_*` forwarding: `:112-142`, added by PR #3916, merged and in beta.88.
  - `ALCHEMY_FLOCI_IMAGE` read: `:370-378`.
  - Default image: `:49`.
  - A run that asks for no `FLOCI_*` never recreates on env (`:616-620`).
- **How we hit it:** L2 (a bare `alchemy drift` without our image pin) and the beta.88 upgrade.
- **Workaround:**
  - No image pin since L5.6.
  - `T/runtime/CLAUDE.md:18-21`: never set `ALCHEMY_FLOCI_IMAGE`.
  - `make worktree-remove` refuses a tree that pins another image (LAB Later; also
    `T/docs/knowledge/aws.md:108-109`).
- **Impact now:** costs. Each Alchemy bump that changes the pinned image wipes all trees (followed by
  A8).
- **Upstream:** none found ("floci recreate container").
- **Draft:** none in DR. LAB Later lists it among the "Upstream drafts" line, but no file exists.
- **Recommendation:** file issue. Ask for a warning or confirmation, or a container name per
  image, or keeping state across recreate (`FLOCI_TLS_DIR` already survives, `:181-186`).

## A10. Floci state lost on restart; the bucket skips its create

- **Check (second pass):** CORRECTED. The beta.88 line is `AW/S3/Bucket.ts:2110-2111`: `const operation = output === undefined ? "create" : "update"; const resolved = output ?? (yield* ensureBucketExists({ id, news }));` (LAB's `:2110` is beta.87). `read` (`:1996-2008`) does return `undefined` on `NoSuchBucket`, so only `drift`/a refresh notices. `MAIN` changes `Bucket.ts` only for `defaultStorageClass`. `gh issue view 2724` → `OPEN, comments=0`: the comment LAB plans is not posted. `gh pr view 2822` → `OPEN upd=2026-11-11`. Fixed in: —.

- **Component:** Alchemy AWS provider.
- **What happens:** after a Docker restart, a redeploy fails `NoSuchBucket`, and the queues plan
  `noop` (LAB Later).
- **Why:** the bucket's reconcile skips create when state holds an output (LAB cites
  `repos/alchemy/packages/aws/src/S3/Bucket.ts:2110`, beta.87; not rechecked at beta.88).
- **Workaround:** `alchemy drift --repair` before each `make dev` and e2e run.
- **Impact now:** costs about 1.5 s per run (LAB Later, "about 1.5 s on a healthy stage"), and it
  breaks after A9 (see A8).
- **Upstream:** https://github.com/alchemy-run/alchemy/issues/2724 OPEN and PR
  https://github.com/alchemy-run/alchemy/pull/2822 OPEN (updated 2026-11-11).
- **Recommendation:** wait. LAB Later plans a comment on #2724 with our case. Drop the repair call
  when #2822 ships.

## A11. The emulated Router keeps only the last `Set-Cookie`

- **Check (second pass):** VERIFIED. `gh issue view 2197` → `OPEN, 1 comment (2026-10-10)`; `gh pr view 2826` → `OPEN upd=2026-11-11`. Fixed in: —.

- **Component:** Alchemy AWS provider (dev Router on floci).
- **Upstream:** https://github.com/alchemy-run/alchemy/issues/2197 OPEN and PR
  https://github.com/alchemy-run/alchemy/pull/2826 OPEN.
- **Detail:** we did not reproduce it. The seed names it, and LAB has no line. Impact now: none,
  as no Router is deployed (`git ls-files | xargs grep Website.Router` finds no use in code).
- **Recommendation:** wait. It matters if the Router work resumes.

## A12. Router gaps

- **Check (second pass):** VERIFIED. `AW/Website/Router.ts:207` `url,${kvNamespace}:${routeNs},,${…}`; `:217-225` metadata `domain, origin, rewrite`; `grep -n originPath` → nothing; `:245` "One behavior serves every attached site". The host reading stays my collector's assumption. Fixed in: —.

- **Component:** Alchemy AWS provider, `Website/Router.ts`.
- **Facts at beta.88:**
  - A url route's KV entry is `url,${ns}:${routeNs},,${pattern}`, with the third field empty
    (`AW/Website/Router.ts:207`). Reading the empty field as the host is my assumption; I did not
    read the edge function's parser.
  - A bucket route's metadata holds `domain`, `origin` and `rewrite` only (`:217-225`). `grep -n
    originPath AW/Website/Router.ts` finds nothing.
  - One `CachePolicy` serves every route (`:244-265`, the comment "One behavior serves every
    attached site").
- **How we hit it:** the Router design work before it paused (LAB:2017). No run on record.
- **Impact now:** none (paused, and a Cloudflare move is being weighed).
- **Upstream:** none found.
- **Draft:** none.
- **Recommendation:** drop for now. If the Router comes back, the `originPath` gap is the most
  concrete one to file.

## A13. `SQSQueueEventSource` consume-or-die

- **Check (second pass):** VERIFIED. `AW/Server/SQSQueueEventSource.ts:34` `Effect.forever(`, `:107` `Effect.exit`, `:124` `.pipe(Effect.orDie)`. Fixed in: —.

- **Component:** Alchemy AWS provider.
- **Why:** `AW/Server/SQSQueueEventSource.ts:34` (`Effect.forever`) … `:124` (`.pipe(Effect.orDie)`).
  Only the handler is caught (`:107`, `Effect.exit`).
- **Impact now:** none. We use no `SQSQueueEventSource`: the worker is a Lambda per queue, and dev
  uses our own `QueueReceiver` (LAB Later, "no receive loop since the worker became a Lambda per
  queue"). `git ls-files | xargs grep SQSQueueEventSource` outside `repos/` and `docs/tickets/`
  finds nothing.
- **Upstream:** none found.
- **Draft:** DR/sqs-consume-or-die.md. Its citations are beta.87 (`:30-115`).
- **Recommendation:** drop (by design, per LAB Knowledge "A dead consume loop is restarted by its
  host").

## A14. `GetSecretValue` dies at plan

- **Check (second pass):** CORRECTED. `AW/SecretsManager/BindingHttp.ts:33` `const SecretId = yield* secret.secretArn;` (LAB cites `:32`). Upstream direction since beta.88: PR #4025 (`0b70a296d8` on `main`, after the release) makes every S3 binding's callable require `RuntimeContext` in its type, "so S3 calls can only type check where a deployed Function, Task or Worker runs them" (`gh pr view 4025`). So a plan-time read is by design unsupported, and the issue to file is: give SecretsManager (and the other services' bindings) the same `RuntimeContext` requirement, so this fails at compile time instead of dying at plan, and say how a stack reads a secret's value at plan. Fixed in: —.

- **Component:** Alchemy AWS provider.
- **What happens:** `AWS.SecretsManager.GetSecretValue.execute(secret)` at plan fails with
  "Service not found: RuntimeContext" (LAB Later).
- **Why:** `AW/SecretsManager/BindingHttp.ts:33` yields `secret.secretArn`, which is a runtime read.
- **Workaround:** none since 2026-12-04: the cluster's master user is fixed on floci by the
  provider mode (`localMasterUser`, `T/runtime/resources/database.resource.ts`), which the host
  processes take as plain settings, so nothing of ours reads a secret at plan. Until then,
  distilled's `getSecretValue` over `flociServices()` in `T/runtime/resources/host.resource.ts`.
- **Impact now:** none.
- **Upstream:** none found.
- **Draft:** none.
- **Recommendation:** file issue, reframed after PR #4025: type SecretsManager bindings with
  `RuntimeContext` so a plan-time call fails at compile time, and document how to read a secret at plan.

## A15. The Node serve entry answers a thrown handler with `error.stack`

- **Check (second pass):** VERIFIED. `@alchemy.run/frontend-frameworks@2.0.0-beta.88` `src/core/NodeServe.ts:408` `res.end(error instanceof Error ? (error.stack ?? error.message) : String(error));`; that package's `latest` is beta.88. Search "error.stack", "NodeServe": no match. Fixed in: —.

- **Component:** `@alchemy.run/frontend-frameworks`.
- **Why:** `…/frontend-frameworks/src/core/NodeServe.ts:408`:
  `res.end(error instanceof Error ? (error.stack ?? error.message) : String(error));`
- **How we hit it:** found in a review (L8.119 hunt 5). No run on record.
- **Impact now:** a deploy would show viewers a stack trace on a crash of the web's server, which
  runs on `Website.Server` (`T/runtime/resources/web.resource.ts`).
- **Upstream:** none found.
- **Recommendation:** file issue (information disclosure on production deploys).

## A16. Docs say a `Redacted` value stays out of state

- **Check (second pass):** CORRECTED. The sentence is at `secrets-env.mdx:60`, not `:58` (`grep -n 'stays out of'` in `T/repos/alchemy/website/...` and in `MAIN`'s copy → `60:Declare a secret and give it a value as \`Redacted\`, so it stays out of logs and state:`). beta.88 brought **opt-in** state encryption: `AL/State/StateEncryption.ts:14-24` ("Provide it to a store's layer and the store encrypts every secret", e.g. `AWS.stateEncryption()`), announced in `website/.../blog/2026-12-01-beta-88.md`; without it `plainCodec` writes "secrets … in plaintext, as `{ "__redacted__": <value> }`" (`:271-273`). `secrets-env.mdx` does not mention `stateEncryption` (`grep -rln stateEncryption website/src/content/docs` → only the blog and `state-store/index.mdx`). The issue is a docs fix: "out of state only with `stateEncryption`", plus a link. Fixed in: —.

- **Component:** Alchemy docs and state encoding.
- **What happens:** `T/repos/alchemy/website/src/content/docs/aws/security/secrets-env.mdx:58` says a
  `Redacted` value "stays out of logs and state", but the state writes it as plain text under
  `__redacted__` (LAB Later, review of L8.103). Related: the marker string reaches `Command.Dev`'s
  env (LAB Later, `RuntimeContext.ts:152-160`, beta.87).
- **Verification:** I did not re-run anything or open a state file.
- **Upstream:** none found.
- **Recommendation:** file issue (docs, or encrypt the value).
- **Correction (2026-12-04):** a `Redacted` Lambda env no longer reaches the function's plain
  environment at beta.88 (A3); the state is the one place left that holds it as plain text.

## A17. A `Command.Dev` process lacks `NODE_EXTRA_CA_CERTS`

- **Check (second pass):** CORRECTED. Upstream exists: https://github.com/alchemy-run/alchemy/issues/2888 OPEN ("`alchemy dev` trusts one extra CA … `Command.Dev` children") and PR https://github.com/alchemy-run/alchemy/pull/2897 OPEN (updated 2026-11-23: "local Workers, Command.Dev children and the Vite dev server trust … ~/.floci/ca.pem" via `ALCHEMY_DEV_TRUST`). `AW/Local/Floci.ts:216-218` sets `NODE_EXTRA_CA_CERTS` only when unset, on the process that runs `ensureFloci`. I assume our case (a child spawned before or apart from that process) is what #2897 fixes. Recommendation: wait for #2897; optionally add our `ps eww` case to #2888. Fixed in: —.

- **Component:** Alchemy CLI dev.
- **Facts:** `alchemy dev` sets `process.env.NODE_EXTRA_CA_CERTS = FLOCI_CA_PATH` on itself
  (`AW/Local/Floci.ts:218`). A `Command.Dev` child lacked it (`ps eww`, LAB Later). The cause was
  not read.
- **Workaround:** `T/runtime/resources/host.resource.ts:35` passes `NODE_EXTRA_CA_CERTS:
  FLOCI_CA_PATH`.
- **Impact now:** cosmetic.
- **Recommendation:** wait for PR #2897; optionally add our case to #2888.

## A18. `@alchemy.run/test` ignores `dotAlchemy`

- **Check (second pass):** VERIFIED. `gh issue view 3750` → `OPEN 2026-11-24`; `gh pr view 3751` → `OPEN upd=2026-11-30`. Fixed in: —.

- **Upstream:** https://github.com/alchemy-run/alchemy/issues/3750 OPEN and PR
  https://github.com/alchemy-run/alchemy/pull/3751 OPEN.
- **Detail:** LAB Later records it. Impact now: low (the e2e uses the default `.alchemy`).
- **Recommendation:** wait.

## A19. `Lambda.QueueEventSource` filters no ARN; `SQS.SendMessage` writes no `traceparent`

- **Check (second pass):** CORRECTED (now verified at beta.88). `AW/Lambda/QueueEventSource.ts:66-73` hands every SQS event to `processQueueBatch` with no ARN filter, while `AW/Lambda/StreamEventSource.ts:89-91` filters `record.eventSourceARN?.startsWith(streamArn)`. The consumer reads `traceparent` (`AW/Lambda/QueueEventSource.ts:96`, `traceparentLink(record.messageAttributes?.traceparent?.stringValue)`), but `grep -n traceparent AW/SQS/SendMessageHttp.ts AW/SQS/BindingHttp.ts` → nothing. Search "traceparent": PR #3207 OPEN carries trace context over RPC bindings (Lambda Invoke), not SQS. No diff on `MAIN`. The ARN filter matters only for a Lambda on two queues (ours have one each); `traceparent` is concrete and ready to file if the owner wants it. Fixed in: —.

- **Status:** LAB Later says "Upstream drafts", citing `QueueEventSource.ts:65-72` against
  `StreamEventSource.ts:91`, but DR holds no such file. I did not recheck either claim at beta.88.
- **Impact now:** traces of a message are not linked from api to worker (I assume). Nothing blocks.
- **Recommendation:** wait. Verify at beta.88 before any filing.

## A20. `ALCHEMY_DEV_ONCE` hangs after a failed apply

- **Check (second pass):** VERIFIED. `AL/Cli/exec.ts:101`, `:235-240` (`Effect.andThen(Effect.never)`), `:257` "Single-pass runs park nothing"; no diff on `MAIN`. Fixed in: —.

- **Why:** `AL/Cli/exec.ts:101` ("keeping dev alive so healthy resources keep serving"),
  `devKeepAlive` `:235-240` (`Effect.andThen(Effect.never)`), against the comment "Single-pass runs
  park nothing" at `:257`.
- **Impact now:** none. We never use `ALCHEMY_DEV_ONCE` (LAB Knowledge, "no `ALCHEMY_DEV_ONCE`").
- **Upstream:** none found.
- **Recommendation:** drop (or a short issue if the owner wants one).

## A21. `alchemy dev` re-plans the whole stack on a save; SIGINT left alchemy running

- **Check (second pass):** VERIFIED for the source (`AL/Cli/exec.ts:196` `runBunDevWatcher`). The orphan after SIGINT stays UNVERIFIED. Fixed in: —.

- **Facts:** under preview, a save reached "[api] ready" 7.9 s and 8.0 s after "Reloading stack"
  (LAB:1760-1762). Alchemy's Bun watcher reloads on any module the stack imports
  (`Cli/exec.ts:196-218`, LAB cites beta.87). This is by design. We cut what the stack loads
  instead (`T/runtime/CLAUDE.md`, "loads no app").
- **Unverified:** "kill -INT of make preview left alchemy running". The LAB and commits I read
  record stops by the `alchemy dev` PID with SIGINT that left ports free. I found no record of an
  orphan.
- **Recommendation:** drop.

## A22. One floci per worktree; passing env to floci

- **Check (second pass):** VERIFIED. `AW/Local/FlociServices.ts:60` `Floci.ensureFloci({ port: Floci.DEFAULT_FLOCI_PORT })`; `gh pr view 3916` → `MERGED merged=2026-12-01T20:44:41Z`, before the beta.88 release (2026-12-03T01:40Z commit `2de9f7785a`). Roadmap `docs/knowledge/roadmap.md:1109-1111` still says "no issue yet" for one floci per tree. Fixed in: beta.88 (env forwarding only).

- **Facts:** `AW/Local/FlociServices.ts:60` calls `Floci.ensureFloci({ port:
  Floci.DEFAULT_FLOCI_PORT })`, with one fixed name and port. PR
  https://github.com/alchemy-run/alchemy/pull/3916 ("forward FLOCI_* settings to the emulator") was
  MERGED on 2026-12-01 and is in beta.88 (`Floci.ts:112-142`). So the "let a stack pass env to
  floci" draft line in LAB Later is answered, at the price of A9: a set `FLOCI_*` recreates the
  shared container.
- **Recommendation:** wait. Drop the env part, and keep "one floci per tree" as a Later line.

## A23. RDS create waits a whole 10 s poll

- **Check (second pass):** VERIFIED. `AW/RDS/DBInstance.ts:1700` `Schedule.max([Schedule.fixed("10 seconds"), Schedule.recurs(120)])`, same line at beta.88. Fixed in: —.

- **Detail:** LAB Later cites `DBInstance.ts:1700` (beta.87). Not rechecked. The cost is cosmetic.
- **Recommendation:** drop.

## A24. `Bootstrap/*` exports point their types at `src/`

- **Check (second pass):** VERIFIED. `gh issue view 3492` → `CLOSED`; `gh pr view 3532` → `MERGED 2026-11-23`. `@alchemy.run/aws`'s own `Bootstrap/*` not rechecked; we have no ECS. Fixed in: the `alchemy` package (PR #3532), not `@alchemy.run/aws` (I assume).

- **Detail:** this came with the ECS bootstrap (`Bootstrap/Ecs`). We have no ECS since L5.
  `alchemy`'s own `Runtime/Bootstrap` was fixed (https://github.com/alchemy-run/alchemy/issues/3492
  CLOSED, PR https://github.com/alchemy-run/alchemy/pull/3532 MERGED).
- **Recommendation:** drop.

## A25. distilled's peer `effect`

- **Check (second pass):** VERIFIED. `npm view @distilled.cloud/aws dist-tags peerDependencies` → `latest: 1.0.0-rc.23`, `peerDependencies: { effect: "~4.1.7" }`; `T/bun.lock:204` gives `@alchemy.run/aws` peer `effect: "~4.2.0"`. Fixed in: —.

- **Detail:** `@distilled.cloud/aws@1.0.0-rc.23` asks for `effect ~4.1.7`, while beta.88 asks for
  `~4.2.0` (`T/bun.lock:204`). bun links 4.2.0 silently (LAB Later).
- **Recommendation:** wait. Recheck on each release.

## A26. Lambda on Bun; an IAM user per host process

- **Check (second pass):** UNVERIFIED. Feature requests; `Function.ts:530` and `AWSBindings.ts:133-150` not rechecked at beta.88. Fixed in: —.

- **Detail:** feature requests from L1 (LAB Later lines on "Lambda on Bun" and "A host process gets
  an IAM User…"). No current need.
- **Recommendation:** drop.

## F1. A floci Function URL answers `OPTIONS` itself and ignores `Cors`

- **Check (second pass):** VERIFIED. `LambdaUrlInvocationController.java` declares `@GET @POST @PUT @DELETE @PATCH` and no `@OPTIONS`/`getCors` at floci-io `2.6.0` (`:78-107`), floci-io `main` (`:79-108`) and alchemy-run/floci `main` = `2.4.0-alchemy.6` (`:93-127`), fetched into `scratchpad/upstream-issues/floci-io-2.6.0/`, `floci-io-main/`, `floci-fork-main/`. `gh search issues --repo floci-io/floci "OPTIONS function url"` → nothing. Fixed in: —.

- **Component:** floci.
- **What happens:** `OPTIONS` on a Function URL answers 200 with only `Allow: HEAD, DELETE, POST,
  GET, OPTIONS, PATCH, PUT`. There is no `Access-Control-*` header and no Lambda invocation, with or
  without the URL's `Cors` set (LAB:1956-1959, 1977-1978). A browser's preflight before a JSON
  `POST` fails.
- **Why:**
  - `F6/…/lambda/LambdaUrlInvocationController.java:93-130` declares only `@GET`, `@POST`, `@PUT`,
    `@DELETE` and `@PATCH`. `grep -n '@OPTIONS\|getCors'` there finds nothing.
  - `F6/…/lambda/model/LambdaUrlConfig.java:30-57` stores `Cors`.
  - `gh search code getCors repo:alchemy-run/floci` lists `LambdaUrlConfig.java`, `LambdaService.java`
    and the API Gateway and S3 files, but not the URL controller.
  - floci-io/floci main (`fcd6a89300`, 2026-12-03) has the same controller with no `@OPTIONS`.
- **How we hit it:** L8.139-L8.141 under `make preview`.
- **Workaround:** none. Preview was removed (L8.146).
- **Impact now:** none (Lambdas no longer run in floci in any make target).
- **Upstream:** none found on floci-io or alchemy-run/floci. floci-io fixed comparable CORS gaps
  elsewhere (#5935 apigatewayv2, #8006 Cognito).
- **Draft:** DR/floci-function-url-options.md.
- **Filed:** https://github.com/floci-io/floci/issues/10138 (2026-12-04).

## F2. CloudFront edge path answers 502 for floci-hosted origins

- **Check (second pass):** CORRECTED. alchemy-run/floci has issues disabled (`gh issue list -R alchemy-run/floci` → "the 'alchemy-run/floci' repository has disabled issues"), so file it on alchemy-run/alchemy (which builds and pins the fork image, `AW/Local/Floci.ts:49`) or as a PR to the fork. Mechanism refined: fork `main`'s `CloudFrontEdgeController.java:532` serves in-process only `*.amazonaws.com[.cn]`; `:543-545` makes an exception only for `isLocalDevOrigin`, which accepts exactly `localhost`, `127.0.0.1` or `[::1]` with an explicit port (`CloudFrontOriginHttpClient.java:745-760`), so `<id>.lambda-web.us-east-1.localhost` falls to the block. Fork `main` is identical to `2.4.0-alchemy.6` (compare: `identical`). floci-io has no `cloudfront/edge/` at `2.6.0`. Fixed in: —.

- **Component:** floci (the edge pipeline lives in the alchemy-run fork; floci-io main's tree has no
  `cloudfront/edge/` controller, per `gh api …/git/trees/main?recursive=1`).
- **What happens:**
  ```
  $ curl -s http://localhost:9500/
  The origin 5q15twkgf1mfbe8b.001.lambda-web.us-east-1.localhost is not reachable:
  …CloudFrontOriginHttpClient$BlockedOriginHostException: CloudFront origin host resolves to a blocked address: …
  ```
  The distribution's HTTPS domain answered 200 (LAB:1787-1793).
- **Why:**
  - The edge port proxies onto the edge route (`F6/…/edge/CloudFrontEdgePorts.java:40-41`).
  - `CloudFrontEdgeRoutingFilter.java:77-94` sends any distribution with function associations to
    the edge.
  - `AW/Website/StaticSite.ts:602-605` and `AW/Website/Router.ts:161-165` always add a
    `viewer-request` function.
  - The edge's `forward` serves in-process only `*.amazonaws.com` hosts
    (`CloudFrontEdgeController.java:532`). Every other host goes to `forwardEdgeCustomOrigin`
    (`:538-546`) and the guard that throws `BlockedOriginHostException`
    (`CloudFrontOriginHttpClient.java:712-732`).
  - The Host path serves a Web Function in-process (`CloudFrontServingController.java:876-880,
    1002`), which is the fix from floci-io PR #6022.
- **How we hit it:** L8.119.
- **Workaround:** `webUrl` used the HTTPS domain. Moot after L8.146.
- **Impact now:** none. The Router work is paused.
- **Upstream:** https://github.com/floci-io/floci/issues/5980 CLOSED by
  https://github.com/floci-io/floci/pull/6022 (MERGED 2026-10-20), on the Host path only. Nothing
  filed for the edge path. alchemy-run/floci main (`4bfeedbb9e`) still has `:532`.
- **Draft:** DR/floci-edge-port-web-function-origin.md. It frames the problem as "edge port only";
  the source shows that any distribution with a function takes the edge path. Update the draft
  before filing.
- **Unverified:** why our HTTPS domain answered 200 if `SsrSite` has a function association
  (`requiresEdgeExecution`). Perhaps `findDistributionByHost` misses the `.localhost.floci.io` host.
- **Recommendation:** file issue on alchemy-run/alchemy (the fork has issues disabled), or a PR to alchemy-run/floci.

## F3. The JVM image ships the app twice

- **Check (second pass):** VERIFIED. `docker/Dockerfile:49-50` (`COPY --from=build /build/target/quarkus-app/ quarkus-app/`, `RUN chown -R 1001:root /app/quarkus-app`) at floci-io `2.6.0` and `main`; fork `main` `:69-70`. Fixed in: —.

- **Detail:** floci-io main `docker/Dockerfile:49-50` still runs `COPY --from=build …
  quarkus-app/` then `RUN chown -R 1001:root /app/quarkus-app` (fetched by `gh api`). The draft
  measured 416 MB, with two layers of about 107.6 MB each.
- **Impact now:** none. We do not use `-jvm` since L5.6.
- **Draft:** DR/floci-jvm-image-double-layer.md. It cites the fork's tag; floci-io main has it at
  lines 49-50.
- **Recommendation:** file issue (or a one-line PR `COPY --chown`) on floci-io/floci. It is cheap
  and outside our path.

## F4. Floci's Lambda containers ignore the host's `HTTPS_PROXY`

- **Check (second pass):** VERIFIED (source only). `grep -n 'HTTPS_PROXY\|HTTP_PROXY' AW/Local/*.ts` → nothing: Alchemy forwards no proxy to floci's Lambdas. Fixed in: —.

- **Detail:** under preview the worker Lambda reached Anthropic despite `HTTPS_PROXY` (LAB:1763-1764).
- **Impact now:** none (no Lambdas in floci).
- **Recommendation:** drop.

## F5. X-Ray `POST /TraceSegments` answers 500

- **Check (second pass):** CORRECTED. floci-io PR #7733 "feat(xray): serve traces, summaries, the service graph and sampling" merged 2026-11-11 (in floci-io `2.5.0`, 2026-11-15), and its body says "`PutTraceSegments` takes up to 100 documents …". The fork keeps its own `services/xray/XRayController.java` (fork tree) and has not taken it. `docs/knowledge/roadmap.md:1114-1116` watches this for local traces. Fixed in: floci-io 2.5.0 (I assume it answers; not run), not in the fork Alchemy pins.

- **Detail:** at `2.4.0-alchemy.6` (LAB:1773-1774, 2026-12-03). We have no collector since L5.6.
- **Recommendation:** drop.

## F6. Floci side effects on ports and RDS containers

- **Check (second pass):** CORRECTED. At beta.88 the port skip is documented as intended: `AW/Local/Floci.ts:86-90` "host ports are skipped … a developer's own Postgres on 5432 is common and not a problem", `DEFAULT_DATABASE_PORTS = [5432, 3306, 1433]` (LAB cites `:79-87`, beta.87). The leftover RDS container stays UNVERIFIED. Fixed in: —.

- **Detail:**
  - Postgres already on host port 5432 makes floci skip the port (source only, LAB Later,
    `Floci.ts:79-87` at beta.87).
  - An RDS container stayed after `alchemy destroy` following a failed migration create (LAB Later;
    cause assumed).
- **Recommendation:** drop.

## O1. Api init killed at Lambda's default 128 MB

- **Check (second pass):** VERIFIED. `AW/Lambda/Function.ts:2674` `MemorySize: news.memorySize ?? (capacityProviderArn !== undefined ? 2048 : 128)`, `:309` `@default 128, or 2048 with a capacityProvider`. Fixed in: n/a.

- **Facts:** floci logged "Lambda runtime process on port 12000 exited unexpectedly (status 137)",
  and the api answered 502 (commit `5c6c5b77f8`). Alchemy's default is `news.memorySize ?? (… ?
  2048 : 128)` (`AW/Lambda/Function.ts:2674`, documented at `:309`), which matches AWS's default.
- **Workaround:** `memorySize: 256` (`T/runtime/functions/api.function.ts:19`,
  `T/runtime/functions/worker/worker.init.ts:22`).
- **Recommendation:** drop. This is ours, not an upstream bug.

---

# Entries the first pass missed (from LAB Later and `docs/knowledge/roadmap.md`)

## M1. `runProcess` handles no SIGINT or SIGTERM

- **Check:** NEW, VERIFIED. `AL/Runtime/Bootstrap.ts:97-133`: `Effect.runPromise(execution)`;
  signal handling only with `managedHttpShutdownTimeoutMs`, documented as "for the managed Fly
  bootstrap" (`:103-104`). LAB Later: "'api stopped' and 'worker stopped' never log on Ctrl-C …
  handles no signal, so the process dies with no finalizer". Fixed in: —.
- **Impact now:** none. `git ls-files | grep -v '^repos/\|^docs/' | xargs grep -ln 'runProcess\|Runtime/Bootstrap'`
  finds no use in our code since the host processes moved off it.
- **Recommendation:** drop.

## M2. A web Lambda and its asset upload reconcile in parallel

- **Check:** NEW, UNVERIFIED. LAB Later (review of L8.119, hunt 4, "claimed"): a new Lambda can
  name an asset not yet uploaded, the browser gets a 403 that CloudFront may cache; "`FrameworkSite`
  has the same race". I did not read `FrameworkSite.ts`'s dependency order. Fixed in: —.
- **Recommendation:** wait. Show it (a deploy, or the plan's ordering) before filing against
  `AWS.Website.*`.

## M3. Deploy-time migrations connect with a fixed 15 s timeout

- **Check:** NEW, VERIFIED. `AW/RDS/MigrationConnection.ts:18-19`: `// Fail fast on an unreachable
  endpoint instead of hanging the deploy.` `const CONNECT_TIMEOUT_MILLIS = 15_000;`. LAB Later puts
  Aurora's resume at about 15-30 s, so a deploy on a paused cluster may fail. Not hit in a run.
  Fixed in: —.
- **Recommendation:** wait. File (a prop for the timeout) only if Aurora's auto-pause is taken up.

## M4. Bindings for a process Alchemy does not deploy

- **Check:** NEW, VERIFIED. `docs/knowledge/roadmap.md:1112-1113` names it; `gh issue view 3288`
  → `OPEN 2026-11-12T13:13:12Z Bindings in a process Alchemy does not deploy: an external process
  host`. The `make dev` host processes stand in for it. Fixed in: —.
- **Recommendation:** wait (watch https://github.com/alchemy-run/alchemy/issues/3288).

## M5. `effect/ui`'s `HtmlServerVite` never reloads the browser on a server-only save

- **Check:** NEW, VERIFIED as ours: `apps/web/vite.config.ts:1,8,22` adds `reloadOnServerSave` next
  to `plugin` from `effect/ui/html/HtmlServerVite`. LAB Later: "Upstream, no draft yet". The
  upstream is Effect, not Alchemy. Fixed in: —.
- **Recommendation:** drop from this list (an Effect issue, if any).

## N4. A framework site's dev server that exits is never started again

- **Check:** NEW, VERIFIED by a run on 2026-12-04 (`alchemy` beta.88), not searched upstream.
  Under `alchemy dev` a site's build is the local `Website.Server`, whose `start` takes
  `{ news }` alone (`repos/alchemy/packages/alchemy/src/Website/Server.ts:506`) and never uses
  the `invalidate` a local provider is handed for "processes that can die on their own"
  (`src/Local/LocalProvider.ts:67-75`), where `Command.Dev` forks it on its child's exit
  (`src/Command/Dev.ts:173`, `:278-282`). So a dev server that died stays in the running
  registry. The run, the provider inline over `apps/web` with our `dev` props
  (`bun --bun <scratchpad>/hunt/dead-web.ts <tree>`): started, `GET http://127.0.0.1:39411/` 200;
  its listener killed, `ECONNREFUSED`; the next `diff` `{"action":"noop"}`; the next `reconcile`
  logged `No changes, using existing instance` and returned the same `url`, still refused.
  Fixed in: —.
- **Impact now:** `WebDev` (`runtime/resources/web.resource.ts`). A Vite that crashed or was
  killed under `make dev` stays dead through every save, the stack's `url` naming its address;
  only stopping `make dev` and starting it again brings the web back
  ([aws.md › The local stand-in](../../../../knowledge/aws.md#the-local-stand-in)).
- **Proposal:** `ServerProviderLocal`'s `start` forks `invalidate` on its dev child's exit, as
  `DevProviderLocal` does, so the next plan reports an update and starts it again.
- **Recommendation:** wait. File it with the other issues at the lab's pass over them; no
  workaround of ours, as a process of our own that watched Vite would be the hand-started web
  that `WebDev` replaced.
