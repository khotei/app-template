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
  &lt;slug&gt;<br/>ai-docs/tickets/&lt;date&gt;_&lt;slug&gt;/lab.md"]
  F --> S["/lab step, run, review, close ×N"] --> C["/lab close"]
  C --> PR["squash PR → main"]
  PR --> R2["roadmap row and entry<br/>deleted"]
```

A ticket's branches, their merges and where its rounds stay:
[lab.md › Roadmap and history](knowledge/lab.md#roadmap-and-history).

- **Order below is the default, dependencies are the law.** A ticket may start when no ticket in
  its `Depends on` is left in the table; two independent ones may run in parallel.
- **Facts expire.** Every `Facts` line carries the date it was checked; `/lab init` has a
  `researcher` re-check the ones it relies on.

## Tickets

| # | Ticket | Type | Depends on | Status |
|---|---|---|---|---|
| 9 | [`aws-deployment`](#9-aws-deployment) | `feat` | — | planned |
| 12 | [`template-handoff`](#12-template-handoff) | `chore` | 9, 46 to 53 | planned |
| 16 | [`shared-files`](#16-shared-files) | `feat` | — | paused: attachments removed, to be rethought |
| 18 | [`assistant-files`](#18-assistant-files) | `feat` | — | paused: attachments removed, to be rethought |
| 33 | [`security-hardening`](#33-security-hardening) | `fix` | — | planned |
| 35 | [`identity-cost`](#35-identity-cost) | `feat` | — (9 for the edge rules and Cognito) | planned |
| 37 | [`dev-as-deploy`](#37-dev-as-deploy) | `feat` | upstream fixes | planned: waits on upstream |
| 39 | [`active-runs-hardening`](#39-active-runs-hardening) | `feat` | — | planned |
| 40 | [`strict-checks`](#40-strict-checks) | `chore` | — | planned: researched and sized, part built by `chat-domain-unions` |
| 41 | [`browser-tests`](#41-browser-tests) | `test` | — | planned |
| 46 | [`chat-title`](#46-chat-title) | `feat` | 48 | planned |
| 47 | [`chat-actions`](#47-chat-actions) | `feat` | — | planned |
| 48 | [`chat-history`](#48-chat-history) | `feat` | — | planned |
| 50 | [`chat-waiting`](#50-chat-waiting) | `feat` | 48 | planned |
| 52 | [`usage-limit`](#52-usage-limit) | `feat` | 48 | planned |
| 53 | [`sign-in-page`](#53-sign-in-page) | `feat` | — | planned |

### 9. `aws-deployment`

- **Goal.** `make app-deploy STAGE=prod` (and a pull request's `pr-<n>`) puts the stack live on AWS
  and a chat answers there. Check: an ask answered on a deployed stage.
- **Built, never run on AWS.** `runtime/app.stack.ts` declares a deploy's stage: the api a Lambda
  with a Function URL, a Lambda per queue on its event source, Aurora Serverless v2 on Postgres 18,
  the web's site behind the Router; the worker's key reaches its Lambda as an SSM `SecureString`
  ([aws.md](knowledge/aws.md)).
- **Scope.** A first deploy and what it shows; CI deploying `pr-<n>`; the migrations the deploy
  applies, checked on AWS; the items below.
- **Inherits from `web-identity` (2026-12-29).** The web and the api get a domain each, on the
  owner's word; read from AWS's documentation and Alchemy's code, nothing run on AWS.
  - **No cache before the api, from the first deploy.** Today's one Router serves both, and its cache
    key leaves the cookie out, so two users who ask for one address at once may both get the answer
    of the first ([AWS on collapsed
    requests](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/RequestAndResponseBehaviorCustomOrigin.html)).
    CloudFront also keeps a 500, 502, 503 or 504 for 10 s, which `ErrorCachingMinTTL: 0` stops. A
    `no-store` on every answer closes the first; it was built and taken out while the app runs on
    local stages alone.
  - **Proposed: the api on a `CloudFront.Distribution` of its own,** which takes the policy
    `CachingDisabled` and a web ACL, as the Router does not. An HTTP API has no WAF and ends a
    request at 30 s, where the api may take 60; an ALB needs a VPC.
  - **What moves with it.** CORS on the Lambda too (`WebCorsLayer`, `WEB_ORIGIN`), `VITE_API_URL` the
    api's whole address, a host of the api for each `pr-<n>`, and a form for a deploy with no `DOMAIN`.
  - **Open.** Whether both are subdomains of one domain (`app.` and `api.`): only then does a browser
    send the `SameSite=Lax` cookie; between two unrelated domains Safari blocks it whatever it says.
- **Inherits from `telemetry-minimal` (2026-11-14).** Two things only AWS can show, researched
  there with sources: the OTLP receivers (X-Ray
  traces, CloudWatch Logs and CloudWatch metrics take OTLP/HTTP directly
  with an `Authorization: Bearer <API key>` header; no exporter is installed today, so one comes
  first, which the per-signal `OTEL_EXPORTER_OTLP_<SIGNAL>_{ENDPOINT,HEADERS}` variables then
  point there; Transaction
  Search, the keys and the log group must exist first; nothing was sent to a real account), and,
  once an exporter is installed, getting an invocation's telemetry out before Lambda freezes: an
  exporter given through Alchemy's `Telemetry` is flushed as each invocation ends, before its
  answer is released, for at most the exporter's `shutdownTimeout` (10 s for Alchemy's own OTLP
  destinations, 3 s by Effect's default), past which the rest is dropped unlogged; so the time it
  adds and what it loses are to be measured.
- **Inherits from the security audit (2026-11-27).** What only the AWS stack can close, each read
  from AWS's documentation on that date and none run, as no stack was deployed:
  - **An edge in front of the api.** AWS WAF attaches to a CloudFront distribution, an ALB or a
    REST API, not to a Lambda function URL or an HTTP API, so a Function URL for the api needs
    CloudFront before any WAF rule exists. The Router's distribution now stands in front and sends
    `/api` to the Function URL (`WebDeploy` in `runtime/apps/web.app.ts`); left are the direct path,
    still open, and the WAF. Behind origin access control a function URL wants the
    client to send the SHA-256 of a POST's body in `x-amz-content-sha256`, which a REST API as the
    origin does not. The api accepts requests through the edge alone, so the viewer's address it
    reads (`CloudFront-Viewer-Address`) is the edge's word.
  - **The worker.** `scalingConfig.maximumConcurrency` on each mapping and an
    explicit pool size are still to set, as a reply holds a connection for its model's call.
  - **The database's defaults.** `runtime/templates/aurora-database.template.ts` declares public
    subnets, Postgres's port open to any address and `publiclyAccessible: true`, as the Lambdas
    run outside a VPC, with no deletion protection: an AWS stage takes a
    private cluster with deletion protection.
  - **The headers.** The managed
    `SecurityHeadersPolicy`.
  - **Logs that name who.** WAF logs and CloudFront standard logs hold the viewer's address,
    country, network and TLS fingerprint with no application code; cookie logging stays off, and
    a rate rule is never keyed on the `user_secret` cookie as is, since a WAF log prints the first
    32 characters of a custom key. `LOG_LEVEL` is never `Debug` on a deployed stage:
    `application/core/packages/db/db.client.ts` logs every statement's parameters at that level.
  The edge's rules themselves belong to [`identity-cost`](#35-identity-cost).

### 12. `template-handoff`

- **Goal.** "Use this template" to a running, renamed project in ten minutes.
- **Scope.** `make rename SCOPE=@acme NAME="Acme"`; a checklist of what to delete (any ticket folder
  in `ai-docs/tickets/` but `_template`, the example domain if unwanted) and what to keep
  (`ai-docs/knowledge/`, rules, skills); a fresh-clone rehearsal in CI; the README's "Starting a new
  project" rewritten; the toolkit items that matter only when the template changes hands,
  inherited from `claude-toolkit`: `/skill-doctor` as a periodic check, agent `memory`,
  `SessionStart` and `PostToolUse` hooks.
- **Out of scope.** A generator or CLI.

### 16. `shared-files`

- **Goal.** A user uploads files to a pool of their own and links them to a message or a chat
  later, instead of uploading for one message.
- **Scope.** The pool and the link as domain concepts, the words first; upload, list and delete
  of pool files; linking at an ask and to a chat; what the reply reads when a chat has linked
  files.
- **Out of scope.** Sharing between users; assistant-produced files (`assistant-files`, 18).
- **Paused (2026-11-19).** The owner removed attachments from every ring, to be rethought.
  The redesign starts from the generic core that stayed: `FileRepository` and `FileObject` in
  `application/core/kernel/data/file` and the S3 client of `application/core/packages/aws/s3`, with
  no bucket deployed. Its first questions: the words for a file and its link, the module that owns
  them, and the bucket it declares in `runtime/resources/`.
- **Inherits from `architecture-audit` (2026-10-27).** A file lives as long as its owner needs it:
  no expiry of unlinked files, so no unbound lifetime or `unbound` S3 tag.
- **Inherits from `modular-monolith` (2026-10-31, done 2026-11-02).** A module of its own for the
  files, reached by chat only through its contract, with an ask that links files as one use
  case over both modules, in one transaction; the split rewrites the decisions
  [domain-lives-in-modules](../.claude/rules/principles/modules.md#domain-lives-in-modules) and
  the file core kept in the data layer, which a file outside a chat reopens.
- **Open questions for its feature phase.** Whether one file may be linked to several messages;
  whether deleting a chat deletes its linked files or only the links; the quota per user; the
  owner's draft idea (2026-11-19): a library file copied into a chat before the ask, so the
  draft lives on the server.
- **What the removed design had settled (2026-11), for the redesign to take or drop.** A file is
  uploaded to the user's library (`POST /attachments`) or into one chat
  (`POST /chats/:chatId/attachments`), and that place never changes. A library file sent in a
  message leaves a record of the chat's own that names its source, and the bytes are stored once.
  A file in use is not deleted: the api answers `409` with the chats that hold it. A user's files
  together hold at most 1 GiB. The lab's drafts are in `main`'s history, at `49d79405da`.
- **Bytes left with no row.** With no expiry nothing removes the bytes of an upload cut off
  between the object's write and its row's insert, those of a chat's delete that fails after its
  rows are gone, nor those of an upload into a chat that lands between the read and the delete of
  that chat's delete, whose row goes by the cascade; the redesign says what does.
- **Left in the generic core, for the redesign to keep or drop.** `FileRepository.selectMany` and
  `FileEntity`'s metadata have no reader outside their own integration test.

### 18. `assistant-files`

- **Goal.** Files the way the Claude apps handle them: the user attaches Word, Excel, PowerPoint,
  CSV, Markdown, images and PDF; the assistant reads them and produces Word, Excel, PowerPoint,
  PDF, CSV and PNG files, shown in its text through placeholders.
- **Scope.** Anthropic's code execution tool with its `docx`, `xlsx`, `pptx`, `pdf` Skills and the
  Files API; uploading a user's file into the container; downloading produced files into S3 as
  attachments of the assistant message; the placeholder syntax; the `pause_turn` continuation;
  deleting files at Anthropic once copied; the e2e's scripted Anthropic API producing a file; audio
  by a speech-to-text service.
- **Out of scope.** Providers other than Anthropic.
- **Open questions for its feature phase.** One container per chat or per reply; which files go
  to the model natively (images, PDF, text) and which through the container; how to send a
  `container_upload` block that `@effect/ai-anthropic`'s prompt converter cannot express (a
  local patch with an upstream PR, an own HTTP call, or converting on our side); the
  speech-to-text service
  (AWS Transcribe or another provider); retention, since code execution and the Files API are not
  zero-data-retention eligible.
- **Rechecked on `@effect/ai-anthropic` 4.2.2 (2026-12-26).** Its generated schema has the
  request's `container_upload` block (`RequestContainerUploadBlock` in `Generated.ts`, as 4.0.6
  had), but the prompt converter in `AnthropicLanguageModel.ts` never emits it and still rejects
  any file media type but images, PDF and text.
- **Inherits from `modular-monolith` (2026-11-02).** The prompts are built by chat's
  `ChatPromptBuilder`, the Anthropic calls live in its assistant `ChatAssistant`,
  the provider's settings in `application/core/kernel/llm`; a produced file is stored through
  `FileRepository` in the data layer, its bytes kept before the row that binds them, since S3 joins
  no transaction. Files outside a chat reopen this design.
- **To weigh.** Turning Office files into text on our side: `.docx`, `.xlsx` and `.pptx` are zip
  archives of XML, which `effect/encoding`'s `Zip` and `Xml` read without a third-party library
  (both `@stability experimental`), on a worker thread by `effect/workers` (`BunWorker`,
  `BunWorkerRunner` in `@effect/platform-bun`).

### 33. `security-hardening`

- **Goal.** The holes the security audit of 2026-11-27 found that code alone closes are closed,
  each with a test that fails before its fix: none waits for the AWS stack, and
  [lab.md](knowledge/lab.md) defers no security hole.
- **Scope.**
  - **A request's body is bounded.** The api's server takes only a port
    (`BunHttpServer.layerConfig` in `apps/server/server.main.ts`), so a body is buffered up to Bun's
    own cap before the 20 000-character check reads it, and an idle connection is never closed; it
    takes a body limit (Effect's `MaxBodySize`, unset by default) and an idle timeout.
  - **`recognise` refuses a cross-site form.** `POST /identity` answers any request with no valid
    cookie with a new user and its cookie, and a cross-site form post carries none
    (`SameSite=Lax`), so a page elsewhere can replace a visitor's user, whose chats are then out
    of reach for good; the endpoint requires what a form cannot send. A required
    header was built and seen to hold, then taken out on the owner's word (2026-12-29).
  - **The local stand listens on loopback.** The api's dev server
    (`make app-start`, `make server-dev`) binds every interface.
- **Out of scope.** A limit on what a user spends (built by `spend-limits`: `RunLimiter` in
  `application/core/modules/core/chat/services/run-limiter.ts`); what makes a user cost
  something ([`identity-cost`](#35-identity-cost)); the AWS stack's own settings
  ([`aws-deployment`](#9-aws-deployment)); the messages' pagination, which is
  [`chat-history`](#48-chat-history); a secret's rotation and
  revocation, which wait for [Authentication with Jose](#authentication-with-jose).
- **Open questions for its Shape.** Which request `recognise` refuses (a required
  header, visible in the contract, or `Sec-Fetch-Site`); the body
  limit's value, 256 KiB holding 20 000 characters as escaped JSON.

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
  - **One log line a request** with its user,
    address and TLS fingerprint, never a message's text or the cookie's secret.
  - **At the edge**, once `aws-deployment` (9) gives one: a rate rule per address on
    `POST /identity`, AWS WAF's Challenge action on the routes that write, the address
    reputation rule groups.
  - **Alerts**: the cost of each call as a metric, an alarm on a share of the day's budget
    spent within an hour.
  - **Retention**: how long an address and a usage row are kept, and where a project says so.
- **Decided by the owner (2026-11-28).** A small allowance with no sign-in and a larger one
  signed in (0.30 and 2 USD; `spend-limits` enforces one `USER_SPEND_LIMIT_USD` per user, so a
  kind of user is this ticket's); sign-in through Cognito; AWS WAF in front. What the guard costs,
  by AWS's pricing pages as an agent read them on 2026-11-27: a web ACL 5 USD a month, a rule
  1 USD, 0.60 USD a million requests, so about 10 USD a month with four rules at this app's size
  (from 2027-02-01 about 7.30 USD a protected resource, the rules within); Cognito is free to
  10 000 monthly users.
- **Open questions for its Shape.** Whether a signed-in
  user keeps the chats of the user the browser was before; the hosted sign-in page or the app's
  own; the share for users nobody knows (30 to 50% of a day proposed); what of the edge can be
  tested, floci evaluating no WAF rule (to check); whether CloudFront overwrites a
  `CloudFront-Viewer-*` header a viewer sent, not verified.

### 37. `dev-as-deploy`

- **Goal.** `make app-start` and `make app-deploy` keep their minimal shape, written the way
  Alchemy's docs write it, and no line of ours works around a gap in Alchemy, floci or Effect
  once a release fixes it. Check: no row of the table below remains whose upstream fix a release
  carries.
- **Scope.** Each workaround below removed at the release that fixes its cause, with what
  restates it: [aws.md › The local stand-in](knowledge/aws.md#the-local-stand-in) and
  `runtime/CLAUDE.md`.
- **Out of scope.** The deployed web run locally.
- **Waits on upstream.** The ids below (A1, N3) are labels alone; the state of each is its issue's,
  read on 2026-12-26, when the latest release was beta.88 (2026-12-03). At the release that carries
  a fix, its workaround goes, as the last column says.

  | Workaround | Code | Waits on | When it lands |
  |---|---|---|---|
  | The Router passed by `Struct.pick`, as the whole Router fails to type under `exactOptionalPropertyTypes` | `runtime/apps/web.app.ts` (`WebDeploy`) | N1 [#4103](https://github.com/alchemy-run/alchemy/issues/4103), closed 2026-12-14, in no release yet (PR [#3043](https://github.com/alchemy-run/alchemy/pull/3043), open) | `router` passed whole |
  | No code: a renamed `DOMAIN` on a live stage keeps its old certificate | — | N3 [#4101](https://github.com/alchemy-run/alchemy/issues/4101), closed 2026-12-14, in no release yet | the certificate's id need not change with `DOMAIN` |
  | The api a `Function`, not a `WebFunction` | `runtime/apps/server.app.ts` (`ApiFunction`) | A1 [#3753](https://github.com/alchemy-run/alchemy/issues/3753), closed 2026-12-16, in no release yet | `AWS.Lambda.WebFunction` |
  | `drift --repair` before `dev` and before the e2e | `scripts/stage/stage-command.ts` (`StageCommand.buildStart`, `buildRepairE2e`) | A10 [#2724](https://github.com/alchemy-run/alchemy/issues/2724) (PR [#2822](https://github.com/alchemy-run/alchemy/pull/2822), merged 2026-12-15); A8 [#4080](https://github.com/alchemy-run/alchemy/issues/4080) (PR [#4090](https://github.com/alchemy-run/alchemy/pull/4090), merged 2026-12-06, breaking); both issues closed, in no release yet | `dev` alone; `buildRepairE2e` goes |
  | The api's routes run as a request root (`runAsRequestRoot`), so the identity's cookie reaches a Function URL's response | `runtime/apps/server.app.ts` (`runAsRequestRoot`) | A2 [#4079](https://github.com/alchemy-run/alchemy/issues/4079) (PR [#4092](https://github.com/alchemy-run/alchemy/pull/4092), merged 2026-12-04, in no release yet) | `runAsRequestRoot` goes |

### 39. `active-runs-hardening`

- **Goal.** The service has an active-Runs limit of its own, asks sent together cannot pass a
  budget together, and the counts stay cheap as Runs grow. The active-Runs limits are not held
  exactly under parallel asks:
  [concurrent-rule-is-a-guard-in-the-write](../.claude/rules/principles/writes.md#concurrent-rule-is-a-guard-in-the-write)
  accepts a concurrent overshoot of a count across records. `spend-limits` ships a user's limit as a
  plain count before the ask's transaction, which parallel asks overshoot; the owner moved the rest
  here (2026-12-16: "Max services runs, max users runs with fixed concurrency and performance
  issue").
- **Scope.**
  - **The service's limit** (`SERVICE_ACTIVE_RUNS_LIMIT`, 20, with its toggle): a count of
    every user's active Runs before the ask, its overshoot accepted; held exactly, every ask of
    the service would queue on one key. It waits, by the owner's word of 2026-12-16, for a
    measured overshoot that hurts.
  - **Asks sent together cannot pass a budget together.** A check that reads the spend and a
    record written after the call let every ask in flight through; an ask holds its estimated
    cost against the budget before its call, and the call's end settles what it cost.

### 40. `strict-checks`

- **Goal.** `make check` and the pre-commit hook refuse more of the mistakes an agent makes in
  this code, and no check refuses a form Effect or a rule of the project asks for; a lint
  rule that opposes a project rule is put to the owner, who turns it off or changes the
  project's rule (2026-12-23: "maybe we do something wrong and need fix it"). The owner
  (2026-12-22) asked how far the TypeScript config and the lint can be turned up to catch bugs
  without conflicting with Effect, and which lint rules exist for Effect; and of the size
  (2026-12-23): "Changes should be max size utils quality is remain good". Check: `make check`
  green after each step, the probes `check-change-seen-failing` asks for in the step's report.
- **Scope.** What is left worth doing of the full size, the owner's pick (2026-12-23: "full", and
  "Changes should be max size utils quality is remain good"; and "with plugin"), to be planned
  again on today's tree:
  - the lint: its `correctness` category, an unchecked cast (each cast kept is put to the
    owner with its diff, the owner's word of 2026-12-23);
  - 55 named lint rules at 0 findings, and two diagnostics of a form a rule already asks for,
    `serviceNotAsClass` and `catchConditionalRefailToCatchIf`;
  - the lint plugin `oxlint-plugin-effect`, loaded by `bun lint`: its 25 rules at 0 findings on
    the tree of 2026-12-22, and `vitest/no-restricted-vi-methods`;
  - the plugin's 9 rules with findings, and `asyncFunction` and `nodeBuiltinImport` of
    `@effect/tsgo`.
- **Each check left, by name** (from the runs of 2026-12-23 on a copy of `main` at `71dcb35995`,
  so every count of 0 findings is run again first; the full reports are in `main`'s history, at
  `49d79405da`):
  - the 25 plugin rules (`effect/<name>`) that had 0 findings: `noAliasTestLayer`,
    `noArrayFilterMap`, `noConditionalEmptyObjectSpread`, `noEagerAcquire`, `noInterruptibleMemo`,
    `noLocaleCompare`, `noManagedRuntimeInEffect`, `noModuleLevelMutableState`,
    `noPerCallCacheConstruction`, `noPointFreeLog`, `noReduceAccumulatorCopy`, `noReflectApply`,
    `noReflectGet`, `noRepoTempDirectory`, `noRunCollectOnUnboundedStream`, `noRunPromise`,
    `noRuntimeTypeof`, `noSequentialEffectAll`, `noSharedTestHome`, `noTimeoutDieInTests`,
    `noTryCatch`, `noUnboundedRetry`, `preferMatchTagsExhaustive`, `preferSchemaTaggedUnion`,
    `requireNamedEffectFn`;
  - the 9 that had findings: `noEffectRunInTests`, `noNewError`, `noPlatformLayerOutsideEntry`,
    `noPromiseChainsInTests`, `noTestLifecycleHooks`, `noThrowStatement`,
    `noUnboundedConcurrency`, `requireForceKillAfter`, `requireSpawnBudget`;
  - the 7 that oppose a project rule, each put to the owner with that rule's text: `noComments`,
    `noNullish`, `noTernary`, `noPositionalLogArguments`, `noTestGlobals`, `noUnknownParameters`,
    `noKnownValueWidening`;
  - the 6 that wait for the owner's pick: `noFixedWaitInTests`, `noUnknownReturns`,
    `noUnsafeDictionaryType`, `noInlineProvide`, `maxCognitiveComplexity`,
    `maxHalsteadDifficulty`;
  - the 8 unchecked casts outside tests (`@typescript-eslint/no-unsafe-type-assertion`):
    `application/core/packages/aws/queue/queues.ts:101`, `:177`, `:210`,
    `packages/config/config-fields.ts:48`, `:77`, `application/core/packages/db/db-filter.ts:27`,
    `packages/schema/schema-model.ts:67`, `packages/schema/schema-row-codec.ts:106`.
- **The 55 lint rules left**, each by its plugin (`typescript` is `@typescript-eslint/` in
  `bunfig.toml`, an `eslint` rule takes no prefix there):
  - `bun`: `fast-check-no-unseeded-random`, `no-cast-to-brand`, `no-cwd-dependent-path`,
    `no-eager-native-addon`, `no-literal-temp-dir`, `no-negative-repeat-count`,
    `no-unhandled-emitter-errors`, `no-unportable-commands`;
  - `eslint`: `no-octal-escape`, `require-atomic-updates`, `no-unreachable-loop`,
    `accessor-pairs`, `no-constructor-return`, `no-promise-executor-return`, `radix`,
    `no-implicit-globals`, `no-proto`, `no-sequences`, `block-scoped-var`, `no-extend-native`,
    `no-unmodified-loop-condition`;
  - `import`: `no-unused-modules`, `no-absolute-path`, `no-named-as-default`,
    `no-named-as-default-member`, `no-self-import`;
  - `typescript`: `no-invalid-this`, `no-unsafe-enum-assignment`, `no-loop-func`,
    `no-mixed-enums`, `related-getter-setter-pairs`, `return-await`,
    `switch-exhaustiveness-check`, `no-dynamic-delete`,
    `no-non-null-asserted-nullish-coalescing`, `use-unknown-in-catch-callback-variable`,
    `no-confusing-non-null-assertion`;
  - `promise`: `no-return-in-finally`, `catch-or-return`, `always-return`,
    `no-multiple-resolved`, `no-promise-in-callback`;
  - `unicorn`: `no-instanceof-array`, `no-negation-in-equality-check`, `no-new-buffer`,
    `no-accessor-recursion`, `no-array-fill-with-reference-type`, `no-array-reverse`,
    `no-confusing-array-with`, `no-instanceof-builtins`;
  - `oxc`: `bad-bitwise-operator`, `misrefactored-assign-op`, `no-this-in-exported-function`;
  - `vitest`: `no-conditional-in-test`; `node`: `no-path-concat`.
- **The plugin's cost and risk.** `oxlint-plugin-effect` runs as unsandboxed JavaScript in the
  pre-commit hook and in CI, has one maintainer and had 49 releases in seven months; no bot bumps
  dependencies here, so each bump is read by hand, as 0.32.4 was. It runs on the project's own
  `effect`, so an Effect bump can break `bun lint`. With 39 rules on it added about 0.5 s and
  0.3 GB to a whole-tree run. It is added by
  `bun add -d --catalog=tools oxlint-plugin-effect@0.32.4` and loaded by
  `plugins = [{ name = "effect", specifier = "oxlint-plugin-effect/plugin" }]` under `[lint]`,
  with `[lint.settings] effect.testFiles` naming the test folders.
- **Facts** (2026-12-22, each by a run on a copy of `main` at `71dcb35995`, Bun 1.5.0,
  `typescript` 7.0.2, `@effect/tsgo` 0.77.1; the reports are in `main`'s history, at
  `49d79405da`):
  - the `vitest/*` rules refuse a plain `it` and pass an `it.effect` case, so a rule at 0
    findings is trusted only after a probe in the project's own form.
- **Status.** Researched and sized on 2026-12-23, no step of its own run. The owner took the full
  size and the plugin; what is on already is in `bunfig.toml` and `tsconfig.base.json`.

### 41. `browser-tests`

- **Goal.** The UI's main flows are shown in a real browser: the end-to-end level, which the
  project does not have yet. The owner, on a call of 2026-12-28 (retold): the UI has unit and
  integration tests and, in place of system tests, end-to-end tests on Playwright; a lab of its
  own, when there is time.
- **Today.** The tests of `application/ui/` and the web are unit tests, and `e2e/system` calls the
  api with no browser: its journey begins as a new user, over a language model scripted inside the
  test's own runtime.
- **Open questions.** The options were named on the call or while this was written; none is chosen
  or tried.
  - How a test prepares its data and deletes it, and whether that needs an api of its own: a
    fixture that calls the app's api and removes what it made; the real flows, by the page alone; a
    new user for each test, with nothing deleted.
  - How a test causes an error only the backend can make: the browser's request answered by the test
    (Playwright's `page.route`), so the backend is not in that case; a fault the backend is told to
    make.
  - Which level shows an error's state: the browser over the real backend, or a component's test,
    as today's over a double or in Vitest's browser mode with MSW.
  - What answers for the language model, as every ask of the running app is billed: the stub of the
    load stand ([From `chat-domain-unions`](#from-chat-domain-unions)) would serve both.

### 46 to 53: the chat

What stands between the first step of the lab `chat-window` (its L1: ask, and see the reply in plain
text) and a chat a user works in: tickets [`chat-title`](#46-chat-title) to
[`sign-in-page`](#53-sign-in-page). This section holds what they share.

- **Goal.** The owner, 2026-12-29: "step by step reach ready working chat", each step a pull request
  of its own, split so that several developers could work at once. Check of each on the web: its
  page in a browser under `make app-start`, and its server HTML in a unit test.
- **Their base is `main`** (the owner, 2026-12-31: "merge everything into main"), which took
  `feat/chat-window` whole. The lab's L2, the look, is these tickets.
- **Order.**

  ```mermaid
  graph LR
    CA["chat-actions"]
    CH["chat-history"] --> CT["chat-title"]
    CH --> CW["chat-waiting"]
    CH --> UL["usage-limit"]
    SI["sign-in-page"]
  ```

- **The components are built in levels**, each free to use any level below it, as the owner asked on
  2026-12-29 with Chakra UI as the example: a view, its parts, a case of a UI, a case of the chat, a
  feature, a screen. The rules of `.claude/rules/ui/` and `application/ui/CLAUDE.md` say where each
  stands; the pieces the tickets name are proposals for their labs. Of two tickets naming one piece,
  the first to start makes it.
- **Errors have no ticket of their own**: each ticket ships its own errors and empty states.
- **Out of scope.** The Retry button and a repeat of a failed request, which the owner put off;
  files in a chat ([`assistant-files`](#18-assistant-files)); a real sign-in
  ([`identity-cost`](#35-identity-cost)); mobile apps; i18n.
- **`effect/ui` is experimental** in every module. TanStack Start on React 19 with Chakra UI v3
  stays the fallback, taken only when a run shows `effect/ui` falling short, and on the owner's
  word.
- **What the browser's bundle holds** is read by no gate (the owner's word, 2026-11-25); the lint
  zones over the web and `application/ui/`, and the manifests of the web, `api/` and
  `domain/`, hold what the browser imports.
- **Open, and in no ticket yet.** The Cancel button of an answer being waited for (`POST
  /chats/:chatId/runs/:runId/cancel`), and what stands under a cancelled question: the web knows the
  status `cancelled` and draws nothing for it. The Retry button of a failed reply (`POST
  /chats/:chatId/runs`). A
  reply shown as it is written, by an SSE tail. A user's chats rendered by the web's server, which
  needs their cookie sent on to the api and a render `budget`; until then the browser alone asks for
  a chat. What the library's lenient parser drops of a reply without a word
  (`repos/effect/packages/effect/src/ui/html/internal/markdown.ts`): an HTML comment outside its
  code, and with one never closed all that follows it; and since 4.2.3 a link definition
  (`[1]: https://…`) no text refers to, so that a reply of those alone is drawn empty. The reply's
  Copy still holds both.

### 46. `chat-title`

- **Goal.** The open chat's title stands over its messages and names the browser's tab.
- **Scope.** `ChatTitle` in the header's place, on a `Card` with a padding, a radius and a shadow of
  its own; the title by `GET /chats/:chatId`, as an old chat may be on no loaded page of the list.
  The tab of the home page has its name, and `Root` ends any page's title with the app's; a chat's
  page sets none yet.
- **Where it is drawn.** The header is the frame's (`PagesLayout`), outside the slot of `IdentityGate`,
  and stands under 768 px alone today: the title makes it stand at every width, and reads the one
  recognition the list of chats reads, drawn under the layout's `attempt` as that list is.
- **Open question for its Shape.** `GetChat` is keyed by when the list was read (`after`), a time
  the title has not where the chat is on no loaded page or the list failed; a constant in its
  place polls an awaited chat twice. An `after` that may be absent would serve both.

### 47. `chat-actions`

- **Goal.** A chat is renamed and deleted from the menu of its row, which on a phone opens from the
  bottom.
- **Scope.** `Menu`, on a `Card` with a padding, a radius and a shadow of its own; `Dialog`,
  `AlertDialog`, `ConfirmDialog`, `TextField`; `RenameChatDialog` and `DeleteChatDialog`. The delete
  of the open chat leads to the home page.
- **Inherits.** The api lets a chat be deleted while its reply is written: the model's call then ends
  within about 2 s (`watchUntilEnded` in `ReplyToMessageUseCase`), and what came of it is billed.
- **Inherits from `chat-list` (2026-12-31).** A rename has `ListChats` and `GetChat` read again,
  whole: a row still awaited takes its title from its own read. A chat deleted in another tab
  keeps its row until the list is read again. The icon "more" of a row is made here; `ChatRow` is
  the link alone, so the button stands beside it.

### 48. `chat-history`

- **Goal.** A long chat opens at once at its end, and older messages load as the user scrolls up,
  the text under the eyes staying in place. The api and the web in one ticket.
- **Scope.**
  - `GET /chats/:chatId/messages` answers the newest page and a cursor, as `GET /chats` does by
    `UserChatController.listChats`; the web draws it oldest first.
  - A page bounded by the id is ordered by the id: under `createdAt`, `id` it lost a row in a run. So
    the key of `messages` over its chat turns to `(chatId, id)`, the context's read
    (`ChatContextReader`), bounded by the id under `createdAt` order today, moves to the same order,
    and the integration test that pins "creation order, not id order" is settled.
  - `ListMessages` becomes a `Query.InfiniteService`, which has no `set`, so how `AskMessage` puts a
    question in the list is written anew: the question still shows at once, also when the next read
    fails.
  - The wait for a reply reads the Run (`GET /chats/:chatId/runs/:runId`), then the one reply
    (`GET /chats/:chatId/messages/:messageId`), apart from the pages.
  - The edge of the list is watched by `HtmlMount.OnScreen`, which never says one value twice: a
    page shorter than the screen leaves the edge in sight with no second signal, so the load goes
    on from the state kept, with a test for it. The kit's `LoadMore`, made by `chat-list`, does so
    for a list that grows downward: its strip stands at the bottom, so this ticket gives it a
    side.
- **Checked first in its lab.** That the text stays in place under `PageFrame`'s `flex-col-reverse`
  as a page is added on top, in Chrome, Safari and Firefox: read, not run.
- **Out of scope.** `VirtualList`, which brings a scroll of its own and would replace `PageFrame`'s;
  it waits for a measured slow chat.

### 50. `chat-waiting`

- **Goal.** Each state of an open chat looks as designed: "Thinking" with its seconds, a placeholder
  while the messages load, the way back to the end, a chat not found, a server that does not answer.
- **Scope.** `Orb` at work, 28 px; the web's `#chat` has it at rest alone, 56 px. `Thinking`, the
  states of `Chat`. The notice of a lost api covers the first question in a window 1100 px wide
  (seen in L1's run). A link with a text that looks as a button does, beside `IconLink`, the kit's
  link of an icon. A server that does not answer is a `status` with a spinner in the design, an
  alert today.

### 52. `usage-limit`

- **Goal.** The user sees how much of the limit is left, and once it is spent, when it renews, the
  text they typed kept.
- **Scope.** `LimitCard` in both compositions of the panel, as the list of chats is, over
  `GET /usage`, read again after a reply, as the worker writes the spend; `LimitReached` over the ask's
  form, handed by the page through a slot. Today a refused ask says that the limit is reached under
  the field, in the form's one live region.
- **Open question for its Shape.** What the panel shows with the limit off
  (`USER_SPEND_LIMIT_ENABLED`, off by default), when `limitUsd` is `null`. Proposed: no card.

### 53. `sign-in-page`

- **Goal.** The page `/sign-in` stands as designed, its markup alone (the owner, 2026-12-29: "only
  markup for now").
- **Scope.** The page, and the grain the design draws on the ground of every page.
- **Out of scope.** Signing in ([`identity-cost`](#35-identity-cost)).
- **Open question for its Shape.** Whether anything links to it before it works. Proposed: nothing,
  and its provider's button is disabled.

## Later

What a ticket's `Later` leaves unresolved at its PR: edge cases, error paths, hardening, open
questions. One section per ticket; each item says what goes wrong, with its file and symbol, why
it was left, and the ways out to weigh. A design audit has a section too. A ticket that takes an
item moves it into its own `Later` and deletes it here.

### From `chat-pages`

- (2026-12-29) A user's chats are listed by creation, the owner's choice for now, so an old chat
  asked in again stays where it was. An order by last activity needs a column an ask and a reply
  write, an index over it, and a cursor of the pair, that time and the id, which `Where.encode` cannot
  bound yet; a web open across that deploy is reloaded.
- (2026-12-29) The first page of a user who holds a large share of all chats, many newer ones of
  others above them, may walk `chats_pkey` backward: 24 ms in place of 0.4 ms, seen at 9% of 220,000
  chats. Left as rare; to look at again once a deployed database shows it.

### From the design audit of 2026-11-19

- (2026-11-21) vitest is held at 5.1.0 (the `tools` catalog in `package.json`): 5.1.1's forks
  pool forks a watchdog and calls `child.channel?.unref()`, which the pinned Bun 1.5.0 lacks, so
  every unit file fails. Its `pool: 'threads'` passed all unit and e2e files once, not soaked.
  Ways out to weigh: wait for a Bun with the call, or move every test run to threads on the owner's
  word.
- (2026-11-21) The reply's start (`RunMover.start`,
  `application/core/modules/core/chat/services/run-mover.ts`) cannot tell a Run left `started` by a
  dead worker from one a live worker still answers, so it fails every Run it finds started: a
  copy of an event delivered while the first is still handled fails a live Run. A Run's age would
  tell them apart: a started Run older than the worker's timeout is abandoned and failed, a younger
  one is left to its worker. Its cost: a rule by time in the Run's model (the clock passed in), and
  a bound that must stay above the worker's timeout as either changes. The owner refused a check by
  a Run's age for the Runs no worker settles (2026-12-29, [From `stuck-runs`](#from-stuck-runs));
  this entry, for the worker's start, is the owner's (2026-11-21).

### From the sweep of `chat-domain-unions`

- (2026-12-23) Values with no one owner cross the modules: a count of tokens is Effect's
  `Schema.Natural` in `usage`, in `chat` and in the kernel's column of a Run's usage, and `Nanousd`
  is that same `Schema.Natural`, so money and tokens mix unseen by the types. `UserId`, the one id
  that crosses modules, has an owner (`user`) and is taken as declared
  ([architecture.md](knowledge/architecture.md#the-modules-and-what-they-use)). To settle with a
  survey, which the work on the other modules in `chat-domain-unions` ran without: a shared kernel
  for such values in `packages/schema`, which a domain may import, or the copies kept; the guide the
  owner named asks that a shared kernel stay tiny.

### From `chat-domain-unions`

- (2026-12-25) The glossary's two homes, a ticket of its own by the owner's word of 2026-12-24: a
  module's words move from [glossary.md](knowledge/glossary.md) into a short `## Words` section of
  its own `CLAUDE.md`, a new file where the module has none, and the glossary keeps the words of how
  the code is built. The audit of the words goes with it, and so does reading together the two rules
  on a word, `domain-lives-in-modules` (a module has its own words) and the one that asks one word a
  concept across the codebase.

- (2026-12-26) `make worktree NAME=<name>` with a name another tree took, and `KEEP=1` on either of
  the two, ends well and says nothing unless a file or folder beside it bears that name. Both trees'
  `.env` then hold one `STAGE` (seen in a scratch repository), though each is meant to have its own.
  `setUp` in `scripts/worktree/worktree.service.ts` reads the other trees' `.env` for their port
  base alone; git refuses the second branch `wt/<name>` only where both trees were made without
  `KEEP=1`. A link `<name>` already there is kept, so `make worktree-remove` by it offers the first
  tree's removal. By reading, a reset of one tree leaves the other's database: each tree's
  `.alchemy/` holds its own state, and a cluster's name ends in a random id. The owner's word: no
  check for now. Ways out: refuse a stage another tree's `.env` holds, or leave the names to whoever
  gives them.

- (2026-12-26) After a deploy is cut off midway (Ctrl-C, a failure), `make app-start` and
  `make test-e2e` can stop before the deploy that would recover it. Both run `alchemy drift --repair`
  first (`StageCommand.buildStart`, `buildRepairE2e` in `scripts/stage/stage-command.ts`), which exits
  with 3 where a resource was left mid-flight (`EXIT_DRIFT_UNCHECKED`,
  `repos/alchemy/packages/alchemy/src/Cli/commands/drift.ts`), and `ProgramService.run` fails on any
  code but 0. A rerun, which [aws.md](knowledge/aws.md#when-the-stand-fails) advises, stops the same
  way, and what is left is `make reset`, at the cost of the tree's dev data. Left as found by the
  lab's last triage. Seen on 2026-12-27: a Ctrl-C a few seconds after the health answered, before
  the log said `[workers-dev] updated`, and each later `make app-start` exited with 3, while `make
  test-e2e` passed in the same tree. Ways out: the scripts go on to the deploy on code 3, or wait
  until the repair itself goes ([`dev-as-deploy`](#37-dev-as-deploy)).

- (2026-12-26) When a queue message's handler dies, the line `queue message failed`
  (`MessageQueue.buildConsume` in `application/core/packages/aws/queue/message-queue.ts`) names the
  queue and SQS's message id, not the chat, the message or the user, so an operator cannot tell
  whose reply failed: the handlers annotate the ids inside their own effect
  (`application/core/queues/chat/`, both alike), and the line is logged outside it. Left as it loses
  no work. Way out: `buildConsume` annotates the decoded message's fields, as `buildSend` does, and
  the handlers drop theirs; a queue message holds ids alone, never a text.

- (2026-12-29) A question whose reply failed or was cancelled is sent with a label of how it ended
  (`ChatMessagePromptBuilder`), in one user turn with the question after it, as `groupMessages` of
  Effect's `AnthropicLanguageModel` joins neighbours of one role as text blocks of one turn. How
  the model weighs the label, and whether it still answers the old question too, needs a live call
  and was not run.

- (2026-12-26) A repository's `update` of a list writes each record by a statement of its own, one
  after another (`DbUpdate.updateEach`, `application/core/packages/db/db-update.ts`, called by
  `RunRepository.update`, `ChatRepository.update` and `LlmPriceRepository.update`). The one caller
  with a list is the refresh of the prices, two models today, so nothing is slow. One statement for
  the whole list (Drizzle's `update … from` over the rows as one JSON parameter) ran on an
  in-process PostgreSQL, not on the project's database. It changes the contract: a row the database
  refuses then refuses the whole list, where today those before it stay written, and of one record
  given twice either may win, where today the later does. Way out, once a caller hands tens of
  records: that statement in the three repositories, their rule's text with it; Drizzle is looked at
  again when a release past 1.0.0-rc.6 is published.

- (2026-12-26) A chat's title, or a message's text, that holds half of an emoji's pair (a lone
  surrogate, `"\ud83d"` in the request's JSON) passes the schema: `textPattern`
  (`domain/core/chat/message/message.util.ts:9`) refuses the NUL character alone, for
  `ChatTitle` (`domain/core/chat/chat/chat.model.ts:15`) and for a message's `text`
  (`message.model.ts:26`). UTF-8 has no form for it, so the column takes the replacement character
  U+FFFD, while `ChatRepository.update` and `MessageRepository.insert` return what they were
  handed: the rename and the ask answer the text as sent, and the next read another. The pattern
  and the change by UTF-8 were run, not a request over the database. Left as only a character
  already broken changes. A summary that holds one is not changed but refused:
  `ChatCompacted.text` is stored in a `jsonb` column, so the compaction's write dies and the
  finished, billed reply is not stored (read, not run). Way out: the pattern refuses a lone
  surrogate too; a summary, which no pattern checks, loses one in the adapter as it loses U+0000.

- (2026-12-26) A worker killed during a reply (`kill -9`, seen by hand under `make app-start`,
  [regression.md](regression.md#known-deviations), F4). Nothing restarts it and no line says so:
  its Run stays `started`, and the chat refuses every ask and retry with 409 until the app is
  started again, or the user cancels the Run, which frees the ask alone. And the reply's request
  leaves no usage, so a user's limit and the global budget
  miss it, though [ai.md](knowledge/ai.md#each-requests-usage) promises a usage for every request
  the provider may bill: `recordRequests` (`application/core/kernel/llm/llm.client.ts`) writes one
  only as the request's effect exits, which a SIGKILL never lets it do (`GET /usage` counted the
  same calls before and after). Whether the provider billed the request was not seen. Way out, not
  examined: the delivery that finds the Run `started` and fails it also records the request's worst
  case, as one interrupted before its answer began leaves.

- (2026-12-26) `reply interrupted` never reached the terminal at Ctrl-C under `make app-start`
  (seen by hand, [regression.md](regression.md#known-deviations), F3; the Run is failed correctly
  after the next start), though the reply's handler logs it at Warning on an interrupt
  (`application/core/queues/chat/reply-to-message.handler.ts:34-37`). Why the line is lost was not
  examined.

- (2026-12-26) A load stand: a run that sends many asks from many users against a stub of the language
  model's provider, so it costs nothing and can be repeated. Today every ask of the running app is
  billed, so how the app behaves under load is unknown: the stress rows of
  [regression.md](regression.md#stress) (many users at once, a backlog of a queue, a provider that is
  slow or refuses, a restart under load, asks sent together near a limit) have never been run.
  - It needs a stub the stack can select: `LlmClient.layerClientFromKey`
    (`application/core/kernel/llm/llm.client.ts`) takes no address for the provider, and the tests'
    scripted one (`@app-template/core/llm/testing`) answers only inside a test's runtime.
  - It needs a driver that makes the users, asks, follows each Run and counts the statuses, the times,
    the queues' depth and the Runs left active.
  - Ways out for the stub: a small HTTP server and a setting for the provider's address
    (`AnthropicClient.make` takes `apiUrl`), read beside the key, so the config hook binds it into a
    Lambda too, which leaves the app's code as it ships; or a second layer of the client the stage
    picks, which skips the HTTP. The owner's word of 2026-12-26: later, not now.

- No case renames a chat over the real database, through its controller or the api
  (`UserChatController.renameChat`; `PATCH /chats/:chatId`); the rule is
  [backend-behaviour-proven-on-the-backend](../.claude/rules/tests/backend.md#backend-behaviour-proven-on-the-backend).
  The controller's and the handler's cases run over doubles, and the repository's write of a title
  has its own on the database. The owner moved it here at the lab's close. Way out: a rename in the
  journey of `e2e/system/api/chat.e2e.ts`, or a case of the controller over the real repository.

- No e2e case has the database refuse a statement in the middle of a list (the price refresh's case,
  `refresh-llm-price.use-case.e2e.ts`, refuses the only one of a list of one, in a transaction),
  which the repositories' docs say ends the list there by its own defect, with no miss named:
  `RunRepository.update` (`application/core/modules/core/chat/infra/data/run.repository.ts:129`),
  `ChatRepository.update` (`chat.repository.ts:150`) and `LlmPriceRepository.update`
  (`application/core/modules/supporting/usage/infra/data/llm-price.repository.ts:78`), each by
  `DbUpdate.updateEach` (`application/core/packages/db/db-update.ts:12`), whose unit case ends a
  list at a defect of a double. The owner moved it here at the lab's close. Way out: a list whose
  middle record its table refuses, the one before it found written and the one after it not.

- No e2e case hands one Run twice in a list (`RunRepository.update`,
  `application/core/modules/core/chat/infra/data/run.repository.ts:129`), an outcome a caller sees
  of `concurrency: 1` in `DbUpdate.updateEach` (`application/core/packages/db/db-update.ts:17`): the
  later of the two is stored. A unit case holds only that each record starts once the one before it
  ended. The owner moved it here at the lab's close. Way out: one Run in two states in one list, the
  later read back.

- (2026-12-29) A chat deleted between its Run's start and the reply's first read of the chat still
  ends in one `queue message failed` with `ChatNotFoundError`, and one more delivery, skipped
  (`reply-to-message.use-case.ts`). Left, as no work is lost and the window is a moment. Way out:
  the reply's `ChatNotFoundError` settled as a Run gone, `RunNotFoundError`.

### From `context-window`

- (2026-11-26) A summary that fails discards a reply already generated,
  and a chat whose summary fails on every try stops answering at 0.8 of its limit.

### From `spend-limits`

Left open by the lab, each with its place.

Billing and metering. The owner keeps open (2026-12-16) a billed case that leaves no usage
row, the first below.

- An event the library cannot decode (a stop reason, a kind of block its schema does not know)
  leaves no row where it comes in one network chunk with `message_start`, or is that event: the
  failure loses the chunk, so the request reads as never answered and is sent three times; in a later
  chunk it is billed as partly answered — `application/core/kernel/llm/llm.client.ts` (`foldEvent`).

Prices:

- A daily run of `make llm-prices` on a schedule, for prices changed between deploys.
- `make llm-prices` reaches only the tree's stage through `.alchemy/app.env`; a deployed stage
  (`prod`, `pr-<n>`) and CI have no such file, so a deployed stage holds no price and each billed
  request there logs `usage priced by defaults` (shown). Way out (the owner,
  2026-12-15): the command takes the stage, as `deploy-app` does (`StagePolicy.ensureKind`), and
  reads that stage's database address and secret from its Alchemy state, the way the deploy's
  `direct` migrations reach Aurora, never from GitHub's environment — `scripts/llm-price/refresh-llm-price.command.ts`,
  `runtime/templates/aurora-database.template.ts` (`network`).
- The page's columns are read by position: a page that adds or moves a column stores another
  column's price without an error — `priceColumns` in `llm-price-page.client.ts`.

Limits:

- The limits changed at runtime without a deploy, raised by the owner 2026-12-13, who chose AWS
  AppConfig, later ("AWS AppConfig write it for later"): a hosted configuration profile declared by
  Alchemy (`repos/alchemy/packages/aws/src/AppConfig/`), read through a limits layer with a cache of
  at least 60 s, as its data plane refuses a poll more often, env the fallback; it costs cents a
  month.
  - Weighed on 2026-12-13, for when the owner needs such a change twice: a row in Postgres read
    through a service with a TTL cache (free, runs on floci) before AppConfig; LaunchDarkly or
    OpenFeature not for four numbers (an outside SaaS, a key, an SDK held open in Lambda); an own
    admin page not before a second operator.
  - The limits are three settings, each a `Context.Service` whose `layerFromConfig` reads env at the
    api's start (`ServerApp.layer`, `apps/server/server.layer.ts`); read per ask instead, AppConfig's
    source would change no reader's shape (speculative).

### From `rules-alignment`

- The lab skill's Outside pass hands `code-review` a `<level> <base>`, a base alone, where the skill
  takes a range (`<base>..<end>`): claimed, not checked.

### From `create-chat-with-message`

- A create whose event SQS took but answered as refused, while a worker already moved its Run, dies
  on the write's guard: a 500 with the chat stored, whose id the client never got, and no title
  asked. An ask has the same race, but there the client holds the chat's id. Read, not run
  (`CreateChatUseCase.create`, `AskMessageUseCase.ask`).
- `run` is nullable on `Chat` and `ApiChat`, though every new chat has one. Way out: required on both,
  once no empty chat is stored.
- The ids of an event are taken from a stored message by hand in three flows (the create, the ask, the
  retry). Way out: one builder beside the events, from the Run.
- The builds of a user, a usage and the prices still take `generated`, where chat's generate the id
  and times they are not given (`RegisterUserUseCase`, `UserLlmUsageMeter`, `RefreshLlmPriceUseCase`).
  Way out: the same optional fields.
- Two factories spread last an argument whose type names no `id`, so a value passed with one would
  replace the record's unseen; no call passes one (`RunFactory.moveToCompleted`,
  `LlmPriceFactory.buildLlmPrice`). Way out: set the named fields one by one.
- Steps under a condition follow a bare `return` on its opposite after a call to SQS, in `QueuePoll`
  (the empty delete, the empty receive), against `flow-reads-in-run-order`. Way out: the steps inside
  the `if`, for the empty receive an `if … else`.
- Two cases of a refused send move the clock a second, to show an answer that took new times
  (`create-chat.use-case.test.ts`, `ask-message.use-case.test.ts`), where `case-owns-its-environment`
  moves one only for a delay or an expiry. Way out: the rule names a case about which of two times a
  value keeps, on the owner's word.

### From `stuck-runs`

- (2026-12-29) A Cancel that meets the worker's start, the reply's end or another Cancel is a bare
  `500` (`RunMover.cancel`, `run-mover.ts`). Ways out: a guard by both active statuses, with a line
  in `concurrent-rule-is-a-guard-in-the-write`; a second read on the miss, answered `409`.
- (2026-12-29) An active Run may hide behind a later one that has ended: another tab's ask is stored
  and cancelled between an ask's read and its insert ([database.md › Stuck
  Runs](knowledge/database.md#stuck-runs)). Way out: the chat's read takes its active Run first,
  then the newest.
- (2026-12-29) A cancelled question has no retry (`409 RunNotRetryableError`, `run-policy.ts`), and
  its text still goes to the model with the next question, labelled as stopped, as a failed one's
  does with a label of its own. To decide with the web's Retry button.
- (2026-12-29) A Run whose three deliveries failed, whose send was lost or whose event does not
  decode stays active until a Cancel or the chat's delete, and holds a place in the user's limit
  ([database.md › Stuck Runs](knowledge/database.md#stuck-runs)). Left on the owner's word
  (2026-12-29), with no reader of the dead-letter queues, no sweep and no check by age. Way out,
  once production shows such Runs: a worker on the reply queues' dead-letter queue (sketched, +168
  lines) or a sweep.
- (2026-12-29) Nobody learns of a message in a dead-letter queue (`sqs-queue.template.ts`). Its Run
  waits for a Cancel; a chat's title is lost unseen. Way out: an alarm on a queue that is not empty.
- (2026-12-29) From the design review: `RunRepository.update` takes no guard without a word of tsc,
  and `where` required there would ask for one.

### From `cancel-llm-request`

- (2026-12-29) A connection that breaks after the headers and before `message_start` is asked again,
  up to three times, and leaves no usage row; a Cancel there does leave one (`llm.client.ts`).
- (2026-12-29) The reply's watch reads its Run with no time limit: a read the database never answers
  hides the Cancel until it does, and holds a finished answer 5 s more
  (`reply-to-message.use-case.ts`).
- (2026-12-29) The counts of the prompt that a `message_delta` may carry are not read; Anthropic
  changes them for its server tools, which the app does not use (`llm.client.ts`).
- (2026-12-29) A `retry:` line in the stream is a defect of the library's, before the answer began
  with no usage row (`AnthropicClient.ts`, `buildMessageStream`).
- (2026-12-29) Silence after the headers is cut at 300 s and asked again, so three of them outlast a
  reply's 14 minutes (`llm.client.ts`).
- (2026-12-29) The hidden thinking of a cancelled answer is not recorded, as the owner chose the
  medium size (`llm.client.ts`).
- (2026-12-29) Node's 300 s limit, a `WORKAROUND`, cuts silence alone and may go
  (`apps/workers/workers.layer.ts`).

### From `app-shell`

- (2026-12-29) In a window as low as 320×256 (a desktop at 400 % zoom) the phone's header leaves one
  line of a chat in sight, though all of it can be scrolled to (`pages-layout.component.ts`, `header`).
- (2026-12-29) New chat pressed in the drawer on `/` itself gives the focus to the drawer's button,
  not to the field, as from a chat (`pages-layout.component.ts`, `onNewChat`).

### From `chat-list`

- (2027-01-02) An ask the user leaves in the middle is interrupted, and its text comes back as "may
  have been sent" even where the api took it, so a second Send can double the question
  (`AskFormLogic`, `apps/web/modules/core/chat/components/ask-form/ask-form.logic.ts`), against the
  rule `command-issued-by-who-outlives-it`. A text typed on meanwhile stands under those words in
  its place, and the asked one is gone. Way out: `AskFormsProvider` runs the ask itself, which then
  needs a guard so that `CreatedChat` does not open a chat for a user who has left the home page.
- (2027-01-02) On the home page, in a low window, those words may be out of sight on the return, as
  only a failed ask scrolls to them (`FailedAsk` in `ask-form.component.ts` and
  `new-chat-form.component.ts`; read, not run).
- (2027-01-02) The rule `draft-sits-above-what-its-user-leaves` has the holder of a draft hand it
  down as a prop or bind the child by `Component.childMany`, and `AskFormLogic` reads it from
  `AskFormsProvider`. Way out: a provider named in the rule as a third way, on the owner's word.
- (2026-12-31) An ask in a chat the list last read as ended, whose read of the list then fails, has
  no dot for that reply: `findOwnReads` follows the chats that read held as awaited alone. Way out:
  the asked chat followed whatever the list says.
- (2026-12-31) A page left while its `POST /chats` or its ask is out has the list read at once,
  maybe before the api stores the write, and nothing reads it again until the next ask, create or a
  tab shown again. That the api stores it after the browser is gone was not run. Way out: one more
  read a moment later.
- (2026-12-31) A reply that lands while the user is in another chat is said as "Reply received" on
  their return within 5 minutes, though it was there first (`chat-news.logic.ts`). Way out: no news
  from a result still being read as the chat opens.
- (2026-12-31) A chat's own read that is refused as invalid or does not decode is said nowhere: its
  row keeps the list's word (`ChatRowPresentationPolicy`). Way out: a mark on the row, or a detail
  in the rule `query-result-drawn-in-every-outcome`, on the owner's word.
- (2026-12-31) The rule `parent-spaces-its-children` has an empty live region leave the flow, and
  the kit's `LoadStatus` keeps its own there at no height, as Chrome loses the row under the pointer
  where a box enters the flow of a list that scrolls. Way out: a detail in the rule, on the owner's
  word.
- (2026-12-31) A chat whose Run is stuck active is read every 2 s without end, as no field tells
  such a Run; [`active-runs-hardening`](#39-active-runs-hardening) may.
- (2026-12-31) The wait for a title goes by the browser's clock and ends 5 minutes after the chat's
  creation (`ChatPolicy.isTitleAwaited`): a clock off by minutes ends it early or prolongs it, and a
  title later than that shows once the list is read again. Way out: the api says that no title will
  come.
- (2026-12-31) Where the recognition failed, a phone's drawer shows "Chats" over nothing and covers
  the words that say why; and a failure of the whole list stands over its rows, out of sight of a
  user who scrolled down, who has the web's notice alone (`chat-list.component.ts`).
- (2026-12-31) The empty list is two lines of words where the design has a drawing, and the list has
  no arrow keys, which the kit's `NavigationLinks` of `effect/ui` would bring.
- (2026-12-31) The one minute by which a Lambda ends before its message is visible again is a
  literal twice, in `runtime/templates/lambda-worker.template.ts` and in `chat.queues.test.ts`,
  whose case holds the wait for a title to the queue's deliveries.
- (2026-12-31) `RecogniseIdentity` alone still takes the kernel's `ApiError`, where the other
  queries read their errors from the endpoint.

### From `home-look`

- (2026-12-30) On a screen 420 to 560 px high, what is said of a text that is too long may stand
  below the visible part until the user scrolls: only a failed ask scrolls to it
  (`ask-form.component.ts`, `FailedAsk`).
- (2026-12-30) At 390 px the words on a text that is too long take two lines, and a picked
  suggestion that takes two moves the field 26 px (`ask-form.view.ts`).
- (2026-12-30) In a short chat the notice at the top right covers the question
  (`root.component.ts`, the place of `Toasts`).

### From the design held to the kit

- (2026-12-30) In the design the ask form floats: the messages pass under its glass, and the note under
  it stands on the panel's colour. Today the foot of `PageFrame` stands under the box that scrolls,
  so nothing is seen through the glass. Way out: a foot that sticks inside that box, weighed with
  `chat-history`, whose scroll it touches.
- (2026-12-30) A question rises as it is sent and a reply lands (200 and 240 ms in the design);
  nothing moves today. It must not play again at each read of the chat or as an old one opens. For
  `chat-waiting`.
- (2026-12-30) On a touch screen the design draws the reply's Copy in `subtle-foreground`, and small
  capitals at 12 px in place of 11; the kit keeps one colour and one size.

### From the rules of open pieces

- (2026-12-30) Three rules of `.claude/rules/ui/` ask otherwise of a sound piece, found as the shell
  was held to them: `page-fills-a-shared-frame` on a frame drawn before its page (`PagesLayout`, over
  the gate), `narrow-screen-comes-first` on a drawer that stands for a panel on a phone (two markups
  of one panel), `piece-leaves-its-place-to-its-caller` on a popup fixed to the screen's edge
  (`SideDrawer`). Way out: a detail in the Applicability of each, on the owner's word.

## Ideas to weigh

Options raised outside a ticket, **not decided**: the plan above stands until a ticket's feature
phase weighs one. Each holds what it would bring, what it would cost, and what to check first.
Raised on 2026-11-02 by a review of Effect's modules (`effect@4.0.6`, Jose from `4.1.1`) for
hand-written code they could replace; only the queue qualified.

### Queue on SQS or in Postgres

For `aws-deployment` (9), and the decision
[fact-sent-after-its-commit](../.claude/rules/principles/deliveries.md#fact-sent-after-its-commit).

- **The option.** Effect's `PersistedQueue` (`effect/persistence`) with `layerStoreSql` keeps the
  queue messages in a Postgres table and replaces our queue: `application/core/packages/aws/queue`
  (`MessageQueue`, `Queues` and `HandledQueue` over SQS), the events' sends beside the queues'
  definitions, and the SQS queues, their dead letters and the worker Lambdas' event source mappings
  in `runtime/`.
- **What Postgres would bring.**
  - The queued event commits with its record: `offer` writes through the current `SqlClient`, so
    inside the send's transaction (assumed from the code, to prove by one test over Postgres), and a
    process that dies after the commit no longer leaves its Run queued unsent. One system holds
    a queued event's whole state, so the question "what the worker does when Postgres refuses an
    outcome SQS has already settled" disappears.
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
  - A database that can sleep: Aurora Serverless v2 pauses at 0 ACU on AWS
    (`runtime/resources/database.resource.ts`); a poller every second never lets it.
  - Load kept off the database: a backlog's receives, retries and locks hit SQS, not the rows
    the api reads; a queue table updated on every attempt needs its vacuum watched.
  - Other AWS services can send or consume (EventBridge Pipes, SNS) without database access.
  - The template shows AWS integration, which is part of its purpose.
- **What Postgres would cost besides.** `@stability unstable` (may change in a minor of
  `effect`); the library creates its own table (`CREATE TABLE IF NOT EXISTS`), outside the one
  Drizzle migration ([database.md › Migrations](knowledge/database.md#migrations)); the queued body
  is `TEXT`, not `jsonb`, so a search of a queued event by what it is about needs an index of
  ours; it reverses `aws-local`'s choice of SQS locally too.
- **Rejected already.** Postgres locally and SQS on AWS: `aws-local` refused two queue
  semantics under one interface.
- **Check before deciding.** A test over Postgres that a rolled-back send leaves no queued event;
  the lines of code and tests it would delete; the cost of an always-on ECS worker against
  Lambda at this template's load; whether CloudWatch's SQS metrics are something the team would
  really watch.

### Authentication with Jose

No ticket yet; `chat-core` decided that today's user later merges into an account.

- **Today.** `identity`'s `IdentityAuthenticator` issues 32 random bytes as a base64url secret in an
  `HttpOnly` cookie, stores only its SHA-256, a row of `credentials` written through
  `RegisterUserUseCase` of the `user` module, and resolves the user by that hash on every request
  through `IdentityMiddleware`. A session is revoked by deleting its row. No JWT exists.
- **What signing in is for.** Today's user is a guest: a browser that loses the cookie loses its
  chats for good, and nothing brings them back. Who signs in again gets their user back, and the
  app says that a guest who wants to keep their chats should register (the owner, 2026-12-28).
- **What Jose is.** `effect/jose`, from `effect@4.1.1` and in the catalog's `4.2.2`,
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
  every `Effect.fn('<name>')` opens a span (71 call lines in `application/core/modules`,
  `application/core/kernel` and `apps`, 2026-12-26). `Otlp.layer({ baseUrl, resource, headers,
  compression })` sends logs, metrics and traces over OTLP/HTTP and takes an `HttpClient`;
  `Logger.consoleJson` writes JSON lines. AWS takes OTLP/HTTP at
  `https://xray.<region>.amazonaws.com/v1/traces` and `https://logs.<region>.amazonaws.com/v1/logs`,
  signed with SigV4; ECS and Lambda ship stdout to CloudWatch Logs. Grafana's `mcp-grafana` queries
  Loki; a community `lgtm-mcp` also reads Tempo traces. Not checked: an AWS MCP server for
  CloudWatch Logs and X-Ray.
- **Options to weigh.** A local backend with an HTTP query API (Grafana's `otel-lgtm` image, or
  Jaeger for traces only) behind `make` targets that print a trace or a trace's logs as compact
  text, against an MCP server; JSON logs on stdout carrying trace ids, so `make app-start`'s output
  and CloudWatch read alike; X-Ray signed in-process by a SigV4 `HttpClient` against an ADOT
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

- **The option.** The data layer on `effect/sql` alone: one `Model.Class` a table, the row, the
  insert row, the update set and the wire shape derived from it, its reads, guarded updates and
  migrations hand-written SQL. Most of what a trial on Effect alone removed sat on the seams between
  a record's declarations (its table, an entity beside it, its domain model), not in Drizzle's
  queries.
- **Facts, checked 2026-12-27 on 4.2.2,** each module `@stability unstable`. `effect/sql` builds a
  query from fragments alone (`sql.and`, `sql.in`, `sql.insert`) and generates no migration from a
  schema. `SqlModel.makeRepository` updates one row by its id alone, so a guarded update is
  hand-written. `Migrator` skips, without an error, a migration whose id is at or below the highest
  applied one, so one merged late is lost on a database that moved on. `@effect/sql-pg` takes one
  statement a call. `Model.UuidV7Insert` reads random bytes past the `SecureRandom` service; an
  insert stamps `createdAt` and `updatedAt` by two reads of the clock; a constructor default fills
  an omitted field in the `update` variant too.
- **What it would cost for good.** Column names are checked by Postgres at a test's run, not by the
  compiler; no migration is generated, so `make migration` and `make migration-check` go; enum
  values, limits and an index's predicate are written twice, with nothing tying them.
- **Today.** The domain models the tables store are `Model.Class` already, a user's credential alone
  a plain type, and no entity stands between table and model but
  `application/core/kernel/data/file/file.entity.ts`, so of the two versions only the one on Effect
  alone is left to build.
- **Check before deciding.** The diffs of this version and one on Drizzle, on one slice; a guard
  against the migrator's skip; one task (a column and a filter on it) given to an agent on
  each, its errors and time to green counted.
