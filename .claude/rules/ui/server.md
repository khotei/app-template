---
paths:
  - "application/ui/**/*.ts"
  - "apps/web/**/*.ts"
---

# Effect UI on a server: services shared by visitors, a page's public state

### server-render-holds-no-user
- **Subject:** a service given to `HtmlServerHttp.layerHttp`.
- **Requirement:** it holds no user's identity, cookie or data: a component that needs them is
  provided with `{ server: false }`, or its page is rendered per request by
  `HtmlServer.renderToHtml`.
- **Applicability:** effect/ui in Effect 4, rendered on a server.
- **Purpose:** those services are built once and serve every visitor, so one user's data reaches
  another.
- **Tier:** strict.

### server-page-state-is-public
- **Subject:** a component rendered on a server: its Model, its queries' answers and errors, and the
  props of one that has `onPropsChange`.
- **Requirement:** none holds what that page's reader may not see, unless under `Schema.Redacted`.
- **Applicability:** effect/ui in Effect 4, rendered on a server. A query's answer whose schema
  holds a `Schema.Redacted` is left out whole, and the browser fetches it.
- **Purpose:** the page carries each of them, failures included, as readable text beside its HTML.
- **Tier:** strict.
