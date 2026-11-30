/**
 * The host ports of a tree's dev stack, ten apart per tree, the main tree's `WORKTREE_N` being 0;
 * `inspect` holds each app's port for Bun's inspector.
 */
export const buildPorts = (worktreeN: number) => ({
  api: 3000 + 10 * worktreeN,
  web: 3001 + 10 * worktreeN,
  flociUi: 3003 + 10 * worktreeN,
  otlp: 4318 + 10 * worktreeN,
  inspect: {
    api: 6500 + 10 * worktreeN,
    worker: 6501 + 10 * worktreeN,
    web: 6502 + 10 * worktreeN,
  },
})
