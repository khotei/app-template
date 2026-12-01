import { assert, describe, it } from '@effect/vitest'

import { buildPorts } from '#deployment/deployment-ports'

describe('buildPorts', () => {
  it.each([
    {
      worktreeN: 0,
      ports: {
        api: 3000,
        web: 3001,
        inspect: { api: 6500, worker: 6501, web: 6502 },
      },
    },
    {
      worktreeN: 2,
      ports: {
        api: 3020,
        web: 3021,
        inspect: { api: 6520, worker: 6521, web: 6522 },
      },
    },
  ])('gives tree $worktreeN its own host ports, ten apart', ({ worktreeN, ports }) => {
    assert.deepStrictEqual(buildPorts(worktreeN), ports)
  })
})
