# ui/web

- The web declares `ui/headless`, `ui/application`, `ui/kernel` and `ui/packages`, no other workspace
  of the app.
- The `memo` of the web's build in `runtime` lists the folders the page is built from: one it does
  not list leaves the old web on a deploy.
- Outer to inner: `app/` → `pages/` → `features/`. The modules' business rules are in
  `ui/application`, their queries, Commands, screens' states and texts in `ui/headless`, the look in
  `web-kit` of `ui/packages`; a feature composes one or several modules, a page composes features.
  One import goes up: a link anywhere is printed by the route union in `pages/`, so that file
  imports nothing of the web and is the one file of `pages/` a feature imports.
- `app/` starts the web:
  - `bootstrap/`, the web's two entries, each a call of `web-bootstrap` of `ui/kernel` with the web's
    root and routes: `browser.ts`, linked by `index.html`, and `server.ts`, which renders the page;
    and beside them the root, the one composition both draw: the pages over the layer that makes the
    web the host of `ui/application` and `ui/headless`, which closes their ports over what the browser
    has (the api's address, `fetch`), as a process's `layerProcess` does. It reads that address by
    `UiEnv.config` from the settings `web-bootstrap` gives it, so an entry provides neither. The
    server builds it too as it renders, so nothing in it calls the api or acts for a user at its
    start: a component drawn in the browser does. What the web's calls of the api do besides is given
    to the kernel's `ApiClient`, not wrapped in a client of the web's own.
- `pages/` holds the route union, a folder for each route with its `.page`, which draws components
  of features, the component over them, which draws the open route's page and what stands over every
  page (the notices), and beside it a notice's component, the one that holds the open page back,
  in a slot, until the api knows the user, and the frame around that one: the document's `main` and
  the side panel beside it, a drawer on a phone, whose elements are a `.view`. The frame is drawn
  before the user is known, by the server too, so nothing in it but its slot calls the api for one.
  The component over the pages provides the states of `ui/headless` every page reads that call
  nothing for a user (which requests the api left lost); one that does is provided by a component
  drawn inside the slot held back. A page or a feature reads one by `reads` and does with it what its
  own place asks. It leaves open what its features call, for the root in `app/bootstrap/` to close.
- A feature `features/<name>/` is what changes together and could be removed alone, a flat folder
  told apart by suffix, reached by its `index.ts` as `#<name>`. No feature imports another: a state
  two need is in `ui/headless`, a look two need goes to `web-kit`, and the page draws them side by
  side. A new feature adds its line to the web's zones in the `[lint]` of `bunfig.toml`, and its two
  to the `imports` of `package.json`.
- A feature's `.component` stands over a logic, a query or a Command of `ui/headless`, adds what
  the browser alone does (focus, scroll), and is provided its layers with `{ server: false }`, so the
  browser alone asks the api, at the address a browser reaches it at. A `.view` is given all it
  shows, a component of its feature among it. A state with no view stays in `ui/headless`, so the
  web has no `.logic`.
- At the web's root are `index.html`, as effect/ui's Vite plugin reads it at Vite's root, which
  Alchemy sets to this folder, and `styles.css` it links, Tailwind over the tokens and the pieces of
  `web-kit` of `ui/packages`. Of a class the lint reads the strings in `.class(…)` and in a constant
  named `…Look` or `…Looks`: one held by another name passes unread.
