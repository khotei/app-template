import { Array as Arr, Effect, Layer, Option, Schema, String as Str } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Command, Component, UiHttpApi, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { ApiClient } from '#ui-learning/api/api.client'
import { PageHttpClientLayer } from '#ui-learning/api/api.layer'
import { Api } from '#ui-learning/api/chat.http'

/*
 * A write: how does the list learn of an ask?
 *
 *   submit ─▶ update ─SendAsk─┬─ a patch over GetChat's answer ─▶ the list shows the ask, at once
 *                             └─▶ api ─┬─ taken ─▶ GetChat is read again, then the patch goes
 *                                      └─ 409 ───▶ the patch goes, and GetChat is read again
 *                                                  └─ FailedSendAsk ─▶ update ─▶ "… did not take"
 *
 * Read from STEP 1 to STEP 6, then make the change at the end. The markers and `ui/` are explained
 * at the top of the first two lessons, the query and the api's files in the twelfth.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l13-write
 *   make ui-learning-dev, then open `/l13-write` at the URL it prints; `/__workbench/` lists the
 *   cases
 *
 * The assistant takes 3 seconds over an ask, and the api refuses another meanwhile. So ask "Hi",
 * which stays, and "again" within those seconds: it comes and goes. The page lists the asks alone,
 * as the replies were the twelfth lesson's.
 */

/*
 * STEP 1. The list, as a query. It does not poll, and `staleTime: 'Infinity'` says that an answer
 * never grows old by itself, so here only a write can move it.
 */
export class GetChat extends UiHttpApi.QueryService<GetChat>()(
  '@app-template/apps/ui-learning/l13-write/GetChat',
  { api: Api, client: ApiClient, endpoint: 'get', group: 'chats', staleTime: 'Infinity' },
) {}

// The one chat of this page. The query, the patch and the write all take it from here.
const chatArgs = { params: { chatId: 'c1' } } as const

/*
 * STEP 2. The write: a Command made from the api's endpoint, which also says what it does to the
 * list. `update` runs it, and never hears of the list.
 *
 * The api's half is in `../api`. `chat-policy.ts` refuses an ask with a `RunActiveError`, which
 * `chat.model.ts` sends as a 409. `chat.http.ts` names it as the endpoint's `error`, so the client
 * makes it again from the 409, and STEP 4 has it with its type.
 *
 * ⚛️ `useMutation` with its `onMutate`, `onError` and `onSettled`: stop the reads, keep the old
 *    list, write a new one, put the old one back, invalidate. All five are the one `optimistic`.
 * 🔬 `ui/Query.ts › patchedViewOf`: the cache keeps the api's answer as it came, and lays the patch
 *    over it to show it. So there is no old list to put back, only a patch to take off. `› Patch`
 *    says when: at once after a refusal, and after a success once the new list has come, so the ask
 *    does not blink.
 * ⚠️ A patch also has its query read again, however the write ends. A write with no patch asks for
 *    that by `invalidates: () => [GetChat]`.
 * ⚠️ A patch names one answer, by the query and its args. With other args than the page's it
 *    compiles, and changes nothing you see.
 * 🧪 Write `{ params: { chatId: 'c3' } }` in place of `chatArgs` in the patch: "shows the ask at
 *    once", "shows both of two asks sent in a hurry", "keeps the ask the api takes" and "takes back
 *    the ask the api refuses, and says why" fail. On the page the box empties, and the ask the api
 *    took never shows.
 * 🧪 Write `invalidates: () => [GetChat]` in place of the whole `optimistic`: the same tests fail,
 *    but for "keeps the ask the api takes". On the page a taken ask shows 0.8 seconds late, with no
 *    "Sending…".
 * 🧪 Add `mode: 'switch'`, right for the second lesson's suggestions: "shows both of two asks sent
 *    in a hurry", "takes back the ask the api refuses, and says why" and "takes the refusal away
 *    once the user asks again" fail. On `/__workbench/ChatAsks/sending`, where no ask is ever
 *    answered, send two: the second takes the first off the list, as its request is cut.
 */
export class SendAsk extends UiHttpApi.CommandService<SendAsk>()(
  '@app-template/apps/ui-learning/l13-write/SendAsk',
  {
    api: Api,
    client: ApiClient,
    endpoint: 'ask',
    group: 'chats',
    optimistic: ({ payload }) => [
      GetChat.patch(chatArgs, (chat) => ({
        ...chat,
        // The whole value, as the api would give it: the assistant has not replied yet.
        runs: Arr.append(chat.runs, { ask: payload.text, reply: Option.none() }),
      })),
    ],
  },
) {}

