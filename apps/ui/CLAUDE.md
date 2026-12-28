# apps/ui

The interfaces and what they share, each folder a workspace of its own.

- Outer to inner: `web/` → `application/` → `kernel/` → `packages/`, as the backend's rings are; a
  folder imports only those inward of it. An interface sits beside `web/` and imports no other. None
  imports the backend's `kernel/`.
- `kernel/` (`@app-template/ui-kernel`) holds the tools configured for the interfaces. Of the
  workspaces it imports `@app-template/application/public/…` alone, and no `effect/ui`, its tests
  aside, as an interface with no screen takes it too.
- Its part `api` holds the api's client and the union of the errors every call of it can end in, as
  the client raises them. One `ApiClient` is one user: an interface that serves several builds one
  for each.
- An error of the contract that `ApiError` holds is an export of `/api` too: the inferred type of a
  query over it names that error, and `ui/application` declares no workspace but this one to name it
  from (TS2883).
- `packages/` (`@app-template/ui-packages`) holds `/config`: `UiEnv`, the interfaces' settings, which
  the stack reads too, to write them. Of the root's `packages` the folders here import
  `@app-template/packages/config` alone, never its `/writer`, as they ship to the browser. Another
  one joins the `except` of the zone over `apps/ui` in the `[lint]` of `bunfig.toml`.
