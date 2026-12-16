# Roadmap

The tickets that turn this repository into **App Template**: a chat clone (user → message →
assistant reply) built as a worked example of an Effect v4 modular monolith on
Bun, with Postgres, AWS and Pulumi, so that a new enterprise project starts from it in minutes.

This file is the **only place a future ticket exists** before `/lab init <slug>` starts it: each
entry below holds what a ticket is *for* (goal, scope, out of scope, dependencies, inherited
requirements, open questions); the *how* is decided in its lab. `init` seeds the lab's Intent from
the entry, and the entry's `Status` becomes a link to the ticket folder. At the lab's close, the
row is marked done and the entry's section goes, so the PR's squash carries both.

## How a ticket flows

```mermaid
graph LR
  R["roadmap entry<br/>(status: planned)"] --> F["/lab init
  &lt;slug&gt;<br/>docs/tickets/&lt;date&gt;_&lt;slug&gt;/lab.md"]
  F --> S["/lab step, implement, review, close ×N"] --> C["/lab close"]
  C --> PR["squash PR → main"]
  PR --> R2["roadmap entry<br/>(status: done, link)"]
```

- **One ticket = one branch `<type>/<slug>` cut from `main` = one squash-merged PR.**
- **`main` is the only long-lived branch:** the steps of a merged ticket stay in its PR's commit
  list and its `lab.md`; see [sdd.md › Roadmap and history](./sdd.md#roadmap-and-history).
- **Order below is the default, dependencies are the law.** A ticket may start when every entry in
  its `Depends on` is done. Two independent tickets may run in parallel on separate branches.
- **Facts expire.** Every `Facts` line carries the date it was checked; `/lab init` has a
  `researcher` re-check the ones it relies on.

## Tickets

| # | Ticket | Type | Depends on | Status |
|---|---|---|---|---|
| 1 | `template-bootstrap` | `chore` | — | done: [docs/tickets/2026-10-17-1508_template-bootstrap/](../tickets/2026-10-17-1508_template-bootstrap/feature.md) |
| 2 | `claude-toolkit` | `chore` | 1, 3 | done: [docs/tickets/2026-10-20-2313_claude-toolkit/](../tickets/2026-10-20-2313_claude-toolkit/feature.md) |
| 3 | `chat-core` | `feat` | 1 | done: [docs/tickets/2026-10-17-1748_chat-core/](../tickets/2026-10-17-1748_chat-core/feature.md) |
| 4 | `postgres-drizzle` | `feat` | 3 | done: [docs/tickets/2026-10-22-1915_postgres-drizzle/](../tickets/2026-10-22-1915_postgres-drizzle/feature.md) |
| 5 | `aws-local` | `feat` | 3 | done: [docs/tickets/2026-10-19-1448_aws-local/](../tickets/2026-10-19-1448_aws-local/feature.md) |
| 6 | `llm-providers` | `feat` | 5 | done: [docs/tickets/2026-10-29-1435_llm-providers/](../tickets/2026-10-29-1435_llm-providers/feature.md) |
| 7 | [`web-app`](#7-web-app) | `feat` | 3 (18 for assistant attachments) | planned |
| 8 | `observability` | `feat` | 3 | done, as `telemetry-minimal`: [docs/tickets/2026-11-07-0944_telemetry-minimal/](../tickets/2026-11-07-0944_telemetry-minimal/feature.md) |
| 9 | [`aws-deployment`](#9-aws-deployment) | `feat` | 4, 5 | planned |
| 10 | `client-publishing` | `chore` | 3 | done: [docs/tickets/2026-11-04-1131_client-publishing/](../tickets/2026-11-04-1131_client-publishing/feature.md) |
| 12 | [`template-handoff`](#12-template-handoff) | `chore` | all above | planned |
| 13 | `ticket-folder-order` | `chore` | 3 | done: [docs/tickets/2026-10-20-2313_claude-toolkit/](../tickets/2026-10-20-2313_claude-toolkit/feature.md) |
| 14 | `toolkit-reading` | `chore` | 2 | done: [docs/tickets/2026-10-21-1347_toolkit-reading/](../tickets/2026-10-21-1347_toolkit-reading/feature.md) |
| 15 | `architecture-audit` | `refactor` | 4 | done: [docs/tickets/2026-10-27-1433_architecture-audit/](../tickets/2026-10-27-1433_architecture-audit/feature.md) |
| 16 | [`shared-files`](#16-shared-files) | `feat` | 15, 23 | paused: attachments removed, to be rethought ([docs/tickets/2026-11-16-1401_shared-files/](../tickets/2026-11-16-1401_shared-files/lab.md)) |
| 17 | `docs-diet` | `docs` | 15 | done, as `lean-instructions`: [docs/tickets/2026-11-02-1820_lean-instructions/](../tickets/2026-11-02-1820_lean-instructions/feature.md) |
| 18 | [`assistant-files`](#18-assistant-files) | `feat` | 6, 23 | paused: attachments removed, to be rethought |
| 20 | `context-window` | `feat` | 6 | done: [docs/tickets/2026-11-26-1022_context-window/](../tickets/2026-11-26-1022_context-window/lab.md) |
| 23 | `modular-monolith` | `refactor` | 15 | done: [docs/tickets/2026-10-31-0926_modular-monolith/](../tickets/2026-10-31-0926_modular-monolith/feature.md) |
| 24 | `attachment-storage-failures` | `fix` | 23 | done: [docs/tickets/2026-11-06-0947_attachment-storage-failures/](../tickets/2026-11-06-0947_attachment-storage-failures/plan.md) |
| 25 | `toolkit-quality` | `chore` | 17 | done: [docs/tickets/2026-11-04-1009_toolkit-quality/](../tickets/2026-11-04-1009_toolkit-quality/feature.md) |
| 26 | `domain-from-data` | `refactor` | 10 | done: [docs/tickets/2026-11-06-1005_domain-from-data/](../tickets/2026-11-06-1005_domain-from-data/plan.md) |
| 29 | `sdd-stages` | `chore` | 2 | done: [docs/tickets/2026-11-07-1232_sdd-stages/](../tickets/2026-11-07-1232_sdd-stages/feature.md) |
| 30 | `effect-4-1` | `chore` | PR #39 | done, in the design audit's PR #39 |
| 31 | `pure-models` | `refactor` | 30 | done: [docs/tickets/2026-11-25-1922_pure-models/](../tickets/2026-11-25-1922_pure-models/lab.md) |
| 32 | `queue-events` | `feat` | 31 | done: [docs/tickets/2026-11-27-1131_queue-events/](../tickets/2026-11-27-1131_queue-events/lab.md) |
| 33 | [`security-hardening`](#33-security-hardening) | `fix` | — | planned |
| 34 | [`spend-limits`](#34-spend-limits) | `feat` | 33 | in progress: [docs/tickets/2026-12-13-1450_spend-limits/](../tickets/2026-12-13-1450_spend-limits/lab.md) |
| 35 | [`identity-cost`](#35-identity-cost) | `feat` | 34 (9 for the edge rules and Cognito) | planned |
| 36 | `alchemy-move` | `feat` | — (9 deploys what it builds) | done: [docs/tickets/2026-11-29-1013_alchemy-move/](../tickets/2026-11-29-1013_alchemy-move/lab.md), PR #97 |
| 37 | [`dev-as-deploy`](#37-dev-as-deploy) | `feat` | 36; upstream fixes | planned: waits on upstream |
| 38 | [`bun-lint`](#38-bun-lint) | `chore` | Bun on canary | planned: not now, waits on the move to canary Bun |
| 39 | [`active-runs-hardening`](#39-active-runs-hardening) | `feat` | 34 | planned |
| 40 | [`domain-model-folders`](#40-domain-model-folders) | `refactor` | 34 | planned |

The ticket `2026-10-16-1607_effect-setup` is **superseded at S12**; later tickets built what it
left.

### 7. `web-app`

- **Goal.** The chat UI a user uses, on `effect/ui` as the web's page already is: a chat list,
  a chat's messages, an ask, a retry and a delete, a reply shown once it settles, each page
  rendered by the web's server and hydrated in the browser. Check: each route in a browser under
  `make dev`, and its server HTML in a unit test.
- **Scope.** `apps/web` grown from its one page, with no framework beside `effect/ui`:
  - routes for the chat list and a chat (`Route`, `BrowserRouter` in the browser,
    `HtmlServerHttp.layerHttp` on the server, which answers an unknown URL 404);
  - the api's reads as `Query` services over the web's generated client, a reply's message
    polled by `refetchInterval` until it is terminal; an ask, a retry and a delete as
    `Command`s that invalidate or write the queries they change;
  - the ask's form on `Validation`, a reply's text through `Markdown`, which renders no raw HTML;
  - components from `effect/ui/kit`, which ships them unstyled, with the app's styles in
    `packages/ui`;
  - tests at the component's seam on `effect/ui/testing` and `effect/ui/html/testing`.
- **Fallback.** TanStack Start on React 19, `@effect/atom-react` over the generated client and
  Chakra UI v3, taken in place of `effect/ui` only when a run shows it falling short of the
  Goal, and on the owner's word: every module of `effect/ui` is `@stability experimental`.
- **Out of scope.** Authentication; mobile; i18n; the client bundle from S3
  ([`aws-deployment`](#9-aws-deployment), 9).
- **Open questions for its feature phase.**
  - What the server renders: a component provided with `{ server: false }` renders its loading
    state there and asks the api from the browser, as the health panel does; rendering a user's
    chats on the server needs their cookie sent on from the web's Lambda to the api, and a
    render `budget`.
  - Settled: the user cookie reaches the api as a first-party cookie, as the page calls the api
    under `/api` on its own origin ([aws.md › The local stand-in](./aws.md#the-local-stand-in)).
  - Where state lives: `Query` for the api's data, a component's Model for its own, `UiAtom`
    for what components share; whether any `effect/reactivity` atom is needed at all.
  - The styles: the kit draws no style and Chakra UI is React's; plain CSS from `packages/ui` or
    a CSS library with no runtime.
  - A long chat: `VirtualList` from the kit, the api's pagination
    ([Later › From `pure-models`](#from-pure-models)), or both.
  - How an `unstable` release is taken: what a bump of `effect` runs before it lands, beyond
    `make check`.
- **Inherits from `chat-core` and `llm-providers` (2026-10-29).** The api streams nothing and a
  reply arrives whole, so the client polls the assistant message until its status is terminal
  and shows its text at once; an SSE tail is this ticket's to decide, if it earns its place.
  Assistant attachments and placeholders belong to `assistant-files` (18). The web's cookie is
  the user cookie the api's `IdentityMiddleware` reads to provide the request's
  `IdentityClaims` under `Identity`.
- **What the browser's bundle holds** is this ticket's to check: `make check` reads no bundle,
  and only the `apps/web/**` override and the web's manifest hold the browser's imports (the
  owner's word, 2026-11-25: [Later › From `pure-models`](#from-pure-models)).
- **Decided by the owner (2026-12-02).** The chat UI on `effect/ui`, TanStack Start the
  fallback. The web already renders on it, since `alchemy-move` (36): its Lambda renders the
  page (`apps/web/app/web-page.ts`) with `HtmlServerHttp.layerHttp`
  (`apps/web/web.layer.ts`), the browser hydrates it with `HtmlHydrate`
  (`apps/web/app/main.ts`) and asks the api itself.
- **Facts (2026-12-02), `effect/ui` in `effect` 4.2.0**, read in its source; only the health
  panel was run.
  - Every module is `@stability unstable`, new in 4.2.0. It renders its own virtual DOM on a
    host, `effect/ui/html` for the browser, with no React.
  - A component is Schemas with a pure `init`, `update` and `view`; its side effects are
    `Command`s and its streams `Subscription`s; a feature is a component swapped by a Layer.
  - `Query`: a keyed cache with `staleTime`, `refetchInterval` (a function of the result, which
    can stop the polling), `StreamService` (an entry that follows a Stream), `InfiniteService`
    and `persist`; the server's state leaves out an entry whose Schema holds a
    `Schema.Redacted`. A `Command` declares the queries it `invalidates`, its `optimistic`
    patches and its `writes`.
  - `HtmlServer.renderToHtml` renders until nothing is in flight or its `budget` is spent and
    runs no Command; a Layer provided with `{ server: false }` is never built on the server.
    `HtmlServerHttp.layerHttp` serves a routed app through `HttpRouter`; `HtmlServerVite` is a
    Vite plugin for development and prerendering.
  - `Route`, `Router`, `RouterStack` and `BrowserRouter`; `Validation` for forms; `Markdown`
    with `MarkdownParser`, which has no dependency, runs in a browser and takes no raw HTML;
    `UiAtom` shares `effect/reactivity` atoms with components.
  - `effect/ui/kit`: unstyled components, such as `Dialog`, `Menu`, `Toast`, `Tooltip` and
    `VirtualList`.
  - `effect/ui/testing` (`Story`, `Scene`, `TestQuery`) and `effect/ui/html/testing` (`Ssr`,
    `BrowserCase`).
- **Facts of the fallback (2026-10-17).** `@tanstack/react-start@1.169.3` (router 1.170,
  Vite ≥ 8, React 19 for the Bun preset, `aws_lambda` preset with streaming);
  `@chakra-ui/react@3.37.0`; Effect v4 atoms are `effect/reactivity/*` in core plus
  `@effect/atom-react@4.0.5` (React ≥ 19 only) with `ReactHydration.HydrationBoundary`;
  `@effect-atom/*` is the v3 line; no official TanStack bridge exists.
- **To weigh.** [Ideas to weigh › Smaller fits](#smaller-fits): `Sse`, and why not `eventlog`.

### 9. `aws-deployment`

- **Goal.** One Pulumi program deploys the api, the worker, Postgres, S3 and SQS to AWS, from the
  resource inventory `aws-local` (5) introduced, and the same program provisions MiniStack for the
  "true emulator" local mode, so a new project is live in one command.
- **Scope.** `deployment/` on Pulumi `runtime: bun`; Lambda packaging for api and worker (Lambda
  Web Adapter container is the official Bun path; the `bun-lambda` layer is the alternative), the
  web on its Nitro `aws_lambda` output or static hosting; Aurora Serverless v2 with auto-pause
  versus RDS; SQS event source mapping for the worker; secrets in SSM; the local mode where
  MiniStack runs the Lambdas in Docker from the same artefacts; CI deploying a preview stack;
  `docs/knowledge/deployment.md`.
- **Out of scope.** Multi-account or multi-region; a custom domain and CDN beyond the minimum; the
  web and the observability backend while `web-app` (7) and `observability` (8) have not landed:
  each adds its own resources to this program, and one that lands first is deployed here.
- **Decided (2026-10-19).** Split from `aws-local` (5); depends on `postgres-drizzle` (4), since
  the deployed processes need a shared database, and on 5, not on 7 or 8.
- **Decided (2026-10-21).** The applications never check or create their resources: the
  infrastructure provides them (`aws-local` D5 dropped the startup `verify`); `provision` in
  `packages/aws` serves the tests only (each test file creates its own resources in milliseconds,
  without the Pulumi CLI).
- **Open questions for its feature phase.** Cold starts of `@effect/platform-bun` on Lambda; whether
  `pulumi.dynamic.Resource`, unsupported under `runtime: bun`, is ever needed.
- **Facts (2026-10-17).** Pulumi ≥ 3.227 runs TypeScript under `runtime: bun` (no function
  serialisation, no dynamic providers); CLI 3.270, `@pulumi/aws` 7.51. Bun on Lambda: the official
  guide uses Lambda Web Adapter in a container (also gives response streaming for SSE);
  `provided.al2` is deprecated since 2026-07-31. MiniStack has no Lambda hot reload and runs
  non-Python runtimes in Docker, so the emulator mode verifies deployment artefacts; live
  development stays on `bun --watch` against MiniStack's queues and buckets.
- **Rechecked (2026-10-19).** Pulumi CLI 3.270.0, `@pulumi/aws` 7.51.1. Bun runs the program only
  under `runtime: bun`, as `deployment/local` runs; the AWS stack has no project file yet. Bun's
  Lambda guide (Lambda Web Adapter 1.0.1 in a container; 1.1.0 is current) says nothing about
  response streaming. `provided.al2023` replaces `provided.al2` (deprecated 2026-07-31). Aurora
  Serverless v2 pauses at 0 ACU and resumes in about 15 s; Postgres 18 is on RDS and on Aurora
  (Serverless v2 from 18.3). App Runner has been closed to new customers since 2026-04-30; AWS
  points to ECS Express Mode. Lambda Web Functions (2026-10-12) serve HTTP without an adapter, but
  only on `nodejs24.x`, so not under Bun. SQS event source mappings with `ReportBatchItemFailures`
  remain the recommended worker pattern.
- **Inherits from `aws-local` (2026-10-22).** Check on AWS what MiniStack cannot show: the
  `unbound` tag sent with `CreateMultipartUpload` and the lifecycle deletion it drives. Share one
  AWS client builder between the kernel's AWS clients and the tests' clients, and
  brand `Stage`.
- **Inherits from `postgres-drizzle` (2026-10-23).** The bucket with its lifecycle rule, the
  queues with their dead-letter queues and the RDS instance are already Pulumi resources, created
  on MiniStack by `deployment/local` (`provision.ts` is gone): `deployment/aws/{provider,database,
  storage,queue}.ts` take an `aws.Provider`, so the prod stack calls them without an endpoint,
  with Aurora or RDS settings and a managed password for the database. This ticket adds the
  migration command for a deployed stage. Locally `make up` sets `VCR_MODE=REPLAY_ONLY` to skip
  the provider's fixed waits; never on AWS.
- **Inherits from `llm-providers` (2026-10-30).** `deployment/` sets no LLM variables, so a
  deployed worker fails at start: it needs `LLM_REPLY_MODEL`, `LLM_TITLE_MODEL` and
  `ANTHROPIC_API_KEY` (in SSM). The api reads none of them.
- **Inherits from `lambda` (2026-11-08).** Dev runs the worker behind MiniStack's SQS mapping in
  proxy mode: the code stays on the host. The production build in dev, api and worker as real
  Lambda functions inside MiniStack (a Bun image with Lambda Web Adapter,
  `LAMBDA_EXECUTOR=docker`, a Function URL for the api), moved here unbuilt. Two researchers'
  runs, stopped before their reports and not rechecked: an image function responded through a
  Function URL with a cold start of 130–180 ms; a partial batch failure worked; the function
  reaches Postgres only at `host.docker.internal`, not at the `localhost` the RDS endpoint
  reports; a rebuild to a response took about 2 s. Pulumi creating these functions was not run.
- **Inherits from `telemetry-minimal` (2026-11-14).** Two things only AWS can show, researched
  there with sources (`docs/tickets/2026-11-07-0944_telemetry-minimal/lab.md`, L3 and L6 Notes):
  the OTLP receivers (X-Ray traces, CloudWatch Logs and CloudWatch metrics take OTLP/HTTP directly
  with an `Authorization: Bearer <API key>` header; the switch from the local backend is the
  per-signal `OTEL_EXPORTER_OTLP_<SIGNAL>_{ENDPOINT,HEADERS}` variables, no code; Transaction
  Search, the keys and the log group must exist first; nothing was sent to a real account), and
  getting an invocation's telemetry out before Lambda freezes (Effect's exporter batches on an
  interval and the server span closes after the response; the reliable patterns are a flush
  before the response to the worker's invoke, which `OtlpExporter.Flusher` gives in three
  lines, a flush after it held by an `INVOKE`-registered process, or the Collector extension
  copied into the image, since no ADOT layer exists for `provided.al2023`; the shutdown window is
  2 s with LWA, below the exporter's 3 s default).
- **Inherits from the design audit (2026-11-18).** A message's reader is released before its writer
  stops sending a field: a body with a field its schema no longer has decodes with the field
  dropped, while a reader of the old build refuses a body without it (`Missing key`), the case
  [aws.md › Queues](aws.md#queues) logs and reports failed, unrun. The reply and title messages lost
  `chatId`
  this way; the title's later took `chatId` in place of `messageId`, on a new queue (2026-11-21).
- **Inherits from the security audit (2026-11-27).** What only the AWS stack can close, each read
  from AWS's documentation on that date and none run, as no stack exists and MiniStack 1.5.31
  evaluates no WAF rule and models no CloudFront viewer header:
  - **An edge in front of the api.** AWS WAF attaches to a CloudFront distribution, an ALB or a
    REST API, not to a Lambda function URL or an HTTP API, so a Function URL for the api needs
    CloudFront before any WAF rule exists; behind origin access control a function URL wants the
    client to send the SHA-256 of a POST's body in `x-amz-content-sha256`, which a REST API as the
    origin does not. The api accepts requests through the edge alone, so the viewer's address it
    reads (`CloudFront-Viewer-Address`) is the edge's word.
  - **The worker with no public listener.** A Lambda on its SQS mappings, no function URL of
    `AuthType NONE`; `scalingConfig.maximumConcurrency` on each mapping and an explicit pool size,
    as a reply holds a connection for its model's call
    ([decisions.md](./decisions.md), "The chat's work in its services").
  - **The database's defaults.** `deployment/aws/database.ts` declares `publiclyAccessible: true`,
    `skipFinalSnapshot: true`, a password from settings and no `storageEncrypted`, right for the
    emulator alone: an AWS stage takes a private instance in a VPC, encrypted at creation (it
    cannot be added later), with deletion protection; its password is the stage's
    `Alchemy.Random` ([decision](decisions.md#the-databases-password-from-alchemyrandom)).
  - **The cookie and the headers.** HTTPS only at the viewer, the managed
    `SecurityHeadersPolicy`; the api's Lambda sets the identity's cookie `Secure`
    (`SecureCookie` by the stage's kind in `runtime/apps/api.app.ts`).
  - **Logs that name who.** WAF logs and CloudFront standard logs hold the viewer's address,
    country, network and TLS fingerprint with no application code; cookie logging stays off, and
    a rate rule is never keyed on the `user_secret` cookie as is, since a WAF log prints the first
    32 characters of a custom key. `LOG_LEVEL` is never `Debug` on a deployed stage:
    `packages/db/db.client.ts` logs every statement's parameters at that level.
  The edge's rules themselves belong to [`identity-cost`](#35-identity-cost).
- **To weigh.** [Ideas to weigh › Queue on SQS or in Postgres](#queue-on-sqs-or-in-postgres)
  decides whether the worker is a Lambda on SQS or a long-running poller;
  [Telemetry readable by an agent and on AWS](#telemetry-readable-by-an-agent-and-on-aws) the
  CloudWatch and X-Ray path; [Alchemy in place of Pulumi](#alchemy-in-place-of-pulumi) the
  move of `deployment/` to Alchemy, which the lab `alchemy-move` (36) built first.

### 12. `template-handoff`

- **Goal.** "Use this template" to a running, renamed project in ten minutes.
- **Scope.** `make rename SCOPE=@acme NAME="Acme"`; a checklist of what to delete (`docs/tickets/`
  of the template, the example domain if unwanted) and what to keep (`docs/knowledge/`, rules,
  skills); a fresh-clone rehearsal in CI; the README's "Starting a new project" rewritten; the
  GitHub template flag verified; the toolkit items that matter only when the template changes
  hands, inherited from `claude-toolkit` (2): `/skill-doctor` as a periodic check, pinning
  `mattpocock-skills` by `sha`, agent `memory`, `SessionStart` and `PostToolUse` hooks.
- **Out of scope.** A generator or CLI.

### 16. `shared-files`

- **Goal.** A user uploads files to a pool of their own and links them to a message or a chat
  later, instead of uploading for one message.
- **Scope.** The pool and the link as domain concepts, the words first; upload, list and delete
  of pool files; linking at an ask and to a chat; what the reply reads when a chat has linked
  files.
- **Out of scope.** Sharing between users; assistant-produced files (`assistant-files`, 18).
- **Paused (2026-11-19).** The owner removed attachments from every ring, to be rethought
  ([decisions.md › Attachments removed](decisions.md#attachments-removed)); the lab's L1 and L2
  built on them. The redesign starts from the generic core that stayed: `FileRepository` and
  `FileObject` in `kernel/data/file` and the S3 client of `packages/aws/s3`, with no bucket
  deployed. Its first questions: the words for a file and its link, the module that owns them,
  and the bucket it declares in `runtime/resources/`.
- **Inherits from `architecture-audit` (2026-10-27).** A file lives as long as its owner needs it:
  no expiry of unlinked files, so no unbound lifetime or `unbound` S3 tag.
- **Inherits from `modular-monolith` (2026-10-31, done 2026-11-02).** A module of its own for the
  files, reached by chat only through its contract, with an ask that links files as one use
  case over both modules, in one transaction; the split rewrites the decisions
  [Modules by capability](decisions.md#modules-by-capability) and
  [Files in the data layer](decisions.md#files-in-the-data-layer), whose *Revisit when* name
  files outside a chat.
- **Open questions for its feature phase.** Whether one file may be linked to several messages;
  whether deleting a chat deletes its linked files or only the links; the quota per user; the
  owner's draft idea (2026-11-19): a library file copied into a chat before the ask, so the
  draft lives on the server.
- **Status.** Paused: attachments removed, to be rethought. Its lab:
  [docs/tickets/2026-11-16-1401_shared-files/](../tickets/2026-11-16-1401_shared-files/lab.md).

### 18. `assistant-files`

- **Goal.** Files the way the Claude apps handle them: the user attaches Word, Excel, PowerPoint,
  CSV, Markdown, images and PDF; the assistant reads them and produces Word, Excel, PowerPoint,
  PDF, CSV and PNG files, shown in its text through placeholders.
- **Scope.** Anthropic's code execution tool with its `docx`, `xlsx`, `pptx`, `pdf` Skills and the
  Files API; uploading a user's file into the container; downloading produced files into S3 as
  attachments of the assistant message; the placeholder syntax; the `pause_turn` continuation;
  deleting files at Anthropic once copied; the e2e's scripted assistant producing a file; audio by a
  speech-to-text service.
- **Out of scope.** Providers other than Anthropic.
- **Open questions for its feature phase.** One container per chat or per reply; which files go
  to the model natively (images, PDF, text) and which through the container; how to send a
  `container_upload` block that `@effect/ai-anthropic`'s prompt converter cannot express (a
  local patch with an upstream PR, an own HTTP call, or converting on our side); the
  speech-to-text service
  (AWS Transcribe or another provider); retention, since code execution and the Files API are not
  zero-data-retention eligible.
- **Facts (2026-10-29).** Code execution, the Files API and Skills are GA, no beta header; Skills
  go in the request's `container.skills`; produced files are those written to `$OUTPUT_DIR` and
  come back as file ids in `bash_code_execution_tool_result`, downloaded with
  `GET /v1/files/{id}/content`; containers live 30 days; code execution costs $0.05 per container
  hour past 1 550 free hours a month per organisation, five minutes minimum, billed whenever a
  request holds files. `.docx` and `.xlsx` are not accepted by any message block, and no Claude
  model takes audio. `@effect/ai-anthropic` passes `container` through its `Config` and
  surfaces tool results with file ids; its generated Files API calls are awkward for binary
  uploads.
- **Rechecked on `@effect/ai-anthropic` 4.1.5 (2026-11-21).** Its generated schema has the
  request's `container_upload` block (`RequestContainerUploadBlock` in `Generated.ts`, as 4.0.6
  had), but the prompt converter in `AnthropicLanguageModel.ts` never emits it and still rejects
  any file media type but images, PDF and text.
- **Inherits from `modular-monolith` (2026-11-02).** The prompts and the Anthropic calls live in
  chat's assistant `ChatAssistant`,
  the provider's settings in `kernel/llm`; a produced file is stored through `FileRepository` in
  the data layer, its bytes kept before the row that binds them, since S3 joins no transaction.
  Files outside a chat reopen [Files in the data layer](decisions.md#files-in-the-data-layer).
- **Facts on AWS (2026-10-29).** Claude on Bedrock has no code execution, Files API, Skills, web
  search or Message Batches. Bedrock Converse `DocumentBlock` takes `docx`, `xlsx`, `csv`, `md`,
  `html` (how they are converted is undocumented). Bedrock Knowledge Bases answer with retrieved
  chunks, need an ingestion job and create no file: a fit for `shared-files` (16), not for a
  message's attachment. Amazon Quick's Microsoft 365 extensions are Office add-ins with no
  backend API. Bedrock Data Automation reads DOCX (as PDF), PDF, images and audio up to
  240 minutes, not `xlsx` or `pptx`, and creates no file. AgentCore Code Interpreter is the AWS
  way to create files (inline upload up to 100 MB, sessions up to 8 hours, $0.0895 per vCPU hour),
  driven by a tool loop we write. Claude Platform on AWS is Anthropic-run, billed through AWS,
  and has code execution, the Files API and Skills; its client is beta. MiniStack emulates
  Transcribe (canned transcript) and Knowledge Bases (lexical search), not Data Automation or the
  Code Interpreter.
- **To weigh.** [Ideas to weigh › Smaller fits](#smaller-fits): `Zip`, `Xml` and `workers` to
  turn Office files into text on our side.
- **Status.** Planned.

### 33. `security-hardening`

- **Goal.** The holes the security audit of 2026-11-27 found that code alone closes are closed,
  each with a test that fails before its fix: none waits for the AWS stack, and
  [sdd.md](./sdd.md) defers no security hole.
- **Scope.**
  - **A title is asked for an untitled chat alone.** `ChatTitleGenerator.title` asks the model
    before it applies the "still untitled" condition, so a replayed or duplicated event pays a
    call for nothing; the condition is read first.
  - **A batch runs bounded.** A `MessageQueue` consumer runs a batch's records with
    `concurrency: 'unbounded'`; a number takes its place.
  - **A request's body is bounded.** `BunHttpServer.layer` takes only a port in
    `apps/api/layer.ts` and `apps/workers/layer.ts`, so a body is buffered up to Bun's own cap
    before the 20 000-character check reads it, and an idle connection is never closed; both
    servers take a body limit and an idle timeout.
  - **`recognise` refuses a cross-site form.** `POST /identity` answers any request with no valid
    cookie with a new user and its cookie, and a cross-site form post carries none
    (`SameSite=Lax`), so a page elsewhere can replace a visitor's user, whose chats are then out
    of reach for good; the endpoint requires what a form cannot send.
  - **A stack states how it serves the api.** The cookie is `Secure` by `SecureCookie`'s
    default, on a deploy's stage; a tree's stage under `make dev` and the tests provide `false`
    (`runtime/apps/api.app.ts`).
  - **The local stand listens on loopback.** The containers of `deployment/local/` and the three
    dev servers bind every interface, with no authentication on MiniStack, Postgres (`app`/`app`)
    or Grafana.
  - **The Claude workflows run for the repository's own people.** `.github/workflows/claude.yml`
    starts on any `@claude` mention, with no `author_association` condition.
- **Out of scope.** A limit on what a user spends ([`spend-limits`](#34-spend-limits)); what makes
  a user cost something ([`identity-cost`](#35-identity-cost)); the AWS stack's own settings
  ([`aws-deployment`](#9-aws-deployment)); pagination, already in
  [Later › From `pure-models`](#from-pure-models); a secret's rotation and revocation, which
  wait for [Authentication with Jose](#authentication-with-jose).
- **Open questions for its Shape.** Whether loopback binds break MiniStack's delivery to the
  worker through `host.docker.internal` on Linux; which request `recognise` refuses (a required
  header, visible in the contract and needing `make api-snapshot`, or `Sec-Fetch-Site`); the body
  limit's value, 256 KiB holding 20 000 characters as escaped JSON; whether the Postgres
  container MiniStack publishes takes a bind address at all.
- **Research (2026-12-16).** [Anonymous chat: abuse and cost guards](../research/anonymous-chat-abuse-guards.md):
  how free chat for users nobody knows is guarded (a per-IP cap and a bot check before the chat,
  limits weighted by cost), how in-flight replies are limited exactly (one statement that checks
  and writes, a lease that expires), and the cheapest measures for this stack (AWS WAF's rate and
  Challenge rules on `POST /identity`). Asked after a run against the local stand: 20 asks at once
  all passed a limit of 10 active Runs, and `POST /identity` gives a fresh user with fresh limits.
  The owner, 2026-12-16: saved with this entry, not built in `spend-limits`.
- **Facts (2026-11-27).** Run against the local stand, the three dev servers started by hand:
  through the web's port a request reached a listener on another port with the visitor's cookie,
  and that listener's `Set-Cookie` and HTML came back on the web's origin; one record repeated
  three times in a batch for a titled chat showed three `ChatAssistant.proposeTitle` spans; a
  120 MB body to `POST /chats/:chatId/messages` answered 400 and left the api at 558 MB from 116;
  `POST /identity` with a foreign `Origin`, a form content type and no cookie answered 201 with a
  new user. Checked and sound: every read's `where` carries the user (ten cross-user requests
  answered 404), the request schemas, parameterised SQL, the one active Run per chat.
- **Status.** Planned.

### 34. `spend-limits`

- **Goal.** No user, and no number of users together, spends more of the owner's model budget in
  a day than the owner set: every model call is recorded against its user, and an ask is refused
  once the day's budget is spent.
- **Scope.**
  - **A usage record per model call**, reply, summary and title alike, whatever the call's end,
    keyed to the user and to no chat, priced when written. It is what a budget reads and what
    answers "who spent the most in the last hour".
  - **A daily budget for the whole service**, checked before a Run is created and again before a
    model's call, with an error of its own on the wire (429) and what its user is told.
  - **An allowance per user**, a cap on a user's chats and on a user's active Runs.
  - **Smaller requests by default**: the context limit and each call's `max_tokens`.
  - **A retry counted as an ask**, and a title's schema failure not retried: `LlmCall.ask`
    retries it twice, so a first message that makes the model overrun the title's length pays
    three calls.
  - **The provider's own limits documented** as the stop behind the app's: a workspace for the
    app apart from the one its developers use, its monthly spend limit and its `tokens_per_day`,
    auto-reload off.
  - **What is left, on the wire.** A user reads the share of their allowance left and when it
    renews; anyone reads the service's totals for the period, spent and left, with no user named.
    The page that shows either is `web-app`'s (7).
- **Out of scope.** Telling one person from another, and anything at the edge
  ([`identity-cost`](#35-identity-cost)); billing, credits or payment; the page that shows a
  usage (`web-app`, 7).
- **The fact that shapes it.** While a user is free to create, an allowance per user bounds
  nothing: the service's budget is the bound, and the allowance only keeps one user from spending
  the day. Whoever spends the day's budget still denies the service to every user until the next
  day; making that dear is `identity-cost`.
- **Decided by the owner (2026-11-28).** Of a provider credit of 200 USD a month, 150 are for
  users and 50 stay for development. A user nobody knows has 0.30 USD, a signed-in one 2 USD
  (signing in is `identity-cost`'s; until it lands every user is the first kind). The figures
  are money, so the budget counts money, as a token's price differs tenfold by its kind.
  Proposed and not yet the owner's: a user is shown a share left and a time, not money.
- **Options, the smallest that works first.** Each is whole by itself and the next builds on
  it; the owner picks where the first lab stops.
  1. **The provider's limit alone, no code.** A workspace for the app with a monthly spend limit
     of 150 USD. Bounds the loss at once; one person can spend the month, and then no user is
     answered until the next.
  2. **A record and two sums.** A usage row a call; an ask is refused once the user's sum passes
     the allowance or the service's sum passes the month's budget. Stops one user spending the
     month. Asks sent together overshoot by what is in flight, and a user who makes new users
     still spends the month, at 0.30 USD each.
  3. **A daily share of the month.** The service's budget read per day (about 5 USD). A bad day
     costs a day, not the month.
  4. **A hold before the call.** Closes the overshoot of 2.
  5. **Smaller requests, caps on a user's chats and active Runs, the usage on the wire.** Each
     alone; none is needed for 2 to hold.
  The smallest that answers the owner's aim (no one person spends the 150 USD) is 1 and 2 with
  3: the provider's limit behind, the record and the sums in front, the day as the unit of loss.
- **Open questions for its Shape.** The period: the owner's figures read as a month's, and against a
  month alone stands that 500 users nobody knows spend it at 0.30 USD each, so a daily share of the
  month for the service (about 5 USD) is to weigh, and for a user a calendar period or a rolling
  one, which is one `sum` over the record's last hours and renews no two users at once; what an ask
  holds before its call, its prompt and `max_tokens` at the output's price being the upper bound,
  and what frees a hold whose worker died; what a user reads when a budget is spent; totals read by
  a `sum` over an index or kept in a counter row, the second being what
  `.claude/rules/drizzle/entities.md` leans to and one row every ask contends for; how an
  unfinished answer's usage reaches the record, `LlmCall.ask` discarding it with the answer; the
  limit's floor, as a limit small against one message summarises on every turn (seen at a limit of
  100); whether a cut-off answer is stored as the reply or stays a failed Run; whether the service's
  totals are public at all, no project read for the facts below showing them.
- **Facts (2026-11-27).**
  - **Nothing limits spend.** `ask` checks that the chat is not busy and no more; a user's
    chats are unbounded, one active Run a chat. Run locally: 40 `POST /identity` and 150
    `POST /chats` all answered 201 within a second.
  - **A deleted chat takes its spend with it.** A Run's key to its chat cascades and the usage
    is the Run's (`kernel/data/chat/run.table.ts`). Run locally: a chat deleted while its Run
    generated answered 204, the model's call ran on and failed on the foreign key, and no usage
    was left.
  - **Only a done Run holds a usage** (`RunMove.complete`, `runs_usage_check`); a failed or
    unfinished reply, a summary and a title are billed and recorded nowhere.
  - **Sizes.** A reply's `max_tokens` is 16 000, a summary's 8 000, a title's 1 000
    (`application/core/chat/adapters/chat-assistant.llm.ts`); `ChatContextTokensLimit` is
    1 000 000 by default (`application/core/chat/services/chat/chat-context-builder/chat-context-tokens-limit.ts`).
    Run locally: 19 992 characters of English counted 4 294 prompt tokens, 20 000 CJK characters
    41 901.
  - **The cache.** Run locally: a turn 17 s after the last read 41 897 tokens from the cache, a
    turn 5 min 41 s after read none and wrote them all again; the summary's model sets no cache.
  - **Estimates, not run**, from the provider's pricing and rate-limit pages as an agent read
    them on that date: the dearest ask about 3.30 USD; one chat about 0.24 USD a minute; enough
    chats to meet the provider's limit 9 to 45 USD a minute by tier. The provider offers a
    monthly spend limit for a workspace, a `tokens_per_day` rate limit and no limit per key; its
    usage API lags by hours, so a budget cannot read it.
- **Facts (2026-11-28), how others count.** Read by an agent in seven open-source chat apps'
  code at their newest commit and in the gateways' documentation; three checked again by hand in
  the clones (LibreChat `4700c44`, `vercel/ai-chatbot` `a8989b5`, `huggingface/chat-ui`
  `7fc0f67`). None run.
  - **Three of the seven limit a user at all, one in money.** LibreChat keeps a balance in
    `tokenCredits` (1 000 000 to the dollar), writes a transaction a call with the rate it was
    priced at, and holds an ask's cost before its call by a conditional update on
    `reservedCredits`, so asks sent together see each other; a spend past the balance is
    clamped to zero and forgiven. `vercel/ai-chatbot` counts a user's messages of the last hour
    before the call and stores no cost; `chat-ui` inserts the message's event first and counts
    after, by user and by address, taking the larger. Open WebUI records tokens for its admin
    and refuses nothing.
  - **A gateway's stop is approximate.** Cloudflare AI Gateway calls its spend limit eventually
    consistent, the cost recorded after the response; Vercel AI Gateway calls its budget a soft
    cap; LiteLLM's budgets need its Postgres and an open issue of 2026-09-07 reports a new end
    user's first concurrent requests passing the default budget. Langfuse and Stripe's meters
    report and stop nothing. So the record stays the app's own.
  - **What a user is shown.** A share and a time of renewal: LibreChat's `percent` display,
    T3 Chat's bar with a countdown, Duck.ai, Gemini and Claude by their help pages. T3 Chat and
    Writingmate moved from counted messages to credits, by their own posts, as a message to a
    cheap model spent what one to a dear model did.
  - **Renewal.** The gateways and Duck.ai renew at midnight UTC; products renew on rolling
    windows of four to five hours.
  - **A stream cut short.** Anthropic's `message_delta` usage is cumulative, so the last one
    received is a lower bound; LibreChat counts the text already sent and records it as an
    abort. This app streams no reply yet.
- **Status.** In progress: [docs/tickets/2026-12-13-1450_spend-limits/](../tickets/2026-12-13-1450_spend-limits/lab.md).

### 35. `identity-cost`

- **Goal.** Spending the service's daily budget, and so denying it to honest users, costs an
  attacker more than creating users: a new user is slower to make, worth less, and seen.
- **Scope.**
  - **The network a user was created from**, a truncated address on the user, so users of one
    network share an allowance and a network creates so many a day.
  - **Signing in, for the larger allowance**: Amazon Cognito with a social provider and no
    password of the app's own. A signed-in user is an account, which rewrites the glossary's
    User ("Not an account: there is nothing to sign in to") and `identity`; the user nobody
    knows stays, with the smaller allowance.
  - **One share of the day's budget for all users nobody knows**, so a wave of them cannot take
    the share of the signed-in: when it is spent they are offered sign-in, and the signed-in go
    on.
  - **The viewer's address the api can trust**, and one log line a request with its user,
    address and TLS fingerprint, never a message's text or the cookie's secret.
  - **At the edge**, once `aws-deployment` (9) gives one: a rate rule per address on
    `POST /identity`, AWS WAF's Challenge action on the routes that write, the address
    reputation rule groups.
  - **Alerts**: the cost of each call as a metric, an alarm on a share of the day's budget
    spent within an hour.
  - **Retention**: how long an address and a usage row are kept, and where a project says so.
- **Out of scope.** The budget itself ([`spend-limits`](#34-spend-limits)); payment; phone
  verification.
- **Decided by the owner (2026-11-28).** A small allowance with no sign-in and a larger one
  signed in (0.30 and 2 USD, `spend-limits`'s to enforce); sign-in through Cognito; AWS WAF in
  front. What the guard costs, by AWS's pricing pages as an agent read them on 2026-11-27: a web
  ACL 5 USD a month, a rule 1 USD, 0.60 USD a million requests, so about 10 USD a month with
  four rules at this app's size (from 2027-02-01 about 7.30 USD a protected resource, the rules
  within); Cognito is free to 10 000 monthly users.
- **Options, by what each needs.** None bounds the spend, `spend-limits`'s budget does; each
  makes spending the day dearer or shows who does it. The owner picks which the first lab takes.

  | Option | Stops | Walked around by | Needs |
  |---|---|---|---|
  | One share of a day for all users nobody knows | them taking the signed-in's share | signing in | code, on `spend-limits` |
  | Sign-in through Cognito, the larger allowance | a user made by one request | bought or throwaway accounts | a Cognito pool; code in `identity` |
  | A user's network kept, users of one sharing an allowance | many users from one address | proxies | an address the api can trust |
  | A rate rule per address on `POST /identity` | users made in bulk from one address | proxies | CloudFront and AWS WAF |
  | AWS WAF's Challenge on the routes that write | scripts with no browser | solving services | CloudFront and AWS WAF, the web's client |
  | Address reputation rule groups | cloud hosts and known proxies | residential proxies | CloudFront and AWS WAF |
  | A log line a request, WAF and CloudFront logs | nothing; shows who | — | the edge for the address |
  | An alarm on a day's spend | nothing; tells the owner | — | a metric of each call's cost |

  The smallest that works with no edge is the first two rows: one share for users nobody knows
  and sign-in for more. Every row that needs AWS WAF waits for `aws-deployment` (9).
- **Open questions for its Shape.** How the api verifies Cognito's token, which
  [Authentication with Jose](#authentication-with-jose) already weighs, and whether a signed-in
  user keeps the chats of the user the browser was before; the hosted sign-in page or the app's
  own; the share for users nobody knows (30 to 50% of a day proposed); what of the edge can be
  tested, MiniStack evaluating no WAF rule; whether CloudFront overwrites a
  `CloudFront-Viewer-*` header a viewer sent, not verified; the truncation (`/24` and `/48`
  proposed) and the retention (30 days for an address, 90 for a usage row proposed; general
  guidance, not legal advice).
- **Facts (2026-11-27).** As an agent read the sources on that date, none run. OWASP LLM10:2025
  (Unbounded Consumption) names rate limits, user quotas and monitoring; OWASP's Automated
  Threat Handbook, for account creation, limiting what a new account can do and the rate of
  creation; its cheat sheets call CAPTCHA defence in depth and an address block no sole defence.
  Each cost on a user is cheap to pay, by the sellers' own price pages: residential proxies 2 to
  8 USD a GB, a solved challenge 1.2 to 2 USD a thousand; so none of them is a bound. No AWS
  service keeps a daily token budget per user: API Gateway usage plans count requests and its
  documentation says not to rely on them to control cost. AWS WAF's Account Creation Fraud
  Prevention wants a registration page with a form, which this app has not. Today the api logs a
  request's method, URL and status, no address and no user, and stores no address anywhere.
- **Facts (2026-11-28), how others limit a guest.** As an agent read them, none run; the
  reports are their authors' claims.
  - **A limit per guest was walked around by making guests.** `vercel/ai-chatbot` added a limit
    by address "to prevent session rotation abuse" (PR #1436, 2026-03-02) and by 2026-03-20 gave
    a guest and a signed-in user the same 10 messages an hour, in its `entitlements.ts` at
    `a8989b5`. OpenCode's free models, limited by address, were reached through rotating VPNs
    (Socket, 2026-10-29). `chat-ui` counts by user and by address and takes the larger.
  - **What a check costs honest users.** One developer reports a 500 USD bill from 100 000
    requests with no real user, and about a fifth of conversions lost to reCAPTCHA v3 before
    replacing it (R. Oloo, dev.to, 2025-12-19; the post sells the replacement).
  - **Cognito.** Issues OIDC tokens a JWKS verifies; MiniStack 1.5.31 emulates it with fixed
    codes and a real JWKS endpoint; an email code needs its Essentials plan and SES, whose
    default sender is held to 50 emails a day; a pre sign-up trigger can refuse a sign-up.
- **Status.** Planned.

### 37. `dev-as-deploy`

- **Goal.** `make dev` and `make deploy` keep the minimal shape below, written the way Alchemy's
  docs write it, and no line of ours works around a gap in Alchemy, floci or Effect once a
  release fixes it. Check: no row of the table below remains whose upstream fix a release
  carries.
- **The shape, decided by the owner (2026-12-04).** It replaces that day's earlier goal, a
  tree's stage run as a deploy on two hosts behind the deploy's Router.
  - **dev:** on `refactor/alchemy-native-apps`, the api and the worker as Lambdas in floci, the
    web `AWS.Website.EffectUI`'s dev server (Vite) on the port past the tree's `PORT_BASE`, which
    passes the page's `/api` on to the api's Function URL. No Router, domain or https; one stage
    per tree
    ([aws.md › The local stand-in](./aws.md#the-local-stand-in)).
  - **deploy:** `prod` and `pr-<n>` on AWS: the same `AWS.Website.EffectUI` attached to an
    `AWS.Website.Router`, which sends `/api/*` to the api's Lambda, and the worker's Lambda; an
    optional `DOMAIN`.
  - **One origin in both,** so the api answers no CORS and the identity cookie stays first-party:
    the Router's route on a deploy, Vite's proxy in dev. The two are the design, not workarounds;
    both read the route, as the web's client does, from one value, `apiRoute`
    (`packages/ui/ui-api-route.ts`).
- **Scope.** Each workaround below removed at the release that fixes its cause, with what
  restates it: [aws.md › The local stand-in](./aws.md#the-local-stand-in) and
  `runtime/CLAUDE.md`.
- **Out of scope.**
  - **The deploy's Router, a domain, https and Vite's HMR socket through the Router in dev; the
    web and the api on two hosts under CORS; the deployed web run locally:** dropped with the
    earlier goal. They waited on F2, F7, F8, F9, A7, A11, N2 and on gaps nobody filed (two hosts
    on one Router, a tree's host name, a browser's trust of floci's CA, the cookie across two
    hosts), and a probe of the Router on floci in front of dev was blocked by F7, F8 and F9 (the
    lab's Later). Their code as it would have been:
    [`target-code.md`](../tickets/2026-11-29-1013_alchemy-move/research/upstream/target-code.md),
    superseded.
  - The api's Function URL left public and the edge's rules
    ([`aws-deployment`](#9-aws-deployment), 9: "An edge in front of the api"); a move off AWS.
- **Waits on upstream.** Each issue's state and what to do at its release:
  [the lab's upstream
  inventory](../tickets/2026-11-29-1013_alchemy-move/research/upstream/inventory.md),
  their one author, its Watch list for what we filed or follow and its Summary for the rest; the
  ids below are that file's.
- **Workarounds** (lines checked 2026-12-04), each comment in code opening with its label,
  `git grep -n "WORKAROUND("`. The first four are a deploy's alone:

  | Workaround | Code | Waits on | When it lands |
  |---|---|---|---|
  | The Router passed by `Struct.pick`, as the whole Router fails to type under `exactOptionalPropertyTypes` | `runtime/apps/web.app.ts` (`WebDeploy`) | N1 [#4103](https://github.com/alchemy-run/alchemy/issues/4103) (PR [#3043](https://github.com/alchemy-run/alchemy/pull/3043)) | `router` passed whole |
  | No code: a renamed `DOMAIN` on a live stage keeps its old certificate | — | N3 [#4101](https://github.com/alchemy-run/alchemy/issues/4101) | the certificate's id need not change with `DOMAIN` |
  | The api a `Function`, not a `WebFunction` | `runtime/apps/api.app.ts` (`ApiFunction`) | A1 [#3753](https://github.com/alchemy-run/alchemy/issues/3753) | `AWS.Lambda.WebFunction` |
  | `.as<string>()` on an address Alchemy types `string \| undefined` whatever the props: a `Function`'s `functionUrl` (`@alchemy.run/aws` beta.88, `src/Lambda/Function.ts:772`) | `runtime/app.stack.ts` (`apiUrl`) | none filed | the cast goes |
  | No code: the web's dev server, once it exits, starts again only with `make dev` itself, as Alchemy's local `Website.Server` never drops a dead one from its running registry | — | N4, none filed (its draft in the inventory) | the stack's next run starts it again, as it does a `Command.Dev`; the sentence in aws.md goes |
  | `drift --repair` before `dev` and before the e2e | `scripts/stage/stage-command.ts` (`StageCommand.buildStart`, `buildRepairE2e`) | A10 [#2724](https://github.com/alchemy-run/alchemy/issues/2724) (PR [#2822](https://github.com/alchemy-run/alchemy/pull/2822)); A8 [#4080](https://github.com/alchemy-run/alchemy/issues/4080) (PR [#4090](https://github.com/alchemy-run/alchemy/pull/4090)) | `dev` alone; `buildRepairE2e` goes |
  | The api's routes run as a request root (`runAsRequestRoot`), so the identity's cookie reaches a Function URL's response | `runtime/apps/api.app.ts` (`runAsRequestRoot`) | A2 [#4079](https://github.com/alchemy-run/alchemy/issues/4079) (PR [#4092](https://github.com/alchemy-run/alchemy/pull/4092)) | `runAsRequestRoot` goes |
  | The e2e's database connection verifies no certificate | `runtime/__tests__/testing/e2e/e2e.test-setup.ts` (`onDatabase`) | A17's fix may reach the test run's own process; not checked | `rejectUnauthorized: false` goes |
  | A guard on floci's image, its pin read out of Alchemy's source by a regex | `scripts/worktree/worktree-policy.ts` (`ensureFlociImage`); `scripts/worktree/worktree-state.ts` (`buildFlociImage`) | A9 and A22, none filed (PR [#3916](https://github.com/alchemy-run/alchemy/pull/3916) holds A22's env part) | the guard and the regex go |
  | `reloadOnServerSave`: effect/ui's Vite plugin reloads no page on a server-only save | `apps/web/vite.config.ts` (`reloadOnServerSave`) | M5, Effect, none filed | the plugin goes |
  | `prerender = []`, exported only to end Rolldown's `IMPORT_IS_UNDEFINED` warnings: the plugin's server entry reads `entry.prerender` off a namespace import, though it takes a missing one as `[]` (`effect@4.2.0`, `src/ui/html/HtmlServerVite.ts:324`, `:338`) | `apps/web/server/main.ts` (`prerender`) | Effect, none filed | the export goes, unless `/` is prerendered |

- **Facts (2026-12-04).** `npm view alchemy dist-tags` gives `latest` `2.0.0-beta.88`; Alchemy
  pins floci `ghcr.io/alchemy-run/floci:2.4.0-alchemy.6`.
- **Status.** Planned: waits on upstream.

### 38. `bun-lint`

- **Goal.** Lint and format run on Bun's built-in `bun lint` and `bun fmt`, and `@biomejs/biome`
  leaves the catalog. Lint holds only the shape of code (format, generic correctness, import
  cycles, relative imports, Effect idioms if kept); which folder may import which is held by
  `.claude/rules/` and review, as the owner decided on 2026-12-15. Check: `make check` passes
  with no Biome or GritQL file left, and each import constraint biome.base.json held is a rule
  line.
- **Scope.**
  - **Bun on canary first:** the ticket starts with the pin moved to a canary Bun that has
    `bun lint` (2026-12-15: 1.5.0-canary.1), and is tested on it, `make check` and the e2e
    included, as the owner decided on 2026-12-15; not before.
  - **Format:** `bun fmt` (stable since 1.4.4), reformatting the tree once in its own commit.
  - **Lint:** `bun lint` at stable 1.5.0; until then oxlint with the same config, if the Shape
    picks option C of [the research](../research/biome-to-bun.md#options).
  - **Guards to rules:** the 15 path overrides and the ring, part and api-folder checks of
    `.misc/lint/biome-imports.grit` become rule lines; the ones with no rule yet are listed in
    [the research](../research/biome-to-bun.md#what-we-use-in-biome-and-whether-we-need-it).
    [decisions.md › Guards are configuration](./decisions.md#guards-are-configuration) is
    rewritten.
  - **Dropped:** what TypeScript or our rules already hold (`useImportType`, `noCommonJs`, the
    two outer rings, a module's deep subpaths), `noStaticOnlyClass` and the `=== undefined`
    check.
  - The Later items below that report a Biome guard's gap close with the guard.
- **Out of scope.** Markdown, which stays with markdownlint-cli2; type-aware lint, a later
  choice; new checks (`vitest/no-focused-tests`).
- **Open questions for its Shape.** In
  [the research › Open questions](../research/biome-to-bun.md#open-questions): the Effect idiom
  checks in lint or in a rule; `import/no-cycle` kept; the part-subpath import and the web
  boundary on review alone; the editor without a language server.
- **Facts (2026-12-15).** Stable Bun 1.4.5 has `bun fmt`, not `bun lint` (compiled out of
  release builds); canary 1.5.0-canary.1 has it. Homebrew offers 1.4.5 at most (`brew info bun`,
  the `oven-sh/bun` tap up to `bun@1.4.5`) and no canary formula, so canary comes by
  `bun upgrade --canary` or the `canary` release's zip until 1.5.0 ships. One `.oxlintrc.json`
  gave the same findings under oxlint 1.98 and canary `bun lint`. `bun fmt` changes 33
  Biome-formatted files, 27 by import order alone.
- **Status.** Planned: not now; it waits on the move to canary Bun.

### 39. `active-runs-hardening`

- **Goal.** The active-Runs limits hold exactly under parallel asks, the service's own limit
  among them, and their counts stay cheap as Runs grow. `spend-limits` (34) ships a user's limit
  as a plain count before the ask's transaction (its L5), which parallel asks overshoot; the owner
  moved the rest here (2026-12-16: "Max services runs, max users runs with fixed concurrency and
  performance issue").
- **Scope.**
  - **A user's limit, exact.** A per-user `pg_advisory_xact_lock`, then the count, then the
    insert, in the transaction that creates the Run, `ask` and `retry` both taking the same key;
    the count moves from `ChatMessager.layerWithLimits` into `ChatAggregator`, whose `retry`
    opens a transaction. The worker builds the aggregator, so the limit reaches it as an
    argument or a `Context.Reference` off by default, as the chat's context's limit does.
    Research: [research-active-runs-limit.md](../tickets/2026-12-13-1450_spend-limits/research-active-runs-limit.md)
    (most teams lock per owner, then count; a row lock, a guarded counter, SERIALIZABLE and slots
    weighed there). It reverses
    [Guards in the write, no lock](decisions.md#guards-in-the-write-no-lock) for this check.
  - **The service's limit** (`SERVICE_ACTIVE_RUNS_LIMIT`, 20, with its toggle, the owner's [D]
    "four limits" in the lab's Knowledge): a count of every user's active Runs before the ask,
    its overshoot accepted; held exactly, every ask of the service would queue on one key.
  - **Asks sent together cannot pass a budget together.** A check that reads the spend and a
    record written after the call let every ask in flight through; an ask holds its estimated
    cost against the budget before its call, and the call's end settles what it cost.
  - **The counts' cost.** A user's count reads `runs_chat_id_active_index` filtered by `user_id`
    (a plan seen on a nearly empty table only); a partial index over the active statuses, keyed
    by `user_id`, once Runs grow, and one the service's count reads.
- **Open questions.** Whether RDS Proxy pins a connection holding an advisory lock (Aurora); how
  the lock behaves under a savepoint's rollback (the research left both unread).
- **Cut (the owner, 2026-12-16, "yes" after the research of how others cap spend).** The
  exact user's limit and the service's active Runs wait for a measured overshoot that hurts: the
  user's count bounds a user's overshoot to `USER_ACTIVE_RUNS_LIMIT` replies, as Anthropic's
  Managed Agents bounds a budget's to one request a thread
  (https://platform.claude.com/docs/en/managed-agents/budgets), and the workspace's rate limits
  bound the load. The service's daily budget went back to `spend-limits` as its L7.
- **Status.** Planned.

### 40. `domain-model-folders`

- **Goal.** A module's `domain/` groups by model: each model's files (`<model>.model.ts`, its
  state, util, policy and moves) in `domain/<model>/`, the root holding `index.ts` alone, which
  exports by name from the folders. Today the root holds what the model entry exports and the
  folder the rest, so one model sits in two places (chat's `run.model.ts`, `run-state.ts`,
  `run.util.ts` at the root, `run/run-policy.ts`, `run/run-move.ts` inside), and a file's place
  depends on who imports it, not on its model. The owner, 2026-12-16: "Why they not grouped
  well?", then yes to one folder per model, on its own branch after `spend-limits` (34).
- **Scope.** Move the domain files of every module and their tests under `__tests__/domain/`;
  rewrite `modules.md` › `layer-folders-by-entry-and-model` and `module-entries.md` ›
  `model-entry-exports-by-name`, and [Layers by model folder](decisions.md#layers-by-model-folder),
  its root-by-entry layout to Rejected; the model entry's Biome override admits a model folder's
  `.model`, `-state` and `.util` files and still refuses a policy and a move group by their
  suffix. No behaviour changes.
- **Cost.** A folder of one file for a model with one file (`message/`).
- **Status.** Planned.

## Later

What a ticket's `Later` leaves unresolved at its PR: edge cases, error paths, hardening, open
questions. One section per ticket; each item says what goes wrong, with its file and symbol, why
it was left, and the ways out to weigh. A design audit has a section too, whose findings no
verifier has checked stand by title alone, marked so, until one does. A ticket that takes an item
moves it into its own `Later` and deletes it here.

### From `chat-assistant`

- (2026-11-27) Once, under `make check`, four cases of `apps/e2e/api/chat.e2e.ts`, all in
  `a write Postgres refuses, through the api`, failed with "Test timed out in 30000ms" or
  "60000ms": "an ask whose Run is refused leaves no message and no chat change", "a Run whose
  move to done Postgres refuses ends failed with its chat and keeps no reply", "a retry after a
  failed Run is answered by the worker, and a reload shows the reply" and "a refused chat delete
  keeps every row". Vitest pointed at `:118`, `:134`, `:153` and `:177`, lines of other cases
  among them, and printed a run of 5.43 s. The next `make test-e2e` and `make check`, the tree
  unchanged, passed 87 of 87. The cause is not known. A first look: run `make test-e2e` again
  until a case times out, and time each of those cases' stand, built per case as it alters the
  schema; a guess, not checked: a stand's containers or a schema change slow under load.

### From `queue-events`

- (2026-12-16) A Run is left active for good, `queued` or `generating`, so its chat refuses every
  ask with `RunActiveError`, by any of four causes
  ([database.md › Stuck Runs](database.md#stuck-runs)):
  - the database is unavailable under a reply's handling: the handler can neither run nor write
    the Run's failure (`ChatAggregator.fail` in
    `application/core/chat/services/chat/chat-aggregator.service.ts`), so after three deliveries
    the record goes to the dead-letter queue;
  - nothing reads a dead-letter queue: a record that failed `maxReceiveCount` deliveries
    (`application/core/chat/queues/chat.queues.ts`) moves to the dead-letter queue each queue gets
    (`SQSQueue` in `runtime/templates/sqs-queue.template.ts`), and stays there;
  - a reply never settles: a message whose body no longer decodes is failed unrun
    (`MessageQueue.buildConsume` in `packages/aws/queue/message-queue.ts`), every delivery fails
    its handler or kills its process, or the queue drops its messages (a purge, a replaced queue,
    SQS's retention, 4 days by default and unset in `SQSQueue`);
  - the api dies between the commit and the reply's send (`ChatMessager.ask` and `retry` in
    `application/core/chat/services/facade/chat-messager/chat-messager.service.ts`, their sends
    of `UserMessageCreated` and `MessageRetried`): a send SQS refuses fails the Run, and a
    client's abort leaves it sent
    ([decision](decisions.md#a-runs-work-on-interrupt-and-on-two-deliveries)), but no handler runs
    in a dead process.

  Since `spend-limits` L5 each such Run also takes a place in the user's active-Runs limit
  (`USER_ACTIVE_RUNS_LIMIT`), so that many of them refuse every ask of the user with `429`
  `RunLimitReachedError`, naming no chat. Deferred by the owner on 2026-12-16 ("We will solve
  it, deffer for now"). Ways out to weigh: a retry of the failure's write inside the process, the
  owner's; the handler gets an undecodable body to fail its own work; a consumer of the
  dead-letter queues; a ledger of messages or an outbox row sent by a poller
  ([Events as queue messages](decisions.md#events-as-queue-messages) rejects a table of queue
  messages); a sweep of active Runs. The owner refused a rule by a Run's age.
- (2026-11-27) A chat's newness is judged on a read before the write (`ChatState.isNew` in
  `ChatMessager.ask`,
  `application/core/chat/services/facade/chat-messager/chat-messager.service.ts`): a second ask
  whose read precedes a first one's whole reply sends a second `ChatInitialized`, of the second
  message, which titles the chat if the first title is not written yet. Left: the window is a
  whole reply wide on one side and a read wide on the other. Way out: judge newness inside the transaction.
- (2026-11-27) A new chat's `ChatInitialized` is lost for good when `ChatMessager.ask` dies
  after its commit: SQS refuses `UserMessageCreated` to the client but took it, and the worker
  started the Run, so the refusal's guarded `failed` write dies; or a database error on that write.
  `ChatMessager.ask` then dies before the chat's send, the reply is stored, and the chat is never
  titled, as every later ask reads a Run. Before `AskChatUseCase`, the title's event went before
  the reply's. Ways out to weigh: send `ChatInitialized` before the ask's send, or on the ask's
  death too.
- (2026-11-27) A `MessageQueue.handlers` consumer (`packages/aws/queue/message-queue.ts`): no test
  that an interrupt of the worker ends the handling with no response, which a probe showed; a
  handler that interrupts itself has its record reported failed, as a probe showed, with no test
  either.
- (2026-11-27) A chat already titled still costs one assistant call when `ChatInitialized` is
  delivered again or late: `ChatTitleGenerator.title` reads the message and asks
  `assistant.proposeTitle` (`application/core/chat/services/facade/chat-title-generator.service.ts:41`)
  before the update guarded by `title: Option.none()` refuses the titled chat, which the worker logs
  as `title skipped` with `ChatNotFoundError`. Left: found while grouping the data layer, out of its
  scope. Way out to weigh: read the chat untitled before the assistant's call.

### From `reply-run`

- (2026-11-13) Two asks or two retries of one chat that arrive within the few milliseconds between
  the check and the insert (two tabs, a client that asks again) both pass their check
  (`ChatPolicy.ensureNoActiveRun`, `RunPolicy.ensureRetryable`); the active Run's index refuses the
  second insert, which dies, so the client gets a bare `500`, not a `409`; a double click, its
  second request arriving after the first Run is stored, already gets the `409`
  (`RunRepository.insert`, `RunStore.create`). Left: a lost race dies by [database.md ›
  Guards](database.md#guards), and no client offers a retry button yet. Ways out to weigh: the
  insert fails a typed error that `RunStore.create` maps to `RunActiveError` (an
  exception to `repositories.md`'s "a write dies where it misses"), or a `SELECT … FOR UPDATE` on
  the chat before the check.
- (2026-11-13) A retry reads the chat's newest Run, then inserts a new Run of that Run's message;
  an ask of a newer message whose Run commits and fails between the two lets the insert pass the
  active Run's index, so an older message holds the chat's newest Run, against the premise that
  only the newest user message gets one (`ChatMessager.retry`'s chat read and its `runs.create`,
  `application/core/chat/services/facade/chat-messager/chat-messager.service.ts`).
  Claimed by a review, not reproduced: it needs an ask, a retry and a failure in one gap of
  milliseconds. Ways out to weigh: the insert also refuses a Run of a message older than the
  chat's newest, or a row lock on the chat before the check.
- (2026-11-13) `listMessages` reads the chat, then its messages in a second query, so a delete
  between the two leaves it responding with `200 []`, not `404 ChatNotFoundError`; the next read
  gives the `404` (`ChatHandler.listMessages`, `apps/api/chat/chat.handler.ts`). Way out: one
  query that reads the chat with its messages, or the two reads in one `REPEATABLE READ`
  transaction: `Transaction` opens with a plain `BEGIN`, so Postgres's default `READ COMMITTED`
  gives each statement its own snapshot.
- (2026-11-13) No e2e runs a worker's lost race of a completion against a rival that settles the
  Run first, where the update matches no row
  (`application/core/chat/services/facade/chat-replier.service.ts`, `ChatReplier.reply`); an e2e holds
  the case Postgres refuses, its reply taken back (`apps/e2e/api/chat.e2e.ts`). Way out: an e2e of
  the rival's settlement.
- (2026-11-13) Errors without context: `RunNotRetryableError` not why, the assistant's errors
  only `error.message`
  (`LlmCall.toLlmError` in `kernel/llm/llm-call.ts`); `IdentityUnknownError`
  stays empty, so no secret reaches a reply or a log. Left: the lab's step for it was skipped.
  First check, by a live run, which of an error's fields reach the api's and the worker's logs and
  spans.

### From the design audit of 2026-11-19

- (2026-11-19) The implementer's `tdd` precedence (`.claude/agents/implementer.md`) stays
  unproven.
- (2026-11-19, verified) The replays' anchors: tags for the four commits they start from that
  `main` lacks.
- (2026-11-19, verified) `FileRepository.selectMany` and `FileEntity`'s metadata have no reader;
  with attachments removed, the redesign of `shared-files` (16) decides whether they stay.
- (2026-11-19, verified) The rules make a wrap a static on the class it wraps, so adding one edits
  that class; a wrap in a file of its own, `<model>-<variant>.service.ts`, and one author per
  composition fact.
- (2026-11-19) The CI Claude review runs once per PR, is documented, and drops its boilerplate
  (found by the audit, not verified).
- (2026-11-19) The Design pass reads the rules `make review-rules` prints; `stops.md` question 5
  goes (found by the audit, not verified).
- (2026-11-19) The imports plugin drops six loader forms no file uses (found by the audit, not
  verified).
- (2026-11-19) The kernel's language-model client uses the library's `layerConfig`
  (`kernel/llm/llm.client.ts` maps the config and unwraps a layer); the AWS clients' packages
  export none. One rule bullet says who closes what (found by the
  audit, not verified).
- (2026-11-19) `/lab` is model-invocable again; `CLAUDE.md`, `sdd.md` and the README stop restating
  it (found by the audit, not verified).
- (2026-11-19) Lab skill rails: `/cd`, a new module's test folder, standing owner edits, stacked
  labs (found by the audit, not verified).
- (2026-11-19) Scope the pattern-only rule to instruction files (the owner's call) (found by the
  audit, not verified).
- (2026-11-19) Drop the 5 parameter annotations left that restate a repository's Shape
  (`application/generic/user/data/user.repository.ts`, `kernel/data/file/file.repository.ts`;
  found by the audit, not verified).
- (2026-11-19) `review-brief` stops citing the owner's private style file and Russian literals
  (found by the audit, not verified).
- (2026-11-19) `"sideEffects": false` weighed against its decision's 27 KB clause (found by the last
  audit, not verified).
- (2026-11-19) Tables of effects drop the type scaffolding `effect/style.md` forces (found by the
  audit, not verified).
- (2026-11-19) Toolkit housekeeping: Makefile defaults (found by the audit, not verified).
- (2026-11-21) vitest is held at 5.1.0 (the `tools` catalog in `package.json`): 5.1.1's forks
  pool forks a watchdog and calls `child.channel?.unref()`, which Bun 1.4.4 and 1.4.5 lack, so
  every unit file fails. Its `pool: 'threads'` passed all unit and e2e files once, not soaked.
  Ways out to weigh: wait for a Bun with the call, or move every test run to threads on the owner's
  word.
- (2026-11-21) The non-blank check of a message's text is a `Schema.makeFilter` on
  a message's `text`, which the OpenAPI document of `POST /chats/:chatId/messages`
  (`apps/rest-api/chat/chat.http.ts`) does not carry: its `text` has only the pattern and
  `maxLength`, so the web's generated client accepts a blank text the api responds to with
  400 `RequestInvalidError`. Ways out to weigh: a check the JSON Schema expresses
  (a pattern with a non-whitespace character), or accept the round trip.
- (2026-11-21) The reply's start (`ChatAggregator.start` in
  `application/core/chat/services/chat/chat-aggregator.service.ts`) cannot tell a Run left `generating`
  by a dead worker from one a live worker still answers, so it fails every Run it finds started: a
  failed Run's event delivered again after a retry fails the retry's Run, and a copy delivered while
  the first is still handled fails a live Run. A Run's age would tell them apart: a started Run
  older than the worker's timeout is abandoned and failed, a younger one is left to its worker,
  which closes both cases. Its cost: a rule by time in the Run's model (the clock passed in), and a
  bound that must stay above the worker's timeout as either changes. The owner refused a rule by age
  for a Run the api leaves queued (`queue-events` above); this entry, for the worker's start, is the
  owner's (2026-11-21).
- (2026-11-22) `make link-check` passes a relative link whose `#anchor` names no heading: lychee
  runs without `--include-fragments`, so it checks the file alone. An agent's wrong anchor stayed
  green on 2026-11-22, and a probe link to `decisions.md#no-such-heading` passed. The pinned
  lychee 0.24.2 has `--include-fragments`, which catches the probe and today fails 22 anchors, all
  in `docs/tickets/` (roadmap entries since removed, headings since renamed). Ways out to weigh:
  the flag, with those links fixed or `docs/tickets/` left out of it; or an anchor rule in
  `.misc/lint/markdownlint-cli2.mjs`, whose built-in `MD051` checks only a link within its file.

### From `model-members`

- (2026-11-25) The Biome override of a module's `services/` (`.misc/lint/biome.base.json`) still
  admits all of `@app-template/packages/schema`, "for the codecs" as its message says, while
  [row-codec.md](../../.claude/rules/drizzle/row-codec.md) has a service code its rows through
  `RowCodec`
  alone. A service that calls `SchemaCodec.decode` again passes `make lint`; none does today. Left
  on the owner's word: no guard before the harm is seen. The package cannot leave that override's
  exceptions, as every service imports `RowCodec` from it. Ways out to weigh: admit of the package
  only the name `RowCodec`, with an `importNamePattern` as the override admits only `Transaction` of
  `@app-template/packages/db`, and name `RowCodec` in the message, once a service has slipped; or
  leave it to the rule.
- (2026-11-25) The README picture's `<Model>Store` row (`.misc/readme/build.py`) names an
  update's first parameter `to`, while `ChatStore.update` calls it `fields`. Older than the
  ticket, noticed in its review. Way out: rename it in the picture and rebuild.

### From `pure-models`

- (2026-11-26) `<Name>Statement.setColumns` copy by hand the fields a model's update variant
  writes (`application/core/chat/data/run.entity.ts`, `RunStatement.setColumns`): a field added
  to one side alone is not refused. Way out: derive the list from the table's columns, or compare
  the two in a test.
- (2026-11-26) A domain's source may import test support through the `#testing/<module>/*` alias:
  the `application/*/*/domain/**` override refuses the `/testing` entries by their package path
  alone (`.misc/lint/biome.base.json`), and a module's `queues/` and `adapters/` have no override
  that refuses test support at all. Claimed by a review, not probed. Way out: refuse the alias in
  that override, with a red probe.
- (2026-11-26) The Grit plugin that refuses `use`, `useSync` and a combinator over a service
  (`.misc/lint/biome-effect.grit`) knows a service by its capitalised name, so a read through a
  lower-case alias or `this.use` passes. Left as no code does either. Way out: a pattern for
  each, once one appears.
- (2026-11-26) `GET /chats` and `GET /chats/:chatId/messages` return the whole list
  (`apps/rest-api/chat/chat.http.ts`): no pagination. A matter of scale, left until the lists
  grow. Way out: cursor pagination with `web-app` (7).

### From `context-window`

- (2026-11-26) A chat that passes the model's window fails its Run as any other failure, and its
  user is not told to open a new chat; a summary that fails discards a reply already generated,
  and a chat whose summary fails on every try stops answering at 0.8 of its limit. A message is
  at most 20 000 characters by the api's contract alone
  (`apps/rest-api/chat/chat.http.ts`). Way out: a failed Run's reason on the wire, and the
  chat's message for a context that can grow no more.
- (2026-11-26) A reply and its summary that together outlast the worker's timeout, a minute
  below the reply's queue visibility (`application/core/chat/queues/chat.queues.ts`),
  are killed, no reply stored, and the redelivery fails
  the Run. Reachable only with
  a limit near the model's window. Way out: the summary on an event and handler of its own, with the
  cut applied
  before the chat's next reply.
- (2026-11-26) With Anthropic's `fallbacks` on, a response holds two `response-metadata` parts
  and `ChatAssistant.reply` keeps the model asked, not the one that answered; the app sends
  none. Way out: read the last part once `fallbacks` is set.
- (2026-11-26) A message's text goes into a summary's transcript unescaped
  (`application/core/chat/adapters/chat-assistant.llm.ts`), so one holding `</message>`
  reads as a turn of its own; it reaches the summary of its user's chat alone. Claimed by a
  review, not run. Way out: a delimiter a text cannot hold.
- (2026-11-26) A first answer over the limit compacts a context no done Run has sized, so the
  split drops none and the question alone is summarised. Unreachable while a message holds at
  most 20 000 characters and a reply 16 000 tokens. Way out: size the split from the answer's
  usage.
- (2026-11-26) A summary's headings are English in a chat of any language, and the assistant's
  form of address is whatever the summary settled on, as the reply's system prompt names none.
  Seen in a run on the provider's API. Way out: a form of address in the reply's system prompt.

### From `rules-traits`

- `reply`'s doc (`application/core/chat/services/facade/chat-replier.service.ts`) promises an interrupt
  in the stored text, but `Cause.pretty` drops an interrupt beside a fail. Way out: say so in the doc,
  or build the text from the cause's reasons.
- Drizzle 1.0.0-rc.6's `bulkInsert`, `bulkUpdate`, `pipeline` and `parallel` exist only on
  `drizzle-orm/postgres` and its `drizzle-orm/postgres/effect` driver, not on our
  `drizzle-orm/effect-postgres` (`repos/drizzle/changelogs/drizzle-orm/1.0.0-rc.6.md`). Left: no
  write of many rows yet. Way out: move to `postgres/effect` when one comes.

### From `app-run-modes`

- A worker Lambda's timeout is its queue's visibility less a minute (`LambdaWorker` in
  `runtime/templates/lambda-worker.template.ts`: 14 minutes for a reply, 1 for a title), where AWS
  advises a source queue's visibility of at least six times the function's timeout ([Lambda with
  SQS](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-configure.html)), "to retry if your
  function is throttled while processing a previous batch". Six times keeps a reply's 14 minutes
  only with a visibility of 84 minutes, a failed reply's next try that much later; or a reply's
  visibility of 15 minutes cuts its Lambda to 2.5. Awaits the owner's decision: AWS's ratio, at the
  cost of a long retry or a short reply, or the margin of a minute, at the cost of a second delivery
  while a throttled invocation's retry waits.

### From the pattern audit of 2026-12-09

- A process consumes the queues through a loop of ours (`QueuePoll.poll` in
  `packages/aws/queue/queue-poll.ts`, `MessageQueue.poll`, `WorkersApp.pollProcess` in
  `apps/workers/workers.layer.ts`, run by `workers.main.ts`), beside the Lambda's consume through
  Alchemy's event source (`MessageQueue.subscriber`), so the two hosts consume by two paths. Left:
  Alchemy hosts no plain process, and its process event source, `SQSQueueEventSource`, dies on a
  failed receive, which the upstream inventory dropped as by design, no fix tracked (A13 in [the
  upstream
  inventory](../tickets/2026-11-29-1013_alchemy-move/research/upstream/inventory.md#a13-sqsqueueeventsource-consume-or-die)).
  Way out: consume in a process through Alchemy's queue event source when Alchemy can host a plain
  process, deleting the three and sharing one consume path; a fix of A13 would have to be filed
  first if wanted.

### From Effect Miami 3's design patterns talk

Patterns of Harry Solovay's
[Advanced Effect Design Patterns](https://youtu.be/_tSGby_q890) that fit only once a trigger
comes; each waits for its own.

- An expected failure (a chat not found, a 404) would reach an error reporter beside the real
  ones, as no error class says it is expected. Left: no reporter is installed. Way out: when one
  is (Sentry, OTel's errors), mark each expected error class with `ErrorReporter.ignore`
  ([the talk at 20:10](https://youtu.be/_tSGby_q890?t=1210)).
- `ChatAssistant.layer` takes its models' names and binds Anthropic itself
  (`application/core/chat/adapters/chat-assistant.llm.ts`). Left: one provider, and the prompts'
  `thinking` and `cache_control` are Anthropic's. Way out: when a second provider or a comparison
  of models comes, pass a `LanguageModel` layer per output
  ([the talk at 3:57](https://youtu.be/_tSGby_q890?t=237) and
  [34:22](https://youtu.be/_tSGby_q890?t=2062)).
- CI's secrets are set by hand. Left: CI runs no deploy. Way out: when it does, set them from a
  small stack with Alchemy's `GitHub.Secrets` (`repos/alchemy/packages/github/src/Secrets.ts`;
  [the talk at 29:32](https://youtu.be/_tSGby_q890?t=1772)).
- A rule's traits are checked once per review, by the lab's Rules pass. Left: no rule finding
  keeps coming back. Way out: if one does, check each trait on every edit with a decision model,
  which needs a provider other than Anthropic, as `@effect/ai-anthropic` has no `DecisionModel`
  ([the talk at 51:20](https://youtu.be/_tSGby_q890?t=3080)).

### From `chat-layout`

- Two rules disagree on a micro change's commit scope: `.claude/rules/workflow/commits.md`
  (`scope-of-the-subject`: the lab's slug, else the area) and the lab's micro line in
  `.claude/skills/lab/SKILL.md` (the area). #119 used the slug. Way out: one of the two defers to
  the other.

### From `test-organisation`

Tools and doubles the test review of 2026-12-12 weighed and refused; each waits for its trigger.

- No mutation testing tells a test that runs code from one that checks it. Stryker was refused:
  its vitest runner (10.1.1) runs on Node, under which 17 of 55 unit files did not load, and
  through Bun's command a mutant cost about 6.7 s; both from one researcher's run, not repeated.
  Way out: try it on `application/*/*/domain` alone, whose tests load under Node, when a review
  finds a test there that passes whatever the code does.
- `flakyTest` of `@effect/vitest` was refused: it retries a failing test up to ten times within
  30 s (`Schedule.recurs(10)` in `flakyTest`, `@effect/vitest/src/internal/internal.ts`), so a
  race passes unseen. Way out: none wanted; a test that fails at random is a race to find, as the
  rule a bug's fix lands with its failing test says.
- A `layerMemory` per repository, a memory database over a `Ref` that a case reads back, was
  refused: it would interpret Drizzle's `where` a second time, as reply-chat's own memory Runs did
  until this lab replaced it with scripted reads, and drift from Postgres. Way out: scripted reads
  in a `Ref` ([test-doubles.md](../../.claude/rules/effect/test-doubles.md)); what the database
  decides stays e2e.
- PGlite in place of the e2e's Postgres was refused: it is untried with our `DbClient`, and one
  connection shows no race between two. Way out: weigh it only if the e2e run's floci becomes the
  bottleneck, with a probe of `DbClient` on it first.

Left open by the lab, each with its place ([lab.md › Later](../tickets/2026-12-12-2007_test-organisation/lab.md#later)):

- reply-chat's "reply after a cut" keeps its own memory chats and messages interpreting `id.gte` —
  `application/core/chat/__tests__/services/facade/chat-replier.service.test.ts:543`
- identity has no `record<Entity>Writes`; users' writes pushed by hand —
  `application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:94`,
  `apps/api/__tests__/identity/identity.handler.test.ts:134`
- `selectMany` rows encoded by hand; `encodeRow` covers one row — `chat-context-builder.service.test.ts:38`,
  `chat.handler.test.ts:209`
- a read's `where` pushed into an array by hand, no shared read recorder —
  `chat-messager.service.test.ts` › `retry` › "with a whole chat as its where reads the chat by its
  id and owner alone", `chat-store.service.test.ts:141`
- `it.prop` types a `Model.Class` input as `unknown`; properties pass `Arbitrary.schema(<Model>)` —
  `application/core/chat/__tests__/domain/chat.model.test.ts:16` (an upstream draft candidate)
- the retry race pins today's 500 as a refusal; narrow once the 500-on-race fix lands —
  `apps/e2e/api/chat.e2e.ts:262`
- the partial-unique-index paragraph names only asks; retries hit the same window —
  `docs/knowledge/database.md:229`
- retryAfter limit checked at 31 s only — `kernel/llm/__tests__/llm-call.test.ts:65`
- `summarise` has no case showing it goes through `LlmCall.ask` — `chat-assistant.llm.test.ts:214`
- `test-writing.md` is at 80/80 lines; the next rule splits it —
  `.claude/rules/effect/test-writing.md`
- `failure-compared-whole` says compare fields with `Struct.pick`, which returned `{}` for an
  `LlmError`'s `message` — `.claude/rules/effect/test-writing.md:48`
- recorders hold their `Ref` outside a layer, so a shared `layer(…)` block would share calls
  (Effect's `ai-docs/src/09_testing/20_layer-tests.ts:16`) — `chat-assistant.test-fake.ts:23`
- reads of a repository recorded in each file's own `Ref`; a shared read recorder waits on the
  [D:ai] in L2 — `chat-store.service.test.ts:129`

### From `ddd-structure`

Left open by the lab, each with its place ([lab.md › Later](../tickets/2026-12-15-1439_ddd-structure/lab.md#later)).

Names and docs:

- Argument types keep the old word order: `AggregateChatWhere`, `AggregateChatComplete`
  (`application/core/chat/services/chat/chat-aggregator.service.ts:24,27`), `ContextChatWhere`
  (`chat/chat-context-builder/chat-context-builder.service.ts:18`), `ReplyChatWhere`
  (`facade/chat-replier.service.ts:18`), `TitleChatWhere` (`facade/chat-title-generator.service.ts:14`);
  `MessageManyWhere` (`application/core/chat/services/message/message-store.service.ts:16`) is a
  second where of one store. Way out: `<Model><Method>`, or the one `<Model>Where` narrowed in
  place (`naming-symbols.md › method-argument-types-from-the-model`).
- The scripts' `ProgramService`, `StageService`, `WorktreeService` are not named by role
  (`service-roles.md`).
- `user-llm-usage-meter.service.ts:37` holds span `'UserLlmUsageMeter.billTo'` in a variable
  named `record` (`variable-named-after-the-span`).
- "Model entry" still names `/domain` in some 55 lines (`git grep -c 'model entry'` outside
  `repos/`, `docs/tickets/`). Way out: "domain entry".
- `security-hardening` (33) above names `apps/api/layer.ts` and `apps/workers/layer.ts`, which
  do not exist (now `apps/api/api.layer.ts`, `apps/workers/workers.layer.ts`); the README's
  diagrams (`.misc/readme/architecture.svg:40`, `.misc/readme/build.py:397`) show no `rest-api`
  nor `queues`.
- `LambdaWorker(handled, props)` fits neither form of the `.template` row of `naming.md`; the
  narrow types `WorkersHandled` and `LambdaWorkerHandled` could be named by their work
  (`PolledQueue`, `ConsumedQueue`).
- `apps/workers/workers.layer.ts:22,29` say "the workers' handlers", which live in
  `apps/queues/<module>/` since L9.5.
- `module-entries.md`'s exception for an exported `<Model>Store` names a supporting module only;
  `application/generic/user/index.ts:3` exports `UserStore`, read by identity. Way out: widen the
  rule's line to generic modules.

Tests:

- 18 test files outside `application/` hold their cases under one `describe`, and five in
  `application/core/chat/__tests__` keep cases at file level (`user-chat-controller.service.test.ts`
  › "$name with a whole chat as its where reads the chat by its id and owner alone";
  `chat-messager.service.test.ts` › "$name interrupted while its Run is stored still sends its
  event" and "$name refused by its chat's Run in work sends no event";
  `chat-store.service.test.ts:195`, `run-store.service.test.ts:70`), not one `describe` per method
  (`test-file-reads-top-down`); most of the five run several methods. Way out: rewrite, or
  let the rule place a case over several methods at file level.
- 33 test files in `application/` have no shared `<flow>` effect `test-file-reads-top-down` asks
  for.
- Tests pass partial calls as callbacks (`Arr.map(logs, Arr.take(3))`,
  `packages/aws/queue/__tests__/queues.test.ts:173`,
  `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:44,55`; `callback-is-a-lambda`).
- Test services' keys leave out their `__tests__` folder
  (`packages/aws/queue/__tests__/queues.test.ts:60,65`; `service-key-names-its-folder`).
- A rule that a repository is imported only in `*-store.service.ts` (structure-rules draft G9),
  proposed, never asked.

Guards held by review alone, for the move of Biome's architecture guards into `.claude/rules` and
Bun's linter (the `bun-lint` ticket, which reverses `decisions.md › Guards are configuration`):

- A module folder outside `core/`, `supporting/`, `generic/` (`application/billing/`) gets none of
  the layer bans, as the overrides match `application/*/*/`.
- An import past a module's entry through a file with a dot in its name
  (`…/user/domain/user.util`) passes `.misc/lint/biome-imports.grit:137`, whose regex has no `.`;
  tsc refuses it, as `package.json` exports no such path.
- A module's `queues/index.ts` and a barrel inside `services/facade/` have no guard of their own
  (`.misc/lint/biome.base.json:718`, `:152`).
- The ban on importing another app (`.misc/lint/biome-imports.grit:61`) does not cover `apps/e2e`.
- No guard holds which module entries `apps/queues` imports.

### From `spend-limits`

Left open by the lab, each with its place
([lab.md › Later](../tickets/2026-12-13-1450_spend-limits/lab.md#later)).

Billing and metering. The owner keeps open (2026-12-16) three billed cases that leave no usage
row, the first three below.

- A billed 200 the provider fails to decode leaves no row: a `stop_reason` the generated schema
  does not know fails as `InvalidResponseError`, which `isUnanswered` does not count, so nobody
  records it (Hunt of L1's piece 4, shown) — `kernel/llm/llm.client.ts:98-106`
  (`LlmClient.recordRequests`). Way out: record every failure after a 2xx.
- A `compaction` answer (`BetaStopReason`), billed, dies in the meter with no row, as
  `LlmUsage.outcome` lacks it (`application/supporting/usage/domain/llm-usage.model.ts:25-34`,
  decoded at `services/facade/user-llm-usage-meter.service.ts:45`). Way out:
  `Schema.decodeEffect` in place of `decodeUnknownEffect`, so tsc refuses an unknown stop reason
  (Design, shown).
- A price read that fails inside the meter loses an answered reply's row and fails the Run: the
  fallback to the code's price catches `LlmPriceNotFoundError` alone, so a failed read still
  dies (Design of L1's recut, shown) —
  `application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:71-79`.
- A 200 whose body is cut mid-read surfaces as `InvalidOutputError`, which `LlmCall.ask`
  retries: each billed send is resent up to three times and none is reported (Hunt probe:
  `sends=3 reports=[]`); the first line covers only the missing row —
  `kernel/llm/llm-call.ts:37-42` (`isWorthRetrying`), `llm.client.ts:98-106`.
- A usage insert that dies after a title was answered dies the title's handler, so the queue
  delivers it again: up to 3 billed requests, no row, no title; the reply's Run fails once and
  stops (Hunt, shown) — `user-llm-usage-meter.service.ts:81`,
  `apps/queues/chat/chat-initialized.handler.ts:11-25`. On a transport error the cause holds two
  defects, the raw `AiError` one of them, so `LlmCall.failAsLlmError`
  (`kernel/llm/llm-call.ts:66`) maps nothing, the reply's handler skips its `LlmError` branch
  and dies, and a title is redelivered (Hunt of the recut, shown).
- A report that dies while its caller is cut by `Effect.timeout` is lost: the exit is the timeout
  alone, no row, nobody learns; no app caller times a reply out today —
  `kernel/llm/llm.client.ts:84` (`LlmClient.recordRequests`).
- A recorder that blocks inside the client's `onExit` (an insert that never returns) holds the
  answered reply and an interrupt, so the workers' stop waits on Postgres (Hunt of the recut,
  shown: the interrupt not back after 2 s) — `kernel/llm/llm.client.ts:84`,
  `user-llm-usage-meter.service.ts:37`. Way out: a timeout in the record, a choice the Intent
  does not name.
- A lower bound for an interrupted call needs the raw stream's events — `kernel/llm`.
- `StructuredOutputError.usage` filled upstream, so no telemetry hook is needed — upstream.
- The metered client passes the generated `client` and `streamRequest` through unmetered; nothing
  calls them today (`AnthropicLanguageModel.ts:805,814` calls `createMessage` and
  `createMessageStream` only) — `kernel/llm/llm.client.ts:79-80`.
- A host can still build an unmetered client from the library's `AnthropicClient.layer` and bill
  with no row written; only the workers' manifest, which lacks `@effect/ai-anthropic`
  (`apps/workers/package.json`), stops it today; a Biome ban on `AnthropicClient` outside
  `kernel/llm` would refuse it (Hunt of the recut, shown) — `apps/workers/workers.layer.ts:40-43`.
- `LlmRequestUsage.stopReason` carries the wire's `null` into code; an `Option` per `schemas.md ›
  absence-has-one-spelling` (judgement) — `kernel/llm/llm-request-usage.ts:17`.
- `LlmUsageStore.create` returns the `LlmUsage` it wrote, which the meter's `void` record never
  reads; return `void` while it stays unread —
  `application/supporting/usage/services/llm-usage/llm-usage-store.service.ts:26`.
- The fallback to the code's price as a unit of its own, not a `catchTag` inside the meter's
  `billTo` (L2's review) — `user-llm-usage-meter.service.ts:71-79`.

Prices:

- A price's `updated_at` is when `make llm-prices` saw it, not when Anthropic applied it; exact
  reconciliation needs the release notes' date (L3).
- A daily run of `make llm-prices` on a schedule, for prices changed between deploys (L3).
- A deployed stage holds no price until `make llm-prices` runs against it, so each billed request
  logs `usage priced by defaults` (Design of L2's Shape, shown).
- `make llm-prices` reaches only the tree's stage through `.alchemy/app.env`; a deployed stage
  (`prod`, `pr-<n>`) and CI have no such file. Way out (the owner, 2026-12-15): the command takes
  the stage, as `deploy-app` does (`StagePolicy.ensureKind`), and reads that stage's database
  address and secret from its Alchemy state, the way the deploy's `direct` migrations reach
  Aurora, never from GitHub's environment — `scripts/llm-price/refresh-llm-price.command.ts:24`,
  `runtime/templates/aurora-database.template.ts:102`.
- Without `.alchemy/app.env` the command fails with the platform's NotFound, not a message that
  says to run `make app-start` — `scripts/llm-price/refresh-llm-price.command.ts:24`.
- A cell of `$0 / MTok` passes the page's pattern and stores a free model, which no limit would
  ever stop; refusing a zero price is a rule the Intent does not name (Rules of L3's draft) —
  `application/supporting/usage/adapters/llm-price-page.client.ts:25`.
- The page's columns are read by position: a page that adds or moves a column stores another
  column's price without an error — `llm-price-page.client.ts:18-23`.
- A model's first row wins: a page listing Haiku's "over 100,000 tokens" row first would store its
  5× price — `llm-price-page.client.ts:105-107`.
- The client's precedent (`repos/effect/ai-docs/src/50_http-client/10_basics.ts`) retries a
  transient failure (`HttpClient.retryTransient`); L3's Shape gives no reason for none (`core.md ›
  shape-copies-its-precedents-mechanisms`, judgement) — `llm-price-page.client.ts:130`.
- Dollars to whole nanousd are written twice: the page client's chain (`fromString`, `multiply`,
  `isInteger`, `llm-price-page.client.ts:71-74`) and `NanousdFromUsd`
  (`application/supporting/usage/domain/llm-usage.util.ts:22-30`), which since L6 the user's
  limit, the global budget and the wire read (Design of L4's Shape, worth exploring).
- The refresh kills `update`'s error by `Effect.orDie`, which would also kill any typed error a
  later change adds; `Effect.catchTag('LlmPriceNotFoundError', Effect.die)` in the tail names it
  (`errors-and-logs.md › failures-in-one-tail`, judgement; as
  `application/core/chat/services/facade/chat-replier.service.ts:84`) —
  `application/supporting/usage/services/facade/llm-price-refresher.service.ts:44`.
- `LlmPriceRefresher.layer` closes `LlmPricePageClient.layer`, where `layers.md ›
  layer-provides-its-dependencies` keeps an adapter open and the entry exports no client; the
  rule's Applicability could name a client with no settings (judgement) —
  `llm-price-refresher.service.ts:55`.
- The page client's helpers `read*` (`readModelRows`, `readModelId`, `readNanousd`, `readPrice`)
  are pure parses beside `read`, a fetch (`name-and-body.md`, a pun), each used once
  (`composing.md › step-used-once-stays-in-its-flow`, judgement) —
  `llm-price-page.client.ts:36-88`.

Limits:

- The owner is not told when the global budget trips (L6's line).
- A weekly limit over the 24 h period, as Claude.ai has: `LlmUsagePeriodState.duration` is a
  static and a row stamps one period, so a week needs a second column (Design of L4) —
  `application/supporting/usage/domain/llm-usage-period/llm-usage-period-state.ts:7`.
- The list of calls, `GET /usage/calls`.
- Cache writes split 5 m / 1 h on the wire.
- Rows are summed by `createdAt` but stamped by `periodStartedAt`: a usage whose period was read
  before `endsAt` and inserted after counts in no period (Design, Hunt, claimed) —
  `application/supporting/usage/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.ts:28-32`;
  the one method that returns the period and its totals for the check and the route, which the
  line asked of L7, is L6's `UserLlmUsageCalculator.getCurrent`.
- One usage check for chat: a facade `ensureBelowLimits` in usage that runs the user's spend and
  the global budget as one call, in place of the two `ChatMessager.layerWithLimits` makes today
  (`application/core/chat/services/facade/chat-messager/chat-messager.service.ts:141-146`; the
  owner, 2026-12-16).
- The global budget's own brand: `LlmUsageGlobalBudget` holds the user's `LlmUsageLimit`
  (`application/supporting/usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget.ts:18-20`),
  so a budget and a user's limit pass for each other (the owner, 2026-12-16).
- The toggle's union and its read into an `Option` have three copies (L4, L5, L7; Design):
  `user-llm-usage-limit.ts`, `chat-messager/user-run-limit.ts`, `llm-usage-global-budget.ts`, each
  provided in `apps/api/api.layer.ts:62-66`.
- The limits changed at runtime without a deploy: a flag service (AWS AppConfig, LaunchDarkly,
  OpenFeature) or an own admin page, raised by the owner 2026-12-13. Research of 2026-12-13: when
  the owner needs such a change twice, a row in Postgres read through a service with a TTL cache
  (free, runs on floci), else AppConfig (cents a month; Alchemy declares it,
  `repos/alchemy/packages/aws/src/AppConfig/`; its data plane refuses a poll more often than
  60 s, so the cache is ours); LaunchDarkly or OpenFeature not for four numbers (an outside SaaS,
  a key, an SDK held open in Lambda); an own page not before a second operator. The owner chose
  AWS AppConfig, later ("AWS AppConfig write it for later"): a hosted configuration profile
  declared by Alchemy, read through a limits layer with a cache of at least the 60 s poll
  interval, env the fallback. The lab planned one `UsageLimits` service read per ask, its env
  layer the one a later source replaces; it built three settings instead, each a
  `Context.Service` whose `layerFromConfig` reads env at the api's start
  (`apps/api/api.layer.ts:62-66`).
- The limits read per ask, not once at the api's start, so AppConfig's source changes no reader's
  shape (Design of L4's Shape, speculative).
- The exact user's active-Runs limit under parallel asks, the service's active Runs and the
  count's cost: [39](#39-active-runs-hardening).
- A Run left active for good takes a place in the user's active-Runs limit:
  [From `queue-events`](#from-queue-events) (the owner, 2026-12-16: "We will solve it, deffer for
  now").

The chat and usage code:

- `ChatPolicy.ensureNoActiveRun` checks a chat read before the transaction, and `retry` opens
  none; L5 was to move the check inside, with the user's active Runs, and did not —
  `application/core/chat/services/chat/chat-aggregator.service.ts:80,102-109`.
- `LlmError` crosses `ChatReplier` and `ChatTitleGenerator`, against the facade's check on its
  types — `application/core/chat/services/facade/chat-replier.service.ts:21,36`,
  `chat-title-generator.service.ts:17,31`.
- `AggregateChatWhere` duplicates `ReplyChatWhere`, two names for one value, and the facade may
  not take an inner file's type — `chat-aggregator.service.ts:24`, `chat-replier.service.ts:18`;
  their names are also in [From `ddd-structure`](#from-ddd-structure).
- The span names `ChatAggregator.start|complete` appear in a failed Run's stored text
  (`Cause.pretty`); accepted, as text for operators — `chat-aggregator.service.ts:112`.
- `ChatMessager.layerNoDeps` is exported, so code inside `chat` can build a Messager with no
  limits; outside the module Biome keeps `ChatStore` unexported (Hunt) —
  `chat-messager.service.ts:129`.
- `RunEntitySelectWhere` keyed by `userId` lets `selectOne({ userId })` compile, an unordered
  `.limit(1)` — `application/core/chat/data/run.entity.ts:12-16`.
- `db.$count` in place of `select({ count: count() })` —
  `application/core/chat/data/run.repository.ts:51`.
- Relations per module with Drizzle's `defineRelationsPart`, so chat's read nesting (`newestRun`,
  `replyOf`) leaves the kernel — `kernel/data/relations.ts:8-22`;
  `repos/drizzle/drizzle-orm/src/relations.ts:1878`.
- `selectFirst`'s `orderBy` copies `EntityOrder.inCreationOrder`, shaped for relational queries;
  `llmUsages` in `kernel/data/relations.ts` would give `db.query.llmUsages.findFirst` (Rules,
  Design, speculative) — `application/supporting/usage/data/llm-usage.repository.ts:51-58`.
- `LlmUsageCost.estimate`, a verb outside `naming-verbs.md`'s list and a builder over no field of
  the model (`model-rules.md › rules-in-groups-beside-the-model`, judgement) —
  `application/supporting/usage/domain/llm-usage/llm-usage-cost.ts:24`.
- `LlmUsage`'s fields the insert alone writes (`model`, `outcome`, the counts, the cost) without
  `Model.FieldExcept(['update', 'jsonUpdate'])` (`models.md › field-written-once`, judgement) —
  `application/supporting/usage/domain/llm-usage.model.ts:25-46`.
- Older than the lab, from L1's Shape review: `retryAfterOf`, `toUnfinishedError`, `toLlmError`
  not verb-first by the list (`kernel/llm/llm-call.ts:14,20,22`); a predicate inline in
  `filterOrFail` (`application/core/chat/adapters/chat-assistant.llm.ts:159`); `ApiLeavesLayer`
  outside `ApiApp` (`apps/api/api.layer.ts:49`), two rule lines apart (the workers' leaves now
  sit in `WorkersApp.layer`); a failed Run's text keeps an `AiError`'s message alone, not its kind
  (`llm-call.ts:20`).

Rules and docs:

- `service-roles.md › creating-check-in-its-creator` (Subject, Requirement, Purpose) puts the
  check in the Aggregator, never the Messager; since L5 a count of an owner's active records is a
  check the command's `<Model>Messager.layerWithLimits` runs before the flow, to be stated once;
  `decisions.md:974-977` and `domain-map.md:60-63` link it.
- `service-roles.md › one-controller-per-aggregate`: a `Messager`'s command is called by the
  handler after the controller's `getOne`, and another module's check runs in the Messager's wrap.
- `layers.md`: Applicabilities for a wrap-only closed layer (no `layer`) and for routes providing
  a wrap's layer (`handler-group-provides-its-services`).
- `composition.md`'s wrap example names its method's span after the inner one
  (`'OrderStore.delete'`, `composition.md:53`); a wrap traces only the step it adds.
- `error-classes.md › errors-flat-and-declared`: the inner `ChatMessager` declares the wrap's 429s
  it never raises (`chat-messager.service.ts:44-52`); the owner chose (2026-12-16: "2. A") an
  Applicability for a wrap on its service's own tag, which declares its errors on the shared
  shape.
- `naming-verbs.md`: `count`, a read of how many records a `where` selects, a number, beside
  `aggregate`.
- `repositories.md › one-shape-per-entity` and `row-codec.md › rows-through-row-codec`: an
  Applicability for a count, which returns a number (`run.repository.ts:24`, `count`).
- `naming-symbols.md › method-argument-types-from-the-model`: allow `<Model><Method>Where` for a
  where argument, as `RunCount` would read as the number
  (`application/core/chat/services/run/run-store.service.ts:23`, `RunCountWhere`).
- `naming-symbols.md › constant-names` asks a layer read once inline, and the lint
  (`.misc/lint/biome-effect.grit:33`, a call inside `Effect.provide`) and `TS377033
  multipleEffectProvide` refuse each inline form of a test's layer chain; an exception for it in
  the rule, or the rule's line narrowed —
  `application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts:10`,
  `application/core/chat/__e2e__/data/run.repository.e2e.ts:18`.
- `functions.md › variable-named-after-the-span` would name the meter's `record` after its span
  `UserLlmUsageMeter.billTo`, beside the port's own `billTo`; allow a function under a port
  method's span by another name, or rename (L1.53's `Decision:`) —
  `user-llm-usage-meter.service.ts:37`, as [From `ddd-structure`](#from-ddd-structure) lists.
- `domain-rules.md › method-applies-its-own-rules`' Subject still reads "a service's method",
  though a `<Model>Store` holds no rule since L2.6 — `.claude/rules/design/domain-rules.md:36-37`.
- `composing.md:30-32`'s exception for an Aggregator's write has no example.
- `application/CLAUDE.md:7-12` says an `adapters/` file never reads a key of its own through
  `Config`; a setting in `services/` now does (`layerFromConfig`), and no line there names it
  (L4.3's implementer).
- `decisions.md:974-981` (the creating check, the controller), `domain-map.md:56-63`,
  `architecture.md:89,255` (255: "its ask over `ChatMessager`"), and `database.md:257-262` with
  the overshoot written once (`writes-and-sends.md:46-47`, `service-roles.md:68-70` linking it).
- `glossary.md`: a "Run limit" entry; Active Run (`:111`, "A chat has at most one"); "Limit (a
  user's)" (`:183`) "Not the Run limit".
- `decisions.md:240-241` says `ChatMessager.retry` takes `{ id, userId }` and reads the chat;
  since L5.2 it takes the chat the handler read; `roadmap.md:843` cites that read.
- The README image says `UserChatController.ask` over `ChatMessager` (`.misc/readme/build.py:456`);
  its data box lists "tables, entities, repositories" and its modules line lacks `usage`, which
  needs a layout change (`build.py:407,412`).
- The services overrides' messages say "no use case" (8 in `.misc/lint/biome.base.json`, as
  `:347`), though no override bans `application/use-cases`, which does not exist; the first use
  case adds its bans back.
- The facade guard judges the path, not the name: any file in `services/facade/` passes
  (`.misc/lint/biome.base.json:153`); nothing guards "only `ChatAggregator` writes Message and
  Run", as `RunStore` and `Transaction` are still admitted in the Messager's override (`:562`) and
  the title generator's (`:662`) (Hunt, shown).
- The toolkit's replays for L4's rule edits (the use case narrowed, the verb list, the settings
  rules), run once after the facades' renaming, which edits the same rules (the owner,
  2026-12-15), on the owner's word.

Tests:

- An interrupted rebuild of the e2e template leaves `e2e_template` invalid and stops every later
  run until it is dropped by hand — `runtime/__tests__/testing/e2e/e2e.test-setup.ts:42-46`.
- The assistant's test moves the `TestClock` in every case of its failure tables, though only the
  529's retry waits (`test-support.md › test-clock-stands-at-zero`, judgement) —
  `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:298,379`.
- The metered client's test: `createMessage` and `timedOut` passed by name (`callbacks.md ›
  callback-is-a-lambda`), and the clock moved in every case where only the interrupt is about
  time (`test-support.md › test-clock-stands-at-zero`) —
  `kernel/llm/__tests__/llm.client.test.ts:103,117,154`.
- The meter's test asserts the literal costs the cost test owns; expect `LlmUsageCost.build(…)`
  (`tests.md › rule-once-at-its-lowest-seam`, judgement) —
  `application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:229-262`.
- `LlmPricePageClient.read` has no test of its own (the URL, a non-200 dying); its test file
  covers `LlmPricePage.decode` alone — `llm-price-page.client.ts:132-137`.
- The refresher's test asserts `update`'s `set` and `where`, which `llm-price-store.service.test.ts`
  owns (`tests.md › rule-once-at-its-lowest-seam`, judgement) —
  `application/supporting/usage/__tests__/services/facade/llm-price-refresher.service.test.ts:75-86`.
- `UserRunLimit.layerFromConfig`'s cases (off, on, on without a value, `0`, `2.5`, `yes`), as
  `user-llm-usage-limit.test.ts` has them.
- `NanousdFromUsd` has no test of its own: its decode is tested through `LlmUsageLimitFromUsd`
  (`llm-usage-limit.model.test.ts`), its encode (`"0.05"`, `"0.0632"`) only on the wire by
  `usage.handler.test.ts` (`tests.md › rule-once-at-its-lowest-seam`, judgement) —
  `application/supporting/usage/domain/llm-usage.util.ts:22`.

Commit bodies, each pushed and never amended, so each stays:

- L2.2's body states facts no command's output showed (`commit-scope.md ›
  body-says-what-and-why`).
- L3.1's body states "which typechecks" with no command and lists its reading order by shortened
  paths.
- L4.1's body: "Read in this order:" lists some files without their path and misses the
  migration's `snapshot.json`; the unit runs "seen red first" name no command; the retry's
  429-before-404 is stated without a test.
- L4.4's second `Decision:` cites `CONFIG.md:303` for a sentence at
  `repos/effect/packages/effect/CONFIG.md:301`.
- L5.1's body states two facts with no command.

## Ideas to weigh

Options raised outside a ticket, **not decided**: the plan above stands until a ticket's feature
phase weighs one. Each holds what it would bring, what it would cost, and what to check first.
Raised on 2026-11-02 by a review of Effect's modules (`effect@4.0.6`, Jose from `4.1.1`) for
hand-written code they could replace; only the queue qualified.

### The toolkit after `toolkit-quality`

What its third verification left open
([verification.md › run 3](../tickets/2026-11-04-1009_toolkit-quality/verification.md)).

- **Brings:**
  - **R4, a known limit:** the hunt names a discarded result and clears it. In 3 of 4 runs it
    did not name the foreign-key 500 that `Effect.asVoid` hid on `postgres-drizzle` S8.1. A line
    in `reviewer.md` would ask it to follow the hidden failure to what the caller returns.
  - **A rate, not one eval run:** a requirement on what a model does passes when it holds in N of
    M eval runs (say 3 of 5). Otherwise R4 passes and fails by chance.
  - **Its lesson L3:** a lesson about an agent's tool habit proposes a check of the output, never
    a hook.
- **Costs:** a step or two in a later toolkit ticket; the rate makes a no-op run five times longer.
- **Check first:** the R4 line by a no-op run of five on S8.1, with the line and without it.

### Post-edit type diagnostics

For Claude Code's LSP ([tooling.md › Claude Code's LSP](tooling.md#claude-codes-lsp)).

- **Brings:** a type error shown to the agent right after its edit, before `make check`.
- **Blocked by:** TypeScript 7 serves only pulled diagnostics, and Claude Code reads only pushed
  ones. A typescript-go maintainer (microsoft/typescript-go#2362): "We only support pull
  diagnostics (`textDocument/diagnostic`) … It's a significant architectural change to use push
  diagnostics, which we haven't looked into yet." No `anthropics/claude-code` issue on pull
  diagnostics was found (`gh search issues`, 2026-11-03).
- **Revisit when:** Claude Code pulls diagnostics, or typescript-go pushes them; then drop
  `"diagnostics": false` from the server entry in `.misc/claude/`.
- **Rejected:** a stdio proxy that pulls and re-pushes, which is protocol code the template would
  keep.
- Raised on 2026-11-03 by `lean-instructions` S23.

### Queue on SQS or in Postgres

For `aws-deployment` (9), and the decision
[Events as queue messages](decisions.md#events-as-queue-messages).

- **The option.** Effect's `PersistedQueue` (`effect/persistence`) with `layerStoreSql` keeps the
  queue messages in a Postgres table and replaces our queue: `packages/aws/queue` (`MessageQueue`,
  `Queue` over SQS), the events' sends beside the queues' definitions, and the SQS
  queues, their dead letters and the worker Lambdas' event source mappings in `runtime/`.
- **What Postgres would bring.**
  - The queued event commits with its record: `offer` writes through the current `SqlClient`, so
    inside
    the send's transaction (assumed from the code, to prove by one e2e), and a process that dies
    after the commit no longer leaves its Run queued unsent. One system holds a queued event's whole
    state, so 22's question "what the worker does when Postgres refuses an outcome SQS has
    already settled" disappears.
  - Per row `state` (`pending` → `processing` → `completed` or `failed`), `attempts` and
    `last_failure`: most of 22's ledger without writing it. `layerCleanup` for retention.
  - Retries by `maxAttempts` and a `retrySchedule` replayed from the stored attempt count;
    `offer` with `delay`; de-duplication by `id`; an interrupt does not cost an attempt, as it
    does on SQS.
  - `layerStoreMemory` with the same semantics, so tests above the queue run without Docker.
- **What SQS gives that Postgres would lose.**
  - Monitoring without code: CloudWatch metrics per queue (messages visible, in flight, age of
    the oldest), alarms on a dead-letter queue's depth, messages browsable in the console, and a
    built-in redrive from a dead-letter queue back to its source. In Postgres all of this is ours
    to build, as SQL or as metrics of `observability` (8).
  - A worker that is not always on: a Lambda event source mapping scales consumers with the
    backlog and to zero, billed per use. A Postgres queue needs a long-running poller (ECS), paid
    while idle.
  - A database that can sleep: Aurora Serverless v2 pauses at 0 ACU, which 9 weighs; a poller
    every second never lets it.
  - Load kept off the database: a backlog's receives, retries and locks hit SQS, not the rows
    the api reads; a queue table updated on every attempt needs its vacuum watched.
  - Other AWS services can send or consume (EventBridge Pipes, SNS) without database access.
  - The template shows AWS integration, which is part of its purpose.
- **What Postgres would cost besides.** `@stability unstable` (may change in a minor of
  `effect`); the library creates its own table (`CREATE TABLE IF NOT EXISTS`), outside the one
  Drizzle migration ([One initial migration](decisions.md#one-initial-migration)); the queued body
  is `TEXT`, not `jsonb`, so 22's search of a queued event by what it is about needs an index of
  ours; it
  reverses `aws-local` D1.
- **Rejected already.** Postgres locally and SQS on AWS: `aws-local` D1 refused two queue
  semantics under one interface.
- **Check before deciding.** An e2e that a rolled-back send leaves no queued event; the lines of
  code and
  tests it would delete; the cost of an always-on ECS worker against Lambda at this template's
  load; whether CloudWatch's SQS metrics are something the team would really watch.

### Workflow on top of the queue

For a future ticket on durable workflows.

- **What it is.** The durable engine is `ClusterWorkflowEngine.layer` (needs `Sharding` and
  `MessageStorage`; `WorkflowEngine.layerMemory` is for tests). One process runs it on
  `SingleRunner.layer({ runnerStorage: 'memory' })`, with `SqlClient` and `Digest`, in the
  tables `cluster_messages`, `cluster_replies` and `cluster_migrations` that its own migrations
  create. `Activity` stores and replays a step's result, `DurableClock` is a timer that survives
  restarts, `DurableDeferred` a wait an outside call completes, `DurableQueue` hands work to a
  worker over `PersistedQueue`.
- **What it would bring.** Multi-step flows that resume after a crash without our own state
  machine (18's upload → extract → summarise is the first candidate).
- **What it would cost.** A long-running runner (no Lambda), no SQS transport, tables outside the
  Drizzle migration, `@stability unstable`.
- **To weigh.** Today's handlers are one step each, so Workflow brings nothing until a multi-step
  flow
  exists; if the queue moves to Postgres, `DurableQueue` sits on the same `PersistedQueue`. The
  spike needs no tracing, so its dependency on 8 may drop.

### Authentication with Jose

No ticket yet; `chat-core` decided that today's user later merges into an account.

- **Today.** `identity`'s `IdentityAuthenticator` issues 32 random bytes as a base64url secret in an
  `HttpOnly` cookie, stores only its SHA-256, and resolves the user by that hash on every request
  through `IdentityMiddleware`. A session is revoked by deleting its row. No JWT exists.
- **What Jose is.** `effect/jose`, from `effect@4.1.1` and in the catalog's `4.2.0`,
  `@stability unstable`, on Web Crypto through the new `effect/crypto`, no third-party
  dependency. `Jwt.sign` and `Jwt.verify` decode claims with a `Schema`; `Jwt.verifyWithKeySet`
  resolves keys through `Jwks`; `Jwks.layerRemote({ url })` fetches and caches a provider's key
  set (10-minute TTL, 30-second cooldown for unknown `kid`s, one request shared by concurrent
  callers, redirects refused); JWE only with `dir` and A256GCM; HS, RS, PS, ES and EdDSA, compact
  serialisation only. No `HttpApiSecurity` or middleware helper: a bearer check is ours.
- **Where it would bring something.** Signing in through an external provider (Cognito, Auth0,
  any OIDC): `Jwks.layerRemote` is the part we would otherwise write.
- **What it would cost.** Replacing today's session rows with signed tokens saves one query a
  request but loses revocation (expiry or a deny-list instead): a change of behaviour, not a
  simplification. The move to `4.1.x` it once needed is done.

### Telemetry readable by an agent and on AWS

For `observability` (8) and `aws-deployment` (9).

- **The need.** Telemetry a person reads locally, an agent (Claude Code) queries from the
  terminal while it debugs, and the deployed app shows on AWS; the user works in Vim.
- **Facts.** No tracer is installed, though every `Effect.fn('<name>')` opens a span (68 in
  `application`, `kernel` and `apps`). `Otlp.layer({ baseUrl, resource, headers, compression })`
  sends logs, metrics and traces over OTLP/HTTP and takes an `HttpClient`; `Logger.consoleJson`
  writes JSON lines. AWS takes OTLP/HTTP at `https://xray.<region>.amazonaws.com/v1/traces` and
  `https://logs.<region>.amazonaws.com/v1/logs`, signed with SigV4; ECS and Lambda ship stdout
  to CloudWatch Logs. Grafana's `mcp-grafana` queries Loki; a community `lgtm-mcp` also reads
  Tempo traces. Not checked: an AWS MCP server for CloudWatch Logs and X-Ray.
- **Options to weigh.** A local backend with an HTTP query API (Grafana's `otel-lgtm` image, or
  Jaeger for traces only) behind `make` targets that print a trace or a trace's logs as compact
  text, against an MCP server; JSON logs on stdout carrying trace ids, so `make dev`'s output and
  CloudWatch read alike; X-Ray signed in-process by a SigV4 `HttpClient` against an ADOT
  collector sidecar.
- **Left by `telemetry-minimal`.** A readiness endpoint beside `/health`, and the api's server
  span named `<method> <route>`, not by the method alone (`POST`).
- **Not a fit.** `effect/devtools`: its tracer streams only to the VS Code extension "Effect Dev
  Tools", and its debugger panels need VS Code too.

### Alchemy in place of Pulumi

For `aws-deployment` (9). Decided on 2026-11-29: `deployment/` moves to Alchemy
(`alchemy@2.0.0-beta.88`, vendored in `repos/alchemy`), and
MiniStack, Pulumi and testcontainers leave; the lab is
[`alchemy-move`](../tickets/2026-11-29-1013_alchemy-move/lab.md)
(36), its settled shape and the research it rests on in its `brief.md` and `research/`. An earlier
attempt on Node Lambdas, PR #95 (`alchemy-stack`), was closed unmerged; its probe's numbers are in
its `lab.md`.

- **The shape:** three modes from one stack: local dev (the apps as host processes under
  `bun --watch` on resources Alchemy declares in floci), local prod (the whole stack in floci) and
  prod on AWS; the api and the worker as `AWS.ECS.Service` on Bun; resources reach the apps as
  layers built from Alchemy's bindings in `deployment/`; telemetry to CloudWatch through an OTel
  collector, no Grafana.
- **What it waits on upstream** (each a `Later` item of the lab, to recheck on each release with
  `npm view alchemy dist-tags`; `2.0.0-beta.88` is the latest on 2026-12-03):
  - Bun on Lambda: a zip Lambda is Node only (`aws/src/Lambda/Function.ts:530`), an image Lambda
    gets no typed bindings; no issue asks for it yet.
  - One floci per worktree: port 4566 and the container `alchemy-floci` are fixed
    (`aws/src/Local/FlociServices.ts:60`); no issue yet. A Docker restart drops every stage's
    emulated state (issue 2724, open).
  - A process Alchemy does not deploy reading its bindings (issue 3288, open): the lab's mode-1
    dev host stands in for it.
  - X-Ray in the floci Alchemy pins: absent at `2.4.0-alchemy.3` (beta.87's), a 500 at
    `2.4.0-alchemy.6` (beta.88's, `PutTraceSegments` rechecked on 2026-12-03); the lab runs
    Alchemy's default image without local traces.
- **Costs that stay:** a beta (21 breaking commits between beta.87 and `main` on 2026-11-29, the
  ECS default runtime moving to Node 26 among them); ECS forgoes Lambda's scale to zero, about
  35 USD a month for two small tasks and an ALB before NAT
  ([Queue on SQS or in Postgres](#queue-on-sqs-or-in-postgres)).

### Effect SQL and `Model.Class` in place of Drizzle

For the data layer, and the decisions [The data at the centre](decisions.md#the-data-at-the-centre)
and [A module's layers](decisions.md#a-modules-layers). Researched and tried on 2026-11-23
against `effect@4.1.5` and `drizzle-orm@1.0.0-rc.6`; the owner kept Drizzle as it is, and wants
two versions built side by side to review before deciding again. Since then the domain models
became `Model.Class` over the kept tables
([Models with variants](decisions.md#models-with-variants)); Effect SQL in place of Drizzle
stays the idea here.

- **What the trial found.** A table's row is declared three times: the Drizzle table
  (`kernel/data/chat/run.table.ts`), the entity beside it (`run.entity.ts`: the nested read, the
  `where` types, the columns an update may write) and the domain model
  (`application/core/chat/domain/run.model.ts`), with `SchemaCodec.encode` and `.decode` between
  them in every service. Most of what a version on Effect alone removed sat on those seams, not
  in Drizzle's queries.
- **The two versions to build and compare,** each on Message and Run first, each proved by the
  journeys in `apps/e2e/` passing unchanged:
  - **Effect alone.** One `Model.Class` per table in its module's domain; the row a read decodes,
    the insert row with its id and stamps, the update set and the wire shape (`<Model>.json`) are
    derived from it; filtered and nested reads, the status-guarded update and the migrations are
    hand-written SQL. Drizzle, drizzle-kit, the kernel's tables, entities and relations go. A
    trial of it exists on the local branch `spike-effect-sql-message-run`, cut from this
    branch's head: its journeys pass, its `make check` stops at `doc-lint` on the docs it did not
    rewrite.
  - **Drizzle kept, two declarations.** The table and the domain model stay; the entity between
    them goes, its shapes taken from Drizzle's own types, and the repositories speak models if
    they move into their modules. Not tried: the domain's brands, `DateTime` and `Option` differ
    from the row's strings, `Date` and `null`, so a field is still named twice, and the kernel
    may not import a module's domain.
- **Facts, checked 2026-11-23.**
  - Drizzle here already runs on `@effect/sql-pg`'s `PgClient` and its transactions, and Effect's
    own v3-to-v4 guide sends query building to Drizzle's Effect integration
    (`repos/effect/migration/v3-to-v4.md`, `@effect/sql-drizzle/Pg`). `effect/sql` has no query
    builder beyond fragments (`sql.and`, `sql.or`, `sql.in`, `sql.insert`, `sql.update`) and
    generates no migration from a schema.
  - `SqlModel.makeRepository` derives insert, update, find and delete of one row by its id: 3 of
    the 13 repository methods. Its update matches by id alone, so a guarded move is hand-written,
    as Effect's own cluster storage writes it (`UPDATE … WHERE <state> RETURNING`).
  - Effect's `Migrator` skips, without an error, a migration whose id is at or below the highest
    applied one, so a branch's migration merged late is lost on a database that moved on; an id
    must fit an `integer`; `@effect/sql-pg` takes one statement per call.
  - With Drizzle kept, `Model.Class` gives a model its insert defaults, its update set and its
    json variants; the row's shape the table already gives (`createSelectSchema`).
  - `Model.UuidV7Insert` reads random bytes past the `SecureRandom` service, so a test cannot
    fix an id; an insert stamps `createdAt` and `updatedAt` by two reads of the clock; a
    constructor default applies in the `update` variant too, so an omitted field is written.
  - A span's annotations never reach a log line: `Effect.annotateLogs` cannot give way to them.
- **Effect alone would bring.** One declaration per table; no codec step in a service; the wire
  shapes and the list of updatable columns derived; the query that runs readable in the
  repository; one library fewer.
- **Effect alone would cost.** Column names checked by Postgres at a test's run, not by the
  compiler; hand-written migrations with `make migration` and `make migration-check` gone, and
  enum values, limits and the active index's predicate written twice with nothing tying them;
  every module used (`effect/sql`, `effect/schema` `Model`, `PgMigrator`) `@stability unstable`;
  the statements' `Debug` log gone; four decisions and three rules rewritten.
- **Check before deciding.** The two versions' diffs side by side on the same slice; a guard
  against the migrator's silent skip (ids checked in CI, or a drift check by
  `drizzle-kit push --explain` against a migrated database, which the trial saw work); one task
  ("add a column and a filter on it") given to an agent on each version, counting its errors and
  the time to green.

### Smaller fits

- `effect/encoding` `Sse` (unstable): the codec for an SSE tail in `web-app` (7), if one earns
  its place. `Base64Url` and `Hex` are already used for the user secret.
- `effect/encoding` `Zip` and `Xml`: `.docx`, `.xlsx` and `.pptx` are zip archives of XML, so
  `assistant-files` (18) could turn them into text without a third-party library; check their
  stability tags first.
- `effect/workers` (`BunWorker`, `BunWorkerRunner` in `@effect/platform-bun`): runs CPU-heavy
  work, such as that conversion, on a worker thread.
- `effect/eventlog`: not a fit; it syncs an event journal between offline-capable clients and a
  server, so it would replace the data layer of a chat whose source of truth is the server.