/*
 * Why an ask failed, in the page's own words: the api refused it, or gave no clear answer, as when
 * the call is lost or the server breaks. An unclear one may have been taken: the list, read again,
 * tells. `Schema.Literals` is the type `'Refused' | 'Unclear'` as a value, so a Model can hold it.
 */
const FailedReason = Schema.Literals(['Refused', 'Unclear'])

const failedTexts = {
  Refused: 'The assistant is still answering, and did not take',
  Unclear: 'Something went wrong while sending',
} as const satisfies Record<typeof FailedReason.Type, string>

// The twelfth lesson's "Try again". A chat that could not be read takes the form off the page too,
// and with no poll nothing reads it again until the user comes back from another tab, or the
// network does.
const RetryChat = Command.make(
  '@app-template/apps/ui-learning/l13-write/RetryChat',
  { args: {} },
  () => Effect.as(GetChat.invalidate(), Component.noop),
)

/*
 * STEP 3. The Model: what the user types, and the ask that failed.
 *
 * ⚛️ `useOptimistic`, or a copy of the list in `useState`. No ask of the list is here, nor a flag
 *    that one is on its way: both are the query's, STEP 5.
 * ⚠️ `failed` holds one ask, and the next submit or failure takes its place. Send "a", "b" and "c"
 *    within 3 seconds: "b" and "c" both leave the list, and the page ends up naming "c" alone.
 */
export const ChatAsksModel = Schema.Struct({
  failed: Schema.Option(Schema.Struct({ ask: Schema.String, reason: FailedReason })),
  text: Schema.String,
})

export const ChatAsksMessage = UiSchema.TaggedEnum({
  ClickedRetry: {},
  FailedSendAsk: { ask: Schema.String, reason: FailedReason },
  SubmittedAsk: {},
  UpdatedText: { text: Schema.String },
})

const textId = 'chat-asks-text'

