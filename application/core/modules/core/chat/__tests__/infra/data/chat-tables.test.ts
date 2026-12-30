import { assert, describe, it } from '@effect/vitest'

import { activeRunStatuses, Message, Run } from '@app-template/domain/chat'
import {
  activeRunStatuses as indexedRunStatuses,
  messageAuthors,
  runStatuses,
} from '@app-template/kernel/data'

describe('Message.discriminants', () => {
  it('names the authors the messages table holds', () => {
    assert.deepStrictEqual(Message.discriminants, messageAuthors)
  })
})

describe('Run.discriminants', () => {
  it('names the statuses the runs table holds', () => {
    assert.deepStrictEqual(Run.discriminants, runStatuses)
  })
})

describe('activeRunStatuses', () => {
  it('names the statuses the index of active Runs holds', () => {
    assert.deepStrictEqual(activeRunStatuses, indexedRunStatuses)
  })
})
