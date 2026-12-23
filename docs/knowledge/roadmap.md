# Roadmap

The tickets that turn this repository into **App Template**: a chat clone (user → message →
assistant reply) built as a worked example of an Effect v4 modular monolith on
Bun, with Postgres, AWS and Alchemy, so that a new enterprise project starts from it in minutes.

This file is the **only place a future ticket exists** before `/lab init <slug>` starts it, and it
lists open work alone: each entry below holds what a ticket is *for* (goal, scope, out of scope,
dependencies, inherited requirements, open questions); the *how* is decided in its lab. `init`
seeds the lab's Context and Intent from the entry, and the entry's `Status` becomes a link to
the ticket folder. At the lab's close, its row and its entry's section are deleted, so the PR's
squash carries the removal; a done ticket is found by its PR.

## How a ticket flows

```mermaid
graph LR
  R["roadmap entry<br/>(status: planned)"] --> F["/lab init
  &lt;slug&gt;<br/>docs/tickets/&lt;date&gt;_&lt;slug&gt;/lab.md"]
  F --> S["/lab step, run, review, close ×N"] --> C["/lab close"]
  C --> PR["squash PR → main"]
  PR --> R2["roadmap row and entry<br/>deleted"]
```

- **One ticket = one branch `<type>/<slug>` cut from `main` = one PR to `main`, squashed;** a
  macro's build steps are PRs into that branch, each merged by a merge commit.
