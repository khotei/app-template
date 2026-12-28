import { Layer, Schema } from 'effect'
import type { Component, View } from 'effect/ui'
import { Router } from 'effect/ui'
import { type BrowserHost, BrowserRouter, type Html, HtmlHydrate } from 'effect/ui/html'

import { WebConfigLayer } from '#kernel/web-bootstrap/web-config.layer'

const PageState = Schema.fromJsonString(Schema.Record(Schema.String, Schema.Unknown))

/**
 * A web's page in the browser: `root` over the HTML its server rendered of it, on the browser's
 * router over the web's `routes`. The other half is `layerWebServer(root, { routes })`, which
 * writes the state it reads; the document holds the page in `#root`.
 */
export const layerWebBrowser = <
  Name extends string,
  Model,
  Msg,
  Events,
  R,
  V extends View.Elements,
  U extends Router.Routes,
>(
  root: BrowserHost.HtmlRoot<V> &
    Component.Members<Name, { readonly route: U['Type'] }, Model, Msg, Events, R, V, unknown>,
  { routes }: { readonly routes: U },
): Layer.Layer<never, never, Exclude<Exclude<R, Html.Host>, Router.Services>> =>
  HtmlHydrate.hydrate(
    root,
    Router.props(routes),
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- each web's `index.html` holds it
    document.getElementById('root')!,
    Schema.decodeUnknownSync(PageState)(document.getElementById('state')?.textContent),
  ).pipe(Layer.provide([BrowserRouter.layer({ routes }), WebConfigLayer]))
