# AI

How the assistant asks a language model for a reply or a title, which parts of `effect/ai` and
`@effect/ai-anthropic` it uses, and what to know before changing its prompt or the title's schema.
The code: the chat module's one assistant in its `infra/adapters/`, `ChatAssistant`, with a
method per answer asked of the language model, `generateMessageReply` and `generateChatSummary` on
the reply's language model and `generateChatTitle` (with the title's schema) on the title's, both
named by the argument of `ChatAssistant.layer` (in `apps/workers/workers.layer.ts`), each an
`AnthropicLanguageModel` with its settings; what each is sent, a whole `Prompt` of `effect/ai`,
built in the chat's domain by `ChatPromptBuilder` (`buildReplyPrompt`, `buildSummaryPrompt`,
`buildTitlePrompt`) over the instructions of `ChatSystemPrompt`; in
`@app-template/kernel/llm` the call policy, `LlmCall`: `retry`, which each method that asks
again names, and `ask`, which every method pipes after it, the composition of `failAsLlmError`
and `ensureFinished`; and `LlmClient`, Anthropic's client: `layerClientFromKey` (the key given)
and `layerClientFromConfig` (the same on `ANTHROPIC_API_KEY`, which `WorkersApp.layer` builds
its assistant on, in the process and the Lambda alike), each metered: each request's usage
(`LlmRequestUsage`) handed to the record its caller gives
`LlmUsageMeter.withRequestUsageRecorder` around its calls, read in the request's fiber; in
`@app-template/kernel/llm/model` its one error, `LlmError`.
The assistant's suite runs over a fake `HttpClient` that returns canned Anthropic bodies, so no
test needs a key or the network.

Every module named here is unstable at the pinned version: check an API against the vendored
sources (`repos/effect/packages/effect/src/ai/`, `repos/effect/packages/ai/anthropic/src/`)
before using it, and read this page again after an upgrade.

## The request

```mermaid
graph LR
  M["ChatAssistant.generateMessageReply<br/>generateText"] --> R["LlmCall.retry, then LlmCall.ask<br/>failAsLlmError · ensureFinished"]
  S["ChatAssistant.generateChatSummary<br/>generateText"] --> R
  T["ChatAssistant.generateChatTitle<br/>generateObject"] --> R
  R --> A["AnthropicLanguageModel<br/>model, settings"]
  A --> K["LlmClient.layerClientFromKey<br/>AnthropicClient, metered · HttpClient"]
```