- **`main` is the only long-lived branch:** the steps of a merged ticket stay in its PRs' commit
  lists and its `lab.md`; see [lab.md › Roadmap and history](./lab.md#roadmap-and-history).
- **Order below is the default, dependencies are the law.** A ticket may start when no ticket in
  its `Depends on` is left in the table, as a done ticket's row is deleted. Two independent
  tickets may run in parallel on separate branches.
- **Facts expire.** Every `Facts` line carries the date it was checked; `/lab init` has a
  `researcher` re-check the ones it relies on.

## Tickets

| # | Ticket | Type | Depends on | Status |
|---|---|---|---|---|
| 7 | [`web-app`](#7-web-app) | `feat` | — (18 for assistant attachments) | planned |
| 9 | [`aws-deployment`](#9-aws-deployment) | `feat` | — | planned |
| 12 | [`template-handoff`](#12-template-handoff) | `chore` | all above | planned |
| 16 | [`shared-files`](#16-shared-files) | `feat` | — | paused: attachments removed, to be rethought ([docs/tickets/2026-11-16-1401_shared-files/](../tickets/2026-11-16-1401_shared-files/lab.md)) |
| 18 | [`assistant-files`](#18-assistant-files) | `feat` | — | paused: attachments removed, to be rethought |
| 33 | [`security-hardening`](#33-security-hardening) | `fix` | — | planned |
| 35 | [`identity-cost`](#35-identity-cost) | `feat` | — (9 for the edge rules and Cognito) | planned |
| 37 | [`dev-as-deploy`](#37-dev-as-deploy) | `feat` | upstream fixes | planned: waits on upstream |
| 38 | `bun-lint` | `chore` | — | done: [docs/tickets/2026-12-19-1057_bun-lint/](../tickets/2026-12-19-1057_bun-lint/lab.md) |
| 39 | [`active-runs-hardening`](#39-active-runs-hardening) | `feat` | — | planned |
| 40 | [`strict-checks`](#40-strict-checks) | `chore` | — | started, no step run: [docs/tickets/2026-12-22-2022_strict-checks/](../tickets/2026-12-22-2022_strict-checks/lab.md) |

### 7. `web-app`

- **Goal.** The chat UI a user uses, on `effect/ui` as the web's page already is: a chat list,
  a chat's messages, an ask, a retry and a delete, a reply shown once it settles, each page
  rendered by the web's server and hydrated in the browser. Check: each route in a browser under
  `make app-start`, and its server HTML in a unit test.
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
  - A long chat: `GET /chats` and `GET /chats/:chatId/messages` return the whole list
    (`apps/rest-api/chat/chat.http.ts`), so `VirtualList` from the kit, cursor pagination in the
    api, or both.
  - How an `unstable` release is taken: what a bump of `effect` runs before it lands, beyond
    `make check`.
- **Inherits from `chat-core` and `llm-providers` (2026-10-29).** The api streams nothing and a
  reply arrives whole, so the client polls the assistant message until its status is terminal
  and shows its text at once; an SSE tail is this ticket's to decide, if it earns its place.
  Assistant attachments and placeholders belong to `assistant-files` (18). The web's cookie is
  the user cookie the api's `IdentityMiddleware` reads to provide the request's
  `IdentityClaims` under `Identity`.
- **What the browser's bundle holds** is this ticket's to check: `make check` reads no bundle,
  and only the web's lint zone and its manifest hold the browser's imports (the
  owner's word, 2026-11-25: [Later › From `pure-models`](#from-pure-models)).
- **Decided by the owner (2026-12-02).** The chat UI on `effect/ui`, TanStack Start the
  fallback. The web already renders on it, since `alchemy-move`: its Lambda renders the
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
- **Research for the UI's design (2026-11-28),** three agents, mostly search summaries. Trends:
  Liquid Glass tempered by a user opacity control; Material 3 Expressive, where key actions are
  found faster but broken familiar patterns score worse; NN/g's guidance for an AI chat (a
  persistent AI label, saying what the bot can do, progressive disclosure); accessibility
  (contrast, reduced transparency and motion) a hard constraint. Read for rationale, not visuals:
  Apple, Google, Linear's redesign write-up, Vercel's Web Interface Guidelines, shadcn/ui. The
  chat convention (a history sidebar, a bottom composer, a side panel) is broken only for a
  reason. Patterns on Mobbin, and on Pinterest by short phrases (`ai chat interface ui`). Not
  checked: how streaming and tool calls are shown, usability data for Liquid Glass.
- **To weigh.** `effect/encoding`'s `Sse` (unstable), the codec for an SSE tail if one earns its
  place (`Base64Url` and `Hex` already serve the user secret); and why not `eventlog`.

### 9. `aws-deployment`

- **Goal.** `make app-deploy STAGE=prod` (and a pull request's `pr-<n>`) puts the stack live on AWS
  and a chat answers there. Check: an ask answered on a deployed stage.
- **Built, never run on AWS.** `runtime/app.stack.ts` declares a deploy's stage: the api a Lambda
  with a Function URL, a Lambda per queue on its event source, Aurora Serverless v2 on Postgres 18,
  the web's site behind the Router; the worker's key reaches its Lambda as an SSM `SecureString`
  ([aws.md](./aws.md)).
- **Scope.** A first deploy and what it shows; CI deploying `pr-<n>`; the migrations the deploy
  applies, checked on AWS; the items below.
- **Inherits from `aws-local` (2026-10-22).** Share one AWS client builder between the kernel's AWS
  clients and the tests' clients, and brand `Stage`.
- **Inherits from `telemetry-minimal` (2026-11-14).** Two things only AWS can show, researched
  there with sources (the `telemetry-minimal` lab's L3 and L6 Notes): the OTLP receivers (X-Ray
  traces, CloudWatch Logs and CloudWatch metrics take OTLP/HTTP directly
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
  from AWS's documentation on that date and none run, as no stack was deployed:
  - **An edge in front of the api.** AWS WAF attaches to a CloudFront distribution, an ALB or a
    REST API, not to a Lambda function URL or an HTTP API, so a Function URL for the api needs
    CloudFront before any WAF rule exists; behind origin access control a function URL wants the
    client to send the SHA-256 of a POST's body in `x-amz-content-sha256`, which a REST API as the
    origin does not. The api accepts requests through the edge alone, so the viewer's address it
    reads (`CloudFront-Viewer-Address`) is the edge's word.
  - **The worker with no public listener.** A Lambda on its SQS mappings with no function URL
    (done: `functionUrl: false`); `scalingConfig.maximumConcurrency` on each mapping and an
    explicit pool size are still to set, as a reply holds a connection for its model's call.
  - **The database's defaults.** `runtime/templates/aurora-database.template.ts` declares public
    subnets, Postgres's port open to any address and `publiclyAccessible: true`, as the Lambdas
    run outside a VPC, with no `storageEncrypted` and no deletion protection: an AWS stage takes a
    private cluster, encrypted at creation (it cannot be added later), with deletion protection;
    its password is the stage's `Alchemy.Random`.
  - **The cookie and the headers.** HTTPS only at the viewer, the managed
    `SecurityHeadersPolicy`.
  - **Logs that name who.** WAF logs and CloudFront standard logs hold the viewer's address,
    country, network and TLS fingerprint with no application code; cookie logging stays off, and
    a rate rule is never keyed on the `user_secret` cookie as is, since a WAF log prints the first
    32 characters of a custom key. `LOG_LEVEL` is never `Debug` on a deployed stage:
    `packages/db/db.client.ts` logs every statement's parameters at that level.
  The edge's rules themselves belong to [`identity-cost`](#35-identity-cost).
- **Inherits from `app-run-modes`.** A worker Lambda's timeout is its queue's visibility less a
  minute (`LambdaWorker` in `runtime/templates/lambda-worker.template.ts`: 14 minutes for a reply,
  1 for a title), where AWS advises a source queue's visibility of at least six times the
  function's timeout ([Lambda with
  SQS](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-configure.html)), "to retry if
  your function is throttled while processing a previous batch". Six times keeps a reply's 14
  minutes only with a visibility of 84 minutes, a failed reply's next try that much later; or a
  reply's visibility of 15 minutes cuts its Lambda to 2.5. Awaits the owner's decision: AWS's
  ratio, at the cost of a long retry or a short reply, or the margin of a minute, at the cost of a
  second delivery while a throttled invocation's retry waits.
- **Inherits from Effect Miami 3's design patterns talk.** CI's secrets are set by hand; once CI
  deploys, a small stack sets them with Alchemy's `GitHub.Secrets`
  (`repos/alchemy/packages/github/src/Secrets.ts`;
  [the talk at 29:32](https://youtu.be/_tSGby_q890?t=1772)).
- **To weigh.** [Ideas to weigh › Queue on SQS or in Postgres](#queue-on-sqs-or-in-postgres)
  decides whether the worker is a Lambda on SQS or a long-running poller;
  [Telemetry readable by an agent and on AWS](#telemetry-readable-by-an-agent-and-on-aws) the
  CloudWatch and X-Ray path.

### 12. `template-handoff`

- **Goal.** "Use this template" to a running, renamed project in ten minutes.
- **Scope.** `make rename SCOPE=@acme NAME="Acme"`; a checklist of what to delete (`docs/tickets/`
  of the template, the example domain if unwanted) and what to keep (`docs/knowledge/`, rules,
  skills); a fresh-clone rehearsal in CI; the README's "Starting a new project" rewritten; the
  GitHub template flag verified; the toolkit items that matter only when the template changes
  hands, inherited from `claude-toolkit`: `/skill-doctor` as a periodic check, pinning
  `mattpocock-skills` by `sha`, agent `memory`, `SessionStart` and `PostToolUse` hooks.
- **Out of scope.** A generator or CLI.

### 16. `shared-files`

- **Goal.** A user uploads files to a pool of their own and links them to a message or a chat
  later, instead of uploading for one message.
- **Scope.** The pool and the link as domain concepts, the words first; upload, list and delete
  of pool files; linking at an ask and to a chat; what the reply reads when a chat has linked
  files.
- **Out of scope.** Sharing between users; assistant-produced files (`assistant-files`, 18).
- **Paused (2026-11-19).** The owner removed attachments from every ring, to be rethought; the
  lab's L1 and L2 built on them. The redesign starts from the generic core that stayed:
  `FileRepository` and
  `FileObject` in `kernel/data/file` and the S3 client of `packages/aws/s3`, with no bucket
  deployed. Its first questions: the words for a file and its link, the module that owns them,
  and the bucket it declares in `runtime/resources/`.
- **Inherits from `architecture-audit` (2026-10-27).** A file lives as long as its owner needs it:
  no expiry of unlinked files, so no unbound lifetime or `unbound` S3 tag.
- **Inherits from `modular-monolith` (2026-10-31, done 2026-11-02).** A module of its own for the
  files, reached by chat only through its contract, with an ask that links files as one use
  case over both modules, in one transaction; the split rewrites the decisions
  [domain-lives-in-modules](../../.claude/rules/principles/modules.md#domain-lives-in-modules) and
  the file core kept in the data layer, which a file outside a chat reopens.
- **Open questions for its feature phase.** Whether one file may be linked to several messages;
  whether deleting a chat deletes its linked files or only the links; the quota per user; the
  owner's draft idea (2026-11-19): a library file copied into a chat before the ask, so the
  draft lives on the server.
- **Left in the generic core, for the redesign to keep or drop.** `FileRepository.selectMany` and
  `FileEntity`'s metadata have no reader outside their own e2e test; no test covers
  `FileRepository`'s one throw, a stored object with no name (`Option.getOrThrowWith` in
  `kernel/data/file/file.repository.ts`), left open by PR #50.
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
  Files outside a chat reopen this design.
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
- **To weigh.** Turning Office files into text on our side: `.docx`, `.xlsx` and `.pptx` are zip
  archives of XML, which `effect/encoding`'s `Zip` and `Xml` read without a third-party library
  (their stability tags checked first), on a worker thread by `effect/workers` (`BunWorker`,
  `BunWorkerRunner` in `@effect/platform-bun`).
- **Status.** Planned.

### 33. `security-hardening`

- **Goal.** The holes the security audit of 2026-11-27 found that code alone closes are closed,
  each with a test that fails before its fix: none waits for the AWS stack, and
  [lab.md](./lab.md) defers no security hole.
- **Scope.**
  - **A title is asked for an untitled chat alone.** `ChatTitleGenerator.title` asks the model
    before it applies the "still untitled" condition, so a replayed or duplicated event pays a
    call for nothing; the condition is read first.
  - **A batch runs bounded.** A `MessageQueue` consumer runs a batch's records with
    `concurrency: 'unbounded'`; a number takes its place.
  - **A request's body is bounded.** The api's server takes only a port
    (`BunHttpServer.layerConfig` in `apps/api/api.main.ts`), so a body is buffered up to Bun's own
    cap before the 20 000-character check reads it, and an idle connection is never closed; it
    takes a body limit and an idle timeout.
  - **`recognise` refuses a cross-site form.** `POST /identity` answers any request with no valid
    cookie with a new user and its cookie, and a cross-site form post carries none
    (`SameSite=Lax`), so a page elsewhere can replace a visitor's user, whose chats are then out
    of reach for good; the endpoint requires what a form cannot send.
  - **The local stand listens on loopback.** floci's container and the api's and the web's dev
    servers (`make app-start`, `make api-dev`, `make web-dev`) bind every interface, with no
    authentication on floci or its Postgres.
  - **The Claude workflows run for the repository's own people.** `.github/workflows/claude.yml`
    starts on any `@claude` mention, with no `author_association` condition.
- **Out of scope.** A limit on what a user spends
  ([`spend-limits`](../tickets/2026-12-13-1450_spend-limits/lab.md)); what makes a user cost
  something ([`identity-cost`](#35-identity-cost)); the AWS stack's own settings
  ([`aws-deployment`](#9-aws-deployment)); pagination, already in
  [`web-app`](#7-web-app); a secret's rotation and revocation, which
  wait for [Authentication with Jose](#authentication-with-jose).
- **Open questions for its Shape.** Whether loopback binds break floci's delivery to the
  worker through `host.docker.internal` on Linux; which request `recognise` refuses (a required
  header, visible in the contract and needing `make api-snapshot`, or `Sec-Fetch-Site`); the body
  limit's value, 256 KiB holding 20 000 characters as escaped JSON; whether the Postgres
  floci publishes takes a bind address at all.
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
- **Out of scope.** The budget itself
  ([`spend-limits`](../tickets/2026-12-13-1450_spend-limits/lab.md)); payment; phone verification.
- **Decided by the owner (2026-11-28).** A small allowance with no sign-in and a larger one
  signed in (0.30 and 2 USD; `spend-limits` enforces one `USER_SPEND_LIMIT_USD` per user, so a
  kind of user is this ticket's); sign-in through Cognito; AWS WAF in front. What the guard costs,
  by AWS's pricing pages as an agent read them on 2026-11-27: a web ACL 5 USD a month, a rule
  1 USD, 0.60 USD a million requests, so about 10 USD a month with four rules at this app's size
  (from 2027-02-01 about 7.30 USD a protected resource, the rules within); Cognito is free to
  10 000 monthly users.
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
  tested, floci evaluating no WAF rule (to check); whether CloudFront overwrites a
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
  - **Cognito.** Issues OIDC tokens a JWKS verifies; MiniStack 1.5.31, checked before the move to
    floci and to recheck there, emulated it with fixed codes and a real JWKS endpoint; an email
    code needs its Essentials plan and SES, whose default sender is held to 50 emails a day; a pre
    sign-up trigger can refuse a sign-up.
- **Status.** Planned.

### 37. `dev-as-deploy`

- **Goal.** `make app-start` and `make app-deploy` keep the minimal shape below, written the way
  Alchemy's docs write it, and no line of ours works around a gap in Alchemy, floci or Effect
  once a release fixes it. Check: no row of the table below remains whose upstream fix a release
  carries.
- **The shape, decided by the owner (2026-12-04).** It replaces that day's earlier goal, a
  tree's stage run as a deploy on two hosts behind the deploy's Router.
  - **dev:** `make app-start MODE=dev|local|stack` on the tree's stage in floci: in `dev` the api
    and the workers as processes, in `stack` as Lambdas; the web `AWS.Website.EffectUI`'s dev
    server (Vite) on the port past the tree's `PORT_BASE`, which passes the page's `/api` on to
    the api. No Router, domain or https; one stage per tree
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
    lab's Later). Their code as it would have been: `target-code.md` in the `alchemy-move` lab,
    superseded.
  - The api's Function URL left public and the edge's rules
    ([`aws-deployment`](#9-aws-deployment), 9: "An edge in front of the api"); a move off AWS.
- **Waits on upstream.** Each issue's state and what to do at its release: the `alchemy-move`
  lab's upstream inventory (`docs/tickets/2026-11-29-1013_alchemy-move/research/upstream/`), their
  one author, its Watch list for what we filed or follow and its Summary for the rest; the ids
  below are that file's.
- **Workarounds** (lines checked 2026-12-04), each comment in code opening with its label,
  `git grep -n "WORKAROUND("`. The first four are a deploy's alone:

  | Workaround | Code | Waits on | When it lands |
  |---|---|---|---|
  | The Router passed by `Struct.pick`, as the whole Router fails to type under `exactOptionalPropertyTypes` | `runtime/apps/web.app.ts` (`WebDeploy`) | N1 [#4103](https://github.com/alchemy-run/alchemy/issues/4103) (PR [#3043](https://github.com/alchemy-run/alchemy/pull/3043)) | `router` passed whole |
  | No code: a renamed `DOMAIN` on a live stage keeps its old certificate | — | N3 [#4101](https://github.com/alchemy-run/alchemy/issues/4101) | the certificate's id need not change with `DOMAIN` |
  | The api a `Function`, not a `WebFunction` | `runtime/apps/api.app.ts` (`ApiFunction`) | A1 [#3753](https://github.com/alchemy-run/alchemy/issues/3753) | `AWS.Lambda.WebFunction` |
  | A decode that a `Function`'s `functionUrl` is set, which Alchemy types `string \| undefined` whatever the props (`@alchemy.run/aws` beta.88, `src/Lambda/Function.ts:772`) | `runtime/app.stack.ts` (`apiUrl`) | none filed | the decode of `apiUrl` goes |
  | No code: the web's dev server, once it exits, starts again only with `make app-start` itself, as Alchemy's local `Website.Server` never drops a dead one from its running registry | — | N4, none filed (its draft in the inventory) | the stack's next run starts it again, as it does a `Command.Dev`; the sentence in aws.md goes |
  | `drift --repair` before `dev` and before the e2e | `scripts/stage/stage-command.ts` (`StageCommand.buildStart`, `buildRepairE2e`) | A10 [#2724](https://github.com/alchemy-run/alchemy/issues/2724) (PR [#2822](https://github.com/alchemy-run/alchemy/pull/2822)); A8 [#4080](https://github.com/alchemy-run/alchemy/issues/4080) (PR [#4090](https://github.com/alchemy-run/alchemy/pull/4090)) | `dev` alone; `buildRepairE2e` goes |
  | The api's routes run as a request root (`runAsRequestRoot`), so the identity's cookie reaches a Function URL's response | `runtime/apps/api.app.ts` (`runAsRequestRoot`) | A2 [#4079](https://github.com/alchemy-run/alchemy/issues/4079) (PR [#4092](https://github.com/alchemy-run/alchemy/pull/4092)) | `runAsRequestRoot` goes |
  | The e2e's database connection verifies no certificate | `runtime/__tests__/testing/e2e/e2e.test-setup.ts` (`onDatabase`) | A17's fix may reach the test run's own process; not checked | `rejectUnauthorized: false` goes |
  | A guard on floci's image, its pin read out of Alchemy's source by a regex | `scripts/worktree/worktree-policy.ts` (`ensureFlociImage`); `scripts/worktree/worktree-state.ts` (`buildFlociImage`) | A9 and A22, none filed (PR [#3916](https://github.com/alchemy-run/alchemy/pull/3916) holds A22's env part) | the guard and the regex go |
  | `reloadOnServerSave`: effect/ui's Vite plugin reloads no page on a server-only save | `apps/web/vite.config.ts` (`reloadOnServerSave`) | M5, Effect, none filed | the plugin goes |
  | `prerender = []`, exported only to end Rolldown's `IMPORT_IS_UNDEFINED` warnings: the plugin's server entry reads `entry.prerender` off a namespace import, though it takes a missing one as `[]` (`effect@4.2.0`, `src/ui/html/HtmlServerVite.ts:324`, `:338`) | `apps/web/server/main.ts` (`prerender`) | Effect, none filed | the export goes, unless `/` is prerendered |

- **Facts (2026-12-04).** `npm view alchemy dist-tags` gives `latest` `2.0.0-beta.88`; Alchemy
  pins floci `ghcr.io/alchemy-run/floci:2.4.0-alchemy.6`.
- **Status.** Planned: waits on upstream.

### 39. `active-runs-hardening`

- **Goal.** The active-Runs limits hold exactly under parallel asks, the service's own limit
  among them, and their counts stay cheap as Runs grow. `spend-limits` ships a user's limit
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
    [concurrent-rule-is-a-guard-in-the-write](../../.claude/rules/principles/writes.md#concurrent-rule-is-a-guard-in-the-write)
    for this check.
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

### 40. `strict-checks`

- **Goal.** `make check` and the pre-commit hook refuse more of the mistakes an agent makes in
  this code, and no check refuses a form Effect or a rule of the project asks for; a lint
  rule that opposes a project rule is put to the owner, who turns it off or changes the
  project's rule (2026-12-23: "maybe we do something wrong and need fix it"). The owner
  (2026-12-22) asked how far the TypeScript config and the lint can be turned up to catch bugs
  without conflicting with Effect, and which lint rules exist for Effect; and of the size
  (2026-12-23): "Changes should be max size utils quality is remain good". Check: `make check`
  green after each step, the probes `check-change-seen-failing` asks for in the step's report.
- **Scope.** The full size, the owner's pick (2026-12-23: "full", and "Changes should be max
  size utils quality is remain good"; and "with plugin"), as the eight steps of the lab's Map:
  - `tsc`: an implicit return, an unused local or parameter, code after a call that never
    returns;
  - the lint: its `correctness` category, an unchecked cast (each cast kept is put to the
    owner with its diff, the owner's word of 2026-12-23), an undeclared dependency;
  - Effect's bug-class diagnostics, `JSON` and `Schema.Number` outside tests, the ambient
    globals in every workspace;
  - 59 named lint rules and the diagnostics of a form a rule already asks for, at 0 findings;
  - an `Effect.forEach` or `Effect.all` with no concurrency option, a one-step generator, a
    callback passed by name;
  - the diagnostics of a form no rule asks for, `preferEffectArray`, `preferEffectString`,
    `schemaClassMissingBrand`, `erasableSyntaxOnly` and `noPropertyAccessFromIndexSignature`;
  - the lint plugin `oxlint-plugin-effect`, loaded by `bun lint`: its 25 rules at 0 findings,
    and `vitest/no-restricted-vi-methods`;
  - the plugin's 10 rules with findings, and `asyncFunction` and `nodeBuiltinImport` of
    `@effect/tsgo`.
- **Out of scope.** A standalone Oxlint and the Oxlint preset of `@effect/tsgo`; a check that
  refuses a form Effect or a project rule asks for (`lazyEffect`, `isolatedDeclarations`, the 22
  lint rules the lab's Fit lists); a gate added or moved; another lint plugin; the plugin's 15
  rules that repeat a check already on and its 10 of form alone.
- **Facts** (2026-12-22, each by a run on a copy of `main` at `71dcb35995`, Bun 1.5.0,
  `typescript` 7.0.2, `@effect/tsgo` 0.77.1; the reports are the lab's `research/`):
  - `[lint.categories] correctness = "error"` turns on 193 rules against 131, with the 32
    findings of `@typescript-eslint/no-misused-spread`, already off, and no other;
  - 73 Effect diagnostics that pass `make typecheck` today have 0 findings at `error`, and
    the lab's Map turns on 69 of them;
  - `bun lint` passes an unused parameter before a used one and an unused `private` field, which
    `tsc` refuses under `noUnusedParameters` and `noUnusedLocals`;
  - the `vitest/*` rules refuse a plain `it` and pass an `it.effect` case, so a rule at 0
    findings is trusted only after a probe in the project's own form;
  - `oxlint-plugin-effect` 0.32.4 loads in `bun lint` with no Oxlint installed (2026-12-23);
  - of its 73 rules, by agents' runs the lab's `research/plugin.md` records (2026-12-23): 25
    refuse a probe in the project's form at 0 findings, 10 more have 17 findings, 7 oppose a
    project rule, and its whole-tree lint with 39 rules on took 1.84 to 1.89 s against 1.31 to
    1.41 s.
- **Open questions.** Whether an override of `@effect/tsgo` exempts other workspaces' tests
  while the tests of `application/` stay banned; how many places `no-unsafe-type-assertion`
  reports, as two runs differ (12 lines, or 10 with one reported twice); whether the 17
  `correctness` rules that repeat a `tsc` error report a mistake twice; whether
  `missingEffectServiceDependency` refuses anything under Effect 4; six rules of the plugin
  that wait for the owner's pick. The lab's `Later` holds the rest.
- **Status.** Started: `init` is done and the size picked, no step run; the owner runs the
  steps in a separate session
  ([docs/tickets/2026-12-22-2022_strict-checks/](../tickets/2026-12-22-2022_strict-checks/lab.md)).
  It answers the `Later` lines [From `bun-lint`](#from-bun-lint) on the Effect diagnostics left
  off.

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
    ([effect-write-to-its-follow-up-uninterruptible](../../.claude/rules/effect/errors.md#effect-write-to-its-follow-up-uninterruptible)),
    but no handler runs
    in a dead process.

  Since `spend-limits` L5 each such Run also takes a place in the user's active-Runs limit
  (`USER_ACTIVE_RUNS_LIMIT`), so that many of them refuse every ask of the user with `429`
  `RunLimitReachedError`, naming no chat. Deferred by the owner on 2026-12-16 ("We will solve
  it, deffer for now"). Ways out to weigh: a retry of the failure's write inside the process, the
  owner's; the handler gets an undecodable body to fail its own work; a consumer of the
  dead-letter queues; a ledger of messages or an outbox row sent by a poller
  ([fact-sent-after-its-commit](../../.claude/rules/principles/deliveries.md#fact-sent-after-its-commit)
  rejects a table of queue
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
  titled, as every later ask reads a Run. Ways out to weigh: send `ChatInitialized` before the
  ask's send, or on the ask's death too.
- (2026-11-27) A queue's consume (`MessageQueue.buildConsume` in
  `packages/aws/queue/message-queue.ts`, run by `HandledQueue.poll` and `HandledQueue.consume` in
  `packages/aws/queue/queues.ts`): no test that an interrupt of the worker ends the handling with
  no response, which a probe showed; a handler that interrupts itself has its record reported
  failed, as a probe showed, with no test either.

### From `reply-run`

- (2026-11-13) Two asks or two retries of one chat that arrive within the few milliseconds between
  the check and the insert (two tabs, a client that asks again) both pass their check
  (`ChatPolicy.ensureNoActiveRun`, `RunPolicy.ensureRetryable`); the active Run's index refuses the
  second insert, which dies, so the client gets a bare `500`, not a `409`; a double click, its
  second request arriving after the first Run is stored, already gets the `409`
  (`RunRepository.insert`, `RunStore.create`). Left: a lost race dies by [database.md ›
  Guards](database.md#guards), and no client offers a retry button yet. Ways out to weigh: the
  insert fails a typed error that `RunStore.create` maps to `RunActiveError` (an
  exception to `write-names-its-rows`' "a write dies where it misses"), or a `SELECT … FOR UPDATE` on
  the chat before the check. Bound to the same window: `ChatPolicy.ensureNoActiveRun` checks a chat
  read before the transaction, and `retry` opens none, which `spend-limits` L5 was to move inside
  and did not (`ChatAggregator` in
  `application/core/chat/services/chat/chat-aggregator.service.ts`); the e2e of the retry race pins
  today's bare `500` as a refusal (`apps/e2e/api/chat.e2e.ts`, the loser that "dies on a write"),
  to narrow once the fix lands; `database.md › Insert under a partial unique index` names asks
  only, where retries hit the same window.
- (2026-11-13) A retry reads the chat's newest Run, then inserts a new Run of that Run's message;
  an ask of a newer message whose Run commits and fails between the two lets the insert pass the
  active Run's index, so an older message holds the chat's newest Run, against the premise that
  only the newest user message gets one (`ChatHandler.retryRun`'s read of the chat, then
  `ChatAggregator.retry`'s `runs.create`,
  `application/core/chat/services/chat/chat-aggregator.service.ts`).
  Claimed by a review, not reproduced: it needs an ask, a retry and a failure in one gap of
  milliseconds. Ways out to weigh: the insert also refuses a Run of a message older than the
  chat's newest, or a row lock on the chat before the check.
- (2026-11-13) `GET /chats/:chatId/messages` reads the chat, then its messages in a second query
  (`UserChatController.getMessages`,
  `application/core/chat/services/facade/user-chat-controller.service.ts`), so a delete between
  the two leaves it responding with `200 []`, not `404 ChatNotFoundError`; the next read gives the
  `404`. Way out: one query that reads the chat with its messages, or the two reads in one
  `REPEATABLE READ` transaction: `Transaction` opens with a plain `BEGIN`, so Postgres's default
  `READ COMMITTED` gives each statement its own snapshot.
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

- (2026-11-19, verified) The replays' anchors: tags for the four commits they start from that
  `main` lacks.
- (2026-11-19) The kernel's language-model client uses the library's `layerConfig`
  (`kernel/llm/llm.client.ts` maps the config and unwraps a layer); the AWS clients' packages
  export none. One rule bullet says who closes what (found by the
  audit, not verified).
- (2026-11-19) `"sideEffects": false` weighed against its decision's 27 KB clause (found by the last
  audit, not verified).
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
  green on 2026-11-22, and a probe link to a heading no doc held passed. The pinned
  lychee 0.24.2 has `--include-fragments`, which catches the probe and today fails 22 anchors, all
  in `docs/tickets/` (roadmap entries since removed, headings since renamed). Ways out to weigh:
  the flag, with those links fixed or `docs/tickets/` left out of it; or an anchor rule in
  `.misc/lint/markdownlint-cli2.mjs`, whose built-in `MD051` checks only a link within its file.

### From `pure-models`

- (2026-11-26) `<Name>Statement.setColumns` copy by hand the fields a model's update variant
  writes (`application/core/chat/data/run.entity.ts`, `RunStatement.setColumns`): a field added
  to one side alone is not refused. Way out: derive the list from the table's columns, or compare
  the two in a test.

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
- (2026-11-26) A summary's headings are English in a chat of any language, and the assistant's
  form of address is whatever the summary settled on, as the reply's system prompt names none.
  Seen in a run on the provider's API. Way out: a form of address in the reply's system prompt.

### From `rules-traits`

- `reply`'s doc (`application/core/chat/services/facade/chat-replier.service.ts`) promises an interrupt
  in the stored text, but `Cause.pretty` drops an interrupt beside a fail. Way out: say so in the doc,
  or build the text from the cause's reasons.
- Drizzle 1.0.0-rc.6's `bulkInsert`, `bulkUpdate`, `pipeline` and `parallel` exist only on
  `drizzle-orm/postgres` and its `drizzle-orm/postgres/effect` driver, not on our
  `drizzle-orm/effect-postgres` (`repos/drizzle/changelogs/drizzle-orm/1.0.0-rc.6.md`).
  `LlmPriceStore.update` writes many prices one statement each (`Effect.forEach` over
  `LlmPriceRepository.update`). Way out: move to `postgres/effect` and `bulkUpdate` once that
  loop costs.

### From the pattern audit of 2026-12-09

- A process consumes the queues through a loop of ours (`QueuePoll.poll` in
  `packages/aws/queue/queue-poll.ts`, `HandledQueue.poll` in `packages/aws/queue/queues.ts`,
  `WorkersApp.pollProcess` in `apps/workers/workers.layer.ts`, run by `workers.main.ts`), beside
  the Lambda's consume through Alchemy's event source (`HandledQueue.consume` over
  `consumeQueueMessages`), so the two hosts consume by two paths. Left: Alchemy hosts no plain
  process, and its process event source, `SQSQueueEventSource`, dies on a failed receive, which
  the upstream inventory dropped as by design, no fix tracked (A13 in the upstream inventory of
  `alchemy-move`).
  Way out: consume in a process through Alchemy's queue event source when Alchemy can host a plain
  process, deleting the three and sharing one consume path; a fix of A13 would have to be filed
  first if wanted.

### From Effect Miami 3's design patterns talk

Patterns of Harry Solovay's
[Advanced Effect Design Patterns](https://youtu.be/_tSGby_q890) that fit only once a trigger
comes; each waits for its own.

- `ChatAssistant.layer` takes its models' names and binds Anthropic itself
  (`application/core/chat/adapters/chat-assistant.llm.ts`). Left: one provider, and the prompts'
  `thinking` and `cache_control` are Anthropic's. Way out: when a second provider or a comparison
  of models comes, pass a `LanguageModel` layer per output
  ([the talk at 3:57](https://youtu.be/_tSGby_q890?t=237) and
  [34:22](https://youtu.be/_tSGby_q890?t=2062)).

### From `test-organisation`

Left open by the lab, each with its place:

- reply-chat's "reply after a cut" keeps its own memory chats and messages interpreting `id.gte` —
  `application/core/chat/__tests__/services/facade/chat-replier.service.test.ts:543`
- `selectMany` rows encoded by hand; `encodeRow` covers one row —
  `chat-context-builder.service.test.ts:42`, `chat-replier.service.test.ts:93`
- `it.prop` types a `Model.Class` input as `unknown`; properties pass `Arbitrary.schema(<Model>)` —
  `application/core/chat/__tests__/domain/chat/chat.model.test.ts:16` (an upstream draft candidate)
- `summarise` has no case showing it goes through `LlmCall.ask` — `chat-assistant.llm.test.ts:214`
- recorders hold their `Ref` outside a layer, so a shared `layer(…)` block would share calls
  (Effect's `ai-docs/src/09_testing/20_layer-tests.ts:16`) — `chat-assistant.test-fake.ts:23`
- reads of a repository recorded in each file's own `Ref`; a shared read recorder waits on the
  [D:ai] in L2 — `chat-store.service.test.ts:129`; elsewhere a read's `where` is pushed into an
  array by hand (`user-chat-controller.service.test.ts` › "$name with a whole chat as its where
  reads the chat by its id and owner alone"), and identity has no `record<Entity>Writes`, its
  users' writes and its read's `where` pushed by hand
  (`application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts`)

### From `ddd-structure`

Left open by the lab, each with its place.

Names and docs:

- `AggregateChatWhere` and `ReplyChatWhere` are two names for one value, a pick of `Run`'s
  `userMessageId`, `chatId` and `userId`, and the facade may not take an inner file's type —
  `application/core/chat/services/chat/chat-aggregator.service.ts:24`,
  `application/core/chat/services/facade/chat-replier.service.ts:18`. Their word order and the
  other filters' (`ContextChatWhere`, `TitleChatWhere`, `MessageManyWhere`) are the forms
  `argument-shapes-derive-from-the-model` now names.
- The scripts' `ProgramService`, `StageService`, `WorktreeService` are not named by role
  (`name-carries-its-role`).
- "Model entry" still names `/domain` in some 55 lines (`git grep -c 'model entry'` outside
  `repos/`, `docs/tickets/`). Way out: "domain entry".
- `security-hardening` (33) above names `apps/api/layer.ts` and `apps/workers/layer.ts`, which
  do not exist (now `apps/api/api.layer.ts`, `apps/workers/workers.layer.ts`); the README's
  diagrams (`.misc/readme/architecture.svg:40`, `.misc/readme/build.py:397`) show no `rest-api`
  nor `queues`.
- `LambdaWorker(handled, props)` fits neither form of the `.template` row of
  `name-carries-its-role`; the narrow types `WorkersHandled` and `LambdaWorkerHandled` could be
  named by their work (`PolledQueue`, `ConsumedQueue`).
- `apps/workers/workers.layer.ts:22,29` say "the workers' handlers", which live in
  `apps/queues/<module>/` since L9.5.

Tests:

- Tests pass partial calls as callbacks (`Arr.map(logs, Arr.take(3))`,
  `packages/aws/queue/__tests__/queues.test.ts:173`,
  `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:44,55`; `callback-is-a-lambda`).
- Test services' keys leave out their `__tests__` folder
  (`packages/aws/queue/__tests__/queues.test.ts:60,65`; `service-key-is-unique-by-its-path`).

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
  `LlmUsage.outcome` lacks it (`application/supporting/usage/domain/llm-usage/llm-usage.model.ts:25-34`,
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
  (`apps/workers/package.json`), stops it today; a ban on `AnthropicClient` outside `kernel/llm`
  by `no-restricted-imports`' `importNames` in the `[lint]` of `bunfig.toml` would refuse it
  (Hunt of the recut, shown) — `apps/workers/workers.layer.ts:40-43`.
- `LlmRequestUsage.stopReason` carries the wire's `null` into code; an `Option` per
  `absence-spelled-by-its-kind` (judgement) — `kernel/llm/llm-request-usage.ts:17`.
- `LlmUsageStore.create` returns the `LlmUsage` it wrote, which the meter's `void` record never
  reads; return `void` while it stays unread —
  `application/supporting/usage/services/llm-usage/llm-usage-store.service.ts:26`.
- The fallback to the code's price as a unit of its own, not a `catchTag` inside the meter's
  `billTo` (L2's review) — `user-llm-usage-meter.service.ts:71-79`.

Prices:

- A price's `updated_at` is when `make llm-prices` saw it, not when Anthropic applied it; exact
  reconciliation needs the release notes' date (L3).
- A daily run of `make llm-prices` on a schedule, for prices changed between deploys (L3).
- `make llm-prices` reaches only the tree's stage through `.alchemy/app.env`; a deployed stage
  (`prod`, `pr-<n>`) and CI have no such file, so a deployed stage holds no price and each billed
  request there logs `usage priced by defaults` (Design of L2's Shape, shown). Way out (the owner,
  2026-12-15): the command takes the stage, as `deploy-app` does (`StagePolicy.ensureKind`), and
  reads that stage's database address and secret from its Alchemy state, the way the deploy's
  `direct` migrations reach Aurora, never from GitHub's environment — `scripts/llm-price/refresh-llm-price.command.ts:24`,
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
  transient failure (`HttpClient.retryTransient`); L3's Shape gives no reason for none
  (`new-abstraction-copies-its-precedent`, judgement) — `llm-price-page.client.ts:130`.
- Dollars to whole nanousd are written twice: the page client's chain (`fromString`, `multiply`,
  `isInteger`, `llm-price-page.client.ts:71-74`) and `NanousdFromUsd`
  (`application/supporting/usage/domain/llm-usage/llm-usage.util.ts:22-30`), which since L6 the user's
  limit, the global budget and the wire read (Design of L4's Shape, worth exploring).
- The refresh kills `update`'s error by `Effect.orDie`, which would also kill any typed error a
  later change adds; `Effect.catchTag('LlmPriceNotFoundError', Effect.die)` in the tail names it
  (`failures-handled-once-in-a-tail`, judgement; as
  `application/core/chat/services/facade/chat-replier.service.ts:84`) —
  `application/supporting/usage/services/facade/llm-price-refresher.service.ts:44`.
- The page client's helpers `read*` (`readModelRows`, `readModelId`, `readNanousd`, `readPrice`)
  are pure parses beside `read`, a fetch (`name-and-body-say-one-thing`, a pun), each used once
  (`step-used-once-stays-in-its-flow`, judgement) —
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
  (`apps/api/api.layer.ts:62-66`); read per ask instead, AppConfig's source would change no
  reader's shape (Design of L4's Shape, speculative).

The chat and usage code:

- `LlmError` crosses `ChatReplier` and `ChatTitleGenerator`, against the facade's check on its
  types — `application/core/chat/services/facade/chat-replier.service.ts:21,36`,
  `chat-title-generator.service.ts:17,31`.
- `ChatMessager.layerNoDeps` is exported, so code inside `chat` can build a Messager with no
  limits; outside the module only review keeps `ChatStore` out of its entry, and TS2307 refuses
  its file (Hunt) —
  `chat-messager.service.ts:129`.
- `RunEntitySelectWhere` keyed by `userId` lets `selectOne({ userId })` compile, an unordered
  `.limit(1)` — `application/core/chat/data/run.entity.ts:12-16`.
- `db.$count` in place of `select({ count: count() })` —
  `application/core/chat/data/run.repository.ts:51`.
- Relations per module with Drizzle's `defineRelationsPart`, so chat's read nesting (`newestRun`,
  `replyOf`) leaves the kernel — `kernel/data/relations.ts:8-22`;
  `repos/drizzle/drizzle-orm/src/relations.ts:1878`.
- `LlmUsageCost.buildEstimated`, a builder over no field of the model (`business-rule-is-pure`,
  judgement) —
  `application/supporting/usage/domain/llm-usage/llm-usage-cost.ts:24`.
- `LlmUsage`'s fields the insert alone writes (`model`, `outcome`, the counts, the cost) without
  `Model.FieldExcept(['update', 'jsonUpdate'])` (`effect-model-variants`, judgement) —
  `application/supporting/usage/domain/llm-usage/llm-usage.model.ts:25-46`.
- Older than the lab, from L1's Shape review: `toUnfinishedError`, `toLlmError` not verb-first by
  the list (`kernel/llm/llm-call.ts:26,32`); a predicate inline in
  `filterOrFail` (`application/core/chat/adapters/chat-assistant.llm.ts:159`); `ApiLeavesLayer`
  outside `ApiApp` (`apps/api/api.layer.ts:49`), two rule lines apart (the workers' leaves now
  sit in `WorkersApp.layer`); a failed Run's text keeps an `AiError`'s message alone, not its kind
  (`llm-call.ts:20`).

The docs:

- The README image says `UserChatController.ask` over `ChatMessager` (`.misc/readme/build.py:456`);
  its data box lists "tables, entities, repositories" and its modules line lacks `usage`, which
  needs a layout change (`build.py:407,412`). Its `<Model>Store` row names an update's first
  parameter `to`, where `ChatStore.update` calls it `fields` (`build.py:457`); one rebuild takes
  both.

Tests:

- An interrupted rebuild of the e2e template leaves `e2e_template` invalid and stops every later
  run until it is dropped by hand — `runtime/__tests__/testing/e2e/e2e.test-setup.ts:42-46`.
- The assistant's test moves the `TestClock` in every case of its failure tables, though only the
  529's retry waits (`effect-test-is-an-effect`, judgement) —
  `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:298,379`.
- The metered client's test: `createMessage` and `timedOut` passed by name (`callback-is-a-lambda`),
  and the clock moved in every case where only the interrupt is about time
  (`effect-test-is-an-effect`) — `kernel/llm/__tests__/llm.client.test.ts:103,117,154`.
- The meter's test asserts the literal costs the cost test owns; expect `LlmUsageCost.build(…)`
  (`rule-tested-once-at-its-lowest-unit`, judgement) —
  `application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:229-262`.
- `LlmPricePageClient.read` has no test of its own (the URL, a non-200 dying); its test file
  covers `LlmPricePage.decode` alone — `llm-price-page.client.ts:132-137`.
- The refresher's test asserts `update`'s `set` and `where`, which `llm-price-store.service.test.ts`
  owns (`rule-tested-once-at-its-lowest-unit`, judgement) —
  `application/supporting/usage/__tests__/services/facade/llm-price-refresher.service.test.ts:75-86`.
- `UserRunLimit.layerFromConfig`'s cases (off, on, on without a value, `0`, `2.5`, `yes`), as
  `user-llm-usage-limit.test.ts` has them.
- `NanousdFromUsd` has no test of its own: its decode is tested through `LlmUsageLimitFromUsd`
  (`llm-usage-limit.model.test.ts`), its encode (`"0.05"`, `"0.0632"`) only on the wire by
  `usage.handler.test.ts` (`rule-tested-once-at-its-lowest-unit`, judgement) —
  `application/supporting/usage/domain/llm-usage/llm-usage.util.ts:22`.

### From `rules-cleanup`

The `research/` paths below are in `docs/tickets/2026-12-16-1949_rules-cleanup/`.

- For `lab-team-harness`, not written into its tree from here: a Rules pass split by the diff's
  files or held by one reviewer, never by rule folder, each reviewer handed the touched
  `CLAUDE.md` files; and the 119 lines of the corpus that bind the lab's process —
  research/readiness.md, sections 4 and 7 — open
- The code does one job two ways in 71 places a second agent confirmed, about 42 of them in
  tests (how a mock's calls are recorded, where a test's layer is built, how models are
  compared): aligned in a branch of its own once the rules are settled, on the owner's word of
  2026-12-16 — research/code-sweep.json — open
- The review procedure sends findings to `Later` or to the owner by construction (a `judgement`
  finding, up to four review occasions a step) — research/merged.md, root cause 6 — open, for
  `lab-team-harness`
- `comment-says-why` names a test-support export's role in the doubles' words (a stub, a
  recorder, a scripted sequence), while the code's docs say fake or mock and 9 files carry the
  `.test-fake` suffix the root `CLAUDE.md` lists: the words and the suffix change together — the
  L3.1 report — open
- The memory's process lines, deleted in L6.1, which no agent file or skill holds yet: ask only
  for what is hard to undo or others see; a spike's draft PR opened unasked; a push after each
  green commit once a PR exists; a GitHub comment opening `🤖 **Claude:**` (against the owner's
  "no emoji", research/cover-memory.md Q1); upstream issues collected before one filing pass;
  audits by topic cross-read before a plan; a term checked at a primary source; a web page's
  images read; a workflow brief opening with the owner's dated words; no commit into a tree an
  implementer builds in; issues sharing a tree built one after another; the owner's reading of a
  step as a pass to strip weak decisions; after an "ok", the part that departs restated —
  research/cover-memory.md §1 (U4, U10, U12, U13, U17, U23, U31, U39, U40, U42, U44, U47, U53),
  their text also in the memory's backup folder of 2026-12-17 — open, for `lab-team-harness`
- `/lab` made model-invocable again, and `CLAUDE.md`, `sdd.md` and the README no longer restating
  it (the design audit of 2026-11-19, not verified; the skill's front matter still sets
  `disable-model-invocation: true`) — moved from the roadmap in L6.1 — open, for
  `lab-team-harness`
- `review-brief` cites the owner's private style file and Russian literals (the design audit of
  2026-11-19, not verified; its step 4 still names `communication-style.md`) — moved from the
  roadmap in L6.1 — open
- The test-file layout the root `CLAUDE.md` states, one `<flow>` per operation and a `describe`
  per method, against the code: 18 test files outside `application/` hold their cases under one
  `describe`, 5 in chat's tests keep cases at file level, most over several methods, and 33 in
  `application/` have no `<flow>` (counted by `ddd-structure`, not recounted) — moved from the
  roadmap in L6.1 — open
- `LlmPriceRefresher.layer` closes `LlmPricePageClient.layer`, where
  `unit-closes-over-its-own-dependencies` keeps a client open in every construction over it: the
  rule's Applicability names a client of ours with no settings, or the refresher leaves it open —
  moved from the roadmap (`spend-limits`) in L6.1 — open
- The glossary has no entry for a user's active-Runs limit (`USER_ACTIVE_RUNS_LIMIT`) — moved
  from the roadmap (`spend-limits`) in L6.1 — open
- Ask the owner whether to run the toolkit's replays for this lab's rule edits, naming their cost,
  as `toolkit-replays-on-the-owners-word` asks; the roadmap's item for `spend-limits` L4's rule
  edits folds into it — moved from the roadmap in L6.1 — open
- `screen-ranks-its-elements` was written in L6.1 from the memory `design-hierarchy-and-reach`, an
  option the research left to the owner (research/consolidated/allocation.md, P13): the owner
  keeps it, or it goes with its file — open

### From `rules-alignment`

The lab's folder is `docs/tickets/2026-12-18-1411_rules-alignment/`.

- The writer provided once at the scripts' root, so a test stands in a recording writer
  (`layerTest`) where the cases now read a temporary folder; the Rules pass objects that the root
  provide writes the main tree's `.env` ((S-c)) —
  `scripts/worktree/worktree.service.ts:167`, `scripts/main.ts` — Worth exploring
- Whether the browser bundle drops `ConfigWriter`, and whether a record `Output` keeps a
  `Redacted` value encrypted in state; both claimed, not run —
  `packages/ui/ui-web-env.ts`, `runtime/common/app-env.ts` — open
- `.env.example` copies key names in another language and no test compares them; it also lists
  settings no declaration holds (`USER_SPEND_LIMIT_*`, `LOG_LEVEL`), so a comparison waits for
  every setting to be declared — `.env.example` — open
- `MessageQueue.layerClientFromConfig`'s success path has no case: only its failing config is
  tested — `packages/aws/queue/__tests__/message-queue.test.ts` — open
- L6: a `paths:` filter that is `/` alone gets an empty glob and passes `unmatched-filter`,
  matching every file; the globs, not the filters, would be filtered for emptiness —
  `.misc/lint/rule-filters.mjs:29-30` — the Hunt pass, shown on a scratch repo
- L6: the loader's reading of a leading `/` as the root is seen on Claude Code 2.1.345 and written
  in no document of it that a web search found; a later version that reads it otherwise stops
  `tests/checks.md` and `principles/comments.md` loading on the root's files, and no gate sees it
  — `.claude/rules/tests/checks.md`, `.claude/rules/principles/comments.md`
- L7: `chat.test-layer.ts` re-exports `DbTransaction`, a name `@app-template/packages/db` already
  exports (`module-publishes-a-small-surface`); it can go now, as the lint override over a
  module's services' tests that kept it went with `bun-lint` —
  `application/core/chat/__tests__/testing/chat.test-layer.ts:31` — open
- L12: helpers of two e2e files that read a table back for their cases (`insertUser`,
  `selectUsages`, `selectPrices`), and the read-back in 'inserts $name', left as the Shape's
  Assumed (e) decided — `application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts`,
  `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:37` — open
- L12: a union alias wrapped whole in `Types.Simplify`, where `effect-module-for-the-shape`
  wraps each member — `application/supporting/usage/data/llm-usage.entity.ts:16` — open
- L12: a case with no blank line before its act, not on the list —
  `application/generic/user/__e2e__/data/user.repository.e2e.ts:92-102` — open
- L9: `PgDrizzle.DefaultServices` looks like a layer that never acts, the `EffectLogger` layer
  beside it replacing it; the Shape's claim, not run — `packages/db/db.client.ts:14` — open
- L6: the anchored `paths:` (`/Makefile`, `/package.json`, `/*.ts`) were probed in the main tree
  only; an agent in `.claude/worktrees/<name>/` may not load `check-change-seen-failing` and the
  comment rules on that tree's root files; the Outside pass's claim, not run —
  `.claude/rules/tests/checks.md:4`, `.claude/rules/principles/comments.md` — open
- L3: `ConfigWriter.ensureWritable` has no case of its own; its refusal is tested at `write` and
  its order at the command — `packages/config/writer/config-writer.ts` — open
- L5: `LlmError` compared by part of its message with no class check, in a table of three asks;
  whether the rule's "text a person reads" case covers it —
  `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:300` — open
- L4: `make setup`'s guards on an empty value: `PORT_BASE=''` still passes the guard, the
  `STAGE` guard was not checked, and `TREE_PORT_BASE`'s `sed` would print two lines for an empty
  line followed by the appended one (the implementer's reading, not run) — `Makefile:36-40,116`
  — open
- L13: the asserts of 'a chat not found …' run inside an `Effect.forEach` (`case-reads-whole`) —
  `apps/api/__tests__/chat/chat.handler.test.ts` — open
- L14: whether a native method of an array (`.map`) is a "hand-written equivalent" under
  `effect-module-for-the-shape`, whose clause names global functions, an append and a spread
  (the Shape's Assumed L14-h kept them) — `scripts/__tests__/testing/spawner.test-fake.ts:22` —
  open
- `Effect.all(workerFunctions)` runs `Effect.all` over a list mapped to effects in another file,
  where its two neighbours read `Effect.forEach` since L13 and L14
  (`effect-module-for-the-shape`); whether the `Output`-typed results allow it was not checked
  (the close's Intent pass) — `runtime/app.stack.ts:129`, `runtime/apps/workers.app.ts:30` — open
- Both callers of `ConfigWriter` repeat the same six lines (yield the writer, `write`, provide its
  layer for a path known only at the call): one static `writeFile(options, entries)` would hold
  them, and no test provides another writer (the close's Design pass, Worth exploring) —
  `runtime/common/app-env.ts:69-75`, `scripts/worktree/worktree.service.ts:181-187` — open
- The three decodes of the stack's optional addresses spell
  `Schema.decodeUnknownEffect(X)(x).pipe(Effect.orDie)` each; a `SchemaCodec.decodeUnknown` would
  hold the defect once (the close's Design pass, Speculative) — `runtime/app.stack.ts:134`,
  `runtime/templates/aurora-database.template.ts:142,147` — open
- For `lab-team-harness`, from the close's Outside pass run once with a base alone, claimed, no
  line read against them: the lab skill's Outside pass hands `code-review` a base where the skill
  takes a range (`<base>..<end>`); its brief and the reviewers' carry no limits of
  `destroy-or-expose-only-on-the-owners-word`; whether a skeleton's bodies get the Outside pass
  reads two ways; rail 3's cap of rounds counts merges forward; the implementer's skeleton body
  `Effect.die('todo')` does not type-check in a function that returns no Effect — open

### From `bun-lint`

The lab's folder is `docs/tickets/2026-12-19-1057_bun-lint/`.

- `make fmt` rewrites `x == undefined` and `x == void 0` to `===`, as `eqeqeq` ignores `null`
  alone; written `== null`, both values match (the Hunt pass of the lab's L2.9, shown) —
  `bunfig.toml`, the `fmt` recipe of the `Makefile`.
- The fix of `consistent-type-imports` turns an import used only as a type into `import type`,
  which under `verbatimModuleSyntax` no longer loads the module at run time; a module imported
  for its side effect and named only in a type would lose it. Claimed, not run; the tree has 0
  findings — `bunfig.toml`.
- Effect diagnostics left off, with their findings in the tree at the lab's L6 (`@effect/tsgo`
  0.77.1): `missingConcurrencyOption` 46 (19 outside tests), `unnecessaryEffectGen` 6 (all in
  tests), `lazyEffect` 6 (all outside tests). Each is a choice of form to make before it is
  turned on — `tsconfig.base.json`.
- `// @effect-diagnostics-next-line <name>:off` silences an Effect diagnostic for one line
  (probes on `strictBooleanExpressions`, the lab's L6.9), and no gate or rule holds such a
  comment; the tree has none (`git grep effect-diagnostics`) — `tsconfig.base.json`.
- Not run in the lab's L5: a deploy to an existing stage, where the Aurora master-user secret is
  rewritten with the same values in another key order (read from Alchemy's code); the SQL text
  of a multi-key relational filter before and after the key sort.

## Ideas to weigh

Options raised outside a ticket, **not decided**: the plan above stands until a ticket's feature
phase weighs one. Each holds what it would bring, what it would cost, and what to check first.
Raised on 2026-11-02 by a review of Effect's modules (`effect@4.0.6`, Jose from `4.1.1`) for
hand-written code they could replace; only the queue qualified.

### The toolkit after `toolkit-quality`

What its third verification (run 3 of `toolkit-quality`) left open.

- **R4's line, unwritten:** the hunt's present line on a discarded result
  (`.claude/agents/reviewer.md`, "name the failure it hides and who learns of it") ran in run 3
  and missed `postgres-drizzle` S8.1's foreign-key 500, which `Effect.asVoid` hid, in 3 of 4
  runs; L2 proposes following the hidden failure to what the caller returns before judging it
  handled.
- **Its lesson L3:** a lesson about an agent's tool habit proposes a check of the output, never a
  hook; no rule says so yet.
- **Check first:** a no-op run on S8.1 with L2's line and without, judged by the replays' rate
  (two runs of three), on the owner's word.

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
[fact-sent-after-its-commit](../../.claude/rules/principles/deliveries.md#fact-sent-after-its-commit).

- **The option.** Effect's `PersistedQueue` (`effect/persistence`) with `layerStoreSql` keeps the
  queue messages in a Postgres table and replaces our queue: `packages/aws/queue` (`MessageQueue`,
  `Queue` over SQS), the events' sends beside the queues' definitions, and the SQS
  queues, their dead letters and the worker Lambdas' event source mappings in `runtime/`.
- **What Postgres would bring.**
  - The queued event commits with its record: `offer` writes through the current `SqlClient`, so
    inside
    the send's transaction (assumed from the code, to prove by one e2e), and a process that dies
    after the commit no longer leaves its Run queued unsent. One system holds a queued event's whole
    state, so the question "what the worker does when Postgres refuses an outcome SQS has
    already settled" disappears.
  - Per row `state` (`pending` → `processing` → `completed` or `failed`), `attempts` and
    `last_failure`: most of a ledger of messages without writing it. `layerCleanup` for retention.
  - Retries by `maxAttempts` and a `retrySchedule` replayed from the stored attempt count;
    `offer` with `delay`; de-duplication by `id`; an interrupt does not cost an attempt, as it
    does on SQS.
  - `layerStoreMemory` with the same semantics, so tests above the queue run without Docker.
- **What SQS gives that Postgres would lose.**
  - Monitoring without code: CloudWatch metrics per queue (messages visible, in flight, age of
    the oldest), alarms on a dead-letter queue's depth, messages browsable in the console, and a
    built-in redrive from a dead-letter queue back to its source. In Postgres all of this is ours
    to build, as SQL or as metrics.
  - A worker that is not always on: a Lambda event source mapping scales consumers with the
    backlog and to zero, billed per use. A Postgres queue needs a long-running poller, where the
    workers run as Lambdas, paid while idle.
  - A database that can sleep: Aurora Serverless v2 pauses at 0 ACU, which 9 weighs; a poller
    every second never lets it.
  - Load kept off the database: a backlog's receives, retries and locks hit SQS, not the rows
    the api reads; a queue table updated on every attempt needs its vacuum watched.
  - Other AWS services can send or consume (EventBridge Pipes, SNS) without database access.
  - The template shows AWS integration, which is part of its purpose.
- **What Postgres would cost besides.** `@stability unstable` (may change in a minor of
  `effect`); the library creates its own table (`CREATE TABLE IF NOT EXISTS`), outside the one
  Drizzle migration ([database.md › Migrations](database.md#migrations)); the queued body
  is `TEXT`, not `jsonb`, so a search of a queued event by what it is about needs an index of
  ours; it
  reverses `aws-local` D1.
- **Rejected already.** Postgres locally and SQS on AWS: `aws-local` D1 refused two queue
  semantics under one interface.
- **Check before deciding.** An e2e that a rolled-back send leaves no queued event; the lines of
  code and
  tests it would delete; the cost of an always-on ECS worker against Lambda at this template's
  load; whether CloudWatch's SQS metrics are something the team would really watch.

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

For `aws-deployment` (9).

- **The need.** Telemetry a person reads locally, an agent (Claude Code) queries from the
  terminal while it debugs, and the deployed app shows on AWS; the user works in Vim.
- **Facts.** No tracer is installed (`telemetry-minimal`'s left with the move to Alchemy), though
  every `Effect.fn('<name>')` opens a span (98 call lines in `application`, `kernel` and `apps`,
  2026-12-16). `Otlp.layer({ baseUrl, resource, headers, compression })`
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
- **An error reporter, once one is installed** (Sentry, OTel's errors): an expected failure (a
  chat not found, a 404) would reach it beside the real ones, as no error class says it is
  expected; each expected error class is marked with `ErrorReporter.ignore` (Harry Solovay's
  [Advanced Effect Design Patterns](https://youtu.be/_tSGby_q890?t=1210), at 20:10).

### Effect SQL and `Model.Class` in place of Drizzle

For the data layer, and the rules
[one-owner-per-record](../../.claude/rules/principles/records.md#one-owner-per-record) and
[dependencies-point-one-way](../../.claude/rules/principles/imports.md#dependencies-point-one-way).
Researched and tried on 2026-11-23
against `effect@4.1.5` and `drizzle-orm@1.0.0-rc.6`; the owner kept Drizzle as it is, and wants
two versions built side by side to review before deciding again. Since then the domain models
became `Model.Class` over the kept tables
([effect-model-variants](../../.claude/rules/data/models.md#effect-model-variants)); Effect SQL in
place of Drizzle
stays the idea here.

- **What the trial found.** A table's row is declared three times: the Drizzle table
  (`kernel/data/chat/run.table.ts`), the entity beside it (`run.entity.ts`: the nested read, the
  `where` types, the columns an update may write) and the domain model
  (`application/core/chat/domain/run/run.model.ts`), with `SchemaRowCodec` between them in every service.
  Most of what a version on Effect alone removed sat on those seams, not in Drizzle's queries.
- **The two versions to build and compare,** each on Message and Run first, each proved by the
  journeys in `apps/e2e/` passing unchanged:
  - **Effect alone.** One `Model.Class` per table in its module's domain; the row a read decodes,
    the insert row with its id and stamps, the update set and the wire shape (`<Model>.json`) are
    derived from it; filtered and nested reads, the status-guarded update and the migrations are
    hand-written SQL. Drizzle, drizzle-kit, the kernel's tables, entities and relations go. Its
    trial is PR #52 (closed, head `dd5db3d6e8`): its journeys pass, its `make check` stops at
    `doc-lint` on the docs it did not rewrite.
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

### A shared protocol package for the web

From a review of the Effect structure (2026-11-25), deferred by the owner to the end; not started.

- **The option.** A package of the protocol alone (the models, the errors and the `HttpApi`, on
  `effect` only) that the web imports, in place of the client generated from the OpenAPI document.
- **What it would reverse.** Today nothing of `application/` reaches the browser: the web reads
  the api through its generated client. The package differs from the twin contract rejected
  before by sharing the domain's own models through a pure entry.
- **Check first.** A plan shown to the owner, and the owner's word, before any change.
