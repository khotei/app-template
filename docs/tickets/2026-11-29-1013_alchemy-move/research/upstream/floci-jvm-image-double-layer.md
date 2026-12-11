Title: docker/Dockerfile: the JVM image ships the app twice (COPY then chown -R)

Not filed: collected for the lab's upstream pass (alchemy-move, L4).

## What happens

In alchemy-run/floci at tag `2.4.0-alchemy.6`, `docker/Dockerfile` copies the Quarkus app at line 69
and runs `chown -R 1001:root /app/quarkus-app` at line 70
(https://github.com/alchemy-run/floci/blob/2.4.0-alchemy.6/docker/Dockerfile). The `chown` rewrites
every file into a new layer, so the `-jvm` image carries two layers of 107,644,715 and 107,645,430
bytes (`docker manifest inspect -v ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm`, linux/amd64):
416 MB to pull in all.

## Proposal

`COPY --chown=1001:root --from=build … /app/quarkus-app/` and drop the `RUN chown -R`. The image
would be about 308 MB (an estimate: 416 MB less one 107.6 MB layer), which every CI run that pulls
it saves.
