import { fileURLToPath } from 'node:url'

import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, FileSystem, Schema } from 'effect'

import { AlchemyStage } from '@app-template/kernel/config'

import { WorktreeSetup } from '#scripts/worktree/worktree-setup'

/** The root `Makefile`, which writes and reads the main tree's `.env` in another language. */
const makefile = fileURLToPath(new URL('../../../Makefile', import.meta.url))

/** A main tree's port base, leaving room on both sides for the other trees'. */
const PortBase = Schema.Int.check(Schema.isBetween({ maximum: 60_000, minimum: 1000 }))

/** How far from it another tree's base sits: near enough for their ports to meet in most cases. */
const Offset = Schema.Int.check(Schema.isBetween({ maximum: 100, minimum: -100 }))

describe('WorktreeSetup.buildStage', () => {
  it('builds the stage <app>_<name>', () => {
    assert.strictEqual(WorktreeSetup.buildStage('app', { name: 'x' }), 'app_x')
  })
})

describe('WorktreeSetup.buildBranch', () => {
  it('builds the branch wt/<name>', () => {
    assert.strictEqual(WorktreeSetup.buildBranch('x'), 'wt/x')
  })
})

describe('WorktreeSetup.buildPortBase', () => {
  it.each([
    { built: 3010, mainPortBase: 3000, taken: [] },
    { built: 3020, mainPortBase: 3000, taken: [3000, 3010] },
    { built: 3020, mainPortBase: 3000, taken: [3010, 3030] },
    { built: 3025, mainPortBase: 3005, taken: [3010] },
    { built: 3030, mainPortBase: 3000, taken: [3015] },
    { built: 3020, mainPortBase: 3000, taken: [3001] },
    { built: 3030, mainPortBase: 3000, taken: [3019] },
  ])(
    "builds the port base past the main tree's $mainPortBase whose ports no tree in $taken holds",
    ({ taken, mainPortBase, built }) => {
      assert.strictEqual(WorktreeSetup.buildPortBase(taken, { mainPortBase }), built)
    },
  )

  it.prop(
    "keeps a step from every base taken, and starts past the main tree's",
    { mainPortBase: PortBase, offsets: Schema.Array(Offset) },
    ({ mainPortBase, offsets }) => {
      const taken = Arr.map(offsets, (offset) => mainPortBase + offset)

      const built = WorktreeSetup.buildPortBase(taken, { mainPortBase })

      assert.isAtLeast(built, mainPortBase + WorktreeSetup.portStep)
      assert.isTrue(Arr.every(taken, (other) => Math.abs(other - built) >= WorktreeSetup.portStep))
    },
  )
})

describe('Makefile', () => {
  it.effect.each([
    { text: `grep -q '^${AlchemyStage.key.STAGE}=' .env`, use: 'checks for the stage' },
    { text: `echo '${AlchemyStage.key.STAGE}=`, use: 'writes the stage' },
    {
      text: `grep -qE '^${AlchemyStage.key.PORT_BASE}="?[^"#[:space:]]' .env`,
      use: 'checks for a port base with a value',
    },
    { text: `echo '${AlchemyStage.key.PORT_BASE}=`, use: 'writes the port base' },
    { text: `sed -n 's/^${AlchemyStage.key.PORT_BASE}=//p' .env`, use: 'reads the port base' },
  ])("$use of a tree's .env by the key AlchemyStage declares", ({ text }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem

      assert.include(yield* fs.readFileString(makefile), text)
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )
})
