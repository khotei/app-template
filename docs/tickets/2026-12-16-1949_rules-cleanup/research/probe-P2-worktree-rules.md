# P2: which tree's rules and CLAUDE.md a worktree subagent gets

## Answer
A subagent working in `.claude/worktrees/<name>/` of a session started in the main tree gets the main tree's CLAUDE.md files and `.claude/rules/` (path-scoped rules matched against the worktree file's path relative to the worktree's root), never the worktree's own `.claude/rules/`. It does still pick up a CLAUDE.md that lives in a subdirectory of the worktree (`kernel/CLAUDE.md`, and in 89 events `.claude/CLAUDE.md`, which the docs say it should not load).

## Evidence
- https://code.claude.com/docs/en/worktrees (`worktrees.md:167`): "A subagent in its own worktree takes the instruction files it starts with from your main conversation, not from its worktree. When that worktree is in the default location under `.claude/worktrees/`, the subagent also doesn't load the `CLAUDE.md` file or `.claude/rules/` directory at the worktree's root as it reads files there, even if those differ on the worktree's branch."
- https://code.claude.com/docs/en/memory (`memory.md:237`): "To have path-scoped rules load for files in a sibling git worktree, start Claude Code in that worktree or move the session there with `/cd`."
- https://code.claude.com/docs/en/sub-agents (`sub-agents.md:1148`): the subagent loads "every level of the CLAUDE.md hierarchy the main conversation loads, including ... project rules".
- Transcripts: `scratchpad/audit/p2/scan2.py` (only subagents of `-Users-v-lab-app-template/`, only `nested_memory` right after a Read/Edit/Write of a worktree file, 2026-11-11 to 2026-12-16, CLI 2.1.311 to 2.1.332):
  - main `.claude/rules/*`: 1778 (1226 with cwd in the worktree, 552 with cwd in main)
  - the worktree's `.claude/rules/*`: 0
  - the worktree's subdirectory `CLAUDE.md`: 241; its `.claude/CLAUDE.md`: 89 (last 2026-12-11)
- Main rules anchored to `application/**` (`design/modules.md`, `module-imports.md`, `writes-and-sends.md`) loaded 7 times on `.claude/worktrees/spend-limits-L7-global-budget/application/...` (`-Users-v-lab-app-template/cfb61dd1-.../subagents/agent-aeee1bb8472964e81.jsonl:81-88`, 2026-12-16).
- Sessions started in a worktree (`-Users-v-lab-app-template--claude-worktrees-*`): 58 rule loads from that worktree, 0 from main.

## Unverified
- "Touched file" means the last Read/Edit/Write before the attachment, not a joined tool id.
- That matching is relative to the worktree's root: shown by 7 events only.
- Why `.claude/CLAUDE.md` loaded despite the docs: maybe a version change.
