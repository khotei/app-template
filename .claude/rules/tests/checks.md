---
paths:
  - "/bunfig.toml"
  - "/Makefile"
  - ".misc/lint/**"
  - "/package.json"
  - "api/package.json"
  - "domain/package.json"
  - "application/package.json"
  - "apps/*/package.json"
  - "core/*/package.json"
  - "e2e/*/package.json"
  - "apps/ui/*/package.json"
  - "kernel/package.json"
  - "packages/package.json"
  - "runtime/package.json"
  - "scripts/package.json"
  - "/tsconfig.json"
  - "/tsconfig.base.json"
  - "api/tsconfig.json"
  - "domain/tsconfig.json"
  - "application/tsconfig.json"
  - "apps/*/tsconfig.json"
  - "core/*/tsconfig.json"
  - "e2e/*/tsconfig.json"
  - "apps/ui/*/tsconfig.json"
  - "kernel/tsconfig.json"
  - "packages/tsconfig.json"
  - "runtime/tsconfig.json"
  - "scripts/tsconfig.json"
  - ".github/workflows/**"
---

# Checks that refuse code: a change seen failing

### check-change-seen-failing
- **Subject:** a change to a check that refuses code: a configuration or script that fails the
  check run on code it bans (a lint rule, override or plugin, an import boundary in a package
  manifest, a type-project reference, a check script).
- **Requirement:** each ban the change can affect is seen failing on one probe, an import or line
  that this ban alone refuses, reverted before the change lands: the bans it adds, changes or
  removes, and every ban another configuration holds over the same files. A ban that says "only X"
  is an allow-list; where only a deny-list can hold it, each class it names (a local package, a
  built-in, an installed package) gets its own probe.
- **Applicability:** checks that refuse, which the project's instructions name; not formatters,
  not checks that only report.
- **Purpose:** a check never seen failing proves nothing, and where one override can replace
  another's options over the same files, a change to one can silently drop another's ban.
- **Tier:** strict.
