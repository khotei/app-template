# application/ui

What the interfaces share, one workspace, `@app-template/ui`, each folder a project of `tsc -b`,
whose `references` refuse an import of an outer one; an interface is an app over it, today
`apps/web`.

- Outer to inner: an interface → `modules/` → `kernel/`, over the root's `api/` and `domain/`;
  `packages/` stands beside them, for an interface and the stack. A folder imports only what is
  inward of it, as its lines say, and nothing of `application/core/`.
- Here a part takes another's entry by the path it has outside, `#chat` for `@app-template/ui/chat`,
  a line of its own in the `imports` of `package.json` once one takes it, as `#<path>/*` opens every
  file: only a zone in the `[lint]` of `bunfig.toml` refuses one behind an entry. The one manifest
  links every library to every folder here: a zone too holds which may import one.
- A module of `modules/` is `@app-template/ui/<module>`, built by its lines in `package.json`: the
  `exports` entries, the alias, and an `imports` line for an entry another part takes.
- A specifier names neither `modules/`, `kernel/` nor `packages/`, so what stands in them shares one
  set of names: no module is an `api-client`, `bootstrap`, `config` or `web-kit`.
- `kernel/` (`@app-template/ui/<part>`) holds the tools configured for the interfaces. Of the
  workspaces it imports `@app-template/api/…` alone, and outside `bootstrap/web` no `effect/ui`,
  its tests aside, as an interface with no screen takes it too.
- Its part `api-client` holds the api's client; the union of the errors every call made on it can
  end in, as it raises them, where an `error` derived from an endpoint has `HttpApiClientError` for
  all but the refused request; and the client's events: a request was sent (`ApiClient.onRequest`),
  succeeded (`onSucceed`) or failed with its status (`onFail`). What a failure means to a user is
  the module `api-failure`'s. One `ApiClient` is one user: an interface that serves several builds
  one for each.
- Its folder `bootstrap/` holds a part for each kind of host an interface starts on, `bootstrap/web`
  today, which a specifier leaves out
  (`@app-template/ui/bootstrap/browser`). That one starts a web, any interface a browser
  draws: each web calls it with its own root and routes, and only a web imports it. Three entries
  and none over them, as each runs in another place and one import of the wrong one brings Vite or
  the server into the page: `/browser`, the page in the browser; `/server`, the page on the web's
  server, which takes the web's `index.html` from the module Vite alone gives, so no test imports
  it; and `/vite`, the web's Vite config as one plugin. The first two give the root the settings
  Vite bakes in, whatever they are; what a web's root is composed of, its client of the api too,
  stays in the web, as another web may call no api.
- The kernel's `tsconfig.json` has the DOM's types for `bootstrap/web`, that of `packages/` for
  `/web-kit`, so `tsc` passes them in `api-client` and `/config` too: review keeps them out of both.
- `/api-client` exports the errors of the contract that a call of any module can end in, the user
  unknown and the refused request, and no error of one module: that module's files in
  `application/ui/modules` take it from the contract.
- `packages/` (`@app-template/ui/<package>`) holds `/config` and `/web-kit`. `/web-kit` is the look
  of every web: the pieces any feature draws, which name no subject of one (a message is an element
  of the web's module), one that keeps state of its own look too (a tip that is open), each in its
  folder `elements/<element>/`, and `styles.css`, the tokens, the base styles and the fonts. A part
  of effect/ui's kit gets its look there. Only a web imports it. Its `styles.css`, an entry of its
  own, names `elements/` by `@source`, as Tailwind reads only the web's folder: without it the
  pieces lose their classes in the page while the lint passes. The kit is no published interface: a
  piece, a tone, a size or an icon that no web draws, neither itself nor through another piece, is
  dead code, as `minimal-inside-each-unit` has it.
- `/config` is `UiEnv`, the interfaces' settings, which the stack reads too, to write them. Of the
  root's `packages` the folders here import `@app-template/packages/config` alone, never its
  `/writer`, as they ship to the browser. Another one joins the `except` of the zone over
  `application/ui/` in the `[lint]` of `bunfig.toml`.
