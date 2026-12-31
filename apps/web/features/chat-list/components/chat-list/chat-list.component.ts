import { Array as Arr, Layer, Match, Option, Result, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Command, Component, UiSchema } from 'effect/ui'
import { Html, HtmlCommand } from 'effect/ui/html'

import {
  ChatListPresentation,
  ChatListPresentationPolicy,
  ChatListText,
  ChatReadPolicy,
  ChatRowPresentationPolicy,
  GetChat,
  ListChats,
  type OlderChats,
  type UiChat,
} from '@app-template/ui/chat'
import { RecogniseIdentity } from '@app-template/ui/identity'
import { LoadMore, LoadStatus, Skeleton } from '@app-template/ui/web-kit'

import { ChatRow } from '#chat'
import { PagesRoute } from '#pages/pages.route'

const ChatListMessage = UiSchema.TaggedEnum({
  ClickedChat: {},
  ClickedReadAgain: {},
  ClickedReadOlder: {},
  ReachedOlder: {},
})

/** The user went to a chat of the list, the one already open too. */
export const ChatListEvent = UiSchema.TaggedEnum({ PickedChat: {} })

const listRef = Html.ref('ChatList.list', 'div')
const lastChatRef = Html.ref('ChatList.lastChat', 'a')

export const ReadChatsAgain = Command.make('ReadChatsAgain', {}, () => ListChats.invalidate())

const skeletonLooks = ['w-3/5', 'w-4/5', 'w-2/5', 'w-3/4', 'w-1/2'] as const

const olderStates = {
  available: 'idle',
  failed: 'failed',
  loading: 'loading',
  none: 'end',
} as const satisfies Record<OlderChats, string>

const texts = { loading: ChatListText.loading, retry: 'Try again' } as const

const ChatListDef = Html.component({
  events: ChatListEvent,
  message: ChatListMessage,
  model: Schema.Struct({}),
  name: 'ChatList',
  props: Schema.Struct({
    /** Of the page that is open: the row of its chat is the current one. */
    path: Schema.String,
  }),
  queries: {
    chats: {
      args: ({ queries }) => (AsyncResult.isSuccess(queries.recognition) ? {} : undefined),
      query: ListChats,
    },
    own: {
      args: ({ queries }) =>
        Option.match(
          Option.all({
            after: ChatListPresentationPolicy.findReadAt(queries.chats),
            chats: AsyncResult.value(queries.chats),
          }),
          {
            onNone: () => [],
            onSome: ({ after, chats }) =>
              Arr.filterMap(chats.items, (chat) =>
                ChatReadPolicy.isChangeAwaited(chat, after)
                  ? Result.succeed({ after, chatId: chat.id })
                  : Result.failVoid,
              ),
          },
        ),
      queryMany: GetChat,
    },
    recognition: { args: () => ({}), query: RecogniseIdentity },
  },
  restore: false,
})

const Rows = ChatListDef.fragment((h, chats: ReadonlyArray<UiChat>) =>
  h.ul
    .attr('role', 'list')
    .class('flex flex-col gap-0.5 empty:hidden')
    .children(
      Arr.map(chats, (chat, index) => {
        const { reply, title } = ChatRowPresentationPolicy.build(
          chat,
          ChatListPresentationPolicy.findReadAt(h.queries.chats).pipe(
            Option.flatMap((after) => h.queries.own.get({ after, chatId: chat.id })),
            Option.match({
              onNone: () => AsyncResult.initial(),
              onSome: ({ result }) => result,
            }),
          ),
        )
        const href = PagesRoute.Chat.href({ params: { chatId: chat.id } })
        const Row = ChatRow(h, {
          current: href === h.props.path,
          href,
          reply,
          title: ChatListText.buildTitle(title),
        }).on('click', ChatListMessage.ClickedChat())

        return h.li.key(chat.id).children(index === chats.length - 1 ? Row.ref(lastChatRef) : Row)
      }),
    ),
)

