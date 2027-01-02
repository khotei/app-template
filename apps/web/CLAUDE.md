# apps/web

- The web declares `domain` and `application/ui`, no other workspace of the app.
- The `memo` of the web's build in `runtime` lists the folders the page is built from: one it does
  not list leaves the old web on a deploy.
- Outer to inner: `app/` → `pages/` → `features/` → `modules/`. The business rules are in `domain/`,
  their models, the checks of a draft, their queries, Commands, texts and the rules of what a screen
  shows in `application/ui/modules`, the look in `web-kit` of `application/ui/packages`. A module of
  the web puts these together, a feature composes modules for one use, a page composes features, and
  takes a module's piece itself where no feature adds to it. One import goes up: a link anywhere is
  printed by the route union in `pages/`, so that file imports nothing of the web and is the one
  file of `pages/` a feature imports.
- `app/` starts the web:
  - `bootstrap/`, the web's two entries, each a call of `bootstrap/web` of `application/ui/kernel`
    with the web's root and routes: `browser.ts`, linked by `index.html`, and `server.ts`, which
    renders the page.
  - `root/`, the one composition both entries draw: its `.component` holds what stands around every
    page and is no feature (the notices, the state of the ask forms), as the layout draws the
    features of every page. The root is provided its `.layer`, which makes the web the host of
    `application/ui/modules`: it closes their ports over what the browser has (the api's address,
    `fetch`), as a process's `layerProcess` does. It reads that address by `UiEnv.config` from the
    settings `bootstrap/web` gives it, so an entry provides neither. The server builds it too as it
    renders, so nothing in it calls the api or acts for a user at its start: a component drawn in
    the browser does. What became of the web's calls of the api a component hears by `ApiFailure` of
    `application/ui/modules`, over the kernel's client, which no client of the web's own wraps.
- `pages/` holds the route union, a folder for each route with its `.page`, which draws features,
  and `layout/`, the one frame every page stands in: the document's `main` and the side panel beside
  it, a drawer on a phone, whose elements are a `.view`. The layout draws the features that stand on
  every page (the gate, the list of chats). A page says what it asks of the layout in a constant
  beside it (`<page>Layout`), so the layout holds no case for a page: a new one is its route, its
  folder and its case in the root. The layout is drawn before the user is known, by the server too,
  so the gate it draws around its slot holds the page back and says why. What stands beside the gate
  and calls the api waits for the user by itself, says nothing of a user not recognised, and is
  drawn under a new `key` as the gate asks again.
- A module `modules/<type>/<module>/` is what the web knows of one subject (`chat`) wherever it is
  drawn, reached by its `index.ts` as `#<module>`. It takes the type and the name of the module of
  `application/ui/modules` it draws, and composes that one, its models and `web-kit`; `api-failure`
  alone takes of effect/ui's kit the provider it sends its notices to. It knows no route, page or
  feature: it leaves out the place, the gaps around it and a text one page alone says, and exports
  the parts of a ready piece beside it (`AskForm` and its `AskFormBox`).
- A feature `features/<name>/` is a use of modules for one place, what changes together and could be
  removed alone, reached by its `index.ts` as `#features/<name>`: what stands where, in which state,
  and what this place adds (`Suggestions` under the form of a new chat). At its top stands that
  index alone, as in a module. No feature imports another: a piece two need is a module's, or
  `web-kit`'s where it says nothing of a module, and the page or the layout draws them side by side.
- A module and a feature keep their parts in two folders, each only where it has one:
  - `elements/<element>/`, a `.view`: a part with a look of its own that names its subject (a
    message, a guest), over `web-kit` and, in a feature, a module's elements too. It imports no
    component, no logic and no query or Command of `application/ui/modules`. A Command over its own
    tags (the focus of its field, a scroll to its notice) stands beside it.
  - `components/<component>/`, a `.component`, with a `.logic` where two draw it: a part that reads,
    sends or keeps state. It turns that into the values its elements take. It has no element for its
    own sake, as its `view` already draws alone.
- A new module adds its two lines to the `imports` of `package.json`, a new feature one, and each
  its own to the web's zones in the `[lint]` of `bunfig.toml`.
- A `.component` of a module or a feature stands over the queries and Commands of
  `application/ui/modules` and is provided its layers with `{ server: false }`, so the browser alone
  asks the api, at the address a browser reaches it at. An element that shows a component is handed
  it. A `.logic` here is a component's logic that `shared-logic-names-no-renderer` sets apart, and
  draws nothing; the rules of what a screen shows are `application/ui/modules`'s. A notice hears by
  itself what it tells of (`ApiFailure`).
- At the web's root are `index.html`, as effect/ui's Vite plugin reads it at Vite's root, which
  Alchemy sets to this folder, and `styles.css` it links, Tailwind over the tokens and the pieces of
  `web-kit` of `application/ui/packages`. Of a class the lint reads the strings in `.class(…)` and
  in a constant named `…Look` or `…Looks`: one held by another name passes unread.
