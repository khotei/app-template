import { Schema } from 'effect'
import { Html } from 'effect/ui/html'

/*
 * A slice of your own: can you write one without a guide?
 *
 * `ChatDesk` lists the chats, opens the one you pick and asks in it. You write all of it, over the
 * api of the earlier lessons:
 *
 *   ChatDesk ─── reads ───▶ search ─┐
 *            ─── polls ───▶ get    ─┼─▶ ApiClient ─▶ HttpClient, given from outside
 *            ─── asks ────▶ ask    ─┘                 `/l20-slice`  the page's own api
 *                                                     a test        the same, or one that fails
 *
 * Yours: `ChatDesk`, under STEP 6, the imports, `chat-desk.css`, and any file you split off.
 * Given: `__tests__/`. The tests know the page and one name, `ChatDesk`. The Model, the queries,
 * the `effect/ui` messages and the number of components are yours to choose.
 *
 * How to work, a test at a time, from the first to the last. They stand in the groups `// STEP 1`
 * to `// STEP 6`, and each step below is about its group:
 *   1. In `__tests__/chat-desk.test.ts` each test is `it.effect.fails(…)`, green for as long as it
 *      fails. Delete one `.fails`, and that test is red.
 *   2. Write the least that turns it green. If another test then says "Expect test to fail", it
 *      passes too: delete its `.fails`. It may pass only because the page does not show yet what
 *      it guards against, and then a later step can turn it red again.
 *   3. Look at the page. A save reloads it once your desk has a query. Your Model comes back, but
 *      after a save that added a field to the Model it starts from `init`, as the console says.
 *      The api starts over, so the asks you sent are gone.
 * Close the earlier lessons first. Each step names the folder that shows its part, for when you
 * have been stuck for a while.
 *
 *   bun --bun vitest run --project unit apps/ui-learning/l20-slice
 *   make typecheck
 *   make ui-learning-dev, then open `/l20-slice` at the URL it prints
 *
 * The page's api loses no call. To see a failure on the page, open
 * `/__workbench/ChatDesk/listLost`, `chatLost` or `askLost`: each loses the first call of its kind.
 *
 * What the tests look for. Those of STEP 6 also look for what that step asks you:
 *
 *   the chats           a list with the accessible name "Chats", in it a button a chat, its title,
 *                       and no other text
 *   the open chat       `aria-current="true"` on its button and on nothing else; an `article`, once
 *                       the chat is read, with the title in its one heading. It goes as soon as
 *                       another chat is picked
 *   an ask, a reply     each is the whole text of an element in the article; an ask is sent without
 *                       the spaces around it
 *   a reply to come     "The assistant is replying…" in the article, where the reply will be, from
 *                       the click on "Ask". Once the reply is there, the api is asked no more
 *   the first load      "Loading the chats…"
 *   the box             labelled "Message", empty once its text is asked, with a button "Ask".
 *                       The button is never disabled: a click on it with a blank text sends
 *                       nothing, and is no failure
 *   a failure           `role="alert"`, on the page only while something has failed. A failed read
 *                       has a button "Try again". An ask not taken is quoted as "…" until the next
 *                       ask, and "still answering" stands before the quote only when the api
 *                       refused it
 */

/*
 * STEP 1. The chats. Shown in `../l12-query`; `search` with an empty title finds every chat. There
 * only a chat had a "Try again", and here the list has one too.
 *
 * ⚛️ Without a guide you would reach for `useQuery` in the body and `refetch` in the handler. What
 *    a component reads, and what `update` asks for, stand in two other places here.
 * ⚠️ Leave `HttpClient` open: `main.ts` and each case give it. If your Layer closes it with
 *    `PageHttpClientLayer`, as the twelfth lesson's does, everything compiles, no call is ever
 *    lost, and the tests of a lost call stay red.
 */

/*
 * STEP 2. The open chat. Shown in `../l12-query`.
 */

/*
 * STEP 3. The reply. Ask once a second, as `../l12-query` shows it.
 */

/*
 * STEP 4. The ask. Shown in `../l13-write`.
 *
 * ⚛️ `useMutation`, with the key of the open chat captured by its callbacks.
 * ⚠️ That lesson had one chat, a constant. Here the patch has to find the chat the ask went to.
 */

/*
 * STEP 5. The ask that failed. Shown in `../l13-write`. To be refused on the page, ask in "Layers"
 * within 20 seconds of the load.
 */

/*
 * STEP 6. Two chats at once. No lesson shows this whole: `../l03-children` has the key, and
 * `../l10-big-component` what outlives it.
 *
 * Before you write, answer for each value: the text in the box, the ask on its way, the refusal.
 * Whose is it, and how long does it live?
 *
 * ⚡ Where the text lives also decides what each keystroke draws again: `../l10-big-component`, its
 *    STEP 1.
 */

// Nothing is sent yet: `Schema.Never` is a type with no value, so no `effect/ui` message exists.
export const ChatDesk = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'ChatDesk',
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.section
      .class('chat-desk')
      .children(h.p.children('Nothing here yet. Open l20-slice/chat-desk.ts.')),
})

/*
 * THEN BREAK IT. Read on once every test is green: this gives STEP 6 away.
 *
 * ⚛️ The habit is `key={chatId}` on a component that holds the open chat, its text and its asks. A
 *    desk built so passes "starts another chat with an empty box" and "shows no refusal in another
 *    chat". It fails "keeps a refusal for when the user comes back to its chat" and "keeps an ask
 *    while the user asks in another chat".
 * 🔬 `ui/internal/commandRun.ts › Runs`, its `close`: a component that leaves the page stops the
 *    Commands it started. The api here takes a call 400 ms after it was sent, so an ask stopped
 *    before that never reached it. The page and the console say nothing; the devtools' *Everything*
 *    has a row that ends in `SendAsk interrupted (unmount)`, or whatever name you gave it.
 *
 * Now make each change, see the tests it names fail, and undo it. If another set fails, find out
 * why: the difference is something you know and the lesson does not.
 *
 * 🧪 Let the chat poll no more: "shows the reply once it comes, and then stops asking", "shows the
 *    reply to an ask" and "keeps an ask while the user asks in another chat" fail. On the page "The
 *    assistant is replying…" stays.
 * 🧪 Send the ask with no patch, only `invalidates`: "shows the ask at once, in the open chat",
 *    "takes back the ask the api refuses, and says which" and "shows no refusal in another chat"
 *    fail. On the page an ask shows almost a second late, and a chat picked right after it takes as
 *    long, twice its usual time.
 * 🧪 Show a failed ask whatever chat is open: "shows no refusal in another chat" fails. On the page
 *    ask in "Layers" within 20 seconds of the load and pick "Models" at once: the refusal stands
 *    under "Models".
 *
 * ⚠️ Then use it as someone in a hurry would. No test here looks at any of this:
 *    - Double-click "Ask": is one ask sent?
 *    - Type a text and pick the open chat again: is the text still there? And after a visit to
 *      another chat?
 *    - Let an ask fail in one chat, ask in another and come back: does the first still say so?
 *    - Ask 300 letters with no space: do they stay inside the chat?
 *    - Use Tab and Enter alone: where is the focus after "Ask", and after "Try again"?
 *    - Make the window 390 px wide: does anything stick out of it?
 *
 * YOUR CHANGE. The one of `../l13-write`, now with more than one chat: an ask that failed, refused
 * or lost, gives its text back to the box of its own chat, even if the user has left that chat, and
 * never over a text typed there meanwhile. This time the tests are yours too: write them first, in
 * `describe`, and see them fail.
 */
