<!-- Draft, not filed: upstream issues are collected until the lab's focus on them (lab.md › Knowledge). -->

Title: A distribution's edge port answers 502 for a Lambda Web Function origin

🤖 **Claude:**

## What happens

On `ghcr.io/alchemy-run/floci:2.4.0-alchemy.6`, a distribution whose custom origin is a Lambda Web
Function (`<id>.001.lambda-web.us-east-1.localhost`, `https-only`) serves that origin when it is
reached by its Host on floci's own ports, but not on the edge port floci binds for it, which
Alchemy reports as the distribution's `url`:

```
$ curl -s http://localhost:9500/
The origin 5q15twkgf1mfbe8b.001.lambda-web.us-east-1.localhost is not reachable:
io.floci.aws.services.cloudfront.CloudFrontOriginHttpClient$BlockedOriginHostException:
CloudFront origin host resolves to a blocked address: 5q15twkgf1mfbe8b.001.lambda-web.us-east-1.localhost

$ curl -s -o /dev/null -w '%{http_code}' --cacert ~/.floci/ca.pem https://eh9legbxs606ua.cloudfront.localhost.floci.io/
200
```

The same with the origin's port in its domain (`…localhost:4566`). At that tag the Host path,
`CloudFrontServingController.customOriginTarget`, serves a Web Function origin in process
(`webFunctionEndpoint`), while the edge path, `CloudFrontEdgeController.forward`, does so only for
`*.amazonaws.com` hosts and sends every other host through the private-address guard.

## What would help

The edge path resolving a Web Function origin in process as the Host path does. Alchemy's
`AWS.Website.EffectUI` and the other framework sites on a Web Function return the edge port as
their `url` under the emulator (`packages/aws/src/Website/StaticSite.ts:751-757`), so they would
answer 502 there.

## Workaround

Open the distribution by its domain, `https://<id>.cloudfront.localhost.floci.io`, signed by
`~/.floci/ca.pem`.
