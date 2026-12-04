<!-- Draft, not filed: upstream issues are collected until the lab's focus on them (lab.md › Knowledge). -->

Title: AWS.Lambda.WebFunction under `alchemy dev` rebuilds only when the stack's own imports change

🤖 **Claude:**

## What happens

In `2.0.0-beta.87` (not checked on `main`), `AWS.Lambda.WebFunction` bundles its code only when
the stack plans or applies: its provider's `bundle` (`packages/aws/src/Lambda/WebFunction.ts:649`)
runs in `diff` (`:1136`) and `reconcile` (`:1240`), and nothing watches the files it read. Of the
Lambda resources, only `AWS.Lambda.Function` has a dev watch loop: the sidecar serves
`FlociFunctionProvider` and no WebFunction provider (`packages/aws/src/Local/Local.ts:19-24`);
the WebFunction's local side is its live provider pointed at floci
(`packages/aws/src/Providers.ts:1416`, `packages/aws/src/Local/FlociServices.ts:94-96`).
`FlociFunctionProvider`'s `Bundle.watch` rebuilds the function from the deploy's own rolldown
config (`packages/aws/src/Lambda/FlociFunctionProvider.ts:223-224`).

So under `alchemy dev` a WebFunction rebuilds only when the Bun watcher reloads the stack, and that
watcher tracks only the modules the stack's process imports
(`packages/alchemy/src/Cli/exec.ts:196-201`). A file that only a build plugin reads is in neither
graph: a save of it changes nothing until `alchemy dev` restarts.

Moving the WebFunction into the sidecar's watch loop as it stands would not help either: props
cross the RPC to the sidecar, where functions serialize to `null`
(`packages/alchemy/src/Local/RpcSerialization.ts:353-354`), so each plugin in
`build.input.plugins` would arrive with its hooks (`resolveId`, `load`) set to `null`.

## Where it hurts

A WebFunction that serves its browser bundle from memory builds that bundle in a plugin: the
plugin's `load` runs a second `Bundle.build` over the client's entry and returns its output as a
module the server imports. The client's files are imported by neither the stack nor the server's
bundle, so a save of the client's code never reaches the page under `alchemy dev`.

## Repro

Not run as written. The run on record is our app's: under `alchemy dev` on floci, a save of the
client's entry logged no reload in 30 s, while a save of an api handler reloaded the api and the
web.

1. A stack with one `WebFunction` whose `build.input.plugins` holds a plugin that resolves
   `virtual:client` and, in `load`, reads `client.ts` from disk (by `Bundle.build`, or plain
   `fs.readFile`) and returns `export default <its text as a string>`; the handler answers
   `GET /client.js` with that string. `client.ts` is imported by nothing.
2. `alchemy dev` on floci; `curl <url>/client.js` shows `client.ts`'s text.
3. Edit `client.ts` and save. No reload is logged; `curl <url>/client.js` still shows the old
   text, until `alchemy dev` is restarted.

The same happens with the plugin calling `this.addWatchFile("client.ts")` in `load`, as no watch
runs over the WebFunction's bundle to honour it.

## What we expected

A save of any file the WebFunction's bundle read, a build plugin's `this.addWatchFile` included,
makes a new revision under `alchemy dev`, as a save of an `AWS.Lambda.Function`'s module does.

## Proposal

A dev watch loop for `WebFunction` like `Function`'s: `Bundle.watch` over the same rolldown
config the deploy used, so the files a plugin registers with `this.addWatchFile` trigger a
rebuild and a code swap. Since the plugins are functions, the loop would run where the props
still hold them (the stack's process), or the sidecar would need the plugins by another route
than the serialized props.

## Our workaround

Restart `alchemy dev` (`make dev` in our repo) after a change to the client.
