import { Array as Arr, Number as Num, Option, Schema, String as Str } from 'effect'

import { lessonFolder } from '#ui-learning/site/lesson-address'

/**
 * What the site knows of a lesson without its code. Its files are read from the disk, and its place
 * in the library's sources from their comments, so neither is listed here.
 */
export const Lesson = Schema.Struct({
  answer: Schema.String,
  /** Paths in `repos/effect/examples/ui/`. */
  examples: Schema.Array(Schema.String),
  folder: Schema.String.check(Schema.isPattern(lessonFolder)),
  /** Paths in `repos/effect/ai-docs/src/90_ui/`, the one to read next first. */
  guide: Schema.Array(Schema.String),
  /** The file that opens with the lesson's title and question, from the lesson's folder. */
  main: Schema.String,
  /** Starts the lesson's own server. Absent, `main.ts` mounts the lesson and it is live here. */
  ownServer: Schema.optionalKey(Schema.String),
  question: Schema.String,
  title: Schema.String,
})
export type Lesson = typeof Lesson.Type

interface Group {
  readonly lessons: Arr.NonEmptyReadonlyArray<Lesson>
  readonly name: string
}

/**
 * The lessons that are built, as they are taught. Each title and question is the one its main file
 * opens with.
 */
export const course = [
  {
    lessons: [
      {
        answer:
          'A click is an event, a handler names it as one of effect/ui’s messages, and update answers with the next Model. The view draws that Model, and only what differs reaches the DOM.',
        examples: ['counter'],
        folder: 'l01-loop',
        guide: ['01_basics/20_naming.ts', '01_basics/30_updating-the-model.ts'],
        main: 'ask-box.ts',
        question: 'How does a click become a new screen without hooks?',
        title: 'The loop',
      },
      {
        answer:
          'Into a Command, a value that update returns beside the new Model. Its result comes back to update as an effect/ui message, and its mode says what a second run does to the first.',
        examples: ['interrupting-commands'],
        folder: 'l02-command',
        guide: ['01_basics/40_command-results.ts', '01_basics/20_naming.ts', '04_data/LLMS.md'],
        main: 'ask-panel.ts',
        question: 'Where does the await go?',
        title: 'Work that ends',
      },
      {
        answer:
          'A child is a component with its own Model, mounted by key. Its parent gives it props and hears it through onEmit. A row that throws falls back alone.',
        examples: ['counters'],
        folder: 'l03-children',
        guide: [
          '02_composition/10_children.ts',
          '05_state/10_who-owns-the-state.ts',
          '05_state/20_resetting-a-draft.ts',
        ],
        main: 'chat-row.ts',
        question: 'How do a list and its rows talk, and who owns a value?',
        title: 'Children',
      },
    ],
    name: 'One component',
  },
  {
    lessons: [
      {
        answer:
          'When it keeps no state: then it is a function that returns markup. Its caller adds a class, children or an attribute by chaining, and one piece serves two callers.',
        examples: ['auth'],
        folder: 'l04-view-functions',
        guide: ['01_basics/60_view-functions.ts'],
        main: 'draft-preview.ts',
        question: 'When is a piece of markup not a component, and how is it styled?',
        title: 'Pieces without state',
      },
      {
        answer:
          'It declares named slots and places them. The caller fills each with its own markup, whose handlers report to the caller’s own update.',
        examples: [],
        folder: 'l05-slots',
        guide: ['fixtures/kit/Collapsible.ts', '02_composition/40_slots.ts'],
        main: 'chat-pins.ts',
        question: 'How does a component own the frame, and its caller the content?',
        title: 'Holes',
      },
      {
        answer:
          'A headless component. It owns the state, the keys and the focus, and hands its caller parts to draw with. The markup and the classes stay the caller’s.',
        examples: [],
        folder: 'l06-headless',
        guide: [
          '10_testing/70_headless.ts',
          '03_headless/10_drawing-a-headless-component.ts',
          'fixtures/kit/Listbox.ts',
        ],
        main: 'reply-card.ts',
        question: 'What does Radix become?',
        title: 'Behaviour without markup',
      },
      {
        answer:
          'A group that shares which section is open, and sections that read it and ask it for a change. A section that another component draws still belongs to the group above it.',
        examples: [],
        folder: 'l07-compound',
        guide: ['03_headless/20_composing-headless-components.ts'],
        main: 'chat-details.ts',
        question: 'What do compound components become?',
        title: 'Several parts, one unit',
      },
      {
        answer:
          'A group shares what its place means, and a part reads it as optional, so it also works alone. A nested group reads the one above it and decides what it passes on.',
        examples: ['launch/src/shop/CartProvider.ts'],
        folder: 'l08-context',
        guide: ['05_state/40_shared-state.ts', '05_state/50_nested-providers-and-reports.ts'],
        main: 'chat-actions.ts',
        question: 'How does a part change by where it stands?',
        title: 'A part that adapts',
      },
      {
        answer:
          'In a file of functions and its CSS. The library’s kit has the behaviour and no look, and the app wraps each part of it once, so a feature names a switch or a dialog and draws none.',
        examples: ['launch/src/showcase/kit.css'],
        folder: 'l09-kit',
        guide: ['05_state/30_popups-and-modals.ts', '11_kit/20_styled-wrappers.ts'],
        main: 'app-kit.ts',
        question: 'Where does the design system live?',
        title: 'The kit, styled once',
      },
      {
        answer:
          'Along three lines: what draws becomes functions of h, what decides becomes slices joined by $.combine, and what keeps a state of its own becomes a child bound by a key.',
        examples: [],
        folder: 'l10-big-component',
        guide: [
          'fixtures/notes/components/NoteEditor.ts',
          '02_composition/70_project-structure.ts',
          '02_composition/50_bound-children.ts',
        ],
        main: 'chat-switcher.ts',
        question: 'How is one large unit split?',
        title: 'A big component',
      },
      {
        answer:
          'A mount. onMount ties work to an element’s life: it gets the element, a Stream of the args the view hands it, and a scope whose finalizers are the cleanup.',
        examples: [],
        folder: 'l11-mounts',
        guide: ['07_browser/10_mounts.ts'],
        main: 'token-chart.ts',
        question: 'What do useRef and an effect on a node become?',
        title: 'Elements it does not draw',
      },
    ],
    name: 'Markup',
  },
  {
    lessons: [
      {
        answer:
          'A query that the component lists, not state it copies. Its options say when to wait, poll and stop, and the client is a Layer that the page and a test each provide.',
        examples: ['domains', 'routing'],
        folder: 'l12-query',
        guide: ['04_data/10_component-queries.ts', '02_composition/20_providing-layers.ts'],
        main: 'chat-finder.ts',
        question: 'Who fetches, polls and supplies the client?',
        title: 'Server data',
      },
      {
        answer:
          'By a patch of the query’s value at once, and by invalidate once the write is done. The write is a Command, and a refusal is a typed error that the view names.',
        examples: [],
        folder: 'l13-write',
        guide: ['04_data/30_stream-writes.ts', '01_basics/40_command-results.ts'],
        main: 'chat-asks.ts',
        question: 'How does the list learn of an ask?',
        title: 'A write',
      },
      {
        answer:
          'A broken rule’s error lives nowhere: validate works it out of what was typed. The server’s check is a query beside the field, and only a refused share is kept in the Model.',
        examples: ['auth'],
        folder: 'l14-form',
        guide: ['06_forms/10_validation.ts', '06_forms/20_async-check.ts'],
        main: 'share-form.ts',
        question: 'Where do a field’s errors live?',
        title: 'A form',
      },
    ],
    name: 'Data',
  },
  {
    lessons: [
      {
        answer:
          'A Stream that subscriptions lists from the Model. The library starts it when its key appears and stops it when the key is gone, and the cleanup is the Stream’s own.',
        examples: ['snake'],
        folder: 'l15-subscription',
        guide: ['fixtures/notes/components/NoteEditor.ts'],
        main: 'autosaved-draft.ts',
        question: 'What becomes of an effect with a cleanup?',
        title: 'Work that lasts',
      },
      {
        answer:
          'When code outside the tree writes it. Then it is an Atom, which a component reads by UiAtom.share. What the tree alone writes stays with a provider.',
        examples: [],
        folder: 'l16-atoms',
        guide: ['05_state/60_sharing-atoms.ts', '05_state/45_app-wide-providers.ts'],
        main: 'inbox.ts',
        question: 'When is a component’s state not enough?',
        title: 'State outside the tree',
      },
      {
        answer:
          'The Router. The root keeps the route in its Model, the app gets it by props, and whoever wants another address asks the Router for it.',
        examples: ['routing'],
        folder: 'l17-routes',
        guide: [
          '08_routing/10_routing.ts',
          '02_composition/60_code-splitting.ts',
          '05_state/70_history-restore.ts',
        ],
        main: 'chat-app.ts',
        question: 'Who owns the URL?',
        title: 'Routes',
      },
      {
        answer:
          'One view is one unit: a key builds all of its rows again, and only what differs reaches the DOM. h.lazy or a child component keeps the rows, a virtual list builds only those on screen, and a number on each row shows it.',
        examples: ['virtual-list'],
        folder: 'l18-speed',
        guide: ['04_data/20_stream-queries.ts', '04_data/fixtures/NoteSync.ts'],
        main: 'message-history.ts',
        question: 'What re-renders, and how do I see it?',
        title: 'Speed',
      },
      {
        answer:
          'The view as the server drew it, and the state it was drawn from. The browser adopts both: the same nodes and the same Model, with no second request for what the server has read.',
        examples: ['domains'],
        folder: 'l19-server',
        guide: ['09_server/10_server-rendering.ts', '09_server/20_hydration.ts'],
        main: 'served-chat.ts',
        ownServer: 'make ui-learning-server-dev',
        question: 'What is in the first HTML, and what does the browser adopt?',
        title: 'A page from the server',
      },
      {
        answer:
          'This one you answer. The folder holds the brief, an empty component, and tests that are expected to fail: write the component until each of them passes without its .fails.',
        examples: [],
        folder: 'l20-slice',
        guide: ['02_composition/70_project-structure.ts', '10_testing/60_play.ts'],
        main: 'chat-desk.ts',
        question: 'Can you write one without a guide?',
        title: 'A slice of your own',
      },
    ],
    name: 'The app',
  },
] as const satisfies ReadonlyArray<Group>

/** The folders that `main.ts` mounts, each opened at `/<folder>`. */
export type PageFolder = Exclude<
  (typeof course)[number]['lessons'][number],
  { readonly ownServer: string }
>['folder']

const lessons: ReadonlyArray<Lesson> = Arr.flatMap(
  course,
  (group): ReadonlyArray<Lesson> => group.lessons,
)

export class Course {
  static readonly first = course[0].lessons[0]

  static readonly find = (folder: string) =>
    Arr.findFirst(lessons, (lesson) => lesson.folder === folder)

  /** `l06-headless` is the sixth lesson. */
  static readonly getNumber = ({ folder }: Lesson) => Number.parseInt(Str.slice(1, 3)(folder), 10)

  /** The lessons before and after it, none past an end. */
  static readonly getNeighbours = (lesson: Lesson) => {
    const at = Arr.findFirstIndex(lessons, (other) => other.folder === lesson.folder)
    return {
      next: Option.flatMap(at, (index) => Arr.get(lessons, Num.increment(index))),
      previous: Option.flatMap(at, (index) => Arr.get(lessons, Num.decrement(index))),
    }
  }
}
