# Probe P1: how `paths:` in a rule file is matched

## Answer

Patterns are globs relative to the folder that holds the rule's `.claude` (user rules: the primary working directory). They support `*`, `**`, `[...]`, braces and a leading `/` for an anchor. A pattern with no slash matches at any depth. A rule loads on Read, Write or Edit of a matching file, or on a one-file Bash read such as `cat`, `head` or `sed -n`. The transcripts confirm the any-depth match, the Bash trigger and the `*` segment wildcard. This repository has never used a brace pattern, and negation `!` is not documented.

## Evidence

Docs, https://code.claude.com/docs/en/memory#path-specific-rules (fetched 2026-12-16, Claude Code 2.1.332 installed):
- Trigger: "A path-scoped rule loads when Claude uses the Read, Write, or Edit tool on a matching file. It also loads when Claude views a matching file with a Bash command that counts as a read, such as `cat` or `head` on a single file."
- Base: "Each pattern is relative to the rule's base directory: Project rules: the directory that contains the rule's `.claude` folder; User-level rules: the session's primary working directory".
- Table: "`*.md` | `.md` files anywhere under the base directory"; "`/*.md` | `.md` files directly in the base directory, not in subfolders"; "`src/components/*.tsx` | ... directly in ... `src/components/`, not in subfolders".
- Braces: "use brace expansion ... `src/**/*.{ts,tsx}`"; "a rule's whole `paths` list shares one budget of 1,000 expanded patterns ... Claude Code uses any pattern that would exceed the budget unexpanded, and its literal braces match no files."
- Brackets: "Glob syntax treats `[` as the start of a bracket expression".
- `paths` "Accepts a YAML list or a comma-separated string". If the YAML does not parse, the rule "loads ... as if it had no `paths`".
- Sibling worktree: "To have path-scoped rules load for files in a sibling git worktree, start Claude Code in that worktree or move the session there with `/cd`."
- The one-file Bash reads, https://code.claude.com/docs/en/tools-reference#edit-tool-behavior: "`cat`, `nl`, `bat`, `batcat`, `head`, `tail`, `sed -n 'X,Yp'`, `grep`, `egrep`, `fgrep`, and `rg`, each run on one file with no pipes or redirects ... Claude Code also loads any subdirectory `CLAUDE.md` and path-scoped rules that apply to that file."

Patterns in use, from `grep -h -A8 '^paths:' .claude/rules/*/*.md`. 49 of the 51 rule files have `paths:`. The 22 distinct patterns:
`**/*.ts`, `**/package.json`, `**/__tests__/**`, `**/__e2e__/**`, `**/CLAUDE.md`, `**/tsconfig*.json`, `application/**`, `application/*/*/{services,domain,data}/**` (written as three patterns), `apps/**`, `apps/e2e/**`, `kernel/**`, `kernel/data/**`, `kernel/config/**`, `packages/testing/**`, `runtime/**`, `docs/knowledge/**`, `.claude/**`, `.github/**`, `.misc/lint/**`, plus three with no slash: `Makefile`, `biome.json`, `.env*`. No rule uses braces or `!`.

Transcripts: a stream over 1,134 of 3,061 jsonl files found 12,622 `nested_memory` attachments that carry `globs`. Each load was traced back to the tool call that triggered it.
- Stored form: the attachment field `content.globs` drops a trailing `/**`. `application/*/*/services/**` (`.claude/rules/drizzle/repositories.md:5`) is stored as `application/*/*/services`. `docs/tickets/**/lab.md` keeps its form.
- Shape `**/*.ts` (`design/naming.md:3`), Bash trigger: `cat -n packages/aws/queue/message-queue.ts` loaded `naming.md`, `effect.md` and four more rules. Source: `6aa3deb5-.../subagents/agent-adc2b811e3e20ebb9.jsonl:29-34`, 2026-12-10, 2.1.332.
- Shape `application/*/*/services/**`, Write trigger: `Write application/core/chat/services/facade/chat-messager/user-run-limit.ts` loaded `drizzle/repositories.md` and `entities.md`. Source: `cfb61dd1-.../subagents/agent-acdecd372c89d9c59.jsonl:334-335`, 2.1.332.
- Shape `.env*`, no slash with a wildcard (`workflow/tooling.md:5`): `Edit /Users/v/lab/app-template/.env.example` (line 4038) loaded `workflow/tooling.md` at line 4041 of `cfb61dd1-16bd-4009-b708-e6a61aa07a45.jsonl`. No other `tooling.md` pattern matches that file.
- `Makefile` with no slash matched at depth. The project rules sit at `/Users/v/lab/app-template/.claude/rules/tooling.md`, with globs `**/package.json`, `Makefile`, `.env*` and `kernel/config`. They loaded after `Read .claude/worktrees/design-audit-tooling/Makefile`, which sits four folders below their base. The same call batch read only `.claude/skills/.../worktree.sh` and `.claude/hooks/make-check.sh`, and neither matches those globs. Source: `b79a696d-.../subagents/workflows/wf_d04fd21f-689/agent-ad8de8ae66c7c79c9.jsonl:26` (read) and `:36` (load), 2.1.311. The same happened in `b79a696d-...jsonl:630` → `:633`. A scan of Read, Edit and Write calls on `Makefile`, `biome.json` and `.env*` found 52 calls. In 51 the rule loaded at once or had already loaded. The remaining one is the line-26 case above: it loaded 10 lines later, outside the 8-line window the scan checked.

## Unverified

- Negation `!`: the memory page never mentions it, and no rule here uses it. Whether `!` excludes files or is read as a literal character is unknown.
- Braces: documented, but they never ran here. No `{` appears in any current pattern, in any of the 12,622 loaded glob lists, or in a `paths:` entry in git history. I ran no experiment.
- Whether a pattern with a slash in the middle (`apps/e2e/**`) is anchored to the base, as in gitignore: the docs table implies it, and no counter-event was checked.
- The repository has no `Makefile`, `biome.json` or `.env*` in a subfolder outside `repos/` and worktrees. So no case was found where a pattern with no slash should have matched and did not.
- The trigger tracing follows `parentUuid` to the nearest tool results. When several calls share a batch, the trigger is inferred from which file matches the globs.
