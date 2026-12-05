---
paths:
  - "**/package.json"
  - "Makefile"
  - ".env*"
  - "kernel/config/**"
  - "biome.json"
  - ".misc/lint/**"
  - "**/tsconfig*.json"
---

# Tooling

### root-reads-settings
- **Subject:** how code reads a setting.
- **Requirement:** a root reads the environment it needs once, in its entry (a process's entry in
  one `Config.all`; a stack; a script), and passes each value down as an argument. A variable the
  stack hands one entry alone is read inline there (`Config.String('<NAME>_URL')`); one that
  several roots or tests read, or that names the tree or the deploy, is a `Config` of
  `@app-template/kernel/config`. A Lambda's init reads only what the stack cannot hand it, with
  no default.
- **Applicability:** the web's Vite config reads `API_PROXY_URL` itself.
- **Purpose:** a value is seen at the call that passes it, a test passes its own without `.env`,
  and a missing variable fails the root at start, naming it; a default read in an init would bind
  the deployer's shell value into the Lambda through Alchemy's config hook
  ([tooling.md › Environment](../../../docs/knowledge/tooling.md#environment)).

### guard-change-seen-red
- **Subject:** a change to a guard (a Biome override or plugin, a manifest's `exports` or
  dependencies, a `tsconfig` reference, a check script).
- **Requirement:** it is first seen red on one probe per ban it adds, changes or removes, and per
  ban of every override matching the same files. A probe is one import or line its ban alone
  refuses, reverted after. A rule that says "only X" is an allow-list; where only a deny-list can
  hold it, probe each class the rule names (a workspace, a built-in, an installed package).
- **Purpose:** a guard that never failed proves nothing, and a later Biome override replaces an
  earlier one's options, so a change to one can silently drop another's ban.

The rest, with the commands and why they are so: the catalogs, the environment files and the dev
modes of [docs/knowledge/tooling.md](../../../docs/knowledge/tooling.md).
