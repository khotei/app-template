---
paths:
  - "**/*.ts"
---

# Effect: a client's layers

The rest of the layers: [layers.md](layers.md).

### client-takes-settings-from-its-caller
- **Subject:** how a client gets its settings.
- **Requirement:** a client of ours takes its settings as options, or as `Config` values its
  caller names (`static layerConfig(url: Config.Config<string>)`), never a key of its own; a
  library's client is built through its own `layerConfig` where it has one:
  [tooling.md › Environment](../../../docs/knowledge/tooling.md#environment).
- **Purpose:** a client stays generic, the app's layer names the variable, and a test builds a
  client from plain options or a `ConfigProvider`.
