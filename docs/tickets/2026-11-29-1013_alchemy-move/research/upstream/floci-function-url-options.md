<!-- Draft, not filed: upstream issues are collected until the lab's focus on them (lab.md › Knowledge). -->

Title: A Function URL's OPTIONS request never reaches the Lambda

🤖 **Claude:**

## What happens

On `ghcr.io/alchemy-run/floci:2.4.0-alchemy.6`, an `OPTIONS` request to a Lambda Function URL
(`http://<id>.lambda-url.<region>.localhost:4566/<path>`) is answered by floci itself, `200` with
`Allow: HEAD, DELETE, POST, GET, OPTIONS, PATCH, PUT` and no body, and floci's log shows no
`Lambda URL invocation: OPTIONS` line. A `GET` on the same URL is logged and invoked.

The answer carries no `Access-Control-*` header, whether the Function URL has no `Cors`
configuration or has `AllowOrigins: ['*'], AllowMethods: ['*'], AllowHeaders: ['*']`.

## Why it matters

A browser sends a preflight before a cross-origin `POST` with JSON. On AWS, a Function URL with
no CORS configuration passes the `OPTIONS` to the function, which answers it (I assume, from the
Lambda docs on Function URL CORS; not run on AWS), and one with a configuration answers it with
its headers. On floci neither happens, so a web page on another origin cannot `POST` JSON to a
Function URL.

## Repro

```sh
curl -i -X OPTIONS -H 'Origin: https://example.test' \
  -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: content-type' \
  http://<id>.lambda-url.us-east-1.localhost:4566/anything
```

## Expected

The request invoked like any other method when the URL has no CORS configuration, and the URL's
CORS headers when it has one.
