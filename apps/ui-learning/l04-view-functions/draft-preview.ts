import { pipe, Schema, String as Str } from 'effect'
import { UiSchema, type View } from 'effect/ui'
import { Html } from 'effect/ui/html'

/*
 * Pieces without state: when is a piece of markup not a component, and how is it styled?
 *
 *   piece      a call: no Model, runs no Command, its code cannot be split off and loaded later;
 *              runs with its caller's view, no row in the devtools
 *   component  an instance: can have all three; skipped when its props are equal, a row in the
 *              devtools
 *
 *   DraftPreview.view ─calls─▶ Card(h)                   ─▶ a builder, the caller chains on
 *                     ─calls─▶ Field(h, { children, … }) ─▶ the caller's children inside
 *                     ─calls─▶ MessageBubble(h, author)  ─▶ a builder, the chain lands in a frame
 *                                 one tree of one component ─diff─▶ DOM
 *
 * A builder is what `h.section` gives: an element still open to `.class(…)`, `.on(…)` and
 * `.children(…)`. A piece's hole is the place in its markup that the caller fills.
 *
 * ⚛️ "Everything is a component", and `memo` around the slow ones. Here markup alone is a function,
 *    and a component has its `memo` without asking.
 * 🔬 `ui/internal/kernel.ts › applyProps`: equal props, and the child's view does not run.
 * ⚠️ Once a piece needs one of the three, it becomes a component.
 *
 * Two more you will meet, each in a later lesson: `Def.fragment`, a piece of one component's view
 * that sends that component's own `effect/ui` messages (React's `<>…</>` is in STEP 5), and the
 * library's own `Field`, `ui/kit/Field.ts`, which also wires a description and an error to the box.
 *
 * Read this file from STEP 1 to STEP 5, then `draft-preview.css` and the `:root` of `styles.css`,
 * and make the change at the end. The markers and `ui/` are explained at the top of the first two
 * lessons.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l04-view-functions
 *   make ui-learning-dev, then open `/l04-view-functions` at the URL it prints; `/__workbench/`
 *   lists the cases
 */

/*
 * STEP 1. `Card`, a piece whose hole is its root: it returns the builder, unfinished, and the
 * caller goes on with `.class(…)`, `.on(…)` and `.children(…)`.
 *
 * ⚛️ `className`, `children` and `...rest`, with nothing to pass on by hand. JSX needs no `h`. Here
 *    `h` is the caller's own, typed by the `effect/ui` messages that caller accepts, so a piece's
 *    `.on(…)` can yield only those.
 * 🔬 `ui/html/Html.ts › H` is that type. `ui/View.ts › copyBuilder`: each chained call copies the
 *    element, so two callers of `Card` never write into one.
 * ⚠️ `M` stands for the caller's `effect/ui` messages. With `Html.H<never>` in place of `Html.H<M>`
 *    the page and the tests stay as they were, and only `make typecheck` refuses the calls.
 */
const Card = <M>(h: Html.H<M>) => h.section.class('card')

/*
 * STEP 2. `Field`, a piece whose hole is inside: the children come in by name.
 *
 * ⚛️ The `children` prop. The `<label>` stands around the box, so there is no `useId` to pair them.
 * 🔬 `ui/View.ts › Children`: a readonly array of what an element takes.
 * ⚠️ It is always an array, even of one: a lone text or element does not compile.
 * ⚠️ `C` keeps the children's own type. With `children: View.Children<M>` in its place, a service
 *    that a child needs, as the second lesson's `AskPanelNoDeps` does, is lost as `any`. The page
 *    and the tests stay as they were, and `make typecheck` refuses it in `main.ts`, even for this
 *    plain box.
 * 🧪 Leave out `children` after the `span`: "shows the message as the user types it" fails, and so
 *    does "shows the Model's text in the box". On the page the box is gone, and the word "Message"
 *    stays.
 */
const Field = <M, C extends View.Children<M>>(
  h: Html.H<M>,
  { children, label }: { readonly children: C; readonly label: string },
) => h.label.class('field').children(h.span.class('field__label').children(label), children)

type MessageAuthor = 'assistant' | 'user'

const authorNames = { assistant: 'Assistant', user: 'You' } as const satisfies Record<
  MessageAuthor,
  string
>