/**
 * The list in the state it is in, between the two regions that say how its reads go. Both stand in
 * every state: what failed is said of the whole list over its rows, where its user is as they come,
 * and of older chats under the last one.
 */
const Shown = ChatListDef.fragment((h, presentation: ChatListPresentation) => {
  const Whole = (state: 'failed' | 'loading' | 'quiet') =>
    LoadStatus(h, {
      onRetry: ChatListMessage.ClickedReadAgain(),
      state,
      texts: { ...texts, failed: ChatListText.unavailable },
    })
  const Older = (state: (typeof olderStates)[OlderChats]) =>
    LoadMore(h, {
      onReach: ChatListMessage.ReachedOlder(),
      onRetry: ChatListMessage.ClickedReadOlder(),
      state,
      texts: { ...texts, failed: ChatListText.olderUnavailable },
    })

  return ChatListPresentation.match(presentation, {
    Empty: () => [
      Whole('quiet'),
      h.div
        .class('px-3 py-2')
        .children(
          h.p.class('text-label text-muted-foreground').children(ChatListText.empty),
          h.p.class('text-caption text-subtle-foreground').children(ChatListText.start),
        ),
      Older('end'),
    ],
    Loading: () => [
      Whole('quiet'),
      h.div
        .attrs({ 'aria-label': ChatListText.loading, role: 'status' })
        .class('flex flex-col gap-0.5')
        .children(
          Arr.map(skeletonLooks, (look) =>
            h.div.class('flex h-11 items-center px-3 md:h-10').children(Skeleton(h).class(look)),
          ),
        ),
      Older('end'),
    ],
    Ready: ({ chats, older }) => [Whole('quiet'), Rows(h, chats), Older(olderStates[older])],
    Unavailable: ({ chats, retrying }) => [
      Whole(retrying ? 'loading' : 'failed'),
      Rows(h, chats),
      Older('end'),
    ],
    UserUnknown: ({ chats }) => [Whole('quiet'), Rows(h, chats), Older('end')],
  })
})

/**
 * The user's chats, the newest first, each a link to it: older ones are read as the end comes near.
 * It stands outside the gate that waits for the user, so it waits by itself, and says nothing where
 * the api knows no user, as the gate or a notice says it.
 */
export const ChatListNoDeps = ChatListDef.make({
  init: () => ({}),
  update: {
    ClickedChat: ($) => $.emit(ChatListEvent.PickedChat()),
    // Each button goes as its work starts, and the focus with it to where the read goes on from.
    ClickedReadAgain: ($) =>
      $.run(ReadChatsAgain.make().pipe(Command.asNoop)).run(
        HtmlCommand.focus(listRef, () => Component.noop),
      ),
    ClickedReadOlder: ($) =>
      $.loadMore('chats').run(HtmlCommand.focus(lastChatRef, () => Component.noop)),
    ReachedOlder: ($) => $.loadMore('chats'),
  },
  view: (h) =>
    h.div
      .ref(listRef)
      .attr('tabindex', '-1')
      .class('flex flex-col gap-2')
      .children(
        ...AsyncResult.matchWithError(h.queries.recognition, {
          onDefect: () => [],
          onError: (error, { waiting }) =>
            waiting
              ? Shown(h, ChatListPresentation.Loading())
              : Match.valueTags(error, {
                  HttpClientError: () => [],
                  IdentityUnknownError: () => [],
                  RequestInvalidError: () => [],
                  SchemaError: () => [],
                }),
          onInitial: () => Shown(h, ChatListPresentation.Loading()),
          onSuccess: () => Shown(h, ChatListPresentationPolicy.build(h.queries.chats)),
        }),
      ),
})

export const ChatList = Component.provide(
  ChatListNoDeps,
  Layer.mergeAll(GetChat.layer, ListChats.layer, RecogniseIdentity.layer),
  { server: false },
)
