/// <reference types="effect/ui/html/HtmlServerViteDocument" />

import { document } from 'virtual:effect/ui/document'

import { Layer } from 'effect'
import type { HttpRouter } from 'effect/http'
import type { Component, Router, View } from 'effect/ui'
import type { BrowserHost, Html } from 'effect/ui/html'
import { layerHttp } from 'effect/ui/html/HtmlServerHttp'

import { WebConfigLayer } from '#kernel/web-bootstrap/web-config.layer'

/**
 * A web's pages on its server: `root` rendered at each request's URL over the web's `routes`, in the
 * web's own `index.html`, which Vite alone gives. `layerWebBrowser` of the same two adopts them.
 */
export const layerWebServer = <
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
): Layer.Layer<never, never, Exclude<R, Html.Host | Router.Services> | HttpRouter.HttpRouter> =>
  layerHttp(root, { document, routes }).pipe(Layer.provide(WebConfigLayer))

/**
 * No page is written at the build: a web's server entry exports it on.
 *
 * WORKAROUND(no issue): Rolldown warns of effect/ui's read of it where it is missing; it goes when
 * the plugin reads it optionally.
 */
export const prerender: ReadonlyArray<string> = []