1. Each method takes its prompt whole and adds nothing to it: a system message first, the fixed
   instructions, which `@effect/ai-anthropic` sends as the request's `system`, then the messages.
   The instructions say, for a reply, the assistant's role and how it answers; for a summary, what
   to keep of the conversation and under which headings ([below](#the-context-and-its-compaction));
   for a title, its length and language. Ones that ask the language model to show its reasoning
   invite a refusal. Another assembly of a prompt changes the builder alone, never the assistant.
2. `ChatAssistant.generateMessageReply` calls `generateText` on the reply's language model with the
   chat's context ([below](#the-context-and-its-compaction)): each message, the user's and the
   assistant's, as its text. A failed or a cancelled Run leaves no reply, so its question is
   followed by a label of how it ended, a user message too, and then by the next question:
   `@effect/ai-anthropic` folds them into one turn, a text block each, and the Messages API takes
   either shape. The adapter decodes the text and the usage by a schema of its own, which drops
   U+0000 (a text column refuses it), then fails a blank reply by the message's own check, and
   answers them as the domain's message text and Run usage.
   The client streams the answer and hands it on whole, once it ended.
3. `ChatAssistant.generateChatTitle` calls `generateObject` on the title's language model with the
   opening message's first 2 000 characters and `TitleObject`, which the package sends as
   `output_config.format` (Anthropic's native structured output). The schema's checks are not
   sent: the instruction states the language and the 120-character bound; the decode of the JSON
   answer trims the title and enforces the bound.

## The context and its compaction

A chat's context is what its reply sends the language model, read once per reply by
`ChatContextReader.read`: the chat, then its messages from the start the chat stores
(`messages.select` with `id: { from }`), opened by the latest summary of those before it, which
`ChatMessagePromptBuilder.buildPrompt` puts first as a user message. It also follows each question
left unanswered with a label, `[The user stopped this request before it was answered]` for a
cancelled Run, `[This request failed with an error and was not answered]` for a failed one: a fact,
no instruction. `ChatPromptBuilder.buildReplyPrompt` makes that list the reply's prompt, which the
assistant sends as it is. The history, every message of the chat, stays in the database and in the
chat's list. Inside each reply's Run, after the answer and before it is stored, the chat's replier
asks `ChatCompactionBuilder` for the compaction the answer's usage calls for, over the context the
reply read, not read again, the user's question last among them:

- while the prompt's tokens and the answer's fit 0.8 of `ChatContextTokensLimit` (a
  `Context.Reference`, 1 000 000 by default, which a test provides lower), or the context holds
  no message, there is no compaction: the context stays as it is, and the chat is not written;
- past that, the compaction takes the usage of the last message a completed Run wrote, the previous
  reply, as the context's size, and keeps the messages from the oldest whose tail holds at most
  0.3 of the limit, a user's or the assistant's, the tokens taken as spread over the messages
  like their characters; the rest, opened by the summary the context held, are what
  `ChatCompactor` asks the model to summarise, billed to the user, and the summary comes back with
  the first message kept, unwritten, for the reply to store on the chat (`chats.context`:
  `compacted`, `headMessageId`). A chat the user deletes, or a Run they cancel, while the
  assistant replies or summarises ends the call in flight ([database.md › Stuck
  Runs](database.md#stuck-runs)), and stores neither the compaction nor the reply.

A compaction is rare and large on purpose: the provider's cache matches a prefix, so each one
rewrites the cache once, and between two of them a chat's next request starts with its last one,
which a case of `ChatPromptBuilder`'s suite holds. When no tail fits 0.3 of the limit, the last
message alone is kept. A compacted context opens with its summary, a user message, so its first
stored message may be the assistant's.

A compaction keeps a summary of what it leaves out: `ChatAssistant.generateChatSummary` asks the
reply's language model, under a system prompt of its own, for a summary of the messages it leaves
out, the summary of an earlier compaction put first among them, and the compacted context opens with
it as a user message. Those messages go as one user message, a transcript in `<conversation>`, each
in a `<message author="…">`, with the request to summarise it after: sent as turns, with the request
one more user turn, `@effect/ai-anthropic` folded the request into a last user message, and the
model took it for the user's words. The summary loses its U+0000 as the reply does, since the
`jsonb` column of the chat's context refuses it.

Only then the answer is stored and the Run ends `completed`, so a Run is completed only with its chat's
context compacted; the chat stays busy meanwhile, so no message of the user arrives during the call.
The assistant's calls, the reply's and the summary's, run before any transaction opens; then one
short transaction writes the compaction and the reply, so they are written together or not at all.
The summary and the start are one write, so two replies of one chat that compact at once each store
a whole pair. A compacted context always holds a summary: one that fails fails the Run as a failed
answer does, no reply stored and the context left as it was.

No test asks a language model. The system tests' stand and the reply's integration tests run the
assistant itself over a scripted Anthropic API (`@app-template/kernel/llm/testing`,
[tooling.md › Tests](tooling.md#tests)); what each prompt holds, `ChatPromptBuilder`'s suite alone
shows, and how a request carries it, the assistant's.

## Request settings per purpose

| Purpose | Settings | Sent |
|---|---|---|
| reply | `replyModel`, `ChatContextTokensLimit` (read by the reply, which passes it to the compaction; never sent) | `max_tokens` 16 000, top-level `cache_control: { type: 'ephemeral' }`; effort and thinking left to the language model's default |
| summary | `replyModel` | `max_tokens` 8 000, the prompt asking for fixed headings (the user, standing instructions, facts and decisions, what is open, the assistant's voice, the course so far) in at most 600 words; no cache; effort and thinking left to the language model's default |
| title | `titleModel` | `max_tokens` 1 000, `output_config.effort: 'low'`, `thinking: { type: 'disabled' }`; no cache |

- **The title's language model must accept `thinking: { type: 'disabled' }`.** Sonnet 5.5 rejects
  it, so a title's language model set to Sonnet 5.5 fails every title request with a 400, which is
  not retried; `apps/workers/workers.layer.ts` names a language model that accepts it.
- No `temperature` is sent: the package sends none by default, and the Claude 5 models want it
  left out.
- Every request is streamed (`createMessage` of `LlmClient.layerClientFromKey`), so an interrupt
  closes it while the language model writes, and what came is known. The runtime's `fetch` cuts one
  that receives nothing for about 300 s, under Bun and on a Lambda's Node alike; each byte starts
  that time anew.

## Each request's usage

Every request of a metered call the provider may bill becomes a priced row of `llm_usages`, a
usage, keyed to the user it is billed to ([glossary.md › Usage](glossary.md#usage)), but one whose
stream failed before its answer began, which leaves none:

1. A chat service that meters a call pipes `UserLlmUsageMeter.billTo({ userId, purpose })` (the
   `usage` module's meter, which its entry exports, the kernel's `LlmUsageMeter` over a user's
   owner type) onto its one call to the assistant, its retries included, so each request is billed
   to the user it serves and named for what it asked; the assistant knows no user. A call with no
   `billTo` piped goes unmetered ([glossary.md › Recorder](glossary.md#usage)).
2. The client `LlmClient.layerClientFromKey` builds reads the record at the start of each
   `createMessage` and hands it the request's usage as it ends ([glossary.md › Request
   usage](glossary.md#usage): what is billed and what is not). A call of
   `createMessageStream` dies, as the client records none.
3. `UserLlmUsageMeter` is `LlmUsageMeter.make` of a record which reads the model's price, its one
   row of `llm_prices` (`LlmPriceRepository.getOne`), makes the request's usage priced at it,
   `LlmUsageFactory.buildLlmUsage` (an answer at its exact cost; one that began and did not end as a
   `timeout` of its prompt's exact tokens and an output estimated from the text that came, 3 bytes a
   token, any thinking uncounted; one that never began as a `timeout` priced from what it sent),
   and hands it whole to `LlmUsageRepository.insert`, which holds no rule
   ([business-rule-is-pure](../../.claude/rules/principles/business-rules.md#business-rule-is-pure)).
   A model with no row is priced at the code's `llmPriceDefaults`, with a warning `usage priced by
   defaults` that carries the model, so no request goes unbilled. A call nested inside, such as the
   summary inside a reply's flow, pipes its own `billTo`, and the nearest wins. An answer whose stop
   reason the row cannot hold dies naming its model, as a request billed with no row would
   undercount every limit.
4. A model's price is one row, changed in place; no history is kept, as each usage keeps its own
   cost. `make llm-prices` runs the prices' refresh on the tree's stage
   (`RefreshLlmPriceUseCase`): it reads Anthropic's pricing page as Markdown
   (`LlmPricePageClient`), the first table under `## Model pricing`, then the stored prices, which
   `LlmPriceChanges.diff` compares with it: the price of a model with none is added, one whose four
   token prices differ is changed, an equal one is left. An added price is created, a changed one
   updated. That read and both writes are one transaction, after which a request is billed at the
   new price. A cell or a model the page's parse cannot read ends the run with nothing written. Only
   the 5-minute cache write is stored, the one the app asks for; no tier is: a title reads its first
   message's opening 2 000 characters (`MessageText.buildOpening`), so its prompt stays far below
   the 100 000 tokens past which Haiku costs more.

## Failures and retries

Each method of the assistant pipes `LlmCall.retry` before `LlmCall.ask`; a call without that line
sends its request once. `LlmCall.retry` asks again in place only what the provider marks retryable
but a transport error, and `LlmCall.failAsLlmError` lets out of the assistant only a final failure,
as one `LlmError`; the chat's use cases turn it into a failed Run, which keeps the error's full
text, or an untitled chat. A queue message is never retried ([aws.md › Queues](aws.md#queues)).

| Failure | Asked again |
|---|---|
| an `AiError` whose `isRetryable` holds (5xx, 529, a rate limit, a title that fails its schema) and whose `retryAfter` is at most 30 s | twice, 1 s then 2 s apart, never before `retryAfter` |
| a transport error (a timeout, a connection cut or refused) | no: the request may have reached the provider, which bills it with no answer, so a resend may be billed twice |
| an answer's stream that fails before the answer began, an overload the provider sends in it | twice, as above |
| an answer's stream that fails or ends once the answer began | no: what came is billed, and a resend would be billed again |
| a rate limit asking a longer wait, such as a daily token limit | no |
| any other `AiError` (401/403, 400/404/422, an overlong prompt, no credit) | no |
| an answer that finished any other way than `stop` (`content-filter` for Anthropic's `refusal`, `length` at `max_tokens`, `unknown` for a stop reason the package does not map), or a blank reply | no: `LlmError`, its partial text dropped |

The final error's `cause` is the `AiError`'s message, the finish reason or a blank reply's decode
error, for operators: the worker's handlers log it, a failed Run keeps it as its
failure's `cause`, and the api's wire shapes omit it.

### The finish reason

`LlmCall.ensureFinished`, within `LlmCall.ask`, reads `finishReason` after the retries: a
`LlmCall.retry` piped after `LlmCall.ask` does not compile, its failure an `LlmError` by then. So an
answer that did not finish fails at once, even when its text reads whole. A title cut at
`max_tokens` inside its JSON, or refused as prose, fails `generateObject`'s decode first:
`StructuredOutputError` carries no finish reason, so it is asked again as a malformed answer and
ends as `LlmError`, a refusal too. The title's handler logs either and leaves the chat untitled.

## Prompt caching

- **What is cached.** The reply request's top-level `cache_control` puts the cache breakpoint on
  its last block, so it moves with the growing history: the next reply in the same chat, within
  the 5-minute lifetime, reads the whole earlier prefix (system prompt, then messages). On
  Sonnet 5.5 a read costs 5% of the input price and a write 125%. The title request is not
  cached.
- **The 512-token floor.** Anthropic caches no prefix shorter than 512 tokens on the 5.5 models
  (1 024 on Sonnet 5), and says nothing: the request runs uncached with no error. The system
  prompt alone is far below it, so two chats never share a cached prefix; a chat starts reading
  its cache once its history passes the floor. `usage.cache_creation_input_tokens` and
  `usage.cache_read_input_tokens` both 0 means nothing was cached.
- **What breaks it.** A cache belongs to one language model and one prefix. Changing the reply's
  language model, the system prompt, the thinking setting or the effort invalidates every chat's
  cached prefix once; the next reply of each chat writes it again at the write price.

## Modules left unused

Four Effect modules of `effect/ai` a reader would reach for are left alone on purpose: `Chat`, since
the history lives in the database and every request is rebuilt from it; `Model`, since each
assistant holds its one `LanguageModel` value; `ResponseIdTracker`, since Anthropic's Messages API
keeps no server-side history; and `AnthropicConfig`, since no request changes the
`HttpClient` it goes through. What every other Effect module of the
two vendored
folders is: its first comment.
