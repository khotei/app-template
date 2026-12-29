# A Cancel ends the request to the model

Flow: lab · Branch: `feat/cancel-llm-request` · Base: `c4879bd3` (`fix/stuck-runs`, PR 267)

## Intent

`[N:ai]` Proposed from the owner's words, for the owner to rewrite.

When a user cancels an answer, the worker sees it within about 2 seconds and closes the request to
the model, so no more tokens should be spent on it. What the model had sent by then is recorded as
that user's usage: the input exactly, the output estimated from the text received. The user sees
nothing new: the Run is cancelled at once, as today, and no reply is stored. For this every request
to the model is streamed inside our client; a reply, a summary and a title still arrive whole to the
code that asks for them.

No-gos: no text shown while it is written, and no partial text kept of a cancelled answer; no Redis
and no message to the worker, which reads the Run from Postgres; no new table, column or outcome; no
change to how a Run starts, fails or completes, nor to the queues, the handlers or `runtime/`; no new
retry.

## Context

The owner's words, 2026-12-29:

> could we kill llm call? like to not wait for response? So more tokens no used. Maybe some how call
> so records usages?

> 1) cancel and pull cancel, if cancel abort llm call, record streamed tokens.

> How often these edge cases happens in production? I mean should be care about them and complicate
> code base? Maybe write few good errors which works in most cases and that it. (of PR 267)

