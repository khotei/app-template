import { assert, describe, it } from '@effect/vitest'

import { AlchemyStage } from '#kernel/config/config-stage'

describe('AlchemyStage.buildKind', () => {
  it.each([
    { kind: 'deploy', stage: 'prod' },
    { kind: 'deploy', stage: 'pr-12' },
    { kind: 'dev', stage: 'app-template_main' },
    { kind: 'dev', stage: 'Prod' },
    { kind: 'dev', stage: 'PR-12' },
    { kind: 'dev', stage: 'prod-1' },
    { kind: 'dev', stage: 'pr-12a' },
    { kind: 'dev', stage: 'pr-' },
  ])('$stage runs $kind', ({ stage, kind }) => {
    assert.strictEqual(AlchemyStage.buildKind(stage), kind)
  })
})

describe('AlchemyStage.buildHostName', () => {
  it.each([
    { hostName: 'example.com', stage: 'prod' },
    { hostName: 'pr-12.example.com', stage: 'pr-12' },
  ])('$stage serves $hostName', ({ stage, hostName }) => {
    assert.strictEqual(AlchemyStage.buildHostName(stage, { domain: 'example.com' }), hostName)
  })
})