/*
 * STEP 3. `MessageBubble`, a piece with a variant, whose hole is an inner element.
 *
 * ⚛️ `variant="user"` becomes an argument that the piece writes as an attribute, and the CSS does
 *    the rest. `forward` is `forwardRef` with `{...rest}` on an inner element: what the caller
 *    chains goes on the paragraph, and `forward` says what stands around it.
 * 🔬 `ui/View.ts › forwardTo` runs it last, once the caller's chain is complete.
 * ⚠️ So a caller can't style the frame: its class lands on the paragraph. A `key` is the exception
 *    and goes on the frame, as rows are told apart by their outermost element.
 * 🧪 Delete `.attr('data-author', author)`: "draws one bubble for two authors" fails. On the page
 *    your bubble turns grey and moves to the left.
 * 🧪 Give `forward` no frame, `text.class('message-bubble').attr('data-author', author).children(…)`
 *    with the author's `span` in it: "puts the caller's class on the text, inside the frame" fails.
 *    On the page the name moves into the bubble, after the text.
 */
const MessageBubble = <M>(h: Html.H<M>, author: MessageAuthor) =>
  h.p
    .class('message-bubble__text')
    .forward((text) =>
      h.div
        .class('message-bubble')
        .attr('data-author', author)
        .children(h.span.class('message-bubble__author').children(authorNames[author]), text),
    )

// STEP 4. The component that calls them, all of it known from the first lesson.
export const DraftPreviewModel = Schema.Struct({ text: Schema.String })

export const DraftPreviewMessage = UiSchema.TaggedEnum({ UpdatedText: { text: Schema.String } })

export const DraftPreview = Html.component({
  message: DraftPreviewMessage,
  model: DraftPreviewModel,
  name: 'DraftPreview',
}).make({
  init: () => ({ text: '' }),

  update: { UpdatedText: ($, { text }) => $.evolve({ text }) },

  /*
   * STEP 5. The callers: the pieces are called, and what they return is this view's own markup.
   *
   * ⚛️ A fragment, `<>…</>`: a piece with several elements returns an array, which its caller
   *    passes to `.children(…)`.
   * 🔬 `ui/View.ts › pushChild` takes each element of that array.
   * ⚠️ One level only, where React flattens any depth: an array inside an array does not compile.
   *    And a view itself returns one element, not an array.
   * ⚡ The pieces run again with every run of this view, but only what differs reaches the DOM: from
   *    "What" to "What is" one text changes. `h.lazy` skips the call too, `ui/View.ts › lazy`, in a
   *    later lesson.
   *
   * A save of this file swaps the code in place, and the typed text stays. In the devtools the page
   * is one instance, `DraftPreview`: the pieces are nowhere, as they are only calls. Each `input`
   * event is a row `UpdatedText`, with the text before and after.
   */
  view: (h, model) =>
    h.div.class('draft-preview').children(
      Card(h).children(
        Field(h, {
          children: [
            h.textarea
              .value(model.text)
              .on('input', ({ value }) => DraftPreviewMessage.UpdatedText({ text: value })),
          ],
          label: 'Message',
        }),
      ),
      /*
       * 🔬 `ui/html/Html.ts › VoidElement.class` adds to the classes already there.
       * 🧪 Write `.attr('class', 'draft-preview__chat')` in place of `.class(…)`: "keeps the card's
       *    class beside the one its caller adds" fails. On the page the second card loses its
       *    border.
       */
      Card(h)
        .class('draft-preview__chat')
        .children(
          MessageBubble(h, 'assistant').children('Hi! What would you like to know?'),
          /*
           * "Not sent yet" is this caller's fact, so the class is the caller's, no third variant.
           * 🧪 Draw the bubble always, without the check: "shows no message of the user while the
           *    box holds only spaces" fails. On the page an empty box has an empty bubble under
           *    "You".
           */
          pipe(model.text, Str.trim, Str.isEmpty)
            ? null
            : MessageBubble(h, 'user').class('draft-preview__unsent').children(model.text),
        ),
    ),
})

/*
 * YOUR CHANGE. A "Clear" button that empties the box, drawn by a fourth piece of yours:
 * `TextButton` takes `h`, a label and the `effect/ui` message that a click yields. It is a few
 * lines, and the message's type is the `M` of STEP 1. Call it in the first card, after the `Field`:
 * inside the `Field` its text would join the label's.
 *
 * Paste this test at the end of `describe` in `__tests__/draft-preview.test.ts`, see it fail, and
 * make it pass:
 *
 *   it.effect('empties the box once the user clicks Clear', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(DraftPreviewCases.typed)
 *
 *       yield* play.click(HtmlLocator.role('button', { name: 'Clear' }))
 *
 *       yield* play.expect(HtmlLocator.label('Message')).toHaveValue('')
 *       yield* play.expect(userBubble).toBeAbsent()
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * The test cannot see whether you wrote a piece: a plain `h.button` in the view passes too.
 */