**The idea.** The roadmap holds it since `stuck-runs`
([From `stuck-runs`](https://github.com/khotei/app-template/blob/cb37bb7f/docs/knowledge/roadmap.md)):
"A Cancel does not end the call to the model: the answer is billed and dropped, and by cancelling and
asking again a user holds more requests at once than the limit of active Runs. … Way out: the reply
reads its Run beside the answer …, once a cut request is booked nearer its real cost than its 16,000
tokens."

- `[A:ai]` Anthropic's docs do not say whether a disconnect ends the generation, nor what is billed.
  [OpenRouter's docs](https://openrouter.ai/docs/api/reference/streaming.md) say an aborted *streamed*
  request to Anthropic stops being processed and billed, and one not streamed runs on, "billed for the
  complete response". So the stream may be what saves the money, not only what counts it. Unverified
  on our key.
- `[A:ai]` Others, read in their sources: LobeChat polls a flag every 2 s, then aborts; Onyx every
  0.25 s; LibreChat and Open WebUI are told over Redis. For the usage of an aborted answer LibreChat
  counts the received text; Open WebUI and Onyx keep what usage came; LobeChat's parser has none
  before the end.

**The requirements.**

- `[A:ai]` In a stream `message_start` gives the exact input and cache tokens; the output's count
  comes in `message_delta`, at the end, so a cut answer has none
  ([docs](https://platform.claude.com/docs/en/build-with-claude/streaming)).
- `[A:ai]` Our reply asks `claude-sonnet-5-5` with no `thinking` set, so it thinks, unseen: the
  thinking is billed as output, and its text comes empty. A count of the received text misses it. The
  beta `thinking-token-count-2026-05-13` sums it, "a deliberately lossy display hint, not a billable
  count"; the pinned `AnthropicLanguageModel` drops that field, the client's raw events carry it.
- `[A:ai]` Today a request cut on its way or interrupted is a usage of no tokens, outcome `timeout`,
  priced at each byte sent as an input token plus all of `max_tokens`: at least $0.16
  (`llm-usage-cost.ts:24`). The check `cost_estimated = (outcome = 'timeout')`
  (`llm-usage.table.ts:65`) lets such a row hold tokens; another outcome needs the `init` migration
  made again.
- `[A:ai]` The summary is asked in the same fiber as the reply, inside `answer`; the title is another
  queue's job, names no Run, and is wanted after a Cancel too.
- `[A:ai]` The Run's row may stop being `started` in other ways while the model answers: the chat is
  deleted, a second delivery failed it. The reply is then dropped, as after a Cancel.

**The risks**, each run on the installed Effect 4.2.2 against a local SSE server, Bun 1.5.0 and Node
24.24.0:

- `[A:ai]` An interrupt closes the socket at once (the server saw it within 5 ms), before the headers
  and between events, under both.
- `[A:ai]` A recorder in `Stream.onExit` over the client's `createMessageStream` runs once on success,
  a cut, an interrupt and an early stop, uninterruptibly, before `raceFirst` returns.
- `[A:ai]` `streamText` gives a broken stream in ways easy to take for an answer: a body that ends with
  no `message_stop`, and an `error` event, end as success; a socket cut is `InvalidOutputError`, marked
  retryable, which `LlmCall.retry` sends three times (so it does today for a body cut mid-read). A
  `retry:` line alone in its chunk is a defect.
- `[A:ai]` `Effect.raceFirst` ends by the first exit, failure or not, so a watch whose read dies of a
  database blip ends a healthy answer; `Effect.race` waits for a success and misses a failed answer.
  With the read's failure logged under the `repeat`, a blip is harmless.
- `[A:ai]` Bun cuts a request that receives nothing after 304 s, not 360; each byte, a `ping` too,
  starts the time anew.

**The constraints.**

- `[A:ai]` `effect-write-to-its-follow-up-uninterruptible`: the race belongs inside `answer`, already
  `Effect.interruptible`; `wrap-or-compose-by-who-needs-it`: the metering wrap implements each
  operation by name, so the stream is recorded in the client; `business-rule-is-pure`: the estimate of
  a cost is a rule of `usage/domain`; `application/CLAUDE.md`: a use case imports only `/llm/model`.
- `[A:ai]` `WORKAROUND(no issue)` on the idle limit "goes when the answer streams"
  (`llm.client.ts:22`), and the summary and the title share that client.
- `[A:ai]` The deployed worker holds one reply an invocation, a pool of its own; the watch is a select
  by id each 2 s, about 15 for a reply of 30 s.
- `[A:ai]` PR 267 is changing under this lab: the owner refused the check of a Run's age, and asked
  for no retry for now, which its thread is settling. This lab changes, of the reply's use case,
  `answer`, and adds one static to `RunPolicy`. `feat/chat-window` made the `init` migration anew, so
  a table's change here is a conflict to avoid.

## Fit

`Already there:` the billing of each request in its own fiber (`llm.client.ts:47`); `answer`, already
`Effect.interruptible`; `RunPolicy.isStarted` (`run-policy.ts:9`); the quiet end of a reply whose Run
has ended (`RunFinishedError`, `RunNotFoundError`, logged `reply skipped`); a table that takes a
`timeout` row with tokens. No fold of a stream into a whole message, searched
`accumulat|foldMessage|MessageAccum` in `@effect/ai-anthropic` and `text-delta` in `effect/ai`.

`Decisions:`

1. The size (Options).
2. First of its kind: the fold of Anthropic's events into the message `createMessage` answers, about
   25 lines, in `llm.client.ts`.
3. The model: `LlmRequestUsage` and `LlmBilledRequest` each get a third variant, `PartlyAnswered`. No
   table, column or outcome changes.
4. A read of the Run that dies while the model answers is logged and read again. It costs three lines
   and pulls against the owner's words on rare cases; without them a moment's failure of the database
   ends a healthy, paid answer (probe).
5. What changes in the requests of all three purposes: they go to `/v1/messages`, the library's
   address of a stream, no longer `/v1/messages?beta=true`; an overload is asked again,
   twice, sent as a `529` or as the stream's first event (Knowledge, 2026-12-29); an event type the
   library does not know fails the answer.
6. The 10-minute idle limit (`llm.client.ts:21`) goes with its `transformClient`, as its comment asks.
7. `RunPolicy` gets one static, in a folder the thread of PR 267 owns.
8. `[Q:ai]` 1.

```
Cancel ──api──▶ Postgres: Run cancelled
worker: answer raced with a read of the Run every 2 s
        no longer started ──▶ the HTTP request is closed
        ──▶ one usage: input exact, output estimated ──▶ reply skipped
```

| Unit | Change | Neighbour |
|---|---|---|
| `llm.client.ts`, `recordRequests.createMessage` | sends `createMessageStream`, keeps the events, answers the whole message, records one usage as it ends; the reply, the summary and the title stay as they are | itself, `:47` |
| the same file, `buildMessage`, `buildUsage`, `buildStreamError`, unexported | the message once `message_delta` came; the usage the events tell; `InvalidResponseError`, not retryable, for a stream that broke | `isUnanswered`, `:33` |
| `LlmRequestUsage.PartlyAnswered` | `{ model, usage: { inputTokens, cacheReadTokens, cacheWriteTokens }, textBytes }` | `Unanswered`, `llm-request-usage.ts:19` |
| `UserLlmUsageMeter` | an arm for `PartlyAnswered` | `user-llm-usage-meter.ts:53` |
| `LlmUsageCost.buildEstimatedOutputTokens` | the output's tokens from the bytes of text received, 3 a token, rounded up | `buildEstimated`, `llm-usage-cost.ts:24` |
| `LlmUsageFactory` | `LlmBilledRequest.PartlyAnswered` and its arm; the cost by `LlmUsageCost.build` | `llm-usage-factory.ts:28`, `:72` |
| `RunPolicy.ensureStarted` | refuses a Run no longer `started`, `RunFinishedError` | `ChatPolicy.ensureNoActiveRun`, `chat-policy.ts:13` |
| `ReplyToMessageUseCase`, `watchUntilEnded` | reads the Run every 2 s; one no longer started fails `RunFinishedError`, one gone `RunNotFoundError`; a read that dies is logged and read again | `keepHidden` and its `raceFirst`, `packages/aws/queue/queue-poll.ts:138` |
| `ReplyToMessageUseCase`, `answer` and the docs of `reply` | raced with it; a Run may be found ended while the model answers too | itself, `:44-49` |
| `anthropic.test-fake.ts`, `buildAnthropicAnswer` | answers as a stream, its signature kept, so its callers stay | itself, `:8` |
| the `WORKAROUND` of `apps/workers/workers.layer.ts:30`, with `ai.md:119-121` | the words alone: Node cuts 300 s of silence, not an answer of 300 s | — |
| Other comments and docs | `cancel-run.use-case.ts:21`, `llm-usage.model.ts:18`, `llm-usage.table.ts:19`, `:52`; `ai.md`, `glossary.md`, `database.md`, `regression.md`, `roadmap.md` | — |

```ts
// llm.client.ts: a union is read by a match with every case, or a filter that picks one
type MessageEvents = ReadonlyArray<AnthropicClient.MessageStreamEvent>
const buildMessage: (events: MessageEvents) => Option.Option<Generated.BetaMessage>
//   { ...message, ...delta, content, usage: { ...message.usage, output_tokens } }
const buildUsage: (model: string, events: MessageEvents) => Option.Option<LlmRequestUsage>
const buildStreamError: (description: string) => AiError.AiError
// llm-usage-cost.ts
static readonly buildEstimatedOutputTokens = (textBytes: number): number
// run-policy.ts
static readonly ensureStarted = (run: Run): Effect.Effect<void, RunFinishedError>
// reply-to-message.use-case.ts
const watchUntilEnded = (started: StartedRun): Effect.Effect<never, RunFinishedError | RunNotFoundError> =>
  readRun(started).pipe(
    Effect.tap((run) => RunPolicy.ensureStarted(run)),
    Effect.catchDefect((defect) =>
      Effect.logWarning('run not read while its answer comes', Cause.die(defect))),
    Effect.delay('2 seconds'),
    Effect.forever,
  )
const answer = Effect.fnUntraced(
  function* ({ chatId, userId }: StartedRun) { /* as today */ },
  (answering, started) => Effect.raceFirst(answering, watchUntilEnded(started)),
  Effect.interruptible,
)
```

- `[N:ai] Assumed:` where the stream is folded: in `ChatAssistant.reply` by `streamText`, or in our
  client's `createMessage`. Pick: the client. The reply, the summary and the title all stream and are
  recorded when ended early, with the assistant unchanged; by `streamText` the summary would stay
  whole, and two recorders and two forms of a fake's answer would stand.
- `[N:ai] Assumed:` how an answer ended early is said: a third variant, or `Unanswered` widened. Pick:
  the variant, as its input is known. Its row: `timeout`, `costEstimated: true`, real input and cache
  tokens, estimated output. A Cancel before `message_start` stays `Unanswered`.
- `[N:ai] Assumed:` bytes a token of output: 3 or 4. Pick: 3, which books more.
- `[N:ai] Assumed:` what ends the watch: `cancelled` alone, or any Run no longer `started`. Pick: any,
  as `completeRun` already refuses each, and one alone takes more code.
- `[N:ai] Assumed:` a read that dies: ends the answer, or is logged and read again. Pick: logged
  (`Decisions:` 4).
- `[N:ai] Assumed:` an answer that broke midway, sent again. Pick: never, by the client's error, with
  `LlmCall` unchanged. Without it a body broken mid-read is sent and billed three times, as today.
- `[N:ai] Assumed:` the summary. Pick: watched, the race being around the whole of `answer`.

`[Q:ai]` 1. Do we count the hidden thinking of a cancelled answer? The model thinks before it writes,
billed as output, and sends no text of it. No (recommended): a Cancel while it thinks books the input
alone, so about $0.05 for 5,000 tokens stays unrecorded. Yes: the beta header
`thinking-token-count-2026-05-13` and a sum, about 15 lines more; should Anthropic refuse the header,
every request fails `400`.

`[N:ai]` The probes drove an earlier draft, its thinking counted, through the real
`AnthropicLanguageModel` over a local SSE server: a whole answer came as today; an `error` event, a
broken body and an early end each made one request, one `LlmError`, one partly answered usage; an
interrupt mid-stream made one partly answered usage, before the headers one `Unanswered`; on the test
clock a Cancel ended the call at 2 s. Of the unit suite one case failed, on 14 bytes more in the body.
The revision after the review was not run.

Owned by the thread of PR 267: `withRun`, `failRun`, `completeRun`, the Run's domain but
`ensureStarted`, the queues, the handlers, `runtime/`. It takes the age check out, with nothing in its
place, so a Cancel is the only way out of a Run no worker ends.

## Options

**Minimal: the watch alone**, the request unstreamed; one step.

- Gains: the worker is free 2 s after a Cancel; about 25 lines.
- Costs: each cancelled reply is booked at $0.16 or more, all of its 16,000 output tokens; by
  OpenRouter's docs such a request is still generated and billed whole, so it may save nothing. The
  stream and the real usage, most of what the owner asked, go to `Later`.

**Medium (recommended): the stream, then the watch.**

| Step | Goal, and how to see it | Pass | Kind |
|---|---|---|---|
| L1 | Every request is streamed, and one ended early is booked by what came (`kernel/llm` with `usage`, which do not compile apart) · visible: `bun --bun vitest run --project unit kernel/llm application/supporting/usage` | minimal | build |
| L2 | A Cancel ends the request in about 2 s · visible: F10 of `regression.md` with a long story, cancelled midway: `reply skipped` about 2 s later, one more call in `GET /usage` at far less than $0.16 | minimal | build |
| L3 | Later: the items the owner picks | hard | build |

- Gains: all the owner asked, the summary too; an answer broken midway is no longer sent three times
  and leaves a row; one workaround goes. About 150 lines without tests, by the draft.
- Costs: every request changes its form at once, the title's included; hidden thinking is not recorded.
- Risks: that Anthropic stops at a closed connection, and that a streamed request answers as today's,
  are seen only live: a reply, a title, a summary and a Cancel on the owner's key, on their word,
  before the close. A silence of 300 s ends an answer, where today 10 minutes do under Bun.
- In this order, as the watch without L1 would book $0.16 a Cancel.

**Full: medium, plus the thinking.** The same Map; L1 also sends the beta header and sums its estimate:
a Cancel while the model thinks is booked nearer its cost, for about 15 lines and a beta on every
request, the title's too.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | Every request is streamed, and one ended early is booked by what came (`kernel/llm` with `usage`) · visible: `bun --bun vitest run --project unit kernel/llm application/supporting/usage` | minimal | build | done |
| L2 | A Cancel ends the request in about 2 s · visible: F10 of `regression.md` with a long story, cancelled midway: `reply skipped` about 2 s later, one more call in `GET /usage` at far less than $0.16 | minimal | build | done |

Resume: PR 267's merge, on the owner's word; reread `SKILL.md`, `step.md`, `review.md`, `branches.md`.

## L1 — Every request is streamed, and one ended early is booked by what came

### Shape

`Examples:`

| Rule | Given | When | Then | Seam |
|---|---|---|---|---|
| A streamed answer arrives whole | its text in three chunks, and a thinking block | the client is asked | one message: its text alone, the stop reason and the output of its end; the same where the connection breaks after that end | `createMessage` of `LlmClient.layerClientFromKey` over a stub `HttpClient` |
| An answer that began and never ended is booked by what came | 11 bytes of text came | the call is interrupted, the connection breaks, the stream ends, or an `error` event comes | one `PartlyAnswered`: 10 input, 100 cache-read and 20 cache-write tokens, 11 bytes | the same |
| Before the answer began it is booked as today | no response, or a stream open with no event | a timeout or an interrupt | one `Unanswered` | the same |
| Only an answer that never began is asked again | an overload as the first event, with or without `request_id`; an overload or an end midway | the client is asked | the first fails retryable, the second not | the same |
| The output is estimated | 0, 3 and 4 bytes | the estimate is built | 0, 1 and 2 tokens | `LlmUsageCost.buildEstimatedOutputTokens` |
| Its usage is an estimated `timeout` of its real prompt | 10, 100 and 20 prompt tokens, 15 bytes | the usage is built | `timeout`, `costEstimated`, 5 output tokens, priced as an answer of those tokens | `LlmUsageFactory.buildLlmUsage`, `UserLlmUsageMeter.billTo` |

`Already there:` one record a request in the caller's fiber (`llm.client.ts:47`); `isUnanswered`
(`:33`), kept; `LlmCall.retry`, unchanged; a table that takes a `timeout` row with tokens. No fold of a
stream into a message, searched `accumulat|foldMessage|MessageAccum` in `@effect/ai-anthropic`.

`Decisions:`

1. First of its kind: `buildMessage`, the fold of Anthropic's events into a message, in `llm.client.ts`.
2. The model: a third variant, `PartlyAnswered`, of `LlmRequestUsage` and `LlmBilledRequest`.
3. What fails a stream before `message_start` is asked again, twice, whatever it was, so an overload
   the library cannot decode (it has no `request_id`) is too. The cost: a connection broken between the
   headers and `message_start` is sent three times and leaves no row, as a body cut mid-read is today.
4. What fails it after `message_start` is never asked again, and is booked by what came.
5. The 10-minute idle limit goes: about 300 s of silence now ends a request under Bun too.
6. One expected cost of an existing test changes, `240_276_000` to `240_318_000`: the body now holds
   `"stream":true`, 14 bytes.

| Unit | Change | Neighbour |
|---|---|---|
| `llm.client.ts`, `recordRequests.createMessage` | streams, folds each event as it comes, answers the whole message, records one usage as it ends | itself, `:47` |
| the same file, `buildMessage` | the message once `message_delta` came | first of its kind, searched as above |
| the same file, `StreamedAnswer`, `foldEvent`, `buildUsage`, `buildStreamError`, `measureBytes`, unexported | the answer so far and what each event does to it; the usage it tells; the error, by whether it began | `isUnanswered`, `:33` |
| `LlmRequestUsage.PartlyAnswered` | `{ model, usage: { inputTokens, cacheReadTokens, cacheWriteTokens }, textBytes }` | `Unanswered`, `llm-request-usage.ts:19` |
| `UserLlmUsageMeter`; `LlmBilledRequest.PartlyAnswered` and its arm | an arm each | `user-llm-usage-meter.ts:53`, `llm-usage-factory.ts:28`, `:72` |
| `LlmUsageCost.buildEstimatedOutputTokens` | 3 bytes a token, rounded up | `buildEstimated`, `llm-usage-cost.ts:24` |
| `anthropic.test-fake.ts`: `buildAnthropicEvent`, `buildAnthropicEvents`, `buildAnthropicStream` | an event, an answer's events, a response that sends each in a chunk of its own | `buildAnthropicAnswer`, `:8`, its signature kept |
| `ai.md`, `glossary.md`, `regression.md`, `roadmap.md`; the comments of `workers.layer.ts:30`, `llm-usage.table.ts`, `llm-usage.model.ts` | what the step makes false | — |

| The failure comes | Error | Asked again | Usage |
|---|---|---|---|
| status 429 or 529 | the library's | twice | none |
| before the response, a cut | the library's `NetworkError` | no | one `Unanswered` |
| before `message_start`, an interrupt | the interrupt | no | one `Unanswered` |
| before `message_start`, the stream fails, or its chunk does not decode | `InternalProviderError` | twice | none |
| after it, the stream fails or ends | `InvalidResponseError` | no | one `PartlyAnswered` |
| after it, an interrupt | the interrupt | no | one `PartlyAnswered` |
| after a `message_delta` with a stop reason, the stream fails or ends | none, a whole answer | no | one `Answered`, exact |
| after it, an interrupt | the interrupt | no | one `Answered`, exact |

- `[N:ai] Assumed:` how the overload is told: by the event's type, or by nothing of the answer having
  come. Pick: the second; by type, the form without `request_id` needs the library's schema replaced.
- `[N:ai] Assumed:` how what came is kept: the events in a `MutableList`, or the answer so far in a
  `Ref`. Pick: the `Ref`, redrawn by the review: each event is read once, and the exit handler reads
  it after an interrupt (16,000 deltas in 129 ms).
- `[N:ai] Assumed:` where the usage counts as whole: at `message_delta`, or at `message_stop`. Pick:
  `message_delta`, as it holds the exact output.
- `[N:ai] Assumed:` a block of no text: kept as it opened, or dropped. Pick: dropped, redrawn by the
  `review all`, as no caller of the app reads one; a tool's arguments still die, saying so.

Left to L2: `cancel-run.use-case.ts`, `database.md`, the glossary's Cancel, F5 and F10 of
`regression.md`, `ai.md` on a Cancel during the summary, the first `stuck-runs` line of the roadmap.

### Notes

- `[N:ai]` The `shaper`'s draft of this Shape held its whole code and tests, run, so the build takes
  it as it is, and the plan's review and the build's run together over both.
- `[N:ai]` The thread of PR 267 moves `LlmCall.retry` out of `LlmCall.ask` on the owner's yes; this
  step leaves `llm-call.ts` alone. The owner, 13:07: "you could apply everything to 267": this lab
  lands in `fix/stuck-runs`, with no PR of its own.
- `[N:ai]` Reviewed to L1.2 by Intent, Hunt, Rules and Design. Confirmed by a run and fixed in L1.3: a
  `message_delta` with no stop reason read as the end left a billed request with no row; a tool's
  arguments were lost in silence. The fold was redrawn as a running one. Not taken: what is in `Later`.

## L2 — A Cancel ends the request in about 2 s

### Shape

`Examples:`

| Rule | Given | When | Then | Seam |
|---|---|---|---|---|
| A Run that ends ends the call in flight | its user cancels it before the answer came, or before the summary came; or its chat is deleted | 2 s pass | the call ends, `RunFinishedError` (`RunNotFoundError` for the chat); no reply, no cut, no write of the Run | `ReplyToMessageUseCase.reply`, unit |
| A read that dies ends no answer | the read at 2 s dies, the answer comes at 5 s | 5 s pass | the reply is stored, the Run `completed`, one Warning | the same |
| What came is billed | the answer began, its user cancels and asks again | 2 s pass | the next ask is in; one usage, `timeout`, 10 input, 100 cache-read and 20 cache-write tokens; no reply stored | `CancelRunUseCase.cancel` over Postgres |
| Only a started Run is still answered | a Run of each status | it is checked | `started` passes, the other four fail `RunFinishedError` | `RunPolicy.ensureStarted` |

`Already there:` `answer`, already `Effect.interruptible`; `readRun`; `failRun`, which writes nothing
for a Run ended or gone; the handler's quiet end, `reply skipped`; the usage of an answer ended early
(L1); in the tests `readInTurn`, `recordChatAssistant`, `recordLogs`, `buildAnthropicStream`.

`Decisions:`

1. The race sits inside `answer`, under its `Effect.interruptible`: outside it a shutdown could no
   longer reach the call. The body of `answer` is only indented (`git show -w`).
2. A read of the Run that dies is logged and made again (Fit, 4).
3. `RunCompletion.completeRun` stays: it needs the narrowed `StartedRun`, which an `ensure…` does not
   hand back.
4. The integration case "the late reply is not stored" holds a stream open in place of a whole answer,
   so only the Cancel ends it; a late answer dropped stays covered by the unit cases.

| Unit | Change | Neighbour |
|---|---|---|
| `RunPolicy.ensureStarted` | refuses a Run no longer `started` | `ChatPolicy.ensureNoActiveRun`, `chat-policy.ts:13` |
| `ReplyToMessageUseCase`, `watchUntilEnded` | reads the Run every 2 s, fails once it has ended or is gone | `keepHidden`, `packages/aws/queue/queue-poll.ts:138` |
| the same, `answer` | raced with it | `queue-poll.ts:144` |
| the docs of `reply`, `answer` and `CancelRunUseCase.cancel` | a Run may be found ended while the model answers too | — |
| `run-policy.test.ts`, `reply-to-message.use-case.test.ts`, `cancel-run.use-case.e2e.ts` | the rows of `Examples:` | each file's own tables |
| `database.md`, `ai.md`, `glossary.md`, `regression.md` (F5, F10), `roadmap.md` | what the step makes false | — |

- `[N:ai] Assumed:` how the tests show the 2 s: by the `TestClock`, or live over Postgres. Pick: the
  `TestClock`, in the integration case too.

### Notes

- `[N:ai]` Built as L1, from the `shaper`'s draft. Its integration cases ran over a private Postgres 16
  with a stand-in for `uuidv7()`: 83 passed; without the race the Cancel's case fails.
- `[N:ai]` Its review is the lab's `review all`, over both steps at once: Intent, Hunt, Rules, Design
  and Outside, to L2.2. Confirmed by a run and fixed in L2.3: a usage whose write died as a Cancel
  ended the call was lost with no line in the log, as the race drops the loser's exit; a whole answer,
  paid for, failed its Run where the connection broke after its end. Redrawn: `StreamedAnswer` holds
  the text alone. Not taken: what is in `Later`.
- `[N:ai]` L2.2's integration case "ends the answer, billed by what came" replaced "the late reply is
  not stored"; that claim stays in the unit cases "of a Run … while the assistant answered".
- `[N:ai]` Seen live once at `bd7ceafa` on the owner's Mac and key, on their yes to $0.20; $0.012 spent
  by the app's count. A reply, a title and a summary (the context's limit at 100 for one ask) came
  whole. F10, the Cancel 15 s into a story of 3,000 words: `reply skipped` 0.88 s later, the next ask
  answered, no reply stored; one usage, `timeout`, estimated, 405 tokens in and 536 out, $0.00617. Not
  shown: what Anthropic bills for the cut request.

## Knowledge

- `[D]` 2026-12-29, the owner: "ok, lets A." of the card's three sizes: medium, the stream and then the
  watch, the hidden thinking not counted (`[Q:ai]` 1: no).
- `[D]` 2026-12-29, the owner asked "do we need update messages/message-context logic to omit cancelled
  or something like that?" and was told no: a cancelled question stays in the context of the next one,
  as a failed one does, since what follows a Cancel is mostly said about it.
- `[D]` 2026-12-29, the owner, in the thread of PR 267: "Ошибка Anthropic: перегрузка, лимит, отказ -
  retry, but no by sqs retry, but retry by effect primitives". `LlmCall.retry` stays, and streaming
  must not lose it: an overload that comes as the stream's first event, before any of the answer, fails
  with a retryable error. An answer that broke midway is still never sent again.

## Later

- A connection that breaks after the headers and before `message_start` is asked again, up to three times, and leaves no usage row; a Cancel there does leave one — `llm.client.ts` — open
- Any event the library cannot decode, in one network chunk with `message_start`, itself included, is
  sent three times and leaves no usage row; in a later chunk it is booked as partly answered —
  `roadmap.md`, `spend-limits` — open
- The watch's read of the Run has no time limit: one the database never answers hides the Cancel until
  it does, and holds a finished answer 5 s more — `reply-to-message.use-case.ts` — open
- The counts of the prompt that a `message_delta` may carry are not read; Anthropic changes them for
  its server tools, which the app does not use — `llm.client.ts` — open
- A `retry:` line in the stream is a defect of the library's, before the answer began with no usage
  row — `AnthropicClient.ts`, `buildMessageStream` — open
- Silence after the headers is cut at 300 s and asked again, so three of them outlast a reply's 14
  minutes — `llm.client.ts` — open
- The hidden thinking of a cancelled answer is not recorded, unless the owner picks full —
  `llm.client.ts` — open
- Node's 300 s limit, a `WORKAROUND`, cuts silence alone and may go — `apps/workers/workers.layer.ts:30` — open
