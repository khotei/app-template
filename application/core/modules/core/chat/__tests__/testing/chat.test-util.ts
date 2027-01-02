import { Array as Arr, type Effect } from 'effect'

import type { Run } from '@app-template/domain/chat'

import type { recordRunWrites } from '#testing/chat/chat-repository.test-fake'

/** A helper: each Run update of `updates` as the statuses its guard reads, then the one it writes. */
export const runMoves = (updates: Effect.Success<ReturnType<typeof recordRunWrites>['updates']>) =>
  Arr.map(updates, ({ run, where }) => `${Arr.join(where?.status ?? [], ' | ')} → ${run.status}`)

/** A helper: the fields of the events sent for `run`; `ChatInitialized` takes all but `runId`. */
export const idsOf = (run: Run) => ({
  chatId: run.chatId,
  messageId: run.userMessageId,
  runId: run.id,
  userId: run.userId,
})
