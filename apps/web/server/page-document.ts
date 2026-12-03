import { Context } from 'effect'
import type { HtmlServer } from 'effect/ui/html'

/** The document the page is filled into, with the script that hydrates it; its root gives it. */
export class PageDocument extends Context.Service<
  PageDocument,
  { readonly fill: (rendered: HtmlServer.Rendered<unknown>) => string }
>()('@app-template/apps/web/server/PageDocument') {}