export const ChatAsksNoDeps = Html.component({
  message: ChatAsksMessage,
  model: ChatAsksModel,
  name: 'ChatAsks',
  queries: { chat: { args: () => chatArgs, query: GetChat } },
}).make({
  init: () => ({ failed: Option.none(), text: '' }),

  /*
   * STEP 4. `update` sends the ask, and hears only of a failure.
   *
   * ⚛️ `mutate(ask, { onError })`.
   * 🔬 `ui/Command.ts › match`: made from an endpoint, `SendAsk` ends in the endpoint's success, in
   *    its error, or in the `HttpApiClientError` that the client adds for a call that is lost or an
   *    answer the endpoint does not declare: `ui/UiHttpApi.ts › Error`. Here each becomes an
   *    `effect/ui` message. The second lesson's `SendAsk` ended in one already. Without `match`,
   *    `$.run` does not compile.
   * A taken ask has nothing to tell `update`, as the list hears of it by itself. So it ends in
   * `Component.noop`, which sends nothing.
   *
   * In the devtools, where the newest row is on top, a refused ask is seven rows. From the oldest:
   * `SubmittedAsk`, `QueryChanged chat` as the patch goes on, `SendAsk` started, `QueryChanged
   * chat` as the patch goes off, `FailedSendAsk`, `SendAsk` ended, `QueryChanged chat` for the list
   * read again. A taken ask is six, with no `FailedSendAsk`, and its patch goes off in the last.
   */
  update: {
    ClickedRetry: ($) => $.run(RetryChat.make()),
    FailedSendAsk: ($, { ask, reason }) => $.evolve({ failed: Option.some({ ask, reason }) }),
    SubmittedAsk: ($) => {
      const ask = Str.trim($.model.text)
      if (Str.isEmpty(ask)) return $.model
      const send = Command.match(SendAsk.make({ ...chatArgs, payload: { text: ask } }), {
        // An error added to the endpoint does not compile until it has its word here.
        onFailure: ({ _tag }) =>
          ChatAsksMessage.FailedSendAsk({
            ask,
            reason: ({ HttpApiClientError: 'Unclear', RunActiveError: 'Refused' } as const)[_tag],
          }),
        onSuccess: () => Component.noop,
      })
      /*
       * 🧪 Write `$.evolve({ text: '' })` in place of `$.set(…)`: "takes the refusal away once the
       *    user asks again" fails. On the page the red line stays while the next ask is on its way.
       */
      return $.set({ failed: Option.none(), text: '' }).run(send)
    },
    UpdatedText: ($, { text }) => $.evolve({ text }),
  },

  /*
   * STEP 5. The view: `h.queries.chat` is the list with the patches on it, and `h.patched.chat`
   * says whether any is.
   *
   * ⚛️ `isPending` of the mutation, passed to wherever the list is drawn.
   * 🔬 `ui/Component.ts › QueryHelpers`: `patched` belongs to the query's answer, not to the
   *    component that sent the ask.
   * ⚠️ It is one for the whole list, and does not say which ask is on its way.
   */
  view: (h, model) =>
    h.section.class('chat-asks').children(
      AsyncResult.match(h.queries.chat, {
        onFailure: () =>
          h.div
            .attr('role', 'alert')
            .children(
              h.p.children('The chat could not be loaded.'),
              h.button.on('click', ChatAsksMessage.ClickedRetry()).children('Try again'),
            ),
        onInitial: () => h.p.children('Loading the chat…'),
        /*
         * ⚠️ The form waits for the list. A patch over a query with no answer yet, or a failed one,
         *    is dropped, in silence: `ui/Query.ts › beginRun`.
         * 🧪 Move the form out, below this `match`: "offers the box once the chat is loaded" fails.
         *    On `/__workbench/ChatAsks/unloaded` ask "Hi": the box empties, and the ask is nowhere.
         * ⚠️ The new row moves the form down, so the second press of a double click on "Ask" lands
         *    off the button. One ask is sent, and the button loses the focus.
         */
        onSuccess: ({ value }) => [
          h.ol.children(Arr.map(value.runs, (run) => h.li.children(run.ask))),
          h.form.on('submit', ChatAsksMessage.SubmittedAsk()).children(
            h.label.attr('for', textId).children('Message'),
            h.input
              .attr('id', textId)
              .value(model.text)
              .on('input', ({ value }) => ChatAsksMessage.UpdatedText({ text: value })),
            h.button.children('Ask'),
          ),
        ],
      }),
      h.patched.chat ? h.p.attr('role', 'status').children('Sending…') : null,
      Option.match(model.failed, {
        onNone: () => null,
        onSome: ({ ask, reason }) =>
          h.p.attr('role', 'alert').children(`${failedTexts[reason]} "${ask}"`),
      }),
    ),
})

/*
 * STEP 6. Its Layer: the query and the write, over one client.
 *
 * ⚠️ A save of this file reloads the page. Your text and the refusal come back, and for a moment
 *    the old list does too. Then the chat is read again, and the api, which lives in the page here,
 *    has started over: your asks are gone. An ask still on its way is cut, and is in neither the
 *    list nor the box. The console says so: "interrupted in-flight Commands".
 */
export const ChatAsksLayer = Layer.mergeAll(GetChat.layer, SendAsk.layer).pipe(
  Layer.provide(ApiClient.layer),
  Layer.provide(PageHttpClientLayer),
)

export const ChatAsks = Component.provide(ChatAsksNoDeps, ChatAsksLayer)

/*
 * YOUR CHANGE. An ask that failed, whatever the reason, gives its text back to the box, unless the
 * box already holds something. It is one row of `update`. A field of `$.evolve` also takes a
 * function of its old value.
 *
 * Paste these tests at the end of `describe` in `__tests__/chat-asks.test.ts`, see the first two
 * fail, and make them pass with the third still green:
 *
 *   it.effect.each(['refused', 'unclear'] as const)('gives the text of the case %s back', (name) =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(ChatAsksCases[name])
 *
 *       yield* play.click(askButton)
 *
 *       yield* play.expect(box).toHaveValue('What is a Command?')
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 *   it.effect('keeps what the user typed meanwhile', () =>
 *     Effect.gen(function* () {
 *       const play = yield* opened
 *       yield* play.type(box, 'first')
 *       yield* play.click(askButton)
 *       yield* play.type(box, 'second')
 *       yield* play.click(askButton)
 *       yield* play.type(box, 'third')
 *
 *       yield* TestClock.adjust('400 millis')
 *
 *       yield* play.expect(alert).toHaveText(/did not take "second"$/)
 *       yield* play.expect(box).toHaveValue('third')
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 */
