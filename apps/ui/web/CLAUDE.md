# ui/web

- The web declares `ui/application` and `packages`, no other workspace of the app: of `packages` it
  imports `@app-template/packages/config` alone, never its `/writer`. A `packages` folder it starts
  to import joins the `except` of the web's zone in the `[lint]` of `bunfig.toml`.
- Its settings are its `/config`, which the stack reads too, to write them: that entry imports
  nothing else of the web.
- The `memo` of the web's build in `runtime` lists the folders the page is built from: one it does
  not list leaves the old web on a deploy.
- The web is the host of `ui/application` in a browser: the platform's layer in `app/` closes its
  ports over what the browser has (the api's address, `fetch`), as a process's `layerProcess` does,
  and the page's component provides it once.
- A feature is the view over a logic of `ui/application`, with what the browser alone does (focus,
  scroll, a link), provided with `{ server: false }`, so the browser alone asks the api, at the
  address a browser reaches it at.
- `shared/` holds the pieces any feature draws, which know none; a part of effect/ui's kit gets its
  look there.
- The server builds the page's layers as it renders, so its entry provides the settings the
  browser's does, the ones Vite bakes in: a page renders whatever the server's environment holds.
- The page's styles and its `@theme` are `app/styles.css`. Of a class the lint reads the strings in
  `.class(…)` and in a constant named `…Look` or `…Looks`: one held by another name passes unread.
