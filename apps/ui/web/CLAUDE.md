# ui/web

- The web declares `ui/application` and `packages`, no other workspace of the app: of `packages` it
  imports only `@app-template/packages/ui/config`. A `packages` folder it starts to import joins the
  `except` of the web's zone in the `[lint]` of `bunfig.toml`.
- The `memo` of the web's build in `runtime` lists the folders the page is built from: one it does
  not list leaves the old web on a deploy.
- A feature is the view over a logic of `apps/ui/application/`, provided with `{ server: false }`,
  so the browser alone asks the api, at the address a browser reaches it at.
- The page provides the api's one client and the kit's `Toaster`. The server builds that client as
  it renders, so the server's entry provides the settings the browser's does, the ones Vite bakes
  in: a page renders whatever the server's environment holds.
- The page's styles are the `<style>` of the web's `index.html`.
