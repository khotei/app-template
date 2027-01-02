import { Array as Arr, HashMap } from 'effect'
import type { Steps } from 'effect/ui/testing'

import { AskFormsProvider } from '#chat'

/** A helper: has the provider above a Story or a Scene hold the form it last sent, as on a page. */
export const holdForm = <S extends Steps.Steps.Any>(steps: S): S => {
  const message = Arr.getUnsafe(steps.current.sent, 0)
    .message as typeof AskFormsProvider.receives.Type

  return steps
    .sent(AskFormsProvider, message)
    .shared(AskFormsProvider, HashMap.make([message.chatId, message.form]))
}
