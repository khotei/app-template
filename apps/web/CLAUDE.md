# apps/web

- The web declares `domain` and `application/ui`, no other workspace of the app.
- The `memo` of the web's build in `runtime` lists the folders the page is built from: one it does
  not list leaves the old web on a deploy.
- Outer to inner: `app/` → `pages/` → `features/`. The modules' business rules are in `domain/`,
  their models and the checks of a draft in `application/ui/modules`, their queries, Commands,
  screens' states and texts in `application/ui/headless`, the look in `web-kit` of
  `application/ui/packages`; a feature composes one or several modules, a page composes features.
  One import goes up: a link anywhere is printed by the route union in `pages/`, so that file
  imports nothing of the web and is the one file of `pages/` a feature imports.
- `app/` starts the web:
  - `bootstrap/`, the web's two entries, each a call of `bootstrap/web` of `application/ui/kernel`
    with the web's root and routes: `browser.ts`, linked by `index.html`, and `server.ts`, which
    renders the page; and beside them the root, the one composition both draw: the pages over the
    layer that makes the web the host of `application/ui/modules` and `application/ui/headless`,
    which closes their ports over what the browser has (the api's address, `fetch`), as a process's
    `layerProcess` does. It reads that address by `UiEnv.config` from the settings `bootstrap/web`
    gives it, so an entry provides neither. The server builds it too as it renders, so nothing in it
    calls the api or acts for a user at its start: a component drawn in the browser does. What
    became of the web's calls of the api a component hears by `ApiFailure` of
    `application/ui/headless`, over the kernel's client, which no client of the web's own wraps.
- `pages/` holds the route union, a folder for each route with its `.page`, which draws components
  of features, the component over them, which draws the open route's page and what stands over every
  page (the notices), and beside it a notice's component, the one that holds the open page back, in
  a slot, until the api knows the user, and the frame around that one: the document's `main` and the
  side panel beside it, a drawer on a phone, whose elements are a `.view`. The frame is drawn before
  the user is known, by the server too, so nothing in it but its slot calls the api for one. A
  notice hears by itself what it tells of (`ApiFailure`). The component over the pages leaves open
  what its features call, for the root in `app/bootstrap/` to close.
- A feature `features/<name>/` is what changes together and could be removed alone, reached by its
  `index.ts` as `#<name>`. At its top stand that index and the `.component` that draws the whole
  feature; each part it draws has a folder `elements/<element>/`, its `.component` and `.view`
  together, named as the folder of its logic in `elements/` of `application/ui/headless`. No feature
  imports another: a state two need is in `application/ui/headless`, a look two need, or a piece
  that says nothing of its feature (a list of messages), goes to `web-kit`, and the page draws them
  side by side. A new feature adds its line to the web's zones in the `[lint]` of `bunfig.toml`, and
  its two to the `imports` of `package.json`.
- A feature's `.component` stands over a logic, a query or a Command of `application/ui/headless`,
  adds what the browser alone does (focus, scroll), and is provided its layers with
  `{ server: false }`, so the browser alone asks the api, at the address a browser reaches it at. A
  `.view` is given all it shows, a component of its feature among it. A state with no view stays in
  `application/ui/headless`, so the web has no `.logic`.
- At the web's root are `index.html`, as effect/ui's Vite plugin reads it at Vite's root, which
  Alchemy sets to this folder, and `styles.css` it links, Tailwind over the tokens and the pieces of
  `web-kit` of `application/ui/packages`. Of a class the lint reads the strings in `.class(…)` and
  in a constant named `…Look` or `…Looks`: one held by another name passes unread.
