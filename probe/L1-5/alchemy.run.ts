import * as path from 'node:path'

import * as Docker from '@alchemy.run/docker'
import * as Alchemy from 'alchemy'
import * as Effect from 'effect/Effect'

// Host ports of tree N=2 (the probe tree's .env): OTLP 4338, floci-ui 3023.
const OTLP_PORT = 4338
const UI_PORT = 3023
// Docker Desktop resolves host.docker.internal; floci publishes 4566 on the host.
const FLOCI = 'http://host.docker.internal:4566'

export default Alchemy.Stack(
  'ProbeL15',
  { providers: Docker.providers(), state: Alchemy.localState() },
  Effect.gen(function* () {
    const collectorImage = yield* Docker.RemoteImage('collector-image', {
      name: 'otel/opentelemetry-collector-contrib',
      tag: '0.166.0',
      alwaysPull: false,
    })
    const collector = yield* Docker.Container('collector', {
      name: 'l1p5-collector',
      image: collectorImage,
      command: ['--config=/etc/otelcol/collector.yaml'],
      environment: { AWS_ACCESS_KEY_ID: 'test', AWS_SECRET_ACCESS_KEY: 'test' },
      volumes: [
        {
          hostPath: path.join(import.meta.dirname, 'collector.yaml'),
          containerPath: '/etc/otelcol/collector.yaml',
          readOnly: true,
        },
      ],
      ports: [{ external: OTLP_PORT, internal: 4318 }],
      start: true,
    })

    const uiImage = yield* Docker.RemoteImage('floci-ui-image', {
      name: 'floci/floci-ui',
      tag: '0.8.0',
      alwaysPull: false,
    })
    const ui = yield* Docker.Container('floci-ui', {
      name: 'l1p5-floci-ui',
      image: uiImage,
      environment: { FLOCI_ENDPOINT: FLOCI },
      ports: [{ external: UI_PORT, internal: 4500 }],
      start: true,
    })
    return {
      collector: collector.name,
      otlp: `http://localhost:${OTLP_PORT}`,
      ui: ui.name,
      uiUrl: `http://localhost:${UI_PORT}`,
    }
  }),
)
