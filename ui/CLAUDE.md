# ui

What the interfaces share, each folder a workspace of its own; an interface is an app over it, today
`apps/web`.

- Outer to inner: an interface → `headless/` → `application/` → `kernel/` → `packages/`, as the backend's
  folders are; a folder imports only those inward of it, and nothing of `core/`.
- Inside one workspace here a part takes another's entry by `#<part>` or `#<part>/<entry>`, a line of
  its own in the `imports` of `package.json`, as `#<part>/*` opens every file: only a zone in the
  `[lint]` of `bunfig.toml` refuses one behind an entry.
- Of another module of `application/` or `headless/` a file imports an entry. A module of either is
  built by its lines in that folder's `package.json`: the `exports` entries, the alias, and an
  `imports` line for an entry another module takes.
- `kernel/` (`@app-template/ui-kernel`) holds the tools configured for the interfaces. Of the
  workspaces it imports `@app-template/api/…` alone, and outside `bootstrap/web` no `effect/ui`,
  its tests and a `.logic` aside, as an interface with no screen takes it too.
- Its part `api-client` holds the api's client; the union of the errors every call of it can end in,
  as the client raises them; `ApiCodec`, by which a repository reads its model from an answer; and
  the client's events, what became of each request, told by kind, as the client alone reads a status.
  Whoever listens says by `ApiClient.on` what it makes of the kinds it names. One `ApiClient` is
  one user: an interface that serves several builds one for each. Its entry `/api-client/logic` is
  `ApiClientListener`, which requests are lost, a component an interface provides once over its root;
  it stands apart from `/api-client`, so that a bot takes the client without `effect/ui`.
- Its folder `bootstrap/` holds a part for each kind of host an interface starts on, `bootstrap/web`
  today. That one starts a web, any interface a browser draws: each web calls it with its own root and
  routes, and only a web imports it. Three entries and none over them, as each runs in
  another place and one import of the wrong one brings Vite or the server into the page: `/browser`,
  the page in the browser; `/server`, the page on the web's server, which takes the web's
  `index.html` from the module Vite alone gives, so no test imports it; and `/vite`, the web's Vite
  config as one plugin. The first two give the root the settings Vite bakes in, whatever they are;
  what a web's root is composed of, its client of the api too, stays in the web, as another web may
  call no api.
- The kernel's `tsconfig.json` has the DOM's types and its `package.json` Vite for `bootstrap/web`,
  so `tsc` passes both in `api-client` too: review keeps them out.
- `/api-client` exports the errors of the contract that a call of any module can end in, the user
  unknown and the refused request, and no error of one module: that module's repository in
  `ui/application` takes it from the contract.
- `packages/` (`@app-template/ui-packages`) holds `/config` and `/web-kit`. `/web-kit` is the look of
  every web: the pieces any feature draws, which know none, one with state too, and `styles.css`, the
  tokens, the base styles and the fonts. A part of effect/ui's kit gets its look there. Only a web
  imports it, and it has no `index.ts`: a piece is `@app-template/ui-packages/web-kit/<file>`. Its
  `styles.css` names its own folder by `@source`, as Tailwind reads only the web's: without it the
  pieces lose their classes in the page while the lint passes.
  The kit is no published interface: a piece, a tone, a size or an icon that no web draws is dead
  code, as `minimal-inside-each-unit` has it.
- `/config` is `UiEnv`, the interfaces' settings, which the stack reads too, to write them. Of the
  root's `packages` the folders here import `@app-template/packages/config` alone, never its
  `/writer`, as they ship to the browser. Another one joins the `except` of the zone over `ui/`
  in the `[lint]` of `bunfig.toml`.
