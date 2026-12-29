---
paths:
  - ".claude/rules/**"
  - ".claude/agents/**"
  - ".claude/skills/**"
  - ".claude/CLAUDE.md"
  - "api/**/CLAUDE.md"
  - "domain/**/CLAUDE.md"
  - "application/**/CLAUDE.md"
  - "apps/**/CLAUDE.md"
  - "core/**/CLAUDE.md"
  - "e2e/**/CLAUDE.md"
  - "kernel/**/CLAUDE.md"
  - "packages/**/CLAUDE.md"
  - "runtime/**/CLAUDE.md"
  - "scripts/**/CLAUDE.md"
---

# Rules for rules: rules that meet, where a rule loads, what a line costs

### rules-agree-where-they-meet
- **Subject:** two rules that load together on one file or both bind one plan, where one takes a
  case the other also covers, and the words they share.
- **Requirement:** they never ask for different things in one case: the narrower rule states the
  case it takes in its own Applicability; the general rule names the case it leaves by its kind
  and puts no "always", "never" or "every" over it; each example passes every rule loaded with
  it; a word keeps one sense across the set.
- **Applicability:** rules that never load together on one file nor bind one plan do not meet.
- **Purpose:** the loader joins rule files with no precedence and, on a contradiction, may follow
  either; the cascade exists only as far as the rules' own text writes it, and then a few rules
  combine to cover many cases.
- **Tier:** strict.

### rule-loads-where-it-can-be-broken
- **Subject:** the scope of a rule file, its `paths:`, and the rules that load with none.
- **Requirement:** the rules of one file share one scope, and the front matter holds it alone.
  - The scope is globs over every kind of file where any of its rules can be broken, read from
    each rule's Requirement as well as its Subject, matching only the folders the project's
    instructions name as its own; a narrower rule's scope lies inside its general rule's.
  - A rule a file can break binds a plan to change that file, and the message of a change to it,
    through that file, and keeps the file's scope: the plan's writer and its reviewer load it
    through the files the plan would change, by reading one or by listing their rules with the
    command the project's instructions name.
  - A rule that can be broken in a text that changes no file of the project (a report, a brief, a
    finding, an agent's start) has no scope.
- **Applicability:** a rule with no scope loads in every agent, those that write no code included,
  and its lines are paid in every session.
- **Purpose:** an agent holds a rule only where its scope loads it: a rule missing where its case
  is written binds nothing, and one loaded where it cannot be broken spends every reader's
  context. In Claude Code 2 a pattern is a glob relative to the folder that holds `.claude`, and
  one with no slash matches at any depth; a scoped rule loads when a matching file is read,
  written or edited, a one-file `cat`, `head`, `sed -n` or `grep` included; only `paths` is read
  from the front matter; a subagent working under `.claude/worktrees/<name>/` takes the rules of
  the tree its session started in, and a subfolder's `CLAUDE.md` from the worktree, so a rule
  changed on a worktree's branch binds its subagents once it is in that tree.
- **Tier:** strict.

### instruction-file-within-its-limit
- **Subject:** the length of a `CLAUDE.md` and of a rule file.
- **Requirement:** each stays within the line limit the project's instructions name for its kind.
  A rule file over it splits into files of its folder and scope, each rule whole in one of them;
  a `CLAUDE.md` over it moves the facts of a subfolder into that subfolder's. No line that earns
  its place is cut to bring a file within its limit.
- **Applicability:** files an agent loads by itself, not a doc for people, a skill or an agent's
  definition. The limit holds a file, not a session: files of one scope load together.
- **Purpose:** a file is read in every session it matches; a split by whole rules keeps every
  requirement, where a cut to fit drops one.
- **Tier:** strict; form: the limit itself.

### line-earns-its-place
- **Subject:** a line of an instruction an agent loads by itself: a `CLAUDE.md`, a rule, a skill,
  an agent's definition.
- **Requirement:** it binds now and changes what an agent writes or decides: without it a reader
  would get the work wrong or lose real time, and the code, its checks and the surrounding style
  do not teach it already.
  - It carries no history (a date, a superseded version, a ticket number, a tombstone) and no
    narration (what a function does, its signature, a test's walk-through).
  - Where a check prints the fix, no line is written; no line steers which of the tools it holds
    an agent picks for a task. In doubt, the line is cut.
  - A line that earns its place is cut for the load alone only where the cut removes at least
    the share of the lines loaded where it aims that the project's instructions name; bringing a
    file within its limit is no such cut.
- **Applicability:**
  - What passes: a requirement with the alternative a reader would "fix" back; an invariant the
    types cannot express; a coupling across packages; a non-obvious order or version quirk; an
    import's direction or an ownership.
  - An agent's definition that withholds a tool its role must not hold steers nothing.
- **Purpose:** every line is read in every session that loads it, so it earns its place only by
  changing what the agent does; a line that retells the code drifts from it.
- **Tier:** form.
