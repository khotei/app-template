#!/bin/sh
# Postgres MCP Pro on the database of the tree this file lives in: make app-start writes each
# tree's DATABASE_URL to its .alchemy/app.env (MODE=dev and local; MODE=stack removes it), so the
# one .mcp.json entry reaches the right database in every tree. Read-only
# (--access-mode=restricted); schema changes stay with make migration. set -eu: without the file,
# nothing starts.
set -eu
root=$(cd "$(dirname "$0")/../.." && pwd -P)
# The value may be quoted in the file. floci tells a tree's database by the TLS server name on its
# one port 5432, so TLS stays on; require, not verify-full, as the container trusts no floci CA.
DATABASE_URI=$(sed -n 's/^DATABASE_URL="\{0,1\}\([^"]*\)"\{0,1\}$/\1/p' "$root/.alchemy/app.env" |
  sed 's/sslmode=[a-z-]*/sslmode=require/')
export DATABASE_URI
host=$(printf '%s' "$DATABASE_URI" | sed -E 's#^[^@]*@([^:/?]+).*#\1#')
# The image's entrypoint rewrites "localhost" inside the host name (…rds.localhost.floci.io), so
# the server runs directly, and the name resolves to the Docker host, where floci listens.
# --init: the server as PID 1 ignores SIGTERM and stdin's end, so without it a closed session
# leaves its container running.
exec docker run -i --rm --init --label "app-template.mcp-tree=$root" -e DATABASE_URI \
  --add-host "$host:host-gateway" --entrypoint /app/.venv/bin/postgres-mcp \
  crystaldba/postgres-mcp:0.3.0@sha256:dbbd346860d29f1543e991f30f3284bf4ab5f096d049ecc3426528f20b1b6e6b \
  --access-mode=restricted
