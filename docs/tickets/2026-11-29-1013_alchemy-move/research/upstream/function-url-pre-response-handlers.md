<!-- Draft, not filed: upstream issues are collected until the lab's focus on them (lab.md › Knowledge). -->

Title: A Function URL handler skips Effect's pre-response handlers, so HttpRouter.cors adds no headers

🤖 **Claude:**

## What happens

In `2.0.0-beta.88`, `makeFunctionHttpHandler` (`packages/aws/src/Lambda/HttpServer.ts:55-104`)
runs the `fetch` effect through `Http.safeHttpEffect` and `HttpMiddleware.tracer`, never through
`HttpEffect.toHandled`. Effect's `HttpMiddleware.cors` answers a preflight itself but adds its
headers to every other response through `appendPreResponseHandlerUnsafe`, which only a request
root (`toHandled`) applies. So a router with `HttpRouter.cors(...)` served from an
`AWS.Lambda.Function` answers a `GET` with the request's `Origin` without
`access-control-allow-origin`, and a browser refuses the response. The same router in a
`WebFunction` (Effect's Node server, a request root) carries the header.

## Workaround

Run the handler as a request root in the init:

```ts
const sent = yield* Deferred.make<HttpServerResponse>()
yield* HttpEffect.toHandled(handler, (_, response) => Deferred.succeed(sent, response))
return yield* Deferred.await(sent)
```

## Expected

`makeFunctionHttpHandler` (and the ALB and API Gateway paths beside it) apply the request's
pre-response handlers, as Effect's own servers do.
