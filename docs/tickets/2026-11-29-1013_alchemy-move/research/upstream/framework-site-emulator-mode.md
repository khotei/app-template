<!-- Draft, not filed: upstream issues are collected until the lab's focus on them (lab.md › Knowledge). -->

Title: A framework site cannot deploy into the emulator from `alchemy dev`

🤖 **Claude:**

## What happens

In `2.0.0-beta.88` (not checked on `main`), `makeFrameworkSite` reads `ProviderModePolicy` once
and picks one of two shapes for the whole site
(`packages/aws/src/Website/FrameworkSite.ts:277-279`): under `alchemy dev` the framework's dev
server and no AWS resource, or, under `Alchemy.remote()`, the full deployment against the real
cloud, as `remote()` provides the policy to every resource the site creates
(`packages/alchemy/src/ProviderMode.ts:115-160`). Nothing deploys the site's S3 bucket,
CloudFront distribution and server function into floci, though floci serves each of them and the
rest of the stack (Lambdas, queues, a database) already runs there under `alchemy dev`.

`AWS.Website.EffectUI('web', { rootDir: 'apps/web', output: 'server' }).pipe(Alchemy.remote())`
in a dev stack with no AWS credentials planned, on 2026-12-03:

```
CredentialsRequired: AWS credentials are required, but none are configured for profile 'default'.
These resources require AWS credentials: - web-site-probe/WebServer (runs against the real cloud
via Alchemy.remote()) - web-site-probe/Bucket … - web-site-probe/Distribution … - web-site-probe/Invalidation …
```

The build itself, `Website.Server`, was not in the list: its live mode calls no cloud.

## Why it matters

A "preview" of the production shape on the emulator (CloudFront in front, assets from S3, the
server in a Web Function) is the one place the site's routing, cache headers and asset paths can
be checked before a deploy.

## What would help

Either:

- a remote mode that stays on the emulator, so `remote()` asks for the live provider shape but
  the AWS environment the dev run already points at floci; or
- a framework site prop that runs the production build under `alchemy dev` (`dev: { mode:
  "build" }`), so the site's other resources follow the run's mode and land in floci.

## Workaround

Compose the site's public pieces by hand: `Website.Server(…).pipe(Alchemy.remote())` for the
build alone, then `AWS.Lambda.WebFunction` on its `serverEntry`, both as
`FrameworkSite.ts:297-305` and `:358-374` make them, and `AWS.Website.SsrSite` on its `clientDir` with one
asset path pattern (`/assets/*`). The site itself puts `makeKvSite` in front, which is
`@internal` (`packages/aws/src/Website/StaticSite.ts:333-338`) and routes every client file to
S3 by its manifest; `SsrSite` sends a client file outside the pattern (a `public/` file) to the
server function, so the workaround differs from the site there.
