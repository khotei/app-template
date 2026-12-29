import { Layer, Schema } from 'effect'
import type { Component, View } from 'effect/ui'
import { Router } from 'effect/ui'
import { type BrowserHost, BrowserRouter, type Html, HtmlHydrate } from 'effect/ui/html'

import { ViteEnvLayer } from '#kernel/web-bootstrap/vite-env.layer'

const PageRoot = Schema.instanceOf(HTMLElement, { identifier: 'the element #root' })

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
    Schema.decodeUnknownSync(PageRoot)(document.getElementById('root')),
    Schema.decodeUnknownSync(PageState)(document.getElementById('state')?.textContent),
  ).pipe(Layer.provide([BrowserRouter.layer({ routes }), ViteEnvLayer]))
