import * as Docker from '@alchemy.run/docker'

/** floci-ui 0.8.0, whose X-Ray page lists traces, by version and its multi-arch index's digest. */
const flociUiImage =
  'floci/floci-ui:0.8.0@sha256:834372c0690040d7894c7fbdbe298e6bb9f20a56343572f52cec0e2009de96a2'

/** floci's console on `port`: its X-Ray and CloudWatch Logs pages show the traces and logs. */
export const FlociUi = (port: number) =>
  Docker.Container('floci-ui', {
    image: flociUiImage,
    environment: { FLOCI_ENDPOINT: 'http://host.docker.internal:4566' },
    ports: [{ external: port, internal: 4500 }],
    start: true,
  })
