import { fileURLToPath } from 'node:url'

import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import { Effect, FileSystem } from 'effect'

import { AlchemyStage } from '@app-template/kernel/config'

import { WorktreeSetup } from '#scripts/worktree/worktree-setup'

/** The root `Makefile`, which writes and reads the main tree's `.env` in another language. */
const makefile = fileURLToPath(new URL('../../../Makefile', import.meta.url))

describe('WorktreeSetup', () => {
  it('builds the stage <app>_<name>', () => {
    assert.strictEqual(WorktreeSetup.buildStage('app', { name: 'x' }), 'app_x')
  })

  it('builds the branch wt/<name>', () => {
    assert.strictEqual(WorktreeSetup.buildBranch('x'), 'wt/x')
  })

  it.each([
    { taken: [], mainPortBase: 3000, built: 3010 },
    { taken: [3000, 3010], mainPortBase: 3000, built: 3020 },
    { taken: [3010, 3030], mainPortBase: 3000, built: 3020 },
    { taken: [3010], mainPortBase: 3005, built: 3025 },
    { taken: [3015], mainPortBase: 3000, built: 3030 },
  ])(
    "builds the port base past the main tree's $mainPortBase whose ports no tree in $taken holds",
    ({ taken, mainPortBase, built }) => {
      assert.strictEqual(WorktreeSetup.buildPortBase(taken, { mainPortBase }), built)
    },
  )
})

describe('Makefile', () => {
  it.effect.each([
    { use: 'checks for the stage', text: `grep -q '^${AlchemyStage.key.STAGE}=' .env` },
    { use: 'writes the stage', text: `echo '${AlchemyStage.key.STAGE}=` },
    {
      use: 'checks for a port base with a value',
      text: `grep -qE '^${AlchemyStage.key.PORT_BASE}="?[^"#[:space:]]' .env`,
    },
    { use: 'writes the port base', text: `echo '${AlchemyStage.key.PORT_BASE}=` },
    { use: 'reads the port base', text: `sed -n 's/^${AlchemyStage.key.PORT_BASE}=//p' .env` },
  ])("$use of a tree's .env by the key AlchemyStage declares", ({ text }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem

      assert.include(yield* fs.readFileString(makefile), text)
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )
})
