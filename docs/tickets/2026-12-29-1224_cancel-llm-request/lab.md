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

### Output

- Every request to the model is streamed inside `kernel/llm/llm.client.ts` and still answered whole;
  its callers are unchanged. One that ends after the answer began is booked by what came: the
  prompt's tokens exactly, the output estimated at 3 bytes a token (`PartlyAnswered`, a `timeout`
  row with `costEstimated`).
- An answer that began is never asked again. Before that, a limit, an overload or a stream that fails
  before `message_start` is sent up to three times and leaves no usage row; an interrupt, or a cut
  before the response, is not, and is booked as `Unanswered`.
- To see it: `bun --bun vitest run --project unit kernel/llm application/supporting/usage`.
- Reviewed by Intent, Hunt, Rules and Design; the Shape stands in this file at `0c861abe71`.

## L2 — A Cancel ends the request in about 2 s

### Output

- While the model answers, for the summary too, the reply reads its Run every 2 s and ends the call
  once the Run has ended or is gone: one `reply skipped`, no reply stored, what came billed (L1). A
  read that dies is logged and made again, and ends no answer.
- To see it: F10 of `docs/knowledge/regression.md`. Seen live once, at `bd7ceafa`, on 2026-12-29:
  `reply skipped` 0.88 s after a Cancel 15 s into a long story, the next ask answered; one usage,
  `timeout`, estimated, 405 tokens in and 536 out, $0.00617. Not shown: what Anthropic bills for the
  cut request.
- The lab's `review all`, over both steps, found and L2.3 fixed: a usage lost with no log line where
  its write died as a Cancel ended the call, and a paid answer that failed its Run where the
  connection broke after its end.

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

Moved to [roadmap.md › From `cancel-llm-request`](../../knowledge/roadmap.md#from-cancel-llm-request).
