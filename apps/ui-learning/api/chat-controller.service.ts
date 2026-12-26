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
  Struct,
  SynchronizedRef,
  type Types,
} from 'effect'

import { ChatPolicy } from '#ui-learning/api/chat-policy'
import type { ChatId, ChatView, FoundChat, Run, RunActiveError } from '#ui-learning/api/chat.model'
import { RunState } from '#ui-learning/api/run-state'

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

/**
 * The lessons' chats. They live in the memory of the process that builds this Layer. In a page, a
 * reload starts them again; in a server, a restart does, and under Vite a save of a file that the
 * server runs.
 */
export class ChatController extends Context.Service<
  ChatController,
  {
    readonly ask: (id: ChatId, text: string) => Effect.Effect<void, RunActiveError>
    readonly getOne: (id: ChatId) => Effect.Effect<ChatView>
    readonly list: (where: ChatWhere) => Effect.Effect<ReadonlyArray<FoundChat>>
  }
>()('@app-template/apps/ui-learning/api/ChatController') {
  private static readonly askedRunMillis = 3000

  static readonly layer = Layer.effect(
    this,
    Effect.gen(function* () {
      const chats = yield* SynchronizedRef.make(buildSeedChats(yield* Clock.currentTimeMillis))

      return ChatController.of({
        ask: Effect.fn('ChatController.ask')(function* (id, text) {
          const now = yield* Clock.currentTimeMillis
          const run = {
            ask: text,
            endsAt: now + ChatController.askedRunMillis,
            reply: `A reply to "${text}"`,
          }
          // The check and the write are one step: no other ask comes between, and a refusal writes
          // nothing.
          yield* SynchronizedRef.updateEffect(chats, (all) =>
            ChatPolicy.ensureNoActiveRun(id, all[id].runs, now).pipe(
              Effect.as(
                Record.set(
                  all,
                  id,
                  Struct.evolve(all[id], { runs: (runs) => Arr.append(runs, run) }),
                ),
              ),
            ),
          )
        }),
        getOne: Effect.fn('ChatController.getOne')(function* (id) {
          const now = yield* Clock.currentTimeMillis
          const all = yield* SynchronizedRef.get(chats)
          const { runs, title } = all[id]
          return {
            runs: Arr.map(runs, (run) => ({
              ask: run.ask,
              reply: RunState.isActive(run, now) ? Option.none() : Option.some(run.reply),
            })),
            title,
          }
        }),
        list: Effect.fn('ChatController.list')(function* ({ title }) {
          const all = yield* SynchronizedRef.get(chats)
          return pipe(
            Record.collect(all, (id, chat) => ({ id, title: chat.title })),
            Arr.filter((chat) =>
              pipe(chat.title, Str.toLowerCase, Str.includes(Str.toLowerCase(title))),
            ),
          )
        }),
      })
    }),
  )
}
