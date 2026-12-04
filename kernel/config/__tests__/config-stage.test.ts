import { assert, describe, it } from '@effect/vitest'

import { AlchemyStage } from '#kernel/config/config-stage'

describe('AlchemyStage.buildKind', () => {
  it.each([
    { stage: 'prod', kind: 'deploy' },
    { stage: 'pr-12', kind: 'deploy' },
    { stage: 'app-template_main', kind: 'dev' },
    { stage: 'Prod', kind: 'dev' },
    { stage: 'PR-12', kind: 'dev' },
    { stage: 'prod-1', kind: 'dev' },
    { stage: 'pr-12a', kind: 'dev' },
    { stage: 'pr-', kind: 'dev' },
  ])('$stage runs $kind', ({ stage, kind }) => {
    assert.strictEqual(AlchemyStage.buildKind(stage), kind)
  })
})

describe('AlchemyStage.buildPreview', () => {
  it("names a tree's preview stage after it", () => {
    assert.strictEqual(AlchemyStage.buildPreview('app-template_main'), 'app-template_main-preview')
  })
})

describe('AlchemyStage.buildHostName', () => {
  it.each([
    { stage: 'prod', hostName: 'example.com' },
    { stage: 'pr-12', hostName: 'pr-12.example.com' },
  ])('$stage serves $hostName', ({ stage, hostName }) => {
    assert.strictEqual(AlchemyStage.buildHostName(stage, 'example.com'), hostName)
  })
})
