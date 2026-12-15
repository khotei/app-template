# apps

The processes' code: `api` (HTTP), `worker` (queue messages) and `web` (an `effect/ui` page the
server renders and the browser hydrates).

- **An app's layers are one class, `<App>App` in `<app>.layer.ts`:** `layer`, the same on every
  host, leaves open what only the host knows (the queue's sender, the database's client, the
  platform), which a host variant or a Lambda's init in `runtime/` closes
  ([decision](../docs/knowledge/decisions.md#clients-from-the-context)); `<app>.main.ts` adds
  only what a process's root owns alone. An app imports no Alchemy: its manifest declares none,
  so TS2307 refuses it ([decision](../docs/knowledge/decisions.md#one-class-per-client-every-hosts-layer)).
  What each export is: [architecture.md › Where things live](../docs/knowledge/architecture.md#where-things-live);
  what the unit suites and the e2e build on: [tooling.md › Tests](../docs/knowledge/tooling.md#tests).
- **A web feature that asks the api is provided with `{ server: false }`:** the server never
  builds `ApiClient`, which resolves `/api` on the browser's origin.
- **Apps never import each other.** Shared code moves down into `application` or `packages/*`
  ([decision](../docs/knowledge/decisions.md#independent-apps)).
- **The web declares no workspace of the app but `packages`:** its client is generated from the
  API contract's OpenAPI snapshot, which it reads by path, and checked in; `make api-snapshot`
  rewrites both, never by hand. A folder of `packages` it starts to import joins the `memo` of
  the web's build in `runtime`, or a deploy keeps the old web.
- **The API contract is the api's own, a folder per module, `apps/api/<module>/`:** its group
  (`<module>.http.ts`), wire shapes (`<module>-api.model.ts`) and middleware's definition
  (`<module>.middleware.ts`) sit beside its handlers, mapper and middleware's layer
  (`<module>-middleware.layer.ts`); the request's own in `request/`; `api.http.ts` joins them. A
  contract file takes of `application/` only model entries; a folder reads of the api only its
  own files, `api.http.ts` and identity's middleware. A group takes the domain's schemas as they
  are: an error's status is on its class (`{ httpApiStatus: 404 }`, the third argument of
  `Schema.TaggedError`), an endpoint or a middleware lists the bare class, and a model goes on
  the wire only as its `<Model>.json` (an unstored `Schema.Class` model as
  `Schema.Struct(<Model>.fields)`), never the class, with `.mapFields(…)` where the wire adds or
  swaps a field, named by an `identifier` (`Api<Model>`). Decision:
  [The API contract in the api](../docs/knowledge/decisions.md#the-api-contract-in-the-api).
- **`apps/e2e` is a test app, not a fourth process:** it starts nothing of its own, and its
  suites run the apps' layers in the test's runtime; what it may import:
  [tooling.md › Tests](../docs/knowledge/tooling.md#tests).
