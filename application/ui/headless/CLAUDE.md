# application/ui/headless

What an interface does on a screen, without the screen: the reads and the acts over effect/ui and a
screen's state and its texts, over the modules of `application/ui/modules`. A web, a terminal or a
phone draws it, each with views of its own; one with no screen (a bot) takes
`application/ui/modules` and, of this folder, the texts alone.

- A module `application/ui/headless/<type>/<module>/` takes the type and the name of the module of
  `application/ui/modules` it stands over; `identity` and `api-failure`, which have none, are
  generic. It holds, each folder only where it has files: `queries/` and `commands/`, the reads and
  the acts; `elements/<element>/`, a component without its view, the policies it asks and the text
  that says its states in words, the element named as in the web's `modules/` or `features/`;
  `logic/`, what is no element (what a failed call means to the user, `ApiFailure`).
- Order inside a module: `queries/` ← `commands/` ← `elements/`.
- A text says what happened, in words any interface can say. What its user does next ("Reload the
  page.") is the interface's.
- It declares no model of the api's records and no repository: both are `application/ui/modules`'s.
  An answer no model stands for is a struct in its query's file; a Command that keeps no value of
  the api's answer (the user recognised as a page opens) calls the kernel's client as it is.
- A query or a Command that calls a repository takes as its `error` the union that repository's entry
  gives for the method.
- A Command does a use case's work and is named for its act alone (`AskMessage`, no `UseCase`). It
  alone calls a service or a repository's write, a query a repository's read; a logic raises Commands
  and reads queries.
- A module's one entry is its `index.ts` (`@app-template/ui/headless/<module>`): the logics, the
  texts, and the queries and Commands whose layers the interface provides.
- Its tests aside, it imports `effect` and, of the workspaces, `@app-template/domain/<module>`,
  and here `#<module>` of `modules/` and `#api-client`; of `effect/ui` none of its subfolders
  (a renderer, its kit, its test drivers).
- A file of `queries/` ends in `.query`, of `commands/` in `.command` (effect/ui's `Command`), of
  `elements/` and `logic/` in `.logic`, a text's in `-text`.
