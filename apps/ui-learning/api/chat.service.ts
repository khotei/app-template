import {
  Array as Arr,
  Clock,
  Context,
  Effect,
  Layer,
  Option,
  pipe,
  Record,
  String as Str,
  type Types,
} from 'effect'

import { ChatPolicy } from '#ui-learning/api/chat-policy'
import type { ChatId, ChatView, FoundChat, Run } from '#ui-learning/api/chat.model'

interface StoredChat {
  readonly runs: ReadonlyArray<Run>
  readonly title: string
}

/** Long enough to find the chat on the page while the assistant is still at work on it. */
const firstRunMillis = 20_000

const buildSeedChats = (now: number): Record<ChatId, StoredChat> => ({
  c1: {
    runs: [
      {
        ask: 'What is a Model?',
        endsAt: now,
        reply: 'All a component remembers, as one value.',
      },
    ],
    title: 'Models',
  },
  c2: {
    runs: [
      {
        ask: 'What is a Command?',
        endsAt: now,
        reply: 'Work that update asks for, as a value.',
      },
    ],
    title: 'Commands',
  },
  c3: {
    runs: [
      {
        ask: 'How does a Layer work?',
        endsAt: now + firstRunMillis,
        reply: 'It says how a service is made, and is built once.',
      },
    ],
    title: 'Layers',
  },
})

/** Any part of a chat's title, in any case. */
export type ChatWhere = Types.Simplify<Pick<FoundChat, 'title'>>

/** The lessons' chats. They live in the memory of the page, so a reload starts them again. */
export class ChatController extends Context.Service<
  ChatController,
  {
    readonly getOne: (id: ChatId) => Effect.Effect<ChatView>
    readonly list: (where: ChatWhere) => Effect.Effect<ReadonlyArray<FoundChat>>
  }
>()('@app-template/apps/ui-learning/api/ChatController') {
  static readonly layer = Layer.effect(
    this,
    Effect.gen(function* () {
      const chats = buildSeedChats(yield* Clock.currentTimeMillis)

      return ChatController.of({
        getOne: Effect.fn('ChatController.getOne')(function* (id) {
          const now = yield* Clock.currentTimeMillis
          const { runs, title } = chats[id]
          return {
            runs: Arr.map(runs, (run) => ({
              ask: run.ask,
              reply: ChatPolicy.isActive(run, now) ? Option.none() : Option.some(run.reply),
            })),
            title,
          }
        }),
        list: Effect.fn('ChatController.list')(({ title }) =>
          Effect.succeed(
            pipe(
              Record.collect(chats, (id, chat) => ({ id, title: chat.title })),
              Arr.filter((chat) =>
                pipe(chat.title, Str.toLowerCase, Str.includes(Str.toLowerCase(title))),
              ),
            ),
          ),
        ),
      })
    }),
  )
}
