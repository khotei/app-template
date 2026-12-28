# ui/web

- The web declares `ui/application`, `ui/kernel` and `ui/packages`, no other workspace of the app.
- The `memo` of the web's build in `runtime` lists the folders the page is built from: one it does
  not list leaves the old web on a deploy.
- Outer to inner: `app/` → `pages/` → `features/` → `kit/`. The modules, their business rules, queries
  and Commands are in `ui/application`; a feature composes one or several of them, a page composes
  features. One import goes up: a link anywhere is printed by the route union in `pages/`, so that
  file imports nothing of the web and is the one file of `pages/` a feature imports.
- `app/` is the shell:
  - `client/`, the browser's entry and the styles, both linked by `index.html`, which stays at the
    web's root: effect/ui's Vite plugin reads it at Vite's root, which Alchemy sets to this folder;
  - `platform/`, the layer that makes the web the host of `ui/application`: it closes that part's
    ports over what the browser has (the api's address, `fetch`), as a process's `layerProcess` does;
    and the root both entries draw, which provides that layer over the pages once. The server builds
    it too as it renders, so nothing in it calls the api or acts for a user at its start: a component
    drawn in the browser does;
  - `server/`, the entry that renders the page.
- `pages/` holds the route union, a `.page` for each route, which draws components of features, and
  their container, which draws the open route's page and what stands over every page (the notices).
  It leaves the platform open.
- A feature `features/<name>/` is what changes together and could be removed alone, a flat folder
  told apart by suffix, reached by its `index.ts`. No feature imports another: a state two need is in
  `ui/application`, a look two need goes to `kit/`, and the page draws them side by side. A new
  feature adds its line to the web's zones in the `[lint]` of `bunfig.toml`.
- A feature's `.component` stands over a logic or a query of `ui/application`, adds what the browser
  alone does (focus, scroll), and is provided its layers with `{ server: false }`, so the browser
  alone asks the api, at the address a browser reaches it at. A `.view` is given all it shows, a
  component of its feature among it. A state with no view stays in `ui/application`, so the web has
  no `.logic`.
- `kit/` holds the pieces any feature draws, which know none, one with state too; a part of
  effect/ui's kit gets its look there. It has no `index.ts`: a piece is `@app-template/web/kit/<file>`.
- The server builds the page's layers as it renders, so its entry provides the settings the
  browser's does, the ones Vite bakes in: a page renders whatever the server's environment holds.
- The page's styles and its `@theme` are `app/client/styles.css`. Of a class the lint reads the strings
  in `.class(…)` and in a constant named `…Look` or `…Looks`: one held by another name passes unread.
