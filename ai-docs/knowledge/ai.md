# AI

The assistant asks Anthropic's language models for three things: the reply to a question, a title
for a new chat, and a summary when a chat grows too long to send whole. This page says what each
request holds, what happens when one fails, and how the app knows what it costs. Only the workers
call the model; the api never does.

```text
 stored messages ──▶ ChatPromptBuilder ──prompt──▶ ChatAssistant ──▶ LlmCall ──▶ LlmClient
 (ChatContextReader)  (domain/core/chat)           (one method per   (retries,    (Anthropic,
                                                    answer)           errors)      streamed)
                                                                                      │
                          llm_usages ◀──one priced row── UserLlmUsageMeter ◀──tokens──┘
```

## What is sent, and when

A user asks in a chat, and a worker picks the question up ([aws.md › Queues](aws.md#queues)).
`ReplyRunFlow` moves the Run, the record of the work of answering this question, and
`ReplyToMessageUseCase` does that work, in this order:

1. The flow marks the Run as `started` and hands it to the use case.
2. The use case reads the chat's stored messages and builds the prompt: fixed instructions first,
   then every message in order. The model keeps nothing between requests, so each one carries the
   conversation.
3. It asks for the reply and waits for the whole answer. Meanwhile the flow checks the Run every
   two seconds, and closes the request if the user has cancelled.
4. It makes the chat's compaction if that has grown too long, as the next section tells, and returns
   both.
5. In one short transaction the flow stores the reply and the compaction, and marks the Run
   `completed`. An error marks it `failed`.

A question that never got a reply stays in the conversation, followed by a short label such as
`[The user stopped this request before it was answered]`. Without it the model would see two
questions in a row and not know why.

The title is a separate request on a cheaper model, with the first 2,000 characters of the opening
message. If the user names the chat meanwhile, the user's title stays.

The prompts are in [`chat-llm/`](../../domain/core/chat/chat-llm/), each request's settings in
[`ChatAssistant`](../../application/core/modules/core/chat/infra/adapters/chat-assistant.llm.ts),
the models' names in [`workers.layer.ts`](../../apps/workers/workers.layer.ts).

## The context and its compaction

The context is what a reply sends: all messages at first, later a summary of the old ones and the
recent ones as they are. The full history always stays in the database.

![A short chat is sent whole: instructions, each question and reply, the new question. Past 80% of
the limit, a summary written by the model stands in place of the older messages](../images/context.png)

After each reply the app adds up the tokens the provider counted for the prompt and the answer. Past
80% of the limit of 1,000,000 tokens it compacts. It keeps the newest messages, about 30% of the
limit, and asks the reply's model to summarise the older ones, an earlier summary included. The chat
stores the summary and the id of the first message kept, and the next reply starts from those.

A compaction is large so that it is rare, as each one empties the [cache](#prompt-caching) once. It
runs before the reply is stored, so a completed Run never leaves a chat too long for its next
question. The price: a failed summary fails the reply too, although the answer was paid for.

The summary's prompt holds the conversation as one text in `<conversation>` tags. As ordinary turns,
the request to summarise would read as the user's own words.

## Failures and retries

[`LlmCall`](../../application/core/kernel/llm/llm-call.ts) decides which failure is worth a retry:

| Failure | Asked again |
|---|---|
| the provider is overloaded or fails (5xx, 529) | twice, after 1 s and 2 s |
| a rate limit | twice, if it asks for a wait of at most 30 s |
| a title that is not the JSON asked for | twice, each one billed |
| the stream breaks before the answer began | twice |
| the connection is cut before any response | no: it may be billed already |
| the stream breaks after the answer began | no: what came is billed |
| a wrong key, a bad request, no credit | no |
| a reply that is refused, blank or cut at its length limit | no: it would likely recur |

A failed reply marks the Run `failed` with the error's full text, for operators; the user learns
only that it failed, and no partial answer is kept. The queue does not repeat it: the user retries,
which starts a new Run. A failed title is logged and the chat stays untitled. No request has a time
limit of its own, but on a Lambda the whole reply must fit 14 minutes.

## Each request's usage

Each request the provider may bill becomes one row of `llm_usages`: the user, what it was for, the
tokens and the price. The use case names the user and the purpose by piping `billTo` onto its call.
A call without `billTo` is not recorded, so a new call needs one.

A whole answer has its exact cost. An answer that was cut off has the prompt's exact tokens and an
estimate of the text that came. A request that may have arrived but brought no answer is priced from
its size and its longest possible answer. The estimates are high on purpose, to protect the budget.
Two requests leave no row: one whose stream failed before its answer began, and one whose worker was
killed outright, as the row is written when the request ends.

`make llm-prices` fills the table of prices, `llm_prices`, from Anthropic's pricing page. Until then
the prices in the code are used, and each request logs the warning `usage priced by defaults`.

Three limits can refuse a question or a retry with a 429: a user's spend in 24 hours, a user's Runs
in progress, and all users' spend in a UTC day. Each is off until you set it in `.env`. Questions
asked at the same moment can go a little over, as no lock holds the sum.

## Prompt caching

Anthropic can keep the start of a request and charge less when the next one begins with the same
text. That suits a chat, where each reply sends the last one's text and a little more. Only replies
use this cache, which lasts five minutes. On Sonnet 5.5 reading it costs 5% of the normal input
price, and writing to it 125%.

The cache works only while the start stays the same to the byte. So the instructions hold no date
and no user data, and a label goes after a question and never into it. A change of the model, the
instructions or the effort makes every chat pay for its cache once more. A request shorter than 512
tokens is not cached, and nothing says so: zeros in the first replies of a chat are normal.

## Common changes

To change the reply's or the title's model:

1. Add it to `llmModels` and its price to `llmPriceDefaults`, both in `domain/supporting/usage/`.
2. Name it in `workers.layer.ts`. The title's model must accept disabled thinking: Sonnet 5.5 does
   not, and would fail every title with a 400.
3. If the reply's model has a smaller window, lower `maxContextTokens` in `domain/core/chat/`.
4. Run `make llm-prices`.

To change what the assistant is told, edit `ChatSystemPrompt` and try it in the running app, as no
test asks a real model.
