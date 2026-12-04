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

### settings-through-config
- **Subject:** how code reads a setting.
- **Requirement:** only through the `Config` values of `@app-template/kernel/config`.
- **Applicability:** a value a Lambda's or a process's environment holds for it, set by the stack
  and never by the deployer, is read where it is used (the web's `API_PROXY_URL`).
- **Purpose:** one place reads the environment, so a missing setting fails at the first init that
  reads it, naming the variable, and a test provides its settings as an object.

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
