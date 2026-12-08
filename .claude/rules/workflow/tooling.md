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

### service-reads-its-settings
- **Subject:** how code reads a setting.
- **Requirement:** a service reads the setting it owns from `Config` in its own layer, as it is
  built, and an app's layer closes its leaves on them; a root gives only what differs by host (a
  pool's lifetime, a platform). A stack injects the environment from the resources it creates (a
  `Command.Dev`'s `env`, a Lambda's ``bind`AppEnv`({ env })``). A variable one layer reads is
  read inline there (`Config.String('<NAME>_URL')`); one that several layers, stacks or tests
  read is a `Config` of `@app-template/kernel/config`. A Lambda's init builds its app under
  `runtimeOnly`.
- **Applicability:** the web's Vite config reads `API_PROXY_URL` itself; a stack and a script
  read their own settings where they use them.
- **Purpose:** the dev process and the Lambda run one app layer, and a missing variable fails the
  layer's build, naming it; a read in an init at the plan would bind the deployer's shell value
  into the Lambda through Alchemy's config hook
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
