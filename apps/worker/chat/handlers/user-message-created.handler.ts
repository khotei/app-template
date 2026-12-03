import { Effect } from 'effect'

import type { UserMessageCreated } from '@app-template/application/chat'

import { replyToMessage } from '#worker/chat/chat.handler'

/** The handler of `UserMessageCreated`, which replies to the message the event names. */
export class UserMessageCreatedHandler {
  static readonly handle = Effect.fn('UserMessageCreatedHandler.handle')(
    (event: UserMessageCreated) => replyToMessage(event),
  )
}
